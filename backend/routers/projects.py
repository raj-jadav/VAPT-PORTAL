from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

import models
import schemas
from auth import get_current_user, log_activity
from database import get_db
from services.risk_scorer import calculate_project_risk_index

router = APIRouter(prefix="/api/projects", tags=["Projects"])


def _compute_project_stats(project: models.Project) -> schemas.ProjectSeverityStats:
    """Helper to compute vulnerability counts by severity and status for a project."""
    vulns = project.vulnerabilities or []
    crit = 0
    high = 0
    med = 0
    low = 0
    info = 0
    mitigated = 0
    open_vulns = 0

    for v in vulns:
        sev = (v.severity or "medium").lower()
        stat = (v.status or "open").lower()

        if sev == "critical":
            crit += 1
        elif sev == "high":
            high += 1
        elif sev == "medium":
            med += 1
        elif sev == "low":
            low += 1
        elif sev in ("informational", "info"):
            info += 1

        if stat == "mitigated":
            mitigated += 1
        elif stat in ("open", "in_progress"):
            open_vulns += 1

    return schemas.ProjectSeverityStats(
        critical=crit,
        high=high,
        medium=med,
        low=low,
        informational=info,
        total=len(vulns),
        mitigated=mitigated,
        open_vulns=open_vulns,
    )


@router.get("", response_model=List[schemas.ProjectResponse])
def get_projects(
    status_filter: Optional[str] = Query(None, alias="status"),
    search: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """List all projects with calculated severity and status stats."""
    query = db.query(models.Project)

    if status_filter:
        query = query.filter(models.Project.status == status_filter.lower())

    if search:
        search_pattern = f"%{search}%"
        query = query.filter(
            (models.Project.name.ilike(search_pattern))
            | (models.Project.client_name.ilike(search_pattern))
            | (models.Project.description.ilike(search_pattern))
        )

    projects = query.order_by(models.Project.created_at.desc()).offset(skip).limit(limit).all()

    result = []
    for proj in projects:
        proj_dict = schemas.ProjectResponse.model_validate(proj)
        proj_dict.stats = _compute_project_stats(proj)
        result.append(proj_dict)

    return result


@router.post("", response_model=schemas.ProjectResponse, status_code=status.HTTP_201_CREATED)
def create_project(
    project_in: schemas.ProjectCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Create a new security assessment project."""
    new_project = models.Project(
        name=project_in.name,
        description=project_in.description,
        client_name=project_in.client_name,
        start_date=project_in.start_date,
        end_date=project_in.end_date,
        status=project_in.status or "active",
        scope=project_in.scope,
        methodology=project_in.methodology or "OWASP Top 10",
        created_by=current_user.id,
    )
    db.add(new_project)
    db.commit()
    db.refresh(new_project)

    log_activity(
        db=db,
        user_id=current_user.id,
        action="CREATE_PROJECT",
        entity_type="project",
        entity_id=new_project.id,
        details=f"Created project '{new_project.name}' for client '{new_project.client_name}'",
    )

    resp = schemas.ProjectResponse.model_validate(new_project)
    resp.stats = schemas.ProjectSeverityStats()
    return resp


@router.get("/{project_id}", response_model=schemas.ProjectDetailResponse)
def get_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Get project details including vulnerabilities and computed risk index."""
    project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with ID {project_id} not found",
        )

    stats = _compute_project_stats(project)
    risk_idx = calculate_project_risk_index(project.vulnerabilities)

    resp = schemas.ProjectDetailResponse.model_validate(project)
    resp.stats = stats
    resp.risk_index = risk_idx
    resp.vulnerabilities = [schemas.VulnerabilityResponse.model_validate(v) for v in project.vulnerabilities]
    return resp


@router.put("/{project_id}", response_model=schemas.ProjectResponse)
def update_project(
    project_id: int,
    project_update: schemas.ProjectUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Update project details."""
    project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with ID {project_id} not found",
        )

    update_data = project_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(project, field, value)

    db.commit()
    db.refresh(project)

    log_activity(
        db=db,
        user_id=current_user.id,
        action="UPDATE_PROJECT",
        entity_type="project",
        entity_id=project.id,
        details=f"Updated project '{project.name}'",
    )

    resp = schemas.ProjectResponse.model_validate(project)
    resp.stats = _compute_project_stats(project)
    return resp


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Delete a project and associated vulnerabilities, mitigations, and reports."""
    project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with ID {project_id} not found",
        )

    project_name = project.name
    db.delete(project)
    db.commit()

    log_activity(
        db=db,
        user_id=current_user.id,
        action="DELETE_PROJECT",
        entity_type="project",
        entity_id=project_id,
        details=f"Deleted project '{project_name}' (ID: {project_id})",
    )

    return None
