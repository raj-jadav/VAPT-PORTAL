import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, AlertTriangle, Zap } from 'lucide-react';
import { KanbanBoard } from '../components/Mitigation/KanbanBoard';
import { StatCard } from '../components/common/StatCard';
import { mockMitigations } from '../mock/data';
import { Mitigation, MitigationStatus } from '../types';

export const Mitigations: React.FC = () => {
  const [mitigations, setMitigations] = useState<Mitigation[]>(mockMitigations);
  const [assigneeFilter, setAssigneeFilter] = useState('all');

  const overdue = mitigations.filter(m => {
    if (m.status === 'done' || m.status === 'verified') return false;
    return new Date(m.due_date) < new Date();
  });

  const doneThisWeek = mitigations.filter(m => {
    if (m.status !== 'done' && m.status !== 'verified') return false;
    const created = new Date(m.created_at);
    const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);
    return created >= weekAgo;
  });

  const assignees = [...new Set(mitigations.map(m => m.assignee))];

  const filtered = assigneeFilter === 'all'
    ? mitigations
    : mitigations.filter(m => m.assignee === assigneeFilter);

  const handleUpdateStatus = (id: string, newStatus: MitigationStatus) => {
    setMitigations(prev =>
      prev.map(m => m.id === id ? { ...m, status: newStatus } : m)
    );
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-mono text-white">
            <span className="text-[#00ff88]">//</span> MITIGATION TRACKER
          </h1>
          <p className="text-slate-400 text-sm font-mono mt-0.5">
            Remediation workflow · Kanban progress board
          </p>
        </div>
        <select
          value={assigneeFilter}
          onChange={e => setAssigneeFilter(e.target.value)}
          className="bg-[#0f1629] border border-[#1e2d4a] rounded-lg px-3 py-2.5 text-sm font-mono text-slate-300 focus:outline-none focus:border-[#00d4ff]/60"
        >
          <option value="all">All Assignees</option>
          {assignees.map(a => <option key={a} value={a}>{a}</option>)}
        </select>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Tasks" value={mitigations.length} icon={<Zap size={18} />} glowColor="cyan" />
        <StatCard label="Overdue" value={overdue.length} icon={<AlertTriangle size={18} />} glowColor="red" />
        <StatCard label="Done This Week" value={doneThisWeek.length} icon={<CheckCircle2 size={18} />} glowColor="green" />
        <StatCard label="In Progress" value={mitigations.filter(m => m.status === 'in_progress').length} icon={<Clock size={18} />} glowColor="yellow" />
      </div>

      <KanbanBoard mitigations={filtered} onUpdateStatus={handleUpdateStatus} />
    </motion.div>
  );
};
