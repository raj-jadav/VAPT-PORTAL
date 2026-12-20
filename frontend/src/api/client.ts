import axios from 'axios';
import {
  Project,
  Vulnerability,
  Mitigation,
  DashboardStats,
  EvidenceItem,
  UploadParseResult,
  User,
} from '../types';
import {
  mockProjects,
  mockVulnerabilities,
  mockMitigations,
  mockDashboardStats,
  mockEvidenceItems,
  mockCurrentUser,
} from '../mock/data';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 5000,
});

// Request interceptor: add bearer token from localStorage
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('vapt_auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle 401
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('vapt_auth_token');
      localStorage.removeItem('vapt_auth_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// In-memory state for fallback/mock operations so user additions persist during session
let inMemoryProjects = [...mockProjects];
let inMemoryVulnerabilities = [...mockVulnerabilities];
let inMemoryMitigations = [...mockMitigations];
let inMemoryEvidence = [...mockEvidenceItems];

export const api = {
  // Authentication
  auth: {
    login: async (email: string, _password?: string): Promise<{ token: string; user: User }> => {
      try {
        const res = await apiClient.post('/api/auth/login', { email, password: _password });
        return res.data;
      } catch {
        return {
          token: 'demo-jwt-token-active-session',
          user: { ...mockCurrentUser, email },
        };
      }
    },
    getMe: async (): Promise<User> => {
      try {
        const res = await apiClient.get('/api/auth/me');
        return res.data;
      } catch {
        return mockCurrentUser;
      }
    },
  },

  // Projects
  projects: {
    getAll: async (): Promise<Project[]> => {
      try {
        const res = await apiClient.get('/api/projects');
        return res.data;
      } catch {
        return inMemoryProjects;
      }
    },
    getById: async (id: string): Promise<Project> => {
      try {
        const res = await apiClient.get(`/api/projects/${id}`);
        return res.data;
      } catch {
        const p = inMemoryProjects.find((x) => x.id === id);
        if (!p) throw new Error('Project not found');
        return p;
      }
    },
    create: async (data: Partial<Project>): Promise<Project> => {
      try {
        const res = await apiClient.post('/api/projects', data);
        return res.data;
      } catch {
        const newProj: Project = {
          id: `proj-${Date.now().toString(36)}`,
          name: data.name || 'Untitled Project',
          client_name: data.client_name || 'Internal Pentest',
          description: data.description || '',
          start_date: data.start_date || new Date().toISOString().split('T')[0],
          end_date: data.end_date || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
          status: data.status || 'active',
          scope: data.scope || '*.target.corp',
          methodology: data.methodology || 'OWASP WSTG v4.2',
          created_at: new Date().toISOString(),
          stats: {
            critical: 0,
            high: 0,
            medium: 0,
            low: 0,
            info: 0,
            total: 0,
            mitigated: 0,
          },
        };
        inMemoryProjects = [newProj, ...inMemoryProjects];
        return newProj;
      }
    },
    update: async (id: string, data: Partial<Project>): Promise<Project> => {
      try {
        const res = await apiClient.put(`/api/projects/${id}`, data);
        return res.data;
      } catch {
        inMemoryProjects = inMemoryProjects.map((p) =>
          p.id === id ? { ...p, ...data } : p
        );
        const updated = inMemoryProjects.find((p) => p.id === id);
        return updated!;
      }
    },
    delete: async (id: string): Promise<void> => {
      try {
        await apiClient.delete(`/api/projects/${id}`);
      } catch {
        inMemoryProjects = inMemoryProjects.filter((p) => p.id !== id);
      }
    },
  },

  // Vulnerabilities
  vulnerabilities: {
    getAll: async (params?: { projectId?: string; severity?: string; status?: string }): Promise<Vulnerability[]> => {
      try {
        const res = await apiClient.get('/api/vulnerabilities', { params });
        return res.data;
      } catch {
        let results = inMemoryVulnerabilities;
        if (params?.projectId) {
          results = results.filter((v) => v.project_id === params.projectId);
        }
        if (params?.severity && params.severity !== 'all') {
          results = results.filter((v) => v.severity === params.severity);
        }
        if (params?.status && params.status !== 'all') {
          results = results.filter((v) => v.status === params.status);
        }
        return results;
      }
    },
    getById: async (id: string): Promise<Vulnerability> => {
      try {
        const res = await apiClient.get(`/api/vulnerabilities/${id}`);
        return res.data;
      } catch {
        const v = inMemoryVulnerabilities.find((x) => x.id === id);
        if (!v) throw new Error('Vulnerability not found');
        return v;
      }
    },
    create: async (data: Partial<Vulnerability>): Promise<Vulnerability> => {
      try {
        const res = await apiClient.post('/api/vulnerabilities', data);
        return res.data;
      } catch {
        const newVuln: Vulnerability = {
          id: `VULN-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
          project_id: data.project_id || inMemoryProjects[0]?.id || 'proj-001',
          title: data.title || 'Untitled Security Finding',
          description: data.description || '',
          severity: data.severity || 'medium',
          cvss_score: data.cvss_score ?? 6.5,
          status: data.status || 'open',
          category: data.category || 'Security Misconfiguration',
          affected_asset: data.affected_asset || 'Target Asset',
          affected_url: data.affected_url || 'https://target.corp',
          attack_vector: data.attack_vector || 'Network',
          impact: data.impact || 3,
          likelihood: data.likelihood || 3,
          risk_score: data.risk_score || 55,
          owasp_category: data.owasp_category || 'A05:2021-Security Misconfiguration',
          cve_id: data.cve_id || '',
          discovered_date: data.discovered_date || new Date().toISOString().split('T')[0],
          reporter: data.reporter || mockCurrentUser.username,
          remediation_advice: data.remediation_advice || 'Follow security hardening best practices.',
          evidence_count: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        inMemoryVulnerabilities = [newVuln, ...inMemoryVulnerabilities];
        return newVuln;
      }
    },
    update: async (id: string, data: Partial<Vulnerability>): Promise<Vulnerability> => {
      try {
        const res = await apiClient.put(`/api/vulnerabilities/${id}`, data);
        return res.data;
      } catch {
        inMemoryVulnerabilities = inMemoryVulnerabilities.map((v) =>
          v.id === id ? { ...v, ...data, updated_at: new Date().toISOString() } : v
        );
        const updated = inMemoryVulnerabilities.find((v) => v.id === id);
        return updated!;
      }
    },
    delete: async (id: string): Promise<void> => {
      try {
        await apiClient.delete(`/api/vulnerabilities/${id}`);
      } catch {
        inMemoryVulnerabilities = inMemoryVulnerabilities.filter((v) => v.id !== id);
      }
    },
  },

  // Mitigations
  mitigations: {
    getAll: async (params?: { projectId?: string }): Promise<Mitigation[]> => {
      try {
        const res = await apiClient.get('/api/mitigations', { params });
        return res.data;
      } catch {
        return inMemoryMitigations;
      }
    },
    create: async (data: Partial<Mitigation>): Promise<Mitigation> => {
      try {
        const res = await apiClient.post('/api/mitigations', data);
        return res.data;
      } catch {
        const newMit: Mitigation = {
          id: `mit-${Date.now().toString(36)}`,
          vulnerability_id: data.vulnerability_id || inMemoryVulnerabilities[0]?.id || 'VULN-2026-0101',
          vuln_title: data.vuln_title || 'Security Remediation Task',
          title: data.title || 'Untitled Mitigation',
          description: data.description || '',
          assignee: data.assignee || 'DevSecOps Team',
          due_date: data.due_date || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
          status: data.status || 'todo',
          priority: data.priority || 'medium',
          completion_percentage: data.completion_percentage || 0,
          created_at: new Date().toISOString(),
        };
        inMemoryMitigations = [newMit, ...inMemoryMitigations];
        return newMit;
      }
    },
    update: async (id: string, data: Partial<Mitigation>): Promise<Mitigation> => {
      try {
        const res = await apiClient.put(`/api/mitigations/${id}`, data);
        return res.data;
      } catch {
        inMemoryMitigations = inMemoryMitigations.map((m) =>
          m.id === id ? { ...m, ...data } : m
        );
        return inMemoryMitigations.find((m) => m.id === id)!;
      }
    },
    delete: async (id: string): Promise<void> => {
      try {
        await apiClient.delete(`/api/mitigations/${id}`);
      } catch {
        inMemoryMitigations = inMemoryMitigations.filter((m) => m.id !== id);
      }
    },
  },

  // Dashboard
  dashboard: {
    getStats: async (): Promise<DashboardStats> => {
      try {
        const res = await apiClient.get('/api/dashboard/stats');
        return res.data;
      } catch {
        // Calculate dynamic counts from current in-memory data
        const crit = inMemoryVulnerabilities.filter((v) => v.severity === 'critical').length;
        const high = inMemoryVulnerabilities.filter((v) => v.severity === 'high').length;
        const med = inMemoryVulnerabilities.filter((v) => v.severity === 'medium').length;
        const low = inMemoryVulnerabilities.filter((v) => v.severity === 'low').length;
        const info = inMemoryVulnerabilities.filter((v) => v.severity === 'informational').length;
        const open = inMemoryVulnerabilities.filter((v) => v.status === 'open' || v.status === 'in_progress').length;
        const mit = inMemoryVulnerabilities.filter((v) => v.status === 'mitigated').length;

        return {
          ...mockDashboardStats,
          total_projects: inMemoryProjects.length,
          total_vulnerabilities: inMemoryVulnerabilities.length,
          critical_count: crit,
          high_count: high,
          medium_count: med,
          low_count: low,
          info_count: info,
          open_vulns: open,
          mitigated_vulns: mit,
        };
      }
    },
  },

  // Evidence
  evidence: {
    getAll: async (): Promise<EvidenceItem[]> => {
      try {
        const res = await apiClient.get('/api/evidence');
        return res.data;
      } catch {
        return inMemoryEvidence;
      }
    },
    upload: async (file: File, vulnId: string, description: string): Promise<EvidenceItem> => {
      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('vulnerability_id', vulnId);
        formData.append('description', description);
        const res = await apiClient.post('/api/evidence/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        return res.data;
      } catch {
        const vuln = inMemoryVulnerabilities.find((v) => v.id === vulnId);
        const newEvidence: EvidenceItem = {
          id: `evi-${Date.now().toString(36)}`,
          vulnerability_id: vulnId,
          vuln_title: vuln ? vuln.title : 'Attached Vulnerability',
          project_id: vuln?.project_id || 'proj-001',
          filename: file.name,
          file_type: file.type || 'application/octet-stream',
          file_size: `${(file.size / 1024).toFixed(1)} KB`,
          uploaded_by: mockCurrentUser.username,
          uploaded_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
          thumbnail_url: file.type.startsWith('image/')
            ? 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=400&q=80'
            : undefined,
          description: description || 'Proof of concept artifact',
        };
        inMemoryEvidence = [newEvidence, ...inMemoryEvidence];
        return newEvidence;
      }
    },
  },

  // Upload parser simulation
  upload: {
    parseReport: async (file: File): Promise<UploadParseResult> => {
      // Simulate intelligent scan parsing (e.g. Burp Suite, Nessus, Acunetix, OWASP ZAP)
      await new Promise((resolve) => setTimeout(resolve, 1500));

      return {
        file_name: file.name,
        file_size: `${(file.size / 1024).toFixed(1)} KB`,
        parsed_count: 5,
        critical: 1,
        high: 2,
        medium: 1,
        low: 1,
        info: 0,
        vulnerabilities: [
          {
            title: `Extracted SQL Injection Finding (${file.name})`,
            severity: 'critical',
            cvss_score: 9.2,
            category: 'Injection',
            affected_asset: 'Database Gateway API',
            affected_url: 'https://target.corp/api/v2/query',
            attack_vector: 'Network / SQL Payload',
            remediation_advice: 'Utilize parameterized SQL query sanitization.',
          },
          {
            title: 'Insecure Direct Object Reference on User Invoices',
            severity: 'high',
            cvss_score: 8.1,
            category: 'Broken Access Control',
            affected_asset: 'Billing Microservice',
            affected_url: 'https://target.corp/invoices/download',
            attack_vector: 'IDOR',
            remediation_advice: 'Verify invoice user token matches document tenant key.',
          },
          {
            title: 'Cross-Site Scripting in Search Query Input',
            severity: 'high',
            cvss_score: 7.5,
            category: 'Cross-Site Scripting',
            affected_asset: 'Storefront Web Client',
            affected_url: 'https://target.corp/search?q=',
            attack_vector: 'Reflected XSS',
            remediation_advice: 'Encode output contexts with HTML sanitization.',
          },
          {
            title: 'Missing Content Security Policy (CSP)',
            severity: 'medium',
            cvss_score: 5.4,
            category: 'Security Misconfiguration',
            affected_asset: 'Web Ingress Header',
            affected_url: 'https://target.corp/*',
            attack_vector: 'Browser Context',
            remediation_advice: 'Add strict default-src CSP headers.',
          },
          {
            title: 'TLS 1.1 Enabled on Legacy Endpoint',
            severity: 'low',
            cvss_score: 3.5,
            category: 'Cryptographic Failures',
            affected_asset: 'SSL Terminator Proxy',
            affected_url: 'https://target.corp:443',
            attack_vector: 'Network Downgrade',
            remediation_advice: 'Deprecate TLS 1.0 and 1.1 across all load balancers.',
          },
        ],
      };
    },
  },
};
