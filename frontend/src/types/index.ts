export type SeverityLevel = 'critical' | 'high' | 'medium' | 'low' | 'informational';
export type VulnerabilityStatus = 'open' | 'in_progress' | 'mitigated' | 'accepted' | 'false_positive';
export type MitigationStatus = 'todo' | 'in_progress' | 'done' | 'verified';
export type PriorityLevel = 'critical' | 'high' | 'medium' | 'low';
export type ProjectStatus = 'active' | 'completed' | 'in_planning' | 'on_hold';

export interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'pentester' | 'lead' | 'viewer';
  avatar?: string;
  created_at: string;
}

export interface ProjectStats {
  critical: number;
  high: number;
  medium: number;
  low: number;
  info: number;
  total: number;
  mitigated: number;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  client_name: string;
  start_date: string;
  end_date: string;
  status: ProjectStatus;
  scope: string;
  methodology: string;
  created_at: string;
  stats: ProjectStats;
}

export interface Vulnerability {
  id: string;
  project_id: string;
  title: string;
  description: string;
  severity: SeverityLevel;
  cvss_score: number;
  status: VulnerabilityStatus;
  category: string;
  affected_asset: string;
  affected_url: string;
  attack_vector: string;
  impact: number; // 1 - 5
  likelihood: number; // 1 - 5
  risk_score: number; // 0 - 100
  owasp_category: string;
  cve_id?: string;
  discovered_date: string;
  reporter: string;
  remediation_advice: string;
  evidence_count?: number;
  created_at: string;
  updated_at: string;
}

export interface Mitigation {
  id: string;
  vulnerability_id: string;
  vuln_title?: string;
  title: string;
  description: string;
  assignee: string;
  due_date: string;
  status: MitigationStatus;
  priority: PriorityLevel;
  completion_percentage: number;
  created_at: string;
}

export interface ActivityItem {
  id: string;
  type: 'vuln_discovered' | 'mitigation_updated' | 'project_created' | 'report_uploaded' | 'status_changed';
  title: string;
  description: string;
  timestamp: string;
  user: string;
  severity?: SeverityLevel;
}

export interface DashboardStats {
  total_projects: number;
  total_vulnerabilities: number;
  open_vulns: number;
  mitigated_vulns: number;
  critical_count: number;
  high_count: number;
  medium_count: number;
  low_count: number;
  info_count: number;
  risk_score_avg: number;
  recent_activity: ActivityItem[];
}

export interface EvidenceItem {
  id: string;
  vulnerability_id: string;
  vuln_title: string;
  project_id: string;
  filename: string;
  file_type: string;
  file_size: string;
  uploaded_by: string;
  uploaded_at: string;
  thumbnail_url?: string;
  description: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'alert' | 'info' | 'success' | 'warning';
}

export interface UploadParseResult {
  file_name: string;
  file_size: string;
  parsed_count: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  info: number;
  vulnerabilities: Partial<Vulnerability>[];
}
