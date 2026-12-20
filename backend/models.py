from datetime import datetime
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Float,
    Boolean,
    DateTime,
    ForeignKey,
)
from sqlalchemy.orm import relationship
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(50), default="pentester", nullable=False)  # admin, pentester, client, auditor
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)

    # Relationships
    projects = relationship("Project", back_populates="creator", cascade="all, delete-orphan")
    activities = relationship("Activity", back_populates="user")
    reports = relationship("Report", back_populates="uploader")


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False, index=True)
    description = Column(Text, nullable=True)
    client_name = Column(String(150), nullable=False, index=True)
    start_date = Column(DateTime, nullable=True)
    end_date = Column(DateTime, nullable=True)
    status = Column(String(50), default="active", nullable=False, index=True)  # active, completed, archived
    scope = Column(Text, nullable=True)
    methodology = Column(String(100), nullable=True)  # OWASP Top 10, NIST SP 800-115, PTES, SANS Top 25
    created_by = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    creator = relationship("User", back_populates="projects")
    vulnerabilities = relationship("Vulnerability", back_populates="project", cascade="all, delete-orphan")
    reports = relationship("Report", back_populates="project", cascade="all, delete-orphan")


class Vulnerability(Base):
    __tablename__ = "vulnerabilities"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=True)
    severity = Column(String(50), nullable=False, default="medium", index=True)  # critical, high, medium, low, informational
    cvss_score = Column(Float, default=0.0, nullable=True)
    cvss_vector = Column(String(150), nullable=True)
    status = Column(String(50), default="open", nullable=False, index=True)  # open, in_progress, mitigated, accepted, false_positive
    category = Column(String(100), nullable=True, index=True)
    affected_asset = Column(String(255), nullable=True)
    affected_url = Column(String(500), nullable=True)
    attack_vector = Column(String(100), nullable=True)
    impact = Column(String(100), nullable=True)
    likelihood = Column(String(100), nullable=True)
    risk_score = Column(Float, default=0.0, nullable=True)
    owasp_category = Column(String(150), nullable=True, index=True)
    cve_id = Column(String(50), nullable=True, index=True)
    discovered_date = Column(DateTime, default=datetime.utcnow, nullable=False)
    reporter = Column(String(100), nullable=True)
    evidence_path = Column(String(500), nullable=True)
    remediation_advice = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    project = relationship("Project", back_populates="vulnerabilities")
    mitigations = relationship("Mitigation", back_populates="vulnerability", cascade="all, delete-orphan")
    evidences = relationship("Evidence", back_populates="vulnerability", cascade="all, delete-orphan")


class Mitigation(Base):
    __tablename__ = "mitigations"

    id = Column(Integer, primary_key=True, index=True)
    vulnerability_id = Column(Integer, ForeignKey("vulnerabilities.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    assignee = Column(String(100), nullable=True, index=True)
    due_date = Column(DateTime, nullable=True)
    status = Column(String(50), default="todo", nullable=False, index=True)  # todo, in_progress, done, verified
    priority = Column(String(50), default="medium", nullable=False)  # critical, high, medium, low
    notes = Column(Text, nullable=True)
    completion_percentage = Column(Integer, default=0, nullable=False)
    started_at = Column(DateTime, nullable=True)
    completed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    vulnerability = relationship("Vulnerability", back_populates="mitigations")


class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    filename = Column(String(255), nullable=False)
    original_filename = Column(String(255), nullable=False)
    file_type = Column(String(50), nullable=False)  # pdf, docx, csv, xlsx
    file_size = Column(Integer, nullable=True)
    upload_date = Column(DateTime, default=datetime.utcnow, nullable=False)
    parsed_status = Column(String(50), default="pending", nullable=False)  # pending, completed, failed
    parsed_count = Column(Integer, default=0, nullable=False)
    parse_errors = Column(Text, nullable=True)
    uploaded_by = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    # Relationships
    project = relationship("Project", back_populates="reports")
    uploader = relationship("User", back_populates="reports")


class Evidence(Base):
    __tablename__ = "evidences"

    id = Column(Integer, primary_key=True, index=True)
    vulnerability_id = Column(Integer, ForeignKey("vulnerabilities.id", ondelete="CASCADE"), nullable=False, index=True)
    filename = Column(String(255), nullable=False)
    original_filename = Column(String(255), nullable=False)
    file_type = Column(String(50), nullable=False)
    upload_date = Column(DateTime, default=datetime.utcnow, nullable=False)
    description = Column(Text, nullable=True)

    # Relationships
    vulnerability = relationship("Vulnerability", back_populates="evidences")


class Activity(Base):
    __tablename__ = "activities"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    action = Column(String(100), nullable=False)  # CREATE_PROJECT, UPDATE_VULN, etc.
    entity_type = Column(String(50), nullable=False)  # project, vulnerability, mitigation, report
    entity_id = Column(Integer, nullable=True)
    details = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    user = relationship("User", back_populates="activities")
