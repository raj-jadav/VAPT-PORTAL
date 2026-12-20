import React from 'react';
import { motion } from 'framer-motion';
import { CyberCard } from '../common/CyberCard';
import { CheckCircle2, ShieldCheck } from 'lucide-react';

interface MitigationGaugeProps {
  mitigatedCount: number;
  totalCount: number;
}

export const MitigationGauge: React.FC<MitigationGaugeProps> = ({
  mitigatedCount,
  totalCount,
}) => {
  const percentage = totalCount > 0 ? Math.round((mitigatedCount / totalCount) * 100) : 0;
  
  // Circumference calculation for radius 45: 2 * PI * 45 = 282.74
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const getColor = () => {
    if (percentage >= 70) return '#00ff88';
    if (percentage >= 40) return '#00d4ff';
    return '#f97316';
  };

  const currentColor = getColor();

  return (
    <CyberCard
      title="REMEDIATION RATE"
      subtitle="Mitigated vs active vulnerabilities"
      glowColor="green"
      className="h-full flex flex-col justify-between"
    >
      <div className="relative flex items-center justify-center py-4">
        <svg className="w-40 h-40 transform -rotate-90">
          {/* Background Track */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke="#1e2d4a"
            strokeWidth="10"
            fill="transparent"
          />

          {/* Animated Glow Fill */}
          <motion.circle
            cx="80"
            cy="80"
            r={radius}
            stroke={currentColor}
            strokeWidth="10"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            strokeLinecap="round"
            fill="transparent"
            style={{
              filter: `drop-shadow(0 0 10px ${currentColor}aa)`,
            }}
          />
        </svg>

        {/* Center Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-3xl font-extrabold font-mono"
            style={{ color: currentColor }}
          >
            {percentage}%
          </motion.span>
          <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase mt-0.5">
            RESOLVED
          </span>
        </div>
      </div>

      {/* Footer stats */}
      <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#1e2d4a]/70 font-mono text-xs">
        <div className="p-2 rounded bg-emerald-950/20 border border-emerald-500/20 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <div>
            <span className="text-[10px] text-slate-400 block uppercase">Mitigated</span>
            <span className="font-bold text-emerald-300">{mitigatedCount}</span>
          </div>
        </div>

        <div className="p-2 rounded bg-slate-900/40 border border-[#1e2d4a] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-slate-400" />
          <div>
            <span className="text-[10px] text-slate-400 block uppercase">Total Vulns</span>
            <span className="font-bold text-slate-200">{totalCount}</span>
          </div>
        </div>
      </div>
    </CyberCard>
  );
};
