import React, { useState } from 'react';
import { Mitigation, MitigationStatus } from '../../types';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import {
  CheckCircle2,
  Clock,
  User,
  AlertTriangle,
  ChevronRight,
  ChevronLeft,
  Calendar,
  Layers,
} from 'lucide-react';
import clsx from 'clsx';
import { motion } from 'framer-motion';

interface KanbanBoardProps {
  mitigations: Mitigation[];
  onUpdateStatus: (id: string, newStatus: MitigationStatus) => void;
  onSelectMitigation?: (mitigation: Mitigation) => void;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  mitigations,
  onUpdateStatus,
  onSelectMitigation,
}) => {
  const columns: { id: MitigationStatus; title: string; color: string; border: string }[] = [
    {
      id: 'todo',
      title: 'TODO / BACKLOG',
      color: 'text-indigo-400',
      border: 'border-indigo-500/30',
    },
    {
      id: 'in_progress',
      title: 'IN REMEDIATION',
      color: 'text-amber-400',
      border: 'border-amber-500/30',
    },
    {
      id: 'done',
      title: 'RESOLVED / QA',
      color: 'text-cyan-400',
      border: 'border-cyan-500/30',
    },
    {
      id: 'verified',
      title: 'VERIFIED & CLOSED',
      color: 'text-[#00ff88]',
      border: 'border-[#00ff88]/40',
    },
  ];

  const getStatusNext = (current: MitigationStatus): MitigationStatus | null => {
    switch (current) {
      case 'todo':
        return 'in_progress';
      case 'in_progress':
        return 'done';
      case 'done':
        return 'verified';
      default:
        return null;
    }
  };

  const getStatusPrev = (current: MitigationStatus): MitigationStatus | null => {
    switch (current) {
      case 'verified':
        return 'done';
      case 'done':
        return 'in_progress';
      case 'in_progress':
        return 'todo';
      default:
        return null;
    }
  };

  const isOverdue = (dueDate: string, status: MitigationStatus) => {
    if (status === 'verified' || status === 'done') return false;
    return new Date(dueDate) < new Date();
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {columns.map((col) => {
        const columnItems = mitigations.filter((m) => m.status === col.id);

        return (
          <div
            key={col.id}
            className={clsx(
              'bg-[#0f1629]/70 border rounded-xl flex flex-col min-h-[500px] overflow-hidden backdrop-blur-md',
              col.border
            )}
          >
            {/* Column Header */}
            <div className="p-3.5 border-b border-[#1e2d4a] bg-[#0a0e1a]/60 flex items-center justify-between">
              <span className={clsx('font-mono text-xs font-bold uppercase tracking-wider', col.color)}>
                {col.title}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-slate-900 border border-[#1e2d4a] text-xs font-mono font-bold text-slate-300">
                {columnItems.length}
              </span>
            </div>

            {/* Column Item list */}
            <div className="p-3 space-y-3 flex-1 overflow-y-auto">
              {columnItems.length === 0 ? (
                <div className="h-40 flex items-center justify-center text-center font-mono text-xs text-slate-600 border border-dashed border-[#1e2d4a] rounded-lg">
                  NO TASKS IN QUEUE
                </div>
              ) : (
                columnItems.map((item) => {
                  const overdue = isOverdue(item.due_date, item.status);
                  const nextStatus = getStatusNext(item.status);
                  const prevStatus = getStatusPrev(item.status);

                  return (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      onClick={() => onSelectMitigation && onSelectMitigation(item)}
                      className={clsx(
                        'p-3.5 rounded-lg bg-[#0a0e1a]/85 border text-slate-200 transition-all duration-200 group relative',
                        overdue
                          ? 'border-red-500/50 shadow-[0_0_15px_rgba(255,107,107,0.25)]'
                          : 'border-[#1e2d4a] hover:border-[#00d4ff]/50 hover:shadow-[0_0_15px_rgba(0,212,255,0.15)]'
                      )}
                    >
                      {/* Priority & Overdue Tag */}
                      <div className="flex items-center justify-between mb-2">
                        <Badge variant={item.priority} size="sm" />
                        {overdue && (
                          <span className="px-1.5 py-0.5 rounded bg-red-950/80 border border-red-500/50 text-red-400 text-[10px] font-mono font-bold animate-pulse">
                            OVERDUE
                          </span>
                        )}
                      </div>

                      {/* Title */}
                      <h4 className="text-xs font-semibold font-mono text-slate-100 group-hover:text-[#00ff88] transition-colors leading-snug">
                        {item.title}
                      </h4>

                      {/* Associated Vuln */}
                      {item.vuln_title && (
                        <p className="text-[11px] font-mono text-slate-400 mt-1 line-clamp-1">
                          ↳ {item.vuln_title}
                        </p>
                      )}

                      {/* Progress Bar */}
                      <div className="mt-3">
                        <div className="flex justify-between font-mono text-[10px] text-slate-400 mb-1">
                          <span>Progress</span>
                          <span className="text-[#00ff88] font-bold">
                            {item.completion_percentage}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-[#1e2d4a] rounded-full overflow-hidden">
                          <div
                            className={clsx(
                              'h-full rounded-full transition-all duration-500',
                              item.status === 'verified'
                                ? 'bg-[#00ff88]'
                                : item.status === 'done'
                                ? 'bg-[#00d4ff]'
                                : 'bg-amber-400'
                            )}
                            style={{ width: `${item.completion_percentage}%` }}
                          />
                        </div>
                      </div>

                      {/* Meta Footer */}
                      <div className="mt-3 pt-2.5 border-t border-[#1e2d4a]/60 flex items-center justify-between font-mono text-[10px] text-slate-400">
                        <span className="flex items-center gap-1 truncate max-w-[130px]">
                          <User className="w-3 h-3 text-[#00d4ff] shrink-0" />
                          <span className="truncate">{item.assignee}</span>
                        </span>

                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {item.due_date}
                        </span>
                      </div>

                      {/* Quick Move Phase Buttons */}
                      <div className="mt-2.5 pt-2 border-t border-[#1e2d4a]/40 flex items-center justify-between">
                        {prevStatus ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onUpdateStatus(item.id, prevStatus);
                            }}
                            className="p-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors flex items-center text-[10px] font-mono gap-1"
                            title="Move back"
                          >
                            <ChevronLeft className="w-3 h-3" />
                            <span>BACK</span>
                          </button>
                        ) : (
                          <span />
                        )}

                        {nextStatus ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onUpdateStatus(item.id, nextStatus);
                            }}
                            className="p-1 rounded bg-[#00ff88]/10 hover:bg-[#00ff88]/25 text-[#00ff88] border border-[#00ff88]/30 transition-colors flex items-center text-[10px] font-mono gap-1"
                            title="Advance stage"
                          >
                            <span>NEXT</span>
                            <ChevronRight className="w-3 h-3" />
                          </button>
                        ) : (
                          <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> VERIFIED
                          </span>
                        )}
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
