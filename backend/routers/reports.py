import os
import uuid
from typing import List, Optional
import aiofiles
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form, Query
from sqlalchemy.orm import Session

import models
import schemas
from auth import get_current_user, log_activity
from database import get_db
from services.report_parser import parse_csv, parse_xlsx, parse_pdf, parse_docx, calculate_risk_score

router = APIRouter(prefix="/api/reports", tags=["Reports"])

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "./uploads")
MAX_UPLOAD_SIZE_BYTES = int(os.getenv("MAX_UPLOAD_SIZE_MB", "25")) * 1024 * 1024
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/upload", response_model=schemas.ReportResponse, status_code=status.HTTP_201_CREATED)
async def upload_report(
    project_id: int = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """
    Upload a security report (PDF, DOCX, CSV, XLSX), automatically parse findings,
    and create vulnerability records under the specified project.
    """
    # 1. Validate project exists
    project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with ID {project_id} not found",
        )

    # 2. Validate file extension and sanitize filename
    original_filename = os.path.basename(file.filename or "uploaded_report")
    ext = os.path.splitext(original_filename)[1].lower()
    allowed_extensions = [".pdf", ".docx", ".csv", ".xlsx", ".xls"]
    if ext not in allowed_extensions:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type '{ext}'. Allowed types: {', '.join(allowed_extensions)}",
        )

    # 3. Save file securely to uploads folder with max upload size enforcement
    unique_filename = f"{uuid.uuid4().hex}_{original_filename.replace(' ', '_')}"
    file_path = os.path.join(UPLOAD_DIR, unique_filename)

    file_size = 0
    try:
        async with aiofiles.open(file_path, "wb") as out_file:
            while content := await file.read(1024 * 1024):  # 1MB chunks
                file_size += len(content)
                if file_size > MAX_UPLOAD_SIZE_BYTES:
                    raise HTTPException(
                        status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                        detail=f"Uploaded file exceeds maximum allowed size ({MAX_UPLOAD_SIZE_BYTES // (1024 * 1024)} MB).",
                    )
                await out_file.write(content)
    except HTTPException:
        if os.path.exists(file_path):
            os.remove(file_path)
        raise
    except Exception as e:
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save uploaded file: {str(e)}",
        )

    clean_file_type = ext.replace(".", "")
    if clean_file_type == "xls":
        clean_file_type = "xlsx"

    # 4. Create initial Report record
    report = models.Report(
        project_id=project_id,
        filename=unique_filename,
        original_filename=original_filename,
        file_type=clean_file_type,
        file_size=file_size,
        parsed_status="processing",
        parsed_count=0,
        uploaded_by=current_user.id,
    )
    db.add(report)
    db.commit()
    db.refresh(report)

    # 5. Execute parsing based on format
    parsed_vulns = []
    parse_error = None
    try:
        if ext == ".csv":
            parsed_vulns = parse_csv(file_path)
        elif ext in (".xlsx", ".xls"):
            parsed_vulns = parse_xlsx(file_path)
        elif ext == ".pdf":
            parsed_vulns = parse_pdf(file_path)
        elif ext == ".docx":
            parsed_vulns = parse_docx(file_path)

        # 6. Auto-create Vulnerability records from parsed data
        created_count = 0
        for v_data in parsed_vulns:
            # Calculate risk score if absent
            risk = v_data.get("risk_score")
            if not risk or risk == 0.0:
                risk = calculate_risk_score(
                    severity=v_data.get("severity", "medium"),
                    likelihood=v_data.get("likelihood", "Medium"),
                    impact=v_data.get("impact", "Medium"),
                )

            vulnerability = models.Vulnerability(
                project_id=project_id,
                title=v_data.get("title", "Untitled Vulnerability"),
                description=v_data.get("description"),
                severity=v_data.get("severity", "medium"),
                cvss_score=v_data.get("cvss_score", 0.0),
                cvss_vector=v_data.get("cvss_vector"),
                status=v_data.get("status", "open"),
                category=v_data.get("category"),
                affected_asset=v_data.get("affected_asset") or project.name,
                affected_url=v_data.get("affected_url"),
                attack_vector=v_data.get("attack_vector", "Network"),
                impact=v_data.get("impact", "Medium"),
                likelihood=v_data.get("likelihood", "Medium"),
                risk_score=risk,
                owasp_category=v_data.get("owasp_category"),
                cve_id=v_data.get("cve_id"),
                reporter=v_data.get("reporter") or current_user.username,
                evidence_path=file_path,
                remediation_advice=v_data.get("remediation_advice"),
            )
            db.add(vulnerability)
            created_count += 1

        report.parsed_status = "completed"
        report.parsed_count = created_count
        db.commit()
        db.refresh(report)

    except Exception as e:
        parse_error = str(e)
        report.parsed_status = "failed"
        report.parse_errors = parse_error
        db.commit()
        db.refresh(report)

    log_activity(
        db=db,
        user_id=current_user.id,
        action="UPLOAD_REPORT",
        entity_type="report",
        entity_id=report.id,
        details=f"Uploaded report '{original_filename}'. Parsed {report.parsed_count} vulnerabilities into project '{project.name}'",
    )

    return report


@router.get("", response_model=List[schemas.ReportResponse])
def get_reports(
    project_id: Optional[int] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """List uploaded assessment reports."""
    query = db.query(models.Report)
    if project_id:
        query = query.filter(models.Report.project_id == project_id)

    reports = query.order_by(models.Report.upload_date.desc()).offset(skip).limit(limit).all()
    return reports


@router.get("/{report_id}", response_model=schemas.ReportResponse)
def get_report(
    report_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Get details of a specific report upload."""
    report = db.query(models.Report).filter(models.Report.id == report_id).first()
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Report with ID {report_id} not found",
        )
    return report
