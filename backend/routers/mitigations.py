from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

import models
import schemas
from auth import get_current_user, log_activity
from database import get_db

router = APIRouter(prefix="/api/mitigations", tags=["Mitigations"])


@router.get("", response_model=List[schemas.MitigationResponse])
def get_mitigations(
    vulnerability_id: Optional[int] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    assignee: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """List mitigations with optional filters by vulnerability, status, and assignee."""
    query = db.query(models.Mitigation)

    if vulnerability_id:
        query = query.filter(models.Mitigation.vulnerability_id == vulnerability_id)
    if status_filter:
        query = query.filter(models.Mitigation.status == status_filter.lower())
    if assignee:
        query = query.filter(models.Mitigation.assignee.ilike(f"%{assignee}%"))

    mitigations = query.order_by(models.Mitigation.created_at.desc()).offset(skip).limit(limit).all()
    return mitigations


@router.post("", response_model=schemas.MitigationResponse, status_code=status.HTTP_201_CREATED)
def create_mitigation(
    mitigation_in: schemas.MitigationCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Create a new remediation / mitigation task for a vulnerability."""
    vuln = db.query(models.Vulnerability).filter(models.Vulnerability.id == mitigation_in.vulnerability_id).first()
    if not vuln:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Vulnerability with ID {mitigation_in.vulnerability_id} not found",
        )

    mitigation_data = mitigation_in.model_dump()
    if mitigation_data.get("status") == "in_progress" and not mitigation_data.get("started_at"):
        mitigation_data["started_at"] = datetime.utcnow()

    mitigation = models.Mitigation(**mitigation_data)
    db.add(mitigation)

    # If mitigation is started and vuln was open, transition vuln to in_progress
    if mitigation.status == "in_progress" and vuln.status == "open":
        vuln.status = "in_progress"

    db.commit()
    db.refresh(mitigation)

    log_activity(
        db=db,
        user_id=current_user.id,
        action="CREATE_MITIGATION",
        entity_type="mitigation",
        entity_id=mitigation.id,
        details=f"Created mitigation '{mitigation.title}' for vulnerability '{vuln.title}'",
    )

    return mitigation


@router.get("/{mitigation_id}", response_model=schemas.MitigationResponse)
def get_mitigation(
    mitigation_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Get details of a mitigation task."""
    mitigation = db.query(models.Mitigation).filter(models.Mitigation.id == mitigation_id).first()
    if not mitigation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Mitigation with ID {mitigation_id} not found",
        )
    return mitigation


@router.put("/{mitigation_id}", response_model=schemas.MitigationResponse)
def update_mitigation(
    mitigation_id: int,
    mitigation_update: schemas.MitigationUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Update mitigation task and automatically synchronize the parent vulnerability status."""
    mitigation = db.query(models.Mitigation).filter(models.Mitigation.id == mitigation_id).first()
    if not mitigation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Mitigation with ID {mitigation_id} not found",
        )

    update_data = mitigation_update.model_dump(exclude_unset=True)

    # Automatically set timestamps based on status progression
    new_status = update_data.get("status", mitigation.status)
    if new_status == "in_progress":
        if not mitigation.started_at and "started_at" not in update_data:
            update_data["started_at"] = datetime.utcnow()
    elif new_status in ("done", "verified"):
        if not mitigation.completed_at and "completed_at" not in update_data:
            update_data["completed_at"] = datetime.utcnow()
        if "completion_percentage" not in update_data and mitigation.completion_percentage < 100:
            update_data["completion_percentage"] = 100

    for field, value in update_data.items():
        setattr(mitigation, field, value)

    # Sync vulnerability status
    vuln = db.query(models.Vulnerability).filter(models.Vulnerability.id == mitigation.vulnerability_id).first()
    if vuln:
        all_vuln_mitigations = db.query(models.Mitigation).filter(
            models.Mitigation.vulnerability_id == vuln.id
        ).all()

        if mitigation.status in ("done", "verified"):
            # If all other mitigations are also done/verified, mark vuln as mitigated
            all_done = all(
                (m.status in ("done", "verified") or m.id == mitigation.id)
                for m in all_vuln_mitigations
            )
            if all_done:
                vuln.status = "mitigated"
        elif mitigation.status == "in_progress":
            if vuln.status == "open":
                vuln.status = "in_progress"

    db.commit()
    db.refresh(mitigation)

    log_activity(
        db=db,
        user_id=current_user.id,
        action="UPDATE_MITIGATION",
        entity_type="mitigation",
        entity_id=mitigation.id,
        details=f"Updated mitigation '{mitigation.title}' to status '{mitigation.status}' ({mitigation.completion_percentage}%)",
    )

    return mitigation


@router.delete("/{mitigation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_mitigation(
    mitigation_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Delete a mitigation task."""
    mitigation = db.query(models.Mitigation).filter(models.Mitigation.id == mitigation_id).first()
    if not mitigation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Mitigation with ID {mitigation_id} not found",
        )

    title = mitigation.title
    db.delete(mitigation)
    db.commit()

    log_activity(
        db=db,
        user_id=current_user.id,
        action="DELETE_MITIGATION",
        entity_type="mitigation",
        entity_id=mitigation_id,
        details=f"Deleted mitigation '{title}' (ID: {mitigation_id})",
    )

    return None
