import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Lock, Mail, ArrowRight, Zap, Terminal } from 'lucide-react';
import { useAuthStore } from '../store/auth';
import { Button } from '../components/common/Button';
import toast from 'react-hot-toast';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await login(email, password);
      toast.success('ACCESS GRANTED: Clearance Verified');
      navigate('/dashboard');
    } catch {
      toast.error('ACCESS DENIED: Authentication Failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoAccess = async () => {
    setIsLoading(true);
    await login('demo.analyst@example.com', 'demo');
    toast.success('INSTANT DEMO CLEARANCE GRANTED');
    navigate('/dashboard');
    setIsLoading(false);
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-[#0a0e1a] text-slate-100 overflow-hidden p-4 select-none">
      {/* Background Cyber Grid lines & ambient glow */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e2d4a1f_1px,transparent_1px),linear-gradient(to_bottom,#1e2d4a1f_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />
      <div className="absolute w-[600px] h-[600px] bg-[#00ff88]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-[500px] h-[500px] bg-[#00d4ff]/5 rounded-full blur-3xl pointer-events-none" />

      {/* Cyber terminal scan line */}
      <div className="absolute inset-0 scanner-container opacity-30 pointer-events-none" />

      {/* Center Glassmorphism Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="relative z-10 w-full max-w-md bg-[#0f1629]/80 backdrop-blur-2xl border border-[#1e2d4a] rounded-2xl p-8 shadow-[0_25px_60px_rgba(0,0,0,0.8),0_0_30px_rgba(0,255,136,0.15)] overflow-hidden"
      >
        {/* Animated accent gradient top border */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#00ff88] via-[#00d4ff] to-[#8b5cf6]" />

        {/* Corner Cyber Cutouts */}
        <div className="absolute top-2 left-2 w-2 h-2 border-t-2 border-l-2 border-[#00ff88]" />
        <div className="absolute top-2 right-2 w-2 h-2 border-t-2 border-r-2 border-[#00d4ff]" />
        <div className="absolute bottom-2 left-2 w-2 h-2 border-b-2 border-l-2 border-[#8b5cf6]" />
        <div className="absolute bottom-2 right-2 w-2 h-2 border-b-2 border-r-2 border-[#00ff88]" />

        {/* Logo Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-[#00ff88]/10 border border-[#00ff88]/40 shadow-[0_0_20px_rgba(0,255,136,0.3)] mb-3">
            <Shield className="w-8 h-8 text-[#00ff88]" />
          </div>

          <h1 className="text-2xl font-black font-mono tracking-wider text-white">
            <span className="text-[#00ff88]">VAPT</span>
            <span className="text-slate-500 mx-1">//</span>
            <span className="text-[#00d4ff]">PORTAL</span>
          </h1>
          <p className="text-xs font-mono text-slate-400 mt-1 uppercase tracking-widest">
            Vulnerability Assessment & Pentest Command
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#00d4ff]" />
              <span>Operator Identification (Email)</span>
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="operator@security.internal"
              className="w-full bg-[#0a0e1a] border border-[#1e2d4a] focus:border-[#00ff88] focus:shadow-[0_0_15px_rgba(0,255,136,0.25)] rounded-xl px-4 py-2.5 text-xs font-mono text-slate-100 placeholder-slate-500 focus:outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#00ff88]" />
              <span>Passphrase / Biometric Token</span>
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full bg-[#0a0e1a] border border-[#1e2d4a] focus:border-[#00ff88] focus:shadow-[0_0_15px_rgba(0,255,136,0.25)] rounded-xl px-4 py-2.5 text-xs font-mono text-slate-100 placeholder-slate-500 focus:outline-none transition-all"
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-1">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                defaultChecked
                className="accent-[#00ff88] rounded"
              />
              <span>Remember Hardware Key</span>
            </label>
            <span className="text-[#00d4ff] hover:underline cursor-pointer">
              Reset Token?
            </span>
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              className="w-full py-3 text-xs font-bold tracking-widest"
              iconRight={<ArrowRight className="w-4 h-4" />}
            >
              INITIALIZE SESSION
            </Button>
          </div>
        </form>

        {/* Quick Demo Access Button */}
        <div className="mt-5 pt-4 border-t border-[#1e2d4a] text-center">
          <button
            type="button"
            onClick={handleDemoAccess}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 p-2.5 rounded-xl bg-[#00d4ff]/10 hover:bg-[#00d4ff]/20 border border-[#00d4ff]/40 text-[#00d4ff] text-xs font-mono font-semibold transition-all shadow-[0_0_15px_rgba(0,212,255,0.15)] hover:shadow-[0_0_20px_rgba(0,212,255,0.35)]"
          >
            <Zap className="w-4 h-4" />
            <span>INSTANT DEMO ACCESS (ONE-CLICK)</span>
          </button>

          <p className="text-[10px] font-mono text-slate-500 mt-3 flex items-center justify-center gap-1">
            <Terminal className="w-3 h-3" />
            SECURE ENCLAVE • ZERO EXTERNAL TELEMETRY
          </p>
        </div>
      </motion.div>
    </div>
  );
};
