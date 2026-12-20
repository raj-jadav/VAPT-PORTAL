import os
import re
import csv
from typing import List, Dict, Any, Optional


def map_cvss_to_severity(cvss_score: float) -> str:
    """Map numeric CVSS score to standard severity string."""
    try:
        score = float(cvss_score)
    except (ValueError, TypeError):
        return "medium"

    if score >= 9.0:
        return "critical"
    elif score >= 7.0:
        return "high"
    elif score >= 4.0:
        return "medium"
    elif score > 0.0:
        return "low"
    else:
        return "informational"


def calculate_risk_score(severity: str = "medium", likelihood: str = "Medium", impact: str = "Medium") -> float:
    """
    Calculate risk score (0.0 to 10.0) based on severity, likelihood, and impact.
    """
    sev_map = {
        "critical": 9.5,
        "high": 7.5,
        "medium": 5.0,
        "low": 2.5,
        "informational": 0.5,
        "info": 0.5,
    }

    scale_map = {
        "very high": 5,
        "critical": 5,
        "5": 5,
        "high": 4,
        "4": 4,
        "medium": 3,
        "moderate": 3,
        "3": 3,
        "low": 2,
        "2": 2,
        "very low": 1,
        "informational": 1,
        "1": 1,
    }

    like_val = scale_map.get(str(likelihood).strip().lower(), 3)
    imp_val = scale_map.get(str(impact).strip().lower(), 3)
    matrix_score = (like_val * imp_val) / 25.0 * 10.0

    sev_score = sev_map.get(str(severity).strip().lower(), 5.0)

    # 60% matrix calculation + 40% severity weight
    final_score = (matrix_score * 0.6) + (sev_score * 0.4)
    return round(min(10.0, max(0.0, final_score)), 1)


def _normalize_key(key: str) -> str:
    """Normalize string key by lowercasing and removing non-alphanumeric characters."""
    return re.sub(r"[^a-z0-9]", "", key.lower().strip())


def _extract_canonical_fields(raw_dict: Dict[str, Any]) -> Dict[str, Any]:
    """Map arbitrary column names from raw row dict to canonical vulnerability fields."""
    normalized = {_normalize_key(k): v for k, v in raw_dict.items() if k is not None and v is not None}

    def get_val(*aliases: str) -> Optional[str]:
        for alias in aliases:
            norm_alias = _normalize_key(alias)
            if norm_alias in normalized and str(normalized[norm_alias]).strip():
                return str(normalized[norm_alias]).strip()
        return None

    title = get_val("title", "vulnerability", "vulnerabilitytitle", "finding", "name", "vulnerabilityname", "issue")
    if not title:
        title = "Untitled Vulnerability"

    severity_raw = get_val("severity", "risklevel", "risk", "level", "severitylevel") or "medium"
    severity_clean = severity_raw.strip().lower()
    if severity_clean in ("crit", "critical"):
        severity = "critical"
    elif severity_clean in ("high", "hi"):
        severity = "high"
    elif severity_clean in ("med", "medium", "moderate"):
        severity = "medium"
    elif severity_clean in ("low", "lo"):
        severity = "low"
    elif severity_clean in ("info", "informational", "note"):
        severity = "informational"
    else:
        severity = "medium"

    cvss_str = get_val("cvssscore", "cvss", "basescore", "score", "cvssv3", "cvssv3score")
    cvss_score = 0.0
    if cvss_str:
        try:
            cvss_score = float(re.findall(r"\d+\.?\d*", cvss_str)[0])
        except (IndexError, ValueError):
            cvss_score = 0.0

    if cvss_score == 0.0:
        cvss_defaults = {"critical": 9.5, "high": 7.5, "medium": 5.0, "low": 2.5, "informational": 0.0}
        cvss_score = cvss_defaults.get(severity, 5.0)

    description = get_val("description", "desc", "details", "summary", "overview", "issuebackground") or "No description provided."
    remediation_advice = get_val("remediationadvice", "remediation", "solution", "recommendation", "mitigation", "fix") or "Apply standard vendor security patches and input validation."
    affected_asset = get_val("affectedasset", "asset", "host", "target", "server", "ip") or "Primary Target Asset"
    affected_url = get_val("affectedurl", "url", "endpoint", "path", "uri")
    category = get_val("category", "type", "vulntype", "vulnerabilitytype", "class") or "General Security"
    owasp_category = get_val("owaspcategory", "owasp", "owasptop10")
    cve_id = get_val("cveid", "cve", "cvenumber")
    attack_vector = get_val("attackvector", "vector") or "Network"
    impact = get_val("impact", "businessimpact") or "Medium"
    likelihood = get_val("likelihood", "exploitability") or "Medium"
    status_raw = get_val("status", "vulnstatus", "state") or "open"

    # Status normalization
    status_norm = status_raw.strip().lower()
    if status_norm in ("open", "in_progress", "mitigated", "accepted", "false_positive"):
        status = status_norm
    elif status_norm in ("closed", "resolved", "fixed", "done"):
        status = "mitigated"
    elif status_norm in ("ongoing", "wip", "investigating"):
        status = "in_progress"
    else:
        status = "open"

    risk_score = calculate_risk_score(severity, likelihood, impact)

    return {
        "title": title,
        "description": description,
        "severity": severity,
        "cvss_score": cvss_score,
        "cvss_vector": get_val("cvssvector", "vectorstring"),
        "status": status,
        "category": category,
        "affected_asset": affected_asset,
        "affected_url": affected_url,
        "attack_vector": attack_vector,
        "impact": impact,
        "likelihood": likelihood,
        "risk_score": risk_score,
        "owasp_category": owasp_category,
        "cve_id": cve_id,
        "remediation_advice": remediation_advice,
        "reporter": get_val("reporter", "tester", "auditor") or "VAPT Scanner",
    }


def parse_csv(file_path: str) -> List[Dict[str, Any]]:
    """Parse CSV report file and return list of vulnerability dicts."""
    results = []
    encodings = ["utf-8-sig", "utf-8", "latin-1", "cp1252"]

    for enc in encodings:
        try:
            with open(file_path, mode="r", encoding=enc) as f:
                reader = csv.DictReader(f)
                if not reader.fieldnames:
                    continue
                for row in reader:
                    # Skip empty row
                    if not any(str(v).strip() for v in row.values() if v is not None):
                        continue
                    canonical = _extract_canonical_fields(row)
                    results.append(canonical)
            break
        except UnicodeDecodeError:
            continue
        except Exception as e:
            print(f"Error parsing CSV with {enc}: {e}")
            break

    return results


def parse_xlsx(file_path: str) -> List[Dict[str, Any]]:
    """Parse Excel report file (.xlsx / .xls) and return list of vulnerability dicts."""
    results = []
    try:
        import openpyxl

        wb = openpyxl.load_workbook(file_path, data_only=True)
        sheet = wb.active
        if not sheet:
            return results

        rows = list(sheet.iter_rows(values_only=True))
        if len(rows) < 2:
            return results

        headers = [str(cell).strip() if cell is not None else f"col_{idx}" for idx, cell in enumerate(rows[0])]

        for row_vals in rows[1:]:
            if not any(v is not None and str(v).strip() for v in row_vals):
                continue
            row_dict = {}
            for idx, val in enumerate(row_vals):
                if idx < len(headers):
                    row_dict[headers[idx]] = str(val).strip() if val is not None else ""
            canonical = _extract_canonical_fields(row_dict)
            results.append(canonical)

    except Exception as e:
        # Fallback to pandas if openpyxl encountered issues
        try:
            import pandas as pd
            df = pd.read_excel(file_path)
            for _, row in df.iterrows():
                row_dict = row.to_dict()
                canonical = _extract_canonical_fields(row_dict)
                results.append(canonical)
        except Exception as pe:
            print(f"Failed to parse Excel file: {e}, pandas fallback error: {pe}")

    return results


def parse_pdf(file_path: str) -> List[Dict[str, Any]]:
    """
    Parse PDF penetration test report using pdfplumber.
    Extracts structured findings, tables, and patterns (CVEs, severity, descriptions).
    """
    results: List[Dict[str, Any]] = []
    try:
        import pdfplumber

        full_text = ""
        table_rows: List[Dict[str, Any]] = []

        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                text = page.extract_text()
                if text:
                    full_text += text + "\n\n"

                # Extract table data if present
                tables = page.extract_tables()
                for table in tables:
                    if len(table) >= 2:
                        headers = [str(c).strip() if c else f"col_{i}" for i, c in enumerate(table[0])]
                        for row in table[1:]:
                            if any(c for c in row if c and str(c).strip()):
                                row_dict = {headers[i]: str(row[i]).strip() if i < len(row) and row[i] else "" for i in range(len(headers))}
                                table_rows.append(row_dict)

        # Check if table rows contained vulnerability findings
        if table_rows:
            for row in table_rows:
                # If row looks like a vulnerability finding
                norm_keys = "".join(_normalize_key(k) for k in row.keys())
                if any(kw in norm_keys for kw in ("vuln", "finding", "severity", "title", "cve")):
                    canonical = _extract_canonical_fields(row)
                    if canonical.get("title") and canonical["title"] != "Untitled Vulnerability":
                        results.append(canonical)

        # If tables didn't yield vulnerabilities or yielded very few, parse unstructured text blocks
        if len(results) == 0 and full_text:
            # Pattern matching for sections:
            # Finding X: Title OR [Critical|High|Medium|Low] Title
            sections = re.split(
                r"(?:\n+(?:Finding|Vulnerability|Issue)\s*(?:#|\d+)?[:\s\-]+|\n+(?=[A-Z0-9\.\-\s]+(?:\s*-\s*|\s*:\s*)(?:Critical|High|Medium|Low|Informational)))",
                full_text,
                flags=re.IGNORECASE,
            )

            for section in sections:
                clean_sec = section.strip()
                if len(clean_sec) < 30:
                    continue

                lines = clean_sec.split("\n")
                first_line = lines[0].strip()

                # Extract title
                title = re.sub(r"^(?:Finding|Vulnerability|Issue)\s*\d*[:\-\s]*", "", first_line, flags=re.IGNORECASE).strip()
                if not title or len(title) < 5:
                    title = first_line[:100]

                # Extract severity
                sev_match = re.search(r"\b(Critical|High|Medium|Low|Informational)\b", clean_sec, re.IGNORECASE)
                severity = sev_match.group(1).lower() if sev_match else "medium"

                # Extract CVE
                cve_match = re.search(r"(CVE-\d{4}-\d{4,7})", clean_sec, re.IGNORECASE)
                cve_id = cve_match.group(1).upper() if cve_match else None

                # Extract CVSS
                cvss_match = re.search(r"CVSS(?:\s*v3(?:\.\d)?)?(?:\s*Base)?(?:\s*Score)?[:\s]+(\d+\.?\d*)", clean_sec, re.IGNORECASE)
                cvss_score = float(cvss_match.group(1)) if cvss_match else 0.0

                # Extract affected URL or asset
                url_match = re.search(r"(?:Affected\s+URL|Endpoint|URL|Target)[:\s]+(https?://[^\s]+|[a-zA-Z0-9\.\_\-]+:[0-9]+|/[^\s]+)", clean_sec, re.IGNORECASE)
                affected_url = url_match.group(1) if url_match else None

                # Extract description and remediation
                desc_match = re.search(r"(?:Description|Details|Overview)[:\s]+([\s\S]+?)(?=(?:Remediation|Solution|Recommendation|Impact|Severity|Affected|CVE|\Z))", clean_sec, re.IGNORECASE)
                description = desc_match.group(1).strip() if desc_match else clean_sec[:400]

                rem_match = re.search(r"(?:Remediation|Solution|Recommendation|Mitigation)[:\s]+([\s\S]+?)(?=(?:Description|Impact|Severity|Affected|CVE|\Z))", clean_sec, re.IGNORECASE)
                remediation = rem_match.group(1).strip() if rem_match else "Follow industry best practices and apply vendor updates."

                owasp_match = re.search(r"(A\d{2}:2021-[A-Za-z\s]+)", clean_sec, re.IGNORECASE)
                owasp_cat = owasp_match.group(1) if owasp_match else None

                raw_dict = {
                    "title": title,
                    "description": description,
                    "severity": severity,
                    "cvss_score": cvss_score,
                    "affected_url": affected_url,
                    "remediation": remediation,
                    "cve": cve_id,
                    "owasp": owasp_cat,
                }
                canonical = _extract_canonical_fields(raw_dict)
                results.append(canonical)

    except Exception as e:
        print(f"Error parsing PDF file: {e}")

    return results


def parse_docx(file_path: str) -> List[Dict[str, Any]]:
    """
    Parse DOCX vulnerability assessment report.
    Extracts findings from tables and headed document sections.
    """
    results: List[Dict[str, Any]] = []
    try:
        import docx

        doc = docx.Document(file_path)

        # 1. Parse tables
        for table in doc.tables:
            table_dict: Dict[str, str] = {}
            for row in table.rows:
                cells = [c.text.strip() for c in row.cells]
                if len(cells) >= 2:
                    k, v = cells[0], cells[1]
                    if k and v:
                        table_dict[k] = v

            if len(table_dict) >= 2:
                norm_keys = "".join(_normalize_key(k) for k in table_dict.keys())
                if any(kw in norm_keys for kw in ("vuln", "title", "finding", "severity", "issue")):
                    canonical = _extract_canonical_fields(table_dict)
                    if canonical["title"] != "Untitled Vulnerability":
                        results.append(canonical)

        # 2. Parse headings and paragraphs if no tables found or in addition
        if len(results) == 0:
            current_title = ""
            current_lines = []

            for para in doc.paragraphs:
                text = para.text.strip()
                if not text:
                    continue

                if para.style.name.startswith("Heading") or (len(text) < 120 and any(text.lower().startswith(p) for p in ("finding", "vulnerability", "issue"))):
                    if current_title and current_lines:
                        sec_text = "\n".join(current_lines)
                        sev_match = re.search(r"\b(Critical|High|Medium|Low|Informational)\b", sec_text, re.IGNORECASE)
                        severity = sev_match.group(1).lower() if sev_match else "medium"
                        cve_match = re.search(r"(CVE-\d{4}-\d{4,7})", sec_text, re.IGNORECASE)
                        cve_id = cve_match.group(1).upper() if cve_match else None

                        results.append(_extract_canonical_fields({
                            "title": current_title,
                            "description": sec_text[:500],
                            "severity": severity,
                            "cve": cve_id,
                        }))
                        current_lines = []

                    current_title = text
                else:
                    current_lines.append(text)

            if current_title and current_lines:
                sec_text = "\n".join(current_lines)
                sev_match = re.search(r"\b(Critical|High|Medium|Low|Informational)\b", sec_text, re.IGNORECASE)
                severity = sev_match.group(1).lower() if sev_match else "medium"
                results.append(_extract_canonical_fields({
                    "title": current_title,
                    "description": sec_text[:500],
                    "severity": severity,
                }))

    except Exception as e:
        print(f"Error parsing DOCX file: {e}")

    return results
