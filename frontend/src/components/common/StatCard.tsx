import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import clsx from 'clsx';

export interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: {
    value: string;
    isPositive?: boolean; // In security, positive might mean decreased vulnerabilities or increased mitigations
    text?: string;
  };
  glowColor?: 'green' | 'cyan' | 'red' | 'purple' | 'yellow';
  subtext?: string;
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon,
  trend,
  glowColor = 'green',
  subtext,
  onClick,
}) => {
  const colorStyles = {
    green: {
      border: 'border-[#00ff88]/30 hover:border-[#00ff88]/70',
      textGlow: 'text-[#00ff88] drop-shadow-[0_0_12px_rgba(0,255,136,0.6)]',
      iconBg: 'bg-[#00ff88]/10 text-[#00ff88] border-[#00ff88]/30',
      badge: 'bg-[#00ff88]/10 text-[#00ff88]',
    },
    cyan: {
      border: 'border-[#00d4ff]/30 hover:border-[#00d4ff]/70',
      textGlow: 'text-[#00d4ff] drop-shadow-[0_0_12px_rgba(0,212,255,0.6)]',
      iconBg: 'bg-[#00d4ff]/10 text-[#00d4ff] border-[#00d4ff]/30',
      badge: 'bg-[#00d4ff]/10 text-[#00d4ff]',
    },
    red: {
      border: 'border-[#ff6b6b]/30 hover:border-[#ff6b6b]/70',
      textGlow: 'text-[#ff6b6b] drop-shadow-[0_0_12px_rgba(255,107,107,0.6)]',
      iconBg: 'bg-[#ff6b6b]/10 text-[#ff6b6b] border-[#ff6b6b]/30',
      badge: 'bg-[#ff6b6b]/10 text-[#ff6b6b]',
    },
    purple: {
      border: 'border-[#8b5cf6]/30 hover:border-[#8b5cf6]/70',
      textGlow: 'text-[#8b5cf6] drop-shadow-[0_0_12px_rgba(139,92,246,0.6)]',
      iconBg: 'bg-[#8b5cf6]/10 text-[#8b5cf6] border-[#8b5cf6]/30',
      badge: 'bg-[#8b5cf6]/10 text-[#8b5cf6]',
    },
    yellow: {
      border: 'border-[#fbbf24]/30 hover:border-[#fbbf24]/70',
      textGlow: 'text-[#fbbf24] drop-shadow-[0_0_12px_rgba(251,191,36,0.6)]',
      iconBg: 'bg-[#fbbf24]/10 text-[#fbbf24] border-[#fbbf24]/30',
      badge: 'bg-[#fbbf24]/10 text-[#fbbf24]',
    },
  }[glowColor];

  return (
    <motion.div
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      onClick={onClick}
      className={clsx(
        'relative bg-[#0f1629]/80 backdrop-blur-md rounded-xl p-5 border shadow-xl transition-all duration-300',
        colorStyles.border,
        onClick && 'cursor-pointer'
      )}
    >
      {/* Subtle top indicator bar */}
      <div className="absolute top-0 left-6 right-6 h-[1px] bg-gradient-to-r from-transparent via-current to-transparent opacity-40 text-current" />

      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-mono tracking-wider uppercase text-slate-400">
            {label}
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={clsx(
                'text-3xl font-bold font-mono tracking-tight',
                colorStyles.textGlow
              )}
            >
              {value}
            </span>
          </div>
        </div>

        <div
          className={clsx(
            'p-2.5 rounded-lg border shadow-inner',
            colorStyles.iconBg
          )}
        >
          {icon}
        </div>
      </div>

      {(trend || subtext) && (
        <div className="mt-4 pt-3 border-t border-[#1e2d4a]/60 flex items-center justify-between text-xs">
          {trend && (
            <div className="flex items-center gap-1 font-mono">
              <span
                className={clsx(
                  'flex items-center font-semibold',
                  trend.isPositive ? 'text-emerald-400' : 'text-rose-400'
                )}
              >
                {trend.isPositive ? (
                  <ArrowUpRight className="w-3.5 h-3.5" />
                ) : (
                  <ArrowDownRight className="w-3.5 h-3.5" />
                )}
                {trend.value}
              </span>
              {trend.text && (
                <span className="text-slate-500 ml-1">{trend.text}</span>
              )}
            </div>
          )}

          {subtext && !trend && (
            <span className="text-slate-400 text-[11px] font-mono">{subtext}</span>
          )}
        </div>
      )}
    </motion.div>
  );
};
