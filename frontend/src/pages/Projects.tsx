import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, FolderOpen, Calendar, Users, ChevronRight, Target } from 'lucide-react';
import { CyberCard } from '../components/common/CyberCard';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { mockProjects } from '../mock/data';
import { Project } from '../types';
import clsx from 'clsx';

const statusColors: Record<string, string> = {
  active: 'text-[#00ff88] border-[#00ff88]/40 bg-[#00ff88]/10',
  completed: 'text-[#00d4ff] border-[#00d4ff]/40 bg-[#00d4ff]/10',
  in_planning: 'text-yellow-400 border-yellow-400/40 bg-yellow-400/10',
  on_hold: 'text-slate-400 border-slate-400/40 bg-slate-400/10',
};

const ProjectCard: React.FC<{ project: Project }> = ({ project }) => {
  const total = project.stats.total || 1;
  const mitigatedPct = Math.round((project.stats.mitigated / total) * 100);

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      className="glass-card rounded-xl border border-[#1e2d4a] hover:border-[#00d4ff]/40 transition-all cursor-pointer group overflow-hidden"
    >
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#00d4ff]/10 border border-[#00d4ff]/20 flex items-center justify-center">
              <FolderOpen size={18} className="text-[#00d4ff]" />
            </div>
            <div>
              <h3 className="font-mono font-bold text-white text-sm group-hover:text-[#00d4ff] transition-colors">
                {project.name}
              </h3>
              <p className="text-xs text-slate-400 font-mono">{project.client_name}</p>
            </div>
          </div>
          <span className={clsx('text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border', statusColors[project.status])}>
            {project.status.replace('_', ' ')}
          </span>
        </div>

        <p className="text-xs text-slate-400 line-clamp-2 font-mono mb-4 leading-relaxed">
          {project.description}
        </p>

        {/* Severity mini bars */}
        <div className="flex items-center gap-1 mb-3">
          {project.stats.critical > 0 && (
            <span className="text-[10px] font-mono bg-red-950/40 text-red-400 border border-red-500/20 px-1.5 py-0.5 rounded">
              {project.stats.critical}C
            </span>
          )}
          {project.stats.high > 0 && (
            <span className="text-[10px] font-mono bg-orange-950/40 text-orange-400 border border-orange-500/20 px-1.5 py-0.5 rounded">
              {project.stats.high}H
            </span>
          )}
          {project.stats.medium > 0 && (
            <span className="text-[10px] font-mono bg-yellow-950/40 text-yellow-400 border border-yellow-500/20 px-1.5 py-0.5 rounded">
              {project.stats.medium}M
            </span>
          )}
          {project.stats.low > 0 && (
            <span className="text-[10px] font-mono bg-blue-950/40 text-blue-400 border border-blue-500/20 px-1.5 py-0.5 rounded">
              {project.stats.low}L
            </span>
          )}
          <span className="ml-auto text-[10px] font-mono text-slate-400">{total} total</span>
        </div>

        {/* Progress bar */}
        <div className="mb-3">
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1">
            <span>Mitigation Progress</span>
            <span className="text-[#00ff88]">{mitigatedPct}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-[#1e2d4a] overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${mitigatedPct}%` }}
              transition={{ duration: 1, delay: 0.3 }}
              className="h-full rounded-full bg-gradient-to-r from-[#00ff88] to-[#00d4ff]"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 text-[10px] font-mono text-slate-400">
          <span className="flex items-center gap-1">
            <Calendar size={11} /> {project.start_date}
          </span>
          <span className="flex items-center gap-1 ml-auto">
            <Target size={11} /> {project.methodology.split(',')[0]}
          </span>
        </div>
      </div>

      <div className="px-5 py-3 border-t border-[#1e2d4a]/70 flex items-center justify-between bg-[#0a0e1a]/40">
        <span className="text-[10px] font-mono text-slate-500">Click to view findings</span>
        <ChevronRight size={14} className="text-slate-500 group-hover:text-[#00d4ff] transition-colors" />
      </div>
    </motion.div>
  );
};

export const Projects: React.FC = () => {
  const [search, setSearch] = useState('');
  const filtered = mockProjects.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.client_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-mono text-white">
            <span className="text-[#00d4ff]">//</span> ENGAGEMENTS
          </h1>
          <p className="text-slate-400 text-sm font-mono mt-0.5">
            {mockProjects.length} active penetration testing engagements
          </p>
        </div>
        <Button variant="primary" icon={<Plus size={16} />}>
          New Project
        </Button>
      </div>

      <div className="flex items-center gap-3">
        <input
          type="text"
          placeholder="Search projects..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 bg-[#0f1629] border border-[#1e2d4a] rounded-lg px-4 py-2.5 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-[#00d4ff]/60"
        />
        <div className="flex gap-2">
          {['All', 'Active', 'Completed', 'Planning'].map(f => (
            <button
              key={f}
              className="text-xs font-mono px-3 py-2 rounded-lg border border-[#1e2d4a] text-slate-400 hover:border-[#00d4ff]/40 hover:text-[#00d4ff] transition-all"
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((project, i) => (
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <ProjectCard project={project} />
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};
