import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
  FileCode,
  FileSpreadsheet,
  FileArchive,
  RefreshCw,
  Zap,
} from 'lucide-react';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { UploadParseResult } from '../../types';
import clsx from 'clsx';

interface DropZoneProps {
  onFileParsed: (result: UploadParseResult) => void;
  isParsing: boolean;
}

export const DropZone: React.FC<DropZoneProps> = ({ onFileParsed, isParsing }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number>(0);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        setSelectedFile(file);

        // Simulate upload & parse pipeline with animated progress
        setProgress(15);
        const timer1 = setTimeout(() => setProgress(45), 400);
        const timer2 = setTimeout(() => setProgress(80), 900);
        const timer3 = setTimeout(() => {
          setProgress(100);
          // Parse results
          const result: UploadParseResult = {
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
                title: `SQL Injection in Query Handler [${file.name}]`,
                severity: 'critical',
                cvss_score: 9.4,
                category: 'Injection',
                affected_asset: 'Database Gateway API',
                affected_url: 'https://api.target.corp/query',
                attack_vector: 'Network / SQL Payload',
                remediation_advice: 'Utilize parameterized SQL query sanitization.',
              },
              {
                title: 'Insecure Direct Object Reference (IDOR)',
                severity: 'high',
                cvss_score: 8.3,
                category: 'Broken Access Control',
                affected_asset: 'User Document Vault',
                affected_url: 'https://api.target.corp/vault/docs',
                attack_vector: 'IDOR',
                remediation_advice: 'Enforce tenant-based authorization interceptors.',
              },
              {
                title: 'Cross-Site Scripting (XSS) in Search Bar',
                severity: 'high',
                cvss_score: 7.2,
                category: 'Cross-Site Scripting',
                affected_asset: 'Web Client Portal',
                affected_url: 'https://portal.target.corp/search',
                attack_vector: 'Reflected XSS',
                remediation_advice: 'Sanitize query string input using DOMPurify.',
              },
              {
                title: 'Missing Content Security Policy (CSP)',
                severity: 'medium',
                cvss_score: 5.4,
                category: 'Security Misconfiguration',
                affected_asset: 'Public Web Application',
                affected_url: 'https://portal.target.corp/*',
                attack_vector: 'HTTP Header',
                remediation_advice: 'Deploy strict Content-Security-Policy headers.',
              },
              {
                title: 'TLS 1.1 Enabled on Legacy Edge Gateway',
                severity: 'low',
                cvss_score: 3.7,
                category: 'Cryptographic Failures',
                affected_asset: 'Edge Reverse Proxy',
                affected_url: 'https://gateway.target.corp:443',
                attack_vector: 'Network Downgrade',
                remediation_advice: 'Enforce TLS 1.2 and TLS 1.3 only.',
              },
            ],
          };
          onFileParsed(result);
        }, 1400);

        return () => {
          clearTimeout(timer1);
          clearTimeout(timer2);
          clearTimeout(timer3);
        };
      }
    },
    [onFileParsed]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/csv': ['.csv'],
      'application/json': ['.json'],
      'text/xml': ['.xml'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
    },
    multiple: false,
  });

  const getFileIcon = (fileName?: string) => {
    if (!fileName) return <Upload className="w-10 h-10 text-[#00ff88]" />;
    if (fileName.endsWith('.pdf')) return <FileText className="w-10 h-10 text-red-400" />;
    if (fileName.endsWith('.csv') || fileName.endsWith('.xlsx'))
      return <FileSpreadsheet className="w-10 h-10 text-emerald-400" />;
    if (fileName.endsWith('.json') || fileName.endsWith('.xml'))
      return <FileCode className="w-10 h-10 text-[#00d4ff]" />;
    return <FileArchive className="w-10 h-10 text-purple-400" />;
  };

  return (
    <div className="space-y-4">
      {/* Drop area */}
      <div
        {...getRootProps()}
        className={clsx(
          'relative border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-300 cursor-pointer overflow-hidden backdrop-blur-md',
          isDragActive
            ? 'border-[#00ff88] bg-[#00ff88]/10 shadow-[0_0_30px_rgba(0,255,136,0.3)] scale-[1.01]'
            : 'border-[#1e2d4a] hover:border-[#00d4ff]/60 bg-[#0f1629]/70 hover:shadow-[0_0_20px_rgba(0,212,255,0.2)]'
        )}
      >
        <input {...getInputProps()} />

        {/* Cyber scanner line during parsing */}
        {isParsing && (
          <div className="absolute inset-0 scanner-container pointer-events-none" />
        )}

        <div className="flex flex-col items-center justify-center space-y-3 relative z-10">
          <motion.div
            animate={isDragActive ? { scale: 1.15 } : { scale: 1 }}
            className="p-4 rounded-2xl bg-[#0a0e1a] border border-[#1e2d4a] shadow-inner"
          >
            {getFileIcon(selectedFile?.name)}
          </motion.div>

          <div>
            <h3 className="text-base font-bold font-mono tracking-wider text-slate-100 uppercase">
              {isDragActive
                ? 'RELEASE FILE TO INITIALIZE INGESTION'
                : 'DRAG & DROP VAPT SCAN REPORT HERE'}
            </h3>
            <p className="text-xs font-mono text-slate-400 mt-1">
              Supports Burp Suite (XML), Nessus (.nessus), Acunetix (XML/JSON), OWASP ZAP, or CSV/PDF
            </p>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-[#1e2d4a] text-[10px] font-mono text-slate-400">
              PDF
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-[#1e2d4a] text-[10px] font-mono text-slate-400">
              CSV
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-[#1e2d4a] text-[10px] font-mono text-slate-400">
              XML
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-[#1e2d4a] text-[10px] font-mono text-slate-400">
              JSON
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-[#1e2d4a] text-[10px] font-mono text-slate-400">
              XLSX
            </span>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-2"
            icon={<Upload className="w-3.5 h-3.5" />}
          >
            Browse Local File
          </Button>
        </div>
      </div>

      {/* Upload Progress & Active Parsing Status */}
      {selectedFile && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl bg-[#0f1629] border border-[#1e2d4a] flex items-center justify-between font-mono text-xs shadow-xl"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded bg-slate-900 border border-[#1e2d4a]">
              <FileCode className="w-5 h-5 text-[#00d4ff]" />
            </div>
            <div>
              <p className="font-semibold text-slate-200">{selectedFile.name}</p>
              <p className="text-[10px] text-slate-400">
                {(selectedFile.size / 1024).toFixed(1)} KB •{' '}
                {progress < 100 ? 'Parsing AST tokens...' : 'Parse verified'}
              </p>
            </div>
          </div>

          <div className="w-48">
            <div className="flex justify-between text-[10px] text-slate-400 mb-1">
              <span>{progress < 100 ? 'INGESTING' : 'READY'}</span>
              <span className="text-[#00ff88]">{progress}%</span>
            </div>
            <div className="w-full h-1.5 bg-[#0a0e1a] rounded-full overflow-hidden border border-[#1e2d4a]">
              <div
                className="h-full bg-gradient-to-r from-[#00d4ff] to-[#00ff88] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};
