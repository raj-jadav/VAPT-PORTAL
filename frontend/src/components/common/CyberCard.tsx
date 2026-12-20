import React from 'react';
import clsx from 'clsx';
import { motion, HTMLMotionProps } from 'framer-motion';

export interface CyberCardProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  glowColor?: 'green' | 'cyan' | 'red' | 'purple' | 'yellow' | 'none';
  header?: React.ReactNode;
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  scanner?: boolean;
  cornerAccent?: boolean;
  className?: string;
}

export const CyberCard: React.FC<CyberCardProps> = ({
  children,
  glowColor = 'none',
  header,
  title,
  subtitle,
  action,
  scanner = false,
  cornerAccent = true,
  className = '',
  ...motionProps
}) => {
  const glowMap = {
    green: 'hover:border-[#00ff88]/60 hover:shadow-[0_0_25px_rgba(0,255,136,0.2)]',
    cyan: 'hover:border-[#00d4ff]/60 hover:shadow-[0_0_25px_rgba(0,212,255,0.2)]',
    red: 'hover:border-[#ff6b6b]/60 hover:shadow-[0_0_25px_rgba(255,107,107,0.2)]',
    purple: 'hover:border-[#8b5cf6]/60 hover:shadow-[0_0_25px_rgba(139,92,246,0.2)]',
    yellow: 'hover:border-[#fbbf24]/60 hover:shadow-[0_0_25px_rgba(251,191,36,0.2)]',
    none: 'hover:border-slate-700/80',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={clsx(
        'relative bg-[#0f1629]/80 backdrop-blur-md border border-[#1e2d4a] rounded-xl p-5 text-slate-100 shadow-xl transition-all duration-300',
        scanner && 'scanner-container',
        glowMap[glowColor],
        className
      )}
      {...motionProps}
    >
      {/* Cyber Corner Marks */}
      {cornerAccent && (
        <>
          <div className="absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-[#00d4ff]/60 rounded-tl pointer-events-none" />
          <div className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-[#00d4ff]/60 rounded-tr pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-[#00ff88]/50 rounded-bl pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 border-[#00ff88]/50 rounded-br pointer-events-none" />
        </>
      )}

      {/* Card Header */}
      {(header || title || action) && (
        <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-[#1e2d4a]/70">
          {header ? (
            header
          ) : (
            <div>
              {title && (
                <h3 className="text-sm font-semibold tracking-wide uppercase text-slate-200 font-mono flex items-center gap-2">
                  <span className="w-1.5 h-3.5 bg-[#00ff88] rounded-sm inline-block" />
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
              )}
            </div>
          )}
          {action && <div className="flex items-center gap-2">{action}</div>}
        </div>
      )}

      {/* Content */}
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
};
