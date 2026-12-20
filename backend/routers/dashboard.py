from datetime import datetime, timedelta
from typing import List, Dict, Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

import models
import schemas
from auth import get_current_user
from database import get_db

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


def _map_qualitative_to_num(val: Any) -> int:
    """Map string or numeric likelihood/impact to 1-5 scale."""
    if val is None:
        return 3
    str_val = str(val).strip().lower()
    mapping = {
        "1": 1,
        "very low": 1,
        "informational": 1,
        "2": 2,
        "low": 2,
        "3": 3,
        "medium": 3,
        "moderate": 3,
        "4": 4,
        "high": 4,
        "5": 5,
        "very high": 5,
        "critical": 5,
    }
    return mapping.get(str_val, 3)


def _get_cell_risk_level(likelihood: int, impact: int) -> str:
    """Determine qualitative risk rating from 5x5 product."""
    product = likelihood * impact
    if product >= 18:
        return "Critical"
    elif product >= 12:
        return "High"
    elif product >= 6:
        return "Medium"
    elif product >= 3:
        return "Low"
    else:
        return "Informational"


@router.get("/stats", response_model=schemas.DashboardStatsResponse)
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Retrieve overarching dashboard key metrics and recent system activities."""
    total_projects = db.query(models.Project).count()
    vulns = db.query(models.Vulnerability).all()

    total_vulns = len(vulns)
    open_vulns = 0
    mitigated_vulns = 0
    crit_cnt = 0
    high_cnt = 0
    med_cnt = 0
    low_cnt = 0
    info_cnt = 0
    risk_sum = 0.0
    risk_rated_count = 0

    for v in vulns:
        sev = (v.severity or "medium").lower()
        stat = (v.status or "open").lower()

        if stat in ("open", "in_progress"):
            open_vulns += 1
        elif stat == "mitigated":
            mitigated_vulns += 1

        if sev == "critical":
            crit_cnt += 1
        elif sev == "high":
            high_cnt += 1
        elif sev == "medium":
            med_cnt += 1
        elif sev == "low":
            low_cnt += 1
        elif sev in ("informational", "info"):
            info_cnt += 1

        if v.risk_score and v.risk_score > 0:
            risk_sum += v.risk_score
            risk_rated_count += 1

    risk_score_avg = round(risk_sum / risk_rated_count, 1) if risk_rated_count > 0 else 0.0

    # Fetch recent activities
    activities = (
        db.query(models.Activity)
        .order_by(models.Activity.created_at.desc())
        .limit(10)
        .all()
    )

    recent_acts = []
    for act in activities:
        username = act.user.username if act.user else "System"
        recent_acts.append(
            schemas.ActivityResponse(
                id=act.id,
                user_id=act.user_id,
                username=username,
                action=act.action,
                entity_type=act.entity_type,
                entity_id=act.entity_id,
                details=act.details,
                created_at=act.created_at,
            )
        )

    return schemas.DashboardStatsResponse(
        total_projects=total_projects,
        total_vulnerabilities=total_vulns,
        open_vulns=open_vulns,
        mitigated_vulns=mitigated_vulns,
        critical_count=crit_cnt,
        high_count=high_cnt,
        medium_count=med_cnt,
        low_count=low_cnt,
        info_count=info_cnt,
        risk_score_avg=risk_score_avg,
        recent_activity=recent_acts,
    )


@router.get("/risk-heatmap", response_model=schemas.RiskHeatmapResponse)
def get_risk_heatmap(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Generate 5x5 Likelihood vs Impact risk matrix counts."""
    vulns = db.query(models.Vulnerability).all()

    # Initialize 5x5 grid counts
    grid: Dict[tuple, int] = {(l, i): 0 for l in range(1, 6) for i in range(1, 6)}

    for v in vulns:
        l_num = _map_qualitative_to_num(v.likelihood)
        i_num = _map_qualitative_to_num(v.impact)
        # If severity is critical and impact/likelihood defaulted to medium, nudge for realistic distribution
        if (v.severity or "").lower() == "critical" and l_num == 3 and i_num == 3:
            l_num, i_num = 4, 5
        elif (v.severity or "").lower() == "high" and l_num == 3 and i_num == 3:
            l_num, i_num = 4, 4

        grid[(l_num, i_num)] = grid.get((l_num, i_num), 0) + 1

    cells = []
    for likelihood in range(1, 6):
        for impact in range(1, 6):
            cnt = grid.get((likelihood, impact), 0)
            level = _get_cell_risk_level(likelihood, impact)
            cells.append(
                schemas.HeatmapCell(
                    likelihood=likelihood,
                    impact=impact,
                    count=cnt,
                    risk_level=level,
                )
            )

    return schemas.RiskHeatmapResponse(matrix=cells, total_count=len(vulns))


@router.get("/trend", response_model=List[schemas.TrendItem])
def get_vulnerability_trend(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Retrieve day-by-day vulnerability counts over the past 30 days."""
    now = datetime.utcnow()
    thirty_days_ago = now - timedelta(days=29)

    vulns = (
        db.query(models.Vulnerability)
        .filter(models.Vulnerability.created_at >= thirty_days_ago)
        .all()
    )

    # Bucket by date string "YYYY-MM-DD"
    buckets: Dict[str, Dict[str, int]] = {}
    for day_offset in range(30):
        d = thirty_days_ago + timedelta(days=day_offset)
        d_str = d.strftime("%Y-%m-%d")
        buckets[d_str] = {"total": 0, "critical": 0, "high": 0, "medium": 0, "low": 0}

    for v in vulns:
        if v.created_at:
            d_str = v.created_at.strftime("%Y-%m-%d")
            if d_str in buckets:
                sev = (v.severity or "medium").lower()
                buckets[d_str]["total"] += 1
                if sev in buckets[d_str]:
                    buckets[d_str][sev] += 1

    result = []
    for date_str, counts in sorted(buckets.items()):
        result.append(
            schemas.TrendItem(
                date=date_str,
                count=counts["total"],
                critical=counts["critical"],
                high=counts["high"],
                medium=counts["medium"],
                low=counts["low"],
            )
        )

    return result
