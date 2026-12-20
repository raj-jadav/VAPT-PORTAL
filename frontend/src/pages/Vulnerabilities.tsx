import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search } from 'lucide-react';
import { VulnTable } from '../components/Vulnerability/VulnTable';
import { VulnDetailModal } from '../components/Vulnerability/VulnDetailModal';
import { Button } from '../components/common/Button';
import { mockVulnerabilities, mockProjects } from '../mock/data';
import { Vulnerability, SeverityLevel, VulnerabilityStatus } from '../types';

const SEVERITY_OPTIONS: SeverityLevel[] = ['critical', 'high', 'medium', 'low', 'informational'];
const STATUS_OPTIONS: VulnerabilityStatus[] = ['open', 'in_progress', 'mitigated', 'accepted', 'false_positive'];

const severityColors: Record<string, string> = {
  critical: 'text-red-400 border-red-500/40',
  high: 'text-orange-400 border-orange-500/40',
  medium: 'text-yellow-400 border-yellow-500/40',
  low: 'text-blue-400 border-blue-500/40',
  informational: 'text-slate-400 border-slate-500/40',
};

export const Vulnerabilities: React.FC = () => {
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<SeverityLevel | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<VulnerabilityStatus | 'all'>('all');
  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [selectedVuln, setSelectedVuln] = useState<Vulnerability | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const openVuln = (v: Vulnerability) => {
    setSelectedVuln(v);
    setModalOpen(true);
  };

  const filtered = useMemo(() => {
    return mockVulnerabilities.filter(v => {
      if (severityFilter !== 'all' && v.severity !== severityFilter) return false;
      if (statusFilter !== 'all' && v.status !== statusFilter) return false;
      if (projectFilter !== 'all' && v.project_id !== projectFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        if (!v.title.toLowerCase().includes(q) &&
            !v.affected_asset.toLowerCase().includes(q) &&
            !v.category.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [search, severityFilter, statusFilter, projectFilter]);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-mono text-white">
            <span className="text-red-400">//</span> VULNERABILITY REGISTER
          </h1>
          <p className="text-slate-400 text-sm font-mono mt-0.5">
            {filtered.length} findings · {mockVulnerabilities.filter(v => v.severity === 'critical').length} critical
          </p>
        </div>
        <Button variant="primary" icon={<Plus size={16} />}>Add Finding</Button>
      </div>

      {/* Severity quick filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={() => setSeverityFilter('all')}
          className={`text-xs font-mono px-3 py-1.5 rounded-lg border transition-all ${
            severityFilter === 'all'
              ? 'bg-[#00d4ff]/10 border-[#00d4ff]/50 text-[#00d4ff]'
              : 'border-[#1e2d4a] text-slate-400 hover:border-[#00d4ff]/30'
          }`}
        >
          ALL ({mockVulnerabilities.length})
        </button>
        {SEVERITY_OPTIONS.map(sev => {
          const count = mockVulnerabilities.filter(v => v.severity === sev).length;
          return (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev === severityFilter ? 'all' : sev)}
              className={`text-xs font-mono px-3 py-1.5 rounded-lg border transition-all uppercase ${
                severityFilter === sev ? 'bg-current/10' : 'border-[#1e2d4a] text-slate-400'
              } ${severityColors[sev]}`}
            >
              {sev} ({count})
            </button>
          );
        })}
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search findings..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-[#0f1629] border border-[#1e2d4a] rounded-lg pl-9 pr-4 py-2.5 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-[#00d4ff]/60"
          />
        </div>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value as VulnerabilityStatus | 'all')}
          className="bg-[#0f1629] border border-[#1e2d4a] rounded-lg px-3 py-2.5 text-sm font-mono text-slate-300 focus:outline-none focus:border-[#00d4ff]/60"
        >
          <option value="all">All Status</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
        <select
          value={projectFilter}
          onChange={e => setProjectFilter(e.target.value)}
          className="bg-[#0f1629] border border-[#1e2d4a] rounded-lg px-3 py-2.5 text-sm font-mono text-slate-300 focus:outline-none focus:border-[#00d4ff]/60"
        >
          <option value="all">All Projects</option>
          {mockProjects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <span className="text-xs font-mono text-slate-400">{filtered.length} results</span>
      </div>

      <VulnTable vulnerabilities={filtered} onView={openVuln} />

      <VulnDetailModal
        vuln={selectedVuln}
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setSelectedVuln(null); }}
      />
    </motion.div>
  );
};
