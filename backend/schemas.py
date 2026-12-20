from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, EmailStr, Field, ConfigDict


# ==========================================
# AUTH / USER SCHEMAS
# ==========================================

class UserBase(BaseModel):
    username: str
    email: EmailStr
    role: str = "pentester"


class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str
    role: Optional[str] = "pentester"


class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    role: Optional[str] = None
    is_active: Optional[bool] = None
    password: Optional[str] = None


class UserLogin(BaseModel):
    username: str
    password: str


class UserResponse(UserBase):
    id: int
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


class TokenData(BaseModel):
    username: Optional[str] = None
    user_id: Optional[int] = None
    role: Optional[str] = None


# ==========================================
# EVIDENCE SCHEMAS
# ==========================================

class EvidenceBase(BaseModel):
    filename: str
    original_filename: str
    file_type: str
    description: Optional[str] = None


class EvidenceCreate(EvidenceBase):
    vulnerability_id: int


class EvidenceResponse(EvidenceBase):
    id: int
    vulnerability_id: int
    upload_date: datetime

    model_config = ConfigDict(from_attributes=True)


# ==========================================
# MITIGATION SCHEMAS
# ==========================================

class MitigationBase(BaseModel):
    title: str
    description: Optional[str] = None
    assignee: Optional[str] = None
    due_date: Optional[datetime] = None
    status: str = "todo"  # todo, in_progress, done, verified
    priority: str = "medium"  # critical, high, medium, low
    notes: Optional[str] = None
    completion_percentage: int = 0


class MitigationCreate(MitigationBase):
    vulnerability_id: int


class MitigationUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    assignee: Optional[str] = None
    due_date: Optional[datetime] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    notes: Optional[str] = None
    completion_percentage: Optional[int] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None


class MitigationResponse(MitigationBase):
    id: int
    vulnerability_id: int
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ==========================================
# VULNERABILITY SCHEMAS
# ==========================================

class VulnerabilityBase(BaseModel):
    title: str
    description: Optional[str] = None
    severity: str = "medium"  # critical, high, medium, low, informational
    cvss_score: Optional[float] = 0.0
    cvss_vector: Optional[str] = None
    status: str = "open"  # open, in_progress, mitigated, accepted, false_positive
    category: Optional[str] = None
    affected_asset: Optional[str] = None
    affected_url: Optional[str] = None
    attack_vector: Optional[str] = None
    impact: Optional[str] = "Medium"
    likelihood: Optional[str] = "Medium"
    risk_score: Optional[float] = 0.0
    owasp_category: Optional[str] = None
    cve_id: Optional[str] = None
    discovered_date: Optional[datetime] = None
    reporter: Optional[str] = None
    evidence_path: Optional[str] = None
    remediation_advice: Optional[str] = None


class VulnerabilityCreate(VulnerabilityBase):
    project_id: int


class VulnerabilityUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    severity: Optional[str] = None
    cvss_score: Optional[float] = None
    cvss_vector: Optional[str] = None
    status: Optional[str] = None
    category: Optional[str] = None
    affected_asset: Optional[str] = None
    affected_url: Optional[str] = None
    attack_vector: Optional[str] = None
    impact: Optional[str] = None
    likelihood: Optional[str] = None
    risk_score: Optional[float] = None
    owasp_category: Optional[str] = None
    cve_id: Optional[str] = None
    reporter: Optional[str] = None
    evidence_path: Optional[str] = None
    remediation_advice: Optional[str] = None


class VulnerabilityResponse(VulnerabilityBase):
    id: int
    project_id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class VulnerabilityDetailResponse(VulnerabilityResponse):
    mitigations: List[MitigationResponse] = []
    evidences: List[EvidenceResponse] = []

    model_config = ConfigDict(from_attributes=True)


# ==========================================
# PROJECT SCHEMAS
# ==========================================

class ProjectBase(BaseModel):
    name: str
    description: Optional[str] = None
    client_name: str
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    status: str = "active"  # active, completed, archived
    scope: Optional[str] = None
    methodology: Optional[str] = "OWASP Top 10"


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    client_name: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    status: Optional[str] = None
    scope: Optional[str] = None
    methodology: Optional[str] = None


class ProjectSeverityStats(BaseModel):
    critical: int = 0
    high: int = 0
    medium: int = 0
    low: int = 0
    informational: int = 0
    total: int = 0
    mitigated: int = 0
    open_vulns: int = 0


class ProjectResponse(ProjectBase):
    id: int
    created_by: Optional[int] = None
    created_at: datetime
    stats: Optional[ProjectSeverityStats] = None

    model_config = ConfigDict(from_attributes=True)


class ProjectDetailResponse(ProjectResponse):
    risk_index: float = 0.0
    vulnerabilities: List[VulnerabilityResponse] = []

    model_config = ConfigDict(from_attributes=True)


# ==========================================
# REPORT SCHEMAS
# ==========================================

class ReportBase(BaseModel):
    project_id: int
    filename: str
    original_filename: str
    file_type: str


class ReportCreate(ReportBase):
    file_size: Optional[int] = None


class ReportResponse(ReportBase):
    id: int
    file_size: Optional[int] = None
    upload_date: datetime
    parsed_status: str
    parsed_count: int
    parse_errors: Optional[str] = None
    uploaded_by: Optional[int] = None

    model_config = ConfigDict(from_attributes=True)


# ==========================================
# ACTIVITY SCHEMAS
# ==========================================

class ActivityResponse(BaseModel):
    id: int
    user_id: Optional[int] = None
    username: Optional[str] = None
    action: str
    entity_type: str
    entity_id: Optional[int] = None
    details: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ==========================================
# STATS & ANALYTICS SCHEMAS
# ==========================================

class SeverityStat(BaseModel):
    severity: str
    count: int


class StatusStat(BaseModel):
    status: str
    count: int


class DashboardStatsResponse(BaseModel):
    total_projects: int
    total_vulnerabilities: int
    open_vulns: int
    mitigated_vulns: int
    critical_count: int
    high_count: int
    medium_count: int
    low_count: int
    info_count: int
    risk_score_avg: float
    recent_activity: List[ActivityResponse] = []


class HeatmapCell(BaseModel):
    likelihood: int  # 1 to 5
    impact: int  # 1 to 5
    count: int
    risk_level: str  # Critical, High, Medium, Low, Informational


class RiskHeatmapResponse(BaseModel):
    matrix: List[HeatmapCell]
    total_count: int


class TrendItem(BaseModel):
    date: str
    count: int
    critical: int = 0
    high: int = 0
    medium: int = 0
    low: int = 0


class SeverityTrendItem(BaseModel):
    month: str  # e.g. "2024-01"
    critical: int = 0
    high: int = 0
    medium: int = 0
    low: int = 0
    informational: int = 0


class MitigationVelocityItem(BaseModel):
    severity: str
    avg_days_to_mitigate: float
    total_mitigated: int


class TopCategoryItem(BaseModel):
    category: str
    count: int
    percentage: float


class ComplianceItem(BaseModel):
    category_id: str
    category_name: str
    vulnerabilities_found: int
    status: str  # "Non-Compliant", "Needs Review", "Compliant"


class RiskScoreHistoryItem(BaseModel):
    project_id: int
    project_name: str
    risk_score: float
    date: str
