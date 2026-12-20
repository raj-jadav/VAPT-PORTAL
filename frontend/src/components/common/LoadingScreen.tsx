import React from 'react';
import { motion } from 'framer-motion';
import { Shield } from 'lucide-react';

interface LoadingScreenProps {
  message?: string;
  subtext?: string;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  message = 'INITIALIZING SYSTEM DEFENSES...',
  subtext = 'CALIBRATING THREAT INTELLIGENCE & HEURISTICS',
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-[#0a0e1a] flex flex-col items-center justify-center p-6 select-none overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute w-[500px] h-[500px] bg-[#00ff88]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute w-[350px] h-[350px] bg-[#00d4ff]/5 rounded-full blur-2xl pointer-events-none" />

      {/* Cyber animated rings */}
      <div className="relative flex items-center justify-center w-36 h-36 mb-8">
        {/* Outer Ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 rounded-full border-2 border-dashed border-[#00d4ff]/40"
        />

        {/* Middle Ring */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-3 rounded-full border border-t-2 border-r-transparent border-b-2 border-l-transparent border-[#00ff88]"
        />

        {/* Inner Ring */}
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-7 rounded-full bg-[#0f1629] border border-[#1e2d4a] flex items-center justify-center shadow-[0_0_20px_rgba(0,255,136,0.25)]"
        >
          <Shield className="w-8 h-8 text-[#00ff88]" />
        </motion.div>
      </div>

      {/* Futuristic status text */}
      <div className="text-center relative z-10 space-y-2">
        <h2 className="text-base font-mono font-bold tracking-widest text-[#00ff88] uppercase neon-text">
          {message}
        </h2>
        <p className="text-xs font-mono tracking-wider text-slate-400">
          {subtext}
        </p>

        {/* Progress bar simulation */}
        <div className="w-64 h-1 bg-[#1e2d4a] rounded-full mx-auto mt-4 overflow-hidden">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            className="w-1/2 h-full bg-gradient-to-r from-[#00d4ff] to-[#00ff88] rounded-full"
          />
        </div>
      </div>
    </div>
  );
};
