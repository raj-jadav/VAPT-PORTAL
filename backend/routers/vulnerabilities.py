from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func

import models
import schemas
from auth import get_current_user, log_activity
from database import get_db
from services.report_parser import calculate_risk_score, map_cvss_to_severity
from services.risk_scorer import calculate_cvss_base_score

router = APIRouter(prefix="/api/vulnerabilities", tags=["Vulnerabilities"])


# ==========================================
# STATS ROUTES (MUST BE BEFORE /{id})
# ==========================================

@router.get("/stats/by-severity", response_model=List[schemas.SeverityStat])
def get_vulnerabilities_by_severity(
    project_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Get vulnerability counts grouped by severity level."""
    query = db.query(models.Vulnerability.severity, func.count(models.Vulnerability.id))
    if project_id:
        query = query.filter(models.Vulnerability.project_id == project_id)

    counts = query.group_by(models.Vulnerability.severity).all()
    count_dict = {sev.lower(): cnt for sev, cnt in counts if sev}

    standard_severities = ["critical", "high", "medium", "low", "informational"]
    result = []
    for sev in standard_severities:
        # Match info or informational
        cnt = count_dict.get(sev, 0)
        if sev == "informational":
            cnt += count_dict.get("info", 0)
        result.append(schemas.SeverityStat(severity=sev, count=cnt))

    return result


@router.get("/stats/by-status", response_model=List[schemas.StatusStat])
def get_vulnerabilities_by_status(
    project_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Get vulnerability counts grouped by status."""
    query = db.query(models.Vulnerability.status, func.count(models.Vulnerability.id))
    if project_id:
        query = query.filter(models.Vulnerability.project_id == project_id)

    counts = query.group_by(models.Vulnerability.status).all()
    count_dict = {stat.lower(): cnt for stat, cnt in counts if stat}

    standard_statuses = ["open", "in_progress", "mitigated", "accepted", "false_positive"]
    result = []
    for stat in standard_statuses:
        result.append(schemas.StatusStat(status=stat, count=count_dict.get(stat, 0)))

    return result


# ==========================================
# CRUD ROUTES
# ==========================================

@router.get("", response_model=List[schemas.VulnerabilityResponse])
def get_vulnerabilities(
    project_id: Optional[int] = Query(None),
    severity: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    category: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """List vulnerabilities with optional filters for project, severity, status, and search."""
    query = db.query(models.Vulnerability)

    if project_id:
        query = query.filter(models.Vulnerability.project_id == project_id)
    if severity:
        query = query.filter(models.Vulnerability.severity == severity.lower())
    if status_filter:
        query = query.filter(models.Vulnerability.status == status_filter.lower())
    if category:
        query = query.filter(models.Vulnerability.category.ilike(f"%{category}%"))
    if search:
        search_pattern = f"%{search}%"
        query = query.filter(
            (models.Vulnerability.title.ilike(search_pattern))
            | (models.Vulnerability.description.ilike(search_pattern))
            | (models.Vulnerability.cve_id.ilike(search_pattern))
            | (models.Vulnerability.affected_asset.ilike(search_pattern))
        )

    vulns = query.order_by(models.Vulnerability.created_at.desc()).offset(skip).limit(limit).all()
    return vulns


@router.post("", response_model=schemas.VulnerabilityResponse, status_code=status.HTTP_201_CREATED)
def create_vulnerability(
    vuln_in: schemas.VulnerabilityCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Create a new vulnerability finding."""
    # Ensure project exists
    project = db.query(models.Project).filter(models.Project.id == vuln_in.project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with ID {vuln_in.project_id} not found",
        )

    # Compute CVSS score if vector provided and score is 0
    cvss_score = vuln_in.cvss_score or 0.0
    if vuln_in.cvss_vector and cvss_score == 0.0:
        cvss_score = calculate_cvss_base_score(vuln_in.cvss_vector)

    # If severity not set, infer from CVSS
    severity = (vuln_in.severity or "medium").lower()
    if cvss_score > 0.0 and severity in ("", "medium"):
        inferred = map_cvss_to_severity(cvss_score)
        if inferred:
            severity = inferred

    # Calculate risk score if not provided
    risk_score = vuln_in.risk_score
    if not risk_score or risk_score == 0.0:
        risk_score = calculate_risk_score(
            severity=severity,
            likelihood=vuln_in.likelihood or "Medium",
            impact=vuln_in.impact or "Medium",
        )

    vuln_data = vuln_in.model_dump()
    vuln_data["severity"] = severity
    vuln_data["cvss_score"] = cvss_score
    vuln_data["risk_score"] = risk_score
    if not vuln_data.get("reporter"):
        vuln_data["reporter"] = current_user.username

    vulnerability = models.Vulnerability(**vuln_data)
    db.add(vulnerability)
    db.commit()
    db.refresh(vulnerability)

    log_activity(
        db=db,
        user_id=current_user.id,
        action="CREATE_VULNERABILITY",
        entity_type="vulnerability",
        entity_id=vulnerability.id,
        details=f"Created {vulnerability.severity.upper()} vulnerability '{vulnerability.title}' in project '{project.name}'",
    )

    return vulnerability


@router.get("/{vulnerability_id}", response_model=schemas.VulnerabilityDetailResponse)
def get_vulnerability(
    vulnerability_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Get full details of a vulnerability including mitigations and evidence artifacts."""
    vuln = db.query(models.Vulnerability).filter(models.Vulnerability.id == vulnerability_id).first()
    if not vuln:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Vulnerability with ID {vulnerability_id} not found",
        )

    return vuln


@router.put("/{vulnerability_id}", response_model=schemas.VulnerabilityResponse)
def update_vulnerability(
    vulnerability_id: int,
    vuln_update: schemas.VulnerabilityUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Update an existing vulnerability finding."""
    vuln = db.query(models.Vulnerability).filter(models.Vulnerability.id == vulnerability_id).first()
    if not vuln:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Vulnerability with ID {vulnerability_id} not found",
        )

    update_data = vuln_update.model_dump(exclude_unset=True)

    # Recalculate CVSS if vector updated
    if "cvss_vector" in update_data and ("cvss_score" not in update_data or not update_data["cvss_score"]):
        update_data["cvss_score"] = calculate_cvss_base_score(update_data["cvss_vector"])

    for field, value in update_data.items():
        setattr(vuln, field, value)

    # Recalculate risk score if severity/likelihood/impact updated
    if any(k in update_data for k in ("severity", "likelihood", "impact")):
        vuln.risk_score = calculate_risk_score(
            severity=vuln.severity,
            likelihood=vuln.likelihood or "Medium",
            impact=vuln.impact or "Medium",
        )

    db.commit()
    db.refresh(vuln)

    log_activity(
        db=db,
        user_id=current_user.id,
        action="UPDATE_VULNERABILITY",
        entity_type="vulnerability",
        entity_id=vuln.id,
        details=f"Updated vulnerability '{vuln.title}'",
    )

    return vuln


@router.delete("/{vulnerability_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_vulnerability(
    vulnerability_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Delete a vulnerability and its associated mitigations and evidence."""
    vuln = db.query(models.Vulnerability).filter(models.Vulnerability.id == vulnerability_id).first()
    if not vuln:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Vulnerability with ID {vulnerability_id} not found",
        )

    title = vuln.title
    db.delete(vuln)
    db.commit()

    log_activity(
        db=db,
        user_id=current_user.id,
        action="DELETE_VULNERABILITY",
        entity_type="vulnerability",
        entity_id=vulnerability_id,
        details=f"Deleted vulnerability '{title}' (ID: {vulnerability_id})",
    )

    return None
