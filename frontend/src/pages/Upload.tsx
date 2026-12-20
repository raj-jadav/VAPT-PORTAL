import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CyberCard } from '../components/common/CyberCard';
import { DropZone } from '../components/Upload/DropZone';
import { FileText, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { mockProjects } from '../mock/data';
import { UploadParseResult } from '../types';

interface UploadRecord {
  id: string;
  filename: string;
  project: string;
  uploadedAt: string;
  status: 'success' | 'error' | 'parsing';
  parsedCount: number;
}

const mockHistory: UploadRecord[] = [
  { id: '1', filename: 'burp_suite_scan_apex_banking.xml', project: 'Apex Core Banking Portal', uploadedAt: '2026-10-22 09:15', status: 'success', parsedCount: 14 },
  { id: '2', filename: 'nessus_cloudscale_infra.csv', project: 'CloudScale K8s Infrastructure', uploadedAt: '2026-10-20 14:30', status: 'success', parsedCount: 22 },
  { id: '3', filename: 'manual_findings_nexus.xlsx', project: 'CyberShield Zero-Trust Gateway', uploadedAt: '2026-10-18 11:00', status: 'success', parsedCount: 9 },
  { id: '4', filename: 'owasp_zap_report.pdf', project: 'Apex Core Banking Portal', uploadedAt: '2026-10-15 16:45', status: 'error', parsedCount: 0 },
];

const statusIcon = (s: UploadRecord['status']) => {
  if (s === 'success') return <CheckCircle2 size={14} className="text-[#00ff88]" />;
  if (s === 'error') return <XCircle size={14} className="text-red-400" />;
  return <Clock size={14} className="text-yellow-400 animate-spin" />;
};

export const Upload: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState('proj-001');
  const [isParsing, setIsParsing] = useState(false);
  const [parseResult, setParseResult] = useState<UploadParseResult | null>(null);

  const handleFileParsed = (result: UploadParseResult) => {
    setIsParsing(false);
    setParseResult(result);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-mono text-white">
          <span className="text-[#8b5cf6]">//</span> REPORT INGESTION
        </h1>
        <p className="text-slate-400 text-sm font-mono mt-0.5">
          Upload VAPT reports · AI-assisted vulnerability extraction
        </p>
      </div>

      {/* Project selector */}
      <CyberCard title="LINK TO ENGAGEMENT" glowColor="purple">
        <div className="flex items-center gap-4 mt-2">
          <div className="flex-1">
            <label className="text-xs font-mono text-slate-400 mb-1.5 block">Target Project</label>
            <select
              value={selectedProject}
              onChange={e => setSelectedProject(e.target.value)}
              className="w-full bg-[#0a0e1a] border border-[#1e2d4a] rounded-lg px-3 py-2.5 text-sm font-mono text-slate-300 focus:outline-none focus:border-[#8b5cf6]/60"
            >
              {mockProjects.map(p => (
                <option key={p.id} value={p.id}>{p.name} — {p.client_name}</option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="text-xs font-mono text-slate-400 mb-1.5 block">Supported Formats</label>
            <div className="flex items-center gap-2">
              {['PDF', 'CSV', 'XLSX', 'DOCX', 'XML'].map(fmt => (
                <span key={fmt} className="text-[10px] font-mono px-2 py-1 rounded bg-[#8b5cf6]/10 border border-[#8b5cf6]/30 text-[#8b5cf6]">
                  {fmt}
                </span>
              ))}
            </div>
          </div>
        </div>
      </CyberCard>

      <DropZone onFileParsed={handleFileParsed} isParsing={isParsing} />

      {/* Parse result preview */}
      {parseResult && (
        <CyberCard title="PARSE RESULTS" subtitle={`Extracted from ${parseResult.file_name}`} glowColor="green">
          <div className="mt-2 grid grid-cols-5 gap-3">
            {[
              { label: 'Critical', value: parseResult.critical, color: 'text-red-400' },
              { label: 'High', value: parseResult.high, color: 'text-orange-400' },
              { label: 'Medium', value: parseResult.medium, color: 'text-yellow-400' },
              { label: 'Low', value: parseResult.low, color: 'text-blue-400' },
              { label: 'Info', value: parseResult.info, color: 'text-slate-400' },
            ].map(item => (
              <div key={item.label} className="text-center p-3 rounded-lg bg-[#0a0e1a] border border-[#1e2d4a]">
                <p className={`text-xl font-bold font-mono ${item.color}`}>{item.value}</p>
                <p className="text-[10px] font-mono text-slate-400 uppercase mt-0.5">{item.label}</p>
              </div>
            ))}
          </div>
          <p className="text-xs font-mono text-[#00ff88] mt-3">{parseResult.parsed_count} vulnerabilities ready to import</p>
        </CyberCard>
      )}

      {/* Upload History */}
      <CyberCard title="UPLOAD HISTORY" subtitle="Previously processed reports" glowColor="cyan">
        <div className="mt-2 space-y-2">
          {mockHistory.map(record => (
            <motion.div
              key={record.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3 p-3 rounded-lg bg-[#0a0e1a] border border-[#1e2d4a] hover:border-[#1e2d4a]/80"
            >
              <FileText size={16} className="text-slate-400 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-mono text-white truncate">{record.filename}</p>
                <p className="text-xs text-slate-400 font-mono">{record.project}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {record.status === 'success' && (
                  <span className="text-xs font-mono text-[#00ff88]">+{record.parsedCount} findings</span>
                )}
                {statusIcon(record.status)}
                <span className="text-[10px] font-mono text-slate-500">{record.uploadedAt}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </CyberCard>
    </motion.div>
  );
};
