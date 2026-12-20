import React from 'react';
import clsx from 'clsx';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  icon,
  iconRight,
  children,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles =
    'relative inline-flex items-center justify-center font-mono font-medium tracking-wide uppercase transition-all duration-200 select-none disabled:opacity-50 disabled:cursor-not-allowed rounded-lg focus:outline-none';

  const variantStyles = {
    primary:
      'bg-[#00ff88]/15 hover:bg-[#00ff88]/25 text-[#00ff88] border border-[#00ff88]/50 hover:border-[#00ff88] shadow-[0_0_15px_rgba(0,255,136,0.25)] hover:shadow-[0_0_20px_rgba(0,255,136,0.5)] active:scale-[0.98]',
    secondary:
      'bg-[#00d4ff]/15 hover:bg-[#00d4ff]/25 text-[#00d4ff] border border-[#00d4ff]/50 hover:border-[#00d4ff] shadow-[0_0_15px_rgba(0,212,255,0.25)] hover:shadow-[0_0_20px_rgba(0,212,255,0.5)] active:scale-[0.98]',
    danger:
      'bg-[#ff6b6b]/15 hover:bg-[#ff6b6b]/25 text-[#ff6b6b] border border-[#ff6b6b]/50 hover:border-[#ff6b6b] shadow-[0_0_15px_rgba(255,107,107,0.25)] hover:shadow-[0_0_20px_rgba(255,107,107,0.5)] active:scale-[0.98]',
    outline:
      'bg-transparent hover:bg-slate-800/60 text-slate-200 border border-[#1e2d4a] hover:border-slate-500 active:scale-[0.98]',
    ghost:
      'bg-transparent hover:bg-slate-800/40 text-slate-300 hover:text-[#00ff88] border border-transparent active:scale-[0.98]',
  }[variant];

  const sizeStyles = {
    sm: 'text-xs px-2.5 py-1.5 gap-1.5',
    md: 'text-xs px-4 py-2 gap-2',
    lg: 'text-sm px-5 py-2.5 gap-2.5',
  }[size];

  return (
    <button
      disabled={disabled || isLoading}
      className={clsx(baseStyles, variantStyles, sizeStyles, className)}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin text-current" />
      ) : (
        icon && <span className="inline-flex shrink-0">{icon}</span>
      )}
      <span>{children}</span>
      {!isLoading && iconRight && (
        <span className="inline-flex shrink-0">{iconRight}</span>
      )}
    </button>
  );
};
