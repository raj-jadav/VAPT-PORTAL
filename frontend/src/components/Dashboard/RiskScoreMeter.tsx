import React from 'react';
import { motion } from 'framer-motion';
import { CyberCard } from '../common/CyberCard';
import { ShieldAlert, AlertTriangle, CheckCircle, Flame } from 'lucide-react';
import clsx from 'clsx';

interface RiskScoreMeterProps {
  score: number; // 0 to 100
}

export const RiskScoreMeter: React.FC<RiskScoreMeterProps> = ({ score = 68 }) => {
  const normalizedScore = Math.min(Math.max(score, 0), 100);

  const getThreatCategory = (val: number) => {
    if (val >= 85) {
      return {
        label: 'DEFCON 1 // EXTREME THREAT',
        color: '#ff3b3b',
        textColor: 'text-red-400',
        bgColor: 'bg-red-950/40 border-red-500/40',
        icon: Flame,
      };
    } else if (val >= 65) {
      return {
        label: 'DEFCON 2 // HIGH RISK ELEVATED',
        color: '#ff8800',
        textColor: 'text-orange-400',
        bgColor: 'bg-orange-950/40 border-orange-500/40',
        icon: ShieldAlert,
      };
    } else if (val >= 40) {
      return {
        label: 'DEFCON 3 // MODERATE EXPOSURE',
        color: '#fbbf24',
        textColor: 'text-yellow-400',
        bgColor: 'bg-yellow-950/40 border-yellow-500/40',
        icon: AlertTriangle,
      };
    } else {
      return {
        label: 'DEFCON 4 // SECURE POSTURE',
        color: '#00ff88',
        textColor: 'text-emerald-400',
        bgColor: 'bg-emerald-950/40 border-emerald-500/40',
        icon: CheckCircle,
      };
    }
  };

  const threat = getThreatCategory(normalizedScore);
  const Icon = threat.icon;

  return (
    <CyberCard
      title="SYSTEM RISK SCORE (0-100)"
      subtitle="Aggregated CVSS vulnerability exposure index"
      glowColor="red"
      className="h-full flex flex-col justify-between"
    >
      <div className="flex flex-col items-center justify-center py-2">
        {/* Main numeric score */}
        <div className="relative flex items-center justify-center my-2">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center"
          >
            <span
              className="text-5xl font-black font-mono tracking-tight"
              style={{
                color: threat.color,
                textShadow: `0 0 16px ${threat.color}99`,
              }}
            >
              {normalizedScore.toFixed(1)}
            </span>
            <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase mt-1">
              AGGREGATE THREAT INDEX
            </span>
          </motion.div>
        </div>

        {/* Progress bar gauge with zones */}
        <div className="w-full mt-3">
          <div className="relative h-2.5 w-full bg-[#1e2d4a] rounded-full overflow-hidden p-0.5 border border-slate-700/50">
            {/* Zone background marks */}
            <div className="absolute inset-0 flex">
              <div className="w-[40%] bg-emerald-500/20 border-r border-slate-800" />
              <div className="w-[25%] bg-yellow-500/20 border-r border-slate-800" />
              <div className="w-[20%] bg-orange-500/20 border-r border-slate-800" />
              <div className="w-[15%] bg-red-500/20" />
            </div>

            {/* Active needle/fill */}
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${normalizedScore}%` }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
              className="h-full rounded-full relative z-10"
              style={{
                backgroundColor: threat.color,
                boxShadow: `0 0 10px ${threat.color}`,
              }}
            />
          </div>

          <div className="flex justify-between font-mono text-[9px] text-slate-500 mt-1.5 px-0.5">
            <span>0 (SAFE)</span>
            <span>40 (MED)</span>
            <span>65 (HIGH)</span>
            <span>85 (CRIT)</span>
            <span>100</span>
          </div>
        </div>
      </div>

      {/* Threat Level Badge */}
      <div
        className={clsx(
          'p-2.5 rounded-lg border flex items-center justify-center gap-2 font-mono text-xs font-semibold mt-3',
          threat.bgColor,
          threat.textColor
        )}
      >
        <Icon className="w-4 h-4" />
        <span className="tracking-wider">{threat.label}</span>
      </div>
    </CyberCard>
  );
};
