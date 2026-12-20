import math
from datetime import datetime
from typing import Any, Dict, List, Optional


def calculate_cvss_base_score(vector_string: str) -> float:
    """
    Calculate CVSS v3.1 / v3.0 Base Score from a vector string.
    Example: CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H
    """
    if not vector_string:
        return 0.0

    # Parse metrics from vector
    parts = vector_string.replace("/", "/").split("/")
    metrics: Dict[str, str] = {}
    for part in parts:
        if ":" in part:
            k, v = part.split(":", 1)
            metrics[k.strip().upper()] = v.strip().upper()

    av_val = {"N": 0.85, "A": 0.62, "L": 0.55, "P": 0.20}
    ac_val = {"L": 0.77, "H": 0.44}
    ui_val = {"N": 0.85, "R": 0.62}
    c_val = {"H": 0.56, "L": 0.22, "N": 0.0}
    i_val = {"H": 0.56, "L": 0.22, "N": 0.0}
    a_val = {"H": 0.56, "L": 0.22, "N": 0.0}

    scope = metrics.get("S", "U")
    is_scope_changed = scope == "C"

    # Privileges Required depends on Scope
    pr_key = metrics.get("PR", "N")
    if is_scope_changed:
        pr_map = {"N": 0.85, "L": 0.68, "H": 0.50}
    else:
        pr_map = {"N": 0.85, "L": 0.62, "H": 0.27}
    pr = pr_map.get(pr_key, 0.85)

    av = av_val.get(metrics.get("AV", "N"), 0.85)
    ac = ac_val.get(metrics.get("AC", "L"), 0.77)
    ui = ui_val.get(metrics.get("UI", "N"), 0.85)

    c = c_val.get(metrics.get("C", "N"), 0.0)
    i = i_val.get(metrics.get("I", "N"), 0.0)
    a = a_val.get(metrics.get("A", "N"), 0.0)

    # Calculate ISS (Impact Sub Score)
    iss = 1.0 - ((1.0 - c) * (1.0 - i) * (1.0 - a))
    if iss <= 0:
        return 0.0

    if not is_scope_changed:
        impact = 6.42 * iss
    else:
        impact = 7.52 * (iss - 0.029) - 3.25 * ((iss - 0.02) ** 15)

    exploitability = 8.22 * av * ac * pr * ui

    if impact <= 0:
        return 0.0

    if not is_scope_changed:
        raw_score = min(impact + exploitability, 10.0)
    else:
        raw_score = min(1.08 * (impact + exploitability), 10.0)

    # CVSS 3.1 Roundup function
    def round_up(val: float) -> float:
        int_val = round(val * 100000)
        if int_val % 10000 == 0:
            return int_val / 100000.0
        return (math.floor(int_val / 10000) + 1) / 10.0

    score = round_up(raw_score)
    return max(0.0, min(10.0, round(score, 1)))


def calculate_risk_priority_score(vuln: Any) -> float:
    """
    Calculates an operational risk priority score (0.0 to 100.0)
    considering CVSS score, severity, status, and aging.
    """
    severity = getattr(vuln, "severity", "medium").lower() if hasattr(vuln, "severity") else "medium"
    status = getattr(vuln, "status", "open").lower() if hasattr(vuln, "status") else "open"
    cvss = float(getattr(vuln, "cvss_score", 0.0) or 0.0)
    discovered_date = getattr(vuln, "discovered_date", None)

    # If already mitigated or false positive, priority is minimal
    if status in ("mitigated", "false_positive"):
        return 0.0

    severity_weight = {
        "critical": 95.0,
        "high": 80.0,
        "medium": 55.0,
        "low": 25.0,
        "informational": 5.0,
    }.get(severity, 50.0)

    # CVSS weight factor (0 to 100)
    cvss_weight = (cvss / 10.0) * 100.0 if cvss > 0 else severity_weight

    # Base operational score is blend of severity & CVSS
    base_priority = (severity_weight * 0.5) + (cvss_weight * 0.5)

    # Age adjustment
    age_boost = 0.0
    if discovered_date:
        days_open = (datetime.utcnow() - discovered_date).days
        if days_open > 90:
            age_boost = 10.0
        elif days_open > 60:
            age_boost = 7.0
        elif days_open > 30:
            age_boost = 4.0
        elif days_open > 14:
            age_boost = 2.0

    # In-progress items have slightly higher operational focus
    status_factor = 1.05 if status == "in_progress" else 1.0

    final_score = (base_priority + age_boost) * status_factor
    return max(0.0, min(100.0, round(final_score, 1)))


def get_risk_rating(score: float) -> str:
    """
    Convert a numeric 0-10 CVSS / Risk score to a qualitative rating.
    """
    if score >= 9.0:
        return "Critical"
    elif score >= 7.0:
        return "High"
    elif score >= 4.0:
        return "Medium"
    elif score > 0.0:
        return "Low"
    else:
        return "Informational"


def calculate_project_risk_index(vulnerabilities: List[Any]) -> float:
    """
    Calculates overall project security risk index (0.0 to 100.0).
    Weighted by severity and CVSS scores of active (open/in_progress) vulnerabilities.
    """
    if not vulnerabilities:
        return 0.0

    active_vulns = [v for v in vulnerabilities if getattr(v, "status", "open").lower() in ("open", "in_progress")]
    if not active_vulns:
        return 0.0

    severity_weights = {
        "critical": 25.0,
        "high": 15.0,
        "medium": 6.0,
        "low": 1.5,
        "informational": 0.2,
    }

    raw_sum = 0.0
    for v in active_vulns:
        sev = getattr(v, "severity", "medium").lower()
        cvss = float(getattr(v, "cvss_score", 0.0) or 0.0)
        weight = severity_weights.get(sev, 5.0)
        # Factor in CVSS if available
        cvss_multiplier = (cvss / 10.0) if cvss > 0 else (weight / 25.0)
        raw_sum += weight * (0.7 + (0.3 * cvss_multiplier))

    # Normalize to 0 - 100 scale using asymptotic function
    # Score grows towards 100 as vulnerabilities accumulate
    risk_index = 100.0 * (1.0 - math.exp(-raw_sum / 50.0))
    return round(min(100.0, max(0.0, risk_index)), 1)
