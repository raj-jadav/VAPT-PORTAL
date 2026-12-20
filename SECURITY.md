# Security Policy

## Supported Versions

Security fixes and hardening updates are applied to the latest `main` branch release:

| Version | Supported |
| --- | --- |
| `1.0.x` (`main`) | Yes |
| `< 1.0.0` | No |

---

## Reporting a Vulnerability

If you discover a security vulnerability in **VAPT Portal**, please report it responsibly rather than opening a public GitHub issue with exploit details.

### How to Report

1. Use **GitHub Private Vulnerability Reporting** (Security tab → *Report a vulnerability*) if enabled on this repository, **or**
2. Contact the maintainer privately via the security contact email listed in the repository profile.

Please include:
- A clear description of the vulnerability and affected file/endpoint (e.g., `backend/routers/reports.py`).
- Step-by-step reproduction instructions or a minimal proof-of-concept.
- Potential security impact and any suggested remediation.

### Response & Disclosure Timeline

- **Acknowledgment:** Within **72 hours** of receipt.
- **Triage & Assessment:** Within **7 days**, including severity assessment (CVSS v3.1).
- **Remediation & Coordinated Disclosure:** Patches will be prioritized based on severity and disclosed responsibly once a fix is available.

---

## Operational Security Notice

- Always set a unique, high-entropy `SECRET_KEY` in `.env` before deploying outside localhost.
- Keep `SEED_DEMO_DATA=false` in non-development environments.
- Restrict `ALLOWED_ORIGINS` to trusted frontend origins.
- Use this portal strictly for managing authorized security assessments.
