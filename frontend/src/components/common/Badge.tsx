import React from 'react';
import clsx from 'clsx';
import { SeverityLevel, VulnerabilityStatus, MitigationStatus, PriorityLevel } from '../../types';

export type BadgeType = SeverityLevel | VulnerabilityStatus | MitigationStatus | PriorityLevel | 'default';

interface BadgeProps {
  variant?: BadgeType;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  glow?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  label,
  size = 'md',
  glow = true,
  className = '',
  children,
}) => {
  const text = label || children;

  const getVariantStyles = (type: string) => {
    switch (type.toLowerCase()) {
      case 'critical':
        return {
          bg: 'bg-red-950/60 border-red-500/50 text-red-400',
          dot: 'bg-red-500',
          glow: 'shadow-[0_0_10px_rgba(255,107,107,0.4)]',
        };
      case 'high':
        return {
          bg: 'bg-orange-950/60 border-orange-500/50 text-orange-400',
          dot: 'bg-orange-500',
          glow: 'shadow-[0_0_10px_rgba(249,115,22,0.4)]',
        };
      case 'medium':
        return {
          bg: 'bg-yellow-950/60 border-yellow-500/50 text-yellow-400',
          dot: 'bg-yellow-400',
          glow: 'shadow-[0_0_10px_rgba(251,191,36,0.35)]',
        };
      case 'low':
        return {
          bg: 'bg-cyan-950/60 border-cyan-500/50 text-cyan-400',
          dot: 'bg-cyan-400',
          glow: 'shadow-[0_0_10px_rgba(0,212,255,0.35)]',
        };
      case 'informational':
      case 'info':
        return {
          bg: 'bg-slate-900/80 border-slate-600/50 text-slate-300',
          dot: 'bg-slate-400',
          glow: 'shadow-[0_0_8px_rgba(148,163,184,0.25)]',
        };
      // Statuses
      case 'open':
        return {
          bg: 'bg-rose-950/50 border-rose-500/50 text-rose-300',
          dot: 'bg-rose-500 animate-pulse',
          glow: 'shadow-[0_0_10px_rgba(244,63,94,0.35)]',
        };
      case 'in_progress':
        return {
          bg: 'bg-amber-950/50 border-amber-500/50 text-amber-300',
          dot: 'bg-amber-400 animate-ping',
          glow: 'shadow-[0_0_10px_rgba(245,158,11,0.35)]',
        };
      case 'mitigated':
      case 'done':
      case 'verified':
        return {
          bg: 'bg-emerald-950/50 border-emerald-500/50 text-emerald-300',
          dot: 'bg-emerald-400',
          glow: 'shadow-[0_0_10px_rgba(16,185,129,0.35)]',
        };
      case 'todo':
        return {
          bg: 'bg-indigo-950/50 border-indigo-500/50 text-indigo-300',
          dot: 'bg-indigo-400',
          glow: 'shadow-[0_0_8px_rgba(99,102,241,0.25)]',
        };
      case 'accepted':
      case 'false_positive':
        return {
          bg: 'bg-purple-950/50 border-purple-500/50 text-purple-300',
          dot: 'bg-purple-400',
          glow: 'shadow-[0_0_8px_rgba(168,85,247,0.25)]',
        };
      default:
        return {
          bg: 'bg-slate-900 border-slate-700 text-slate-300',
          dot: 'bg-slate-400',
          glow: '',
        };
    }
  };

  const style = getVariantStyles(variant);

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5 tracking-wider',
    md: 'text-xs px-2.5 py-1 tracking-wider',
    lg: 'text-sm px-3.5 py-1.5 tracking-wider',
  }[size];

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full border font-mono font-medium uppercase transition-all duration-200 select-none',
        style.bg,
        glow ? style.glow : '',
        sizeClasses,
        className
      )}
    >
      <span className={clsx('w-1.5 h-1.5 rounded-full', style.dot)} />
      <span>{text}</span>
    </span>
  );
};
