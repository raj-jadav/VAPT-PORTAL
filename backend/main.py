import os
from datetime import datetime, timedelta

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import models
from database import engine, SessionLocal, Base
from auth import get_password_hash
from routers import (
    auth,
    projects,
    vulnerabilities,
    mitigations,
    reports,
    dashboard,
    analytics,
)

# Initialize database tables
Base.metadata.create_all(bind=engine)

# Ensure uploads directory exists
UPLOAD_DIR = os.getenv("UPLOAD_DIR", "./uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

app = FastAPI(
    title="VAPT Portal Management API",
    description="Vulnerability Assessment & Penetration Testing Management Backend",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS configuration loaded from environment (no wildcard with credentials)
raw_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
origins = [o.strip() for o in raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

# Note: Uploaded artifacts are stored in UPLOAD_DIR and intentionally not exposed via unauthenticated static mount.

# Include Routers
app.include_router(auth.router)
app.include_router(projects.router)
app.include_router(vulnerabilities.router)
app.include_router(mitigations.router)
app.include_router(reports.router)
app.include_router(dashboard.router)
app.include_router(analytics.router)


@app.get("/health", tags=["Health"])
def health_check():
    """Health check endpoint accessible without authentication."""
    return {
        "status": "healthy",
        "service": "VAPT Management Portal API",
        "version": "1.0.0",
        "timestamp": datetime.utcnow().isoformat(),
    }


def seed_demo_data():
    """Seed optional demo VAPT data when SEED_DEMO_DATA=true and credentials are provided via env."""
    if os.getenv("SEED_DEMO_DATA", "false").lower() != "true":
        return

    demo_username = os.getenv("DEMO_ADMIN_USERNAME", "admin")
    demo_email = os.getenv("DEMO_ADMIN_EMAIL", "admin@example.com")
    demo_password = os.getenv("DEMO_ADMIN_PASSWORD", "").strip()
    if not demo_password:
        print("[SEED SKIPPED] SEED_DEMO_DATA=true requires DEMO_ADMIN_PASSWORD to be set in environment.")
        return

    db = SessionLocal()
    try:
        # 1. Seed Admin User
        admin_user = db.query(models.User).filter(models.User.username == demo_username).first()
        if not admin_user:
            admin_user = models.User(
                username=demo_username,
                email=demo_email,
                hashed_password=get_password_hash(demo_password),
                role="admin",
                is_active=True,
                created_at=datetime.utcnow() - timedelta(days=60),
            )
            db.add(admin_user)
            db.commit()
            db.refresh(admin_user)
            print(f"Seeded demo admin account: {demo_username}")

        # 2. Seed Projects if none exist
        existing_projects = db.query(models.Project).count()
        if existing_projects == 0:
            now = datetime.utcnow()

            project_1 = models.Project(
                name="Banking Core Web Application VAPT",
                description="Comprehensive Web Application Penetration Testing of the flagship Core Banking & Payment Portal, focusing on financial transactions, account isolation, and authentication security.",
                client_name="FinTech Global Inc.",
                start_date=now - timedelta(days=45),
                end_date=now - timedelta(days=15),
                status="active",
                scope="https://api.fintechglobal.com, https://portal.fintechglobal.com, 192.168.10.0/24",
                methodology="OWASP Top 10",
                created_by=admin_user.id,
                created_at=now - timedelta(days=45),
            )

            project_2 = models.Project(
                name="Cloud Infrastructure & API Penetration Test",
                description="Blackbox & Greybox assessment of AWS Kubernetes Cluster (EKS), Microservices REST APIs, and external perimeter attack surface.",
                client_name="HealthTech Innovations",
                start_date=now - timedelta(days=20),
                end_date=now + timedelta(days=10),
                status="active",
                scope="AWS EKS Cluster, *.healthtech.io, Internal VPC 10.100.0.0/16",
                methodology="NIST SP 800-115",
                created_by=admin_user.id,
                created_at=now - timedelta(days=20),
            )

            db.add_all([project_1, project_2])
            db.commit()
            db.refresh(project_1)
            db.refresh(project_2)
            print(f"Seeded projects: {project_1.name}, {project_2.name}")

            # 3. Seed 10 Realistic Vulnerabilities
            vuln_data = [
                {
                    "project_id": project_1.id,
                    "title": "SQL Injection in Authentication Endpoint",
                    "description": "The login API endpoint `/api/v1/auth/login` is vulnerable to boolean-based and time-based blind SQL Injection via the `username` parameter. An unauthenticated attacker can dump the entire database including password hashes and session tokens.",
                    "severity": "critical",
                    "cvss_score": 9.8,
                    "cvss_vector": "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H",
                    "status": "open",
                    "category": "Injection",
                    "affected_asset": "Core Auth Microservice",
                    "affected_url": "https://api.fintechglobal.com/api/v1/auth/login",
                    "attack_vector": "Network",
                    "impact": "Very High",
                    "likelihood": "Very High",
                    "risk_score": 9.8,
                    "owasp_category": "A03:2021-Injection",
                    "cve_id": "CVE-2023-38606",
                    "remediation_advice": "Use parameterized queries / prepared statements (e.g. SQLAlchemy ORM parameterized filters) across all database queries. Never concatenate untrusted user input directly into SQL strings.",
                    "reporter": "admin",
                    "discovered_date": now - timedelta(days=25),
                },
                {
                    "project_id": project_2.id,
                    "title": "Remote Code Execution via Insecure Deserialization",
                    "description": "The analytics queue listener accepts serialized Java / Python payload objects from untrusted remote endpoints without integrity verification, leading to arbitrary code execution on the host container.",
                    "severity": "critical",
                    "cvss_score": 9.8,
                    "cvss_vector": "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H",
                    "status": "open",
                    "category": "Insecure Deserialization",
                    "affected_asset": "Worker EKS Pod (analytics-worker)",
                    "affected_url": "https://worker.healthtech.io/internal/queue",
                    "attack_vector": "Network",
                    "impact": "Very High",
                    "likelihood": "High",
                    "risk_score": 9.6,
                    "owasp_category": "A08:2021-Software and Data Integrity Failures",
                    "cve_id": "CVE-2023-46604",
                    "remediation_advice": "Do not accept serialized objects from untrusted sources. Migrate to safe serialization formats such as JSON or Protocol Buffers with strict schema validation.",
                    "reporter": "admin",
                    "discovered_date": now - timedelta(days=18),
                },
                {
                    "project_id": project_1.id,
                    "title": "Broken Object Level Authorization (BOLA) in User Profile API",
                    "description": "By manipulating the `account_id` URL path parameter in `/api/v1/users/{account_id}/statement`, authenticated users can view complete financial statements and PII belonging to other banking customers without permission.",
                    "severity": "high",
                    "cvss_score": 8.5,
                    "cvss_vector": "CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:N",
                    "status": "in_progress",
                    "category": "Broken Access Control",
                    "affected_asset": "Customer Account Gateway",
                    "affected_url": "https://api.fintechglobal.com/api/v1/users/48291/statement",
                    "attack_vector": "Network",
                    "impact": "High",
                    "likelihood": "High",
                    "risk_score": 8.5,
                    "owasp_category": "A01:2021-Broken Access Control",
                    "cve_id": "CVE-2024-21413",
                    "remediation_advice": "Implement server-side ownership verification. Verify that the authenticated session identity strictly owns the requested resource before granting access.",
                    "reporter": "admin",
                    "discovered_date": now - timedelta(days=22),
                },
                {
                    "project_id": project_1.id,
                    "title": "Stored Cross-Site Scripting (XSS) in Comments Module",
                    "description": "User comments on dispute tickets fail to sanitize `<script>` and `<img>` HTML event handlers. Malicious payloads execute inside the administrator's browser session upon review.",
                    "severity": "high",
                    "cvss_score": 7.2,
                    "cvss_vector": "CVSS:3.1/AV:N/AC:L/PR:L/UI:R/S:C/C:L/I:L/A:N",
                    "status": "open",
                    "category": "Cross-Site Scripting",
                    "affected_asset": "Dispute Management Portal",
                    "affected_url": "https://portal.fintechglobal.com/tickets/comments",
                    "attack_vector": "Network",
                    "impact": "High",
                    "likelihood": "Medium",
                    "risk_score": 7.4,
                    "owasp_category": "A03:2021-Injection",
                    "cve_id": "CVE-2023-43770",
                    "remediation_advice": "Apply strict contextual output encoding and implement DOMPurify / Bleach for user-generated content. Enforce a strong Content Security Policy (CSP).",
                    "reporter": "admin",
                    "discovered_date": now - timedelta(days=20),
                },
                {
                    "project_id": project_2.id,
                    "title": "Server-Side Request Forgery (SSRF) in Webhook Handler",
                    "description": "The webhook dispatcher accepts arbitrary target URLs and performs HTTP POST requests directly from the internal cluster network, permitting access to the AWS EC2 Instance Metadata Service (IMDSv1 at 169.254.169.254).",
                    "severity": "high",
                    "cvss_score": 8.6,
                    "cvss_vector": "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:N/A:N",
                    "status": "open",
                    "category": "SSRF",
                    "affected_asset": "Notification Service",
                    "affected_url": "https://api.healthtech.io/v1/webhooks/test",
                    "attack_vector": "Network",
                    "impact": "High",
                    "likelihood": "High",
                    "risk_score": 8.6,
                    "owasp_category": "A10:2021-Server-Side Request Forgery",
                    "cve_id": "CVE-2023-27163",
                    "remediation_advice": "Enforce strict URL allow-listing, block private/loopback RFC 1918 and link-local IP addresses, and enforce AWS IMDSv2 requiring token headers.",
                    "reporter": "admin",
                    "discovered_date": now - timedelta(days=12),
                },
                {
                    "project_id": project_1.id,
                    "title": "Hardcoded API Secret Keys in Client JavaScript Bundle",
                    "description": "Third-party payment gateway secret credentials and staging AWS S3 access keys were discovered hardcoded within minified JavaScript bundle files (`main.34ab9c.js`).",
                    "severity": "medium",
                    "cvss_score": 6.5,
                    "cvss_vector": "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N",
                    "status": "mitigated",
                    "category": "Information Disclosure",
                    "affected_asset": "Frontend Web App",
                    "affected_url": "https://portal.fintechglobal.com/static/js/main.34ab9c.js",
                    "attack_vector": "Network",
                    "impact": "Medium",
                    "likelihood": "Medium",
                    "risk_score": 6.2,
                    "owasp_category": "A07:2021-Identification and Authentication Failures",
                    "cve_id": "CVE-2023-32315",
                    "remediation_advice": "Immediately revoke and rotate the exposed secrets. Move all sensitive secret processing to backend server proxies.",
                    "reporter": "admin",
                    "discovered_date": now - timedelta(days=35),
                },
                {
                    "project_id": project_2.id,
                    "title": "Weak SSL/TLS Cipher Suites Supported (SWEET32)",
                    "description": "The load balancer supports legacy 3DES cipher suites (TLS_RSA_WITH_3DES_EDE_CBC_SHA) vulnerable to collision attacks (SWEET32 birthday attack against 64-bit block ciphers).",
                    "severity": "medium",
                    "cvss_score": 5.3,
                    "cvss_vector": "CVSS:3.1/AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:N/A:N",
                    "status": "mitigated",
                    "category": "Cryptographic Failures",
                    "affected_asset": "AWS ALB Load Balancer",
                    "affected_url": "https://api.healthtech.io:443",
                    "attack_vector": "Network",
                    "impact": "Medium",
                    "likelihood": "Low",
                    "risk_score": 5.0,
                    "owasp_category": "A02:2021-Cryptographic Failures",
                    "cve_id": "CVE-2016-2183",
                    "remediation_advice": "Disable TLS 1.0, 1.1, and all 64-bit block ciphers. Enforce modern TLS 1.2 and TLS 1.3 with AES-GCM or ChaCha20-Poly1305 cipher suites.",
                    "reporter": "admin",
                    "discovered_date": now - timedelta(days=19),
                },
                {
                    "project_id": project_1.id,
                    "title": "Missing Rate Limiting on Password Reset Endpoint",
                    "description": "The endpoint `/api/v1/auth/forgot-password` does not restrict the number of requests per IP or target account, allowing automated SMS/Email flooding and brute-force attacks.",
                    "severity": "medium",
                    "cvss_score": 5.3,
                    "cvss_vector": "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:L/A:L",
                    "status": "in_progress",
                    "category": "Insecure Design",
                    "affected_asset": "Password Recovery API",
                    "affected_url": "https://api.fintechglobal.com/api/v1/auth/forgot-password",
                    "attack_vector": "Network",
                    "impact": "Medium",
                    "likelihood": "Medium",
                    "risk_score": 5.3,
                    "owasp_category": "A04:2021-Insecure Design",
                    "cve_id": "CVE-2022-29072",
                    "remediation_advice": "Implement IP and account-based rate limiting (e.g. max 5 requests per 15 minutes) with CAPTCHA challenges upon repeated failed attempts.",
                    "reporter": "admin",
                    "discovered_date": now - timedelta(days=14),
                },
                {
                    "project_id": project_1.id,
                    "title": "Missing HTTP Security Headers (HSTS, CSP, X-Frame-Options)",
                    "description": "Web servers fail to return Content-Security-Policy, Strict-Transport-Security (HSTS), and X-Content-Type-Options headers, leaving browsers susceptible to downgrade and clickjacking attacks.",
                    "severity": "low",
                    "cvss_score": 3.7,
                    "cvss_vector": "CVSS:3.1/AV:N/AC:H/PR:N/UI:R/S:U/C:L/I:N/A:N",
                    "status": "open",
                    "category": "Security Misconfiguration",
                    "affected_asset": "Web Application Front-end",
                    "affected_url": "https://portal.fintechglobal.com/",
                    "attack_vector": "Network",
                    "impact": "Low",
                    "likelihood": "Medium",
                    "risk_score": 3.5,
                    "owasp_category": "A05:2021-Security Misconfiguration",
                    "cve_id": None,
                    "remediation_advice": "Configure web server (Nginx/Cloudflare) to send HSTS (max-age=31536000; includeSubDomains), X-Frame-Options: DENY, and X-Content-Type-Options: nosniff headers.",
                    "reporter": "admin",
                    "discovered_date": now - timedelta(days=28),
                },
                {
                    "project_id": project_2.id,
                    "title": "Verbose Server Banner and Technology Stack Disclosure",
                    "description": "HTTP response headers contain detailed software versions (`Server: nginx/1.18.0`, `X-Powered-By: Express/4.17.1`), facilitating targeted reconnaissance for known vulnerabilities.",
                    "severity": "informational",
                    "cvss_score": 0.0,
                    "cvss_vector": "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:N",
                    "status": "open",
                    "category": "Security Misconfiguration",
                    "affected_asset": "API Gateway Ingress",
                    "affected_url": "https://api.healthtech.io/",
                    "attack_vector": "Network",
                    "impact": "Informational",
                    "likelihood": "Low",
                    "risk_score": 0.5,
                    "owasp_category": "A05:2021-Security Misconfiguration",
                    "cve_id": None,
                    "remediation_advice": "Disable server tokens (`server_tokens off;` in Nginx) and remove the `X-Powered-By` header in application middleware.",
                    "reporter": "admin",
                    "discovered_date": now - timedelta(days=15),
                },
            ]

            created_vulns = []
            for v_item in vuln_data:
                v = models.Vulnerability(**v_item)
                db.add(v)
                created_vulns.append(v)
            db.commit()

            # Refresh to get IDs
            for v in created_vulns:
                db.refresh(v)

            # 4. Seed Mitigations for some vulnerabilities
            mitigations = [
                models.Mitigation(
                    vulnerability_id=created_vulns[2].id,  # BOLA
                    title="Implement User Context Authorization Check",
                    description="Update the user profile controller to compare JWT subject claim directly with target account ID.",
                    assignee="DevSecOps Lead (Alice)",
                    due_date=now + timedelta(days=3),
                    status="in_progress",
                    priority="high",
                    notes="Patch is undergoing QA staging verification.",
                    completion_percentage=75,
                    started_at=now - timedelta(days=5),
                ),
                models.Mitigation(
                    vulnerability_id=created_vulns[5].id,  # Hardcoded keys
                    title="Rotate Payment Gateway Secrets & Invalidate Old Keys",
                    description="Revoked exposed API credentials in Stripe dashboard and replaced with environment variables.",
                    assignee="Security Engineer (Bob)",
                    due_date=now - timedelta(days=10),
                    status="verified",
                    priority="high",
                    notes="Revocation verified and confirmed inactive via audit logs.",
                    completion_percentage=100,
                    started_at=now - timedelta(days=34),
                    completed_at=now - timedelta(days=32),
                ),
                models.Mitigation(
                    vulnerability_id=created_vulns[6].id,  # SWEET32 SSL
                    title="Update AWS ALB Security Policy to TLS 1.3 / ELBSecurityPolicy-TLS13-1-2-2021-06",
                    description="Replaced obsolete cipher configuration with modern TLS 1.3 security policy on AWS ALB.",
                    assignee="Cloud Ops (Charlie)",
                    due_date=now - timedelta(days=5),
                    status="done",
                    priority="medium",
                    notes="Applied via Terraform and tested with testssl.sh.",
                    completion_percentage=100,
                    started_at=now - timedelta(days=15),
                    completed_at=now - timedelta(days=14),
                ),
                models.Mitigation(
                    vulnerability_id=created_vulns[0].id,  # SQLi
                    title="Implement Parameterized Queries in Auth Controller",
                    description="Refactor Raw SQL queries to SQLAlchemy bound parameters and activate input validation schemas.",
                    assignee="Backend Architect (Dave)",
                    due_date=now + timedelta(days=2),
                    status="in_progress",
                    priority="critical",
                    notes="Refactoring completed in branch `hotfix/sqli-auth`; pending integration test approval.",
                    completion_percentage=60,
                    started_at=now - timedelta(days=3),
                ),
            ]
            db.add_all(mitigations)
            db.commit()

            # 5. Seed Activity Logs
            activities = [
                models.Activity(
                    user_id=admin_user.id,
                    action="SEED_SYSTEM",
                    entity_type="system",
                    entity_id=None,
                    details="VAPT portal initialized with demo projects and vulnerability catalog.",
                    created_at=now - timedelta(days=45),
                ),
                models.Activity(
                    user_id=admin_user.id,
                    action="CREATE_PROJECT",
                    entity_type="project",
                    entity_id=project_1.id,
                    details=f"Created project '{project_1.name}'",
                    created_at=now - timedelta(days=45),
                ),
                models.Activity(
                    user_id=admin_user.id,
                    action="CREATE_VULNERABILITY",
                    entity_type="vulnerability",
                    entity_id=created_vulns[0].id,
                    details="Identified Critical SQL Injection in Authentication Endpoint",
                    created_at=now - timedelta(days=25),
                ),
                models.Activity(
                    user_id=admin_user.id,
                    action="UPDATE_MITIGATION",
                    entity_type="mitigation",
                    entity_id=1,
                    details="Updated mitigation 'Implement User Context Authorization Check' to 75% complete",
                    created_at=now - timedelta(days=1),
                ),
            ]
            db.add_all(activities)
            db.commit()
            print("Successfully seeded demo vulnerabilities, mitigations, and activities.")

    except Exception as e:
        db.rollback()
        print(f"Error seeding demo data: {e}")
    finally:
        db.close()


@app.on_event("startup")
def on_startup():
    """Run startup database creation and demo seed."""
    Base.metadata.create_all(bind=engine)
    seed_demo_data()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
