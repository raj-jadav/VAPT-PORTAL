import React from 'react';
import { ActivityItem } from '../../types';
import { CyberCard } from '../common/CyberCard';
import { Badge } from '../common/Badge';
import {
  ShieldAlert,
  CheckCircle2,
  FileText,
  RefreshCw,
  FolderPlus,
  Clock,
  User,
} from 'lucide-react';
import clsx from 'clsx';

interface RecentActivityProps {
  activities: ActivityItem[];
}

export const RecentActivity: React.FC<RecentActivityProps> = ({ activities }) => {
  const getActivityIcon = (type: ActivityItem['type']) => {
    switch (type) {
      case 'vuln_discovered':
        return <ShieldAlert className="w-4 h-4 text-red-400" />;
      case 'mitigation_updated':
        return <CheckCircle2 className="w-4 h-4 text-[#00ff88]" />;
      case 'report_uploaded':
        return <FileText className="w-4 h-4 text-[#00d4ff]" />;
      case 'status_changed':
        return <RefreshCw className="w-4 h-4 text-amber-400" />;
      case 'project_created':
        return <FolderPlus className="w-4 h-4 text-purple-400" />;
      default:
        return <Clock className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <CyberCard
      title="SECURITY EVENT STREAM"
      subtitle="Real-time audit log of penetration findings and patches"
      glowColor="purple"
      className="h-full flex flex-col justify-between"
    >
      <div className="relative space-y-4 pt-1">
        {/* Vertical timeline connecting line */}
        <div className="absolute top-3 bottom-3 left-4 w-[1px] bg-gradient-to-b from-[#1e2d4a] via-[#00d4ff]/30 to-[#1e2d4a]" />

        {activities.map((item) => (
          <div key={item.id} className="relative flex items-start gap-3 group">
            {/* Timeline node */}
            <div className="relative z-10 w-8 h-8 rounded-lg bg-[#0f1629] border border-[#1e2d4a] group-hover:border-[#00ff88]/60 flex items-center justify-center shrink-0 shadow-md transition-colors">
              {getActivityIcon(item.type)}
            </div>

            {/* Content card */}
            <div className="flex-1 min-w-0 bg-[#0a0e1a]/50 p-2.5 rounded-lg border border-[#1e2d4a]/60 group-hover:border-slate-600 transition-all">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-semibold text-slate-200 truncate">
                  {item.title}
                </span>
                {item.severity && (
                  <Badge variant={item.severity} size="sm" />
                )}
              </div>

              <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                {item.description}
              </p>

              <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#1e2d4a]/40 text-[10px] font-mono text-slate-500">
                <span className="flex items-center gap-1 text-slate-400">
                  <User className="w-3 h-3 text-[#00d4ff]" />
                  {item.user}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {item.timestamp}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </CyberCard>
  );
};
