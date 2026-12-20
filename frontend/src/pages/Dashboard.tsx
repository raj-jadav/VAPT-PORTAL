import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldAlert, AlertTriangle, CheckCircle2,
  Activity, Target, Zap, Clock
} from 'lucide-react';
import { StatCard } from '../components/common/StatCard';
import { RiskHeatmap } from '../components/Dashboard/RiskHeatmap';
import { SeverityDonut } from '../components/Dashboard/SeverityDonut';
import { TrendChart } from '../components/Dashboard/TrendChart';
import { MitigationGauge } from '../components/Dashboard/MitigationGauge';
import { RiskScoreMeter } from '../components/Dashboard/RiskScoreMeter';
import { RecentActivity } from '../components/Dashboard/RecentActivity';
import { CyberCard } from '../components/common/CyberCard';
import { Badge } from '../components/common/Badge';
import { VulnDetailModal } from '../components/Vulnerability/VulnDetailModal';
import {
  mockDashboardStats, mockVulnerabilities, mockTrendData
} from '../mock/data';
import { Vulnerability } from '../types';

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export const Dashboard: React.FC = () => {
  const stats = mockDashboardStats;
  const vulns = mockVulnerabilities;
  const [selectedVuln, setSelectedVuln] = useState<Vulnerability | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const openVuln = (v: Vulnerability) => {
    setSelectedVuln(v);
    setModalOpen(true);
  };

  const openCritical = vulns.filter(v => v.severity === 'critical' && v.status === 'open');

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Page Header */}
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-mono text-white tracking-tight">
            <span className="text-[#00ff88]">//</span> SECURITY COMMAND CENTER
          </h1>
          <p className="text-slate-400 text-sm font-mono mt-0.5">
            Real-time vulnerability intelligence &amp; risk posture overview
          </p>
        </div>
        <div className="flex items-center gap-2 bg-[#0f1629] border border-[#1e2d4a] rounded-lg px-4 py-2">
          <span className="w-2 h-2 rounded-full bg-[#00ff88] animate-pulse" />
          <span className="text-xs font-mono text-[#00ff88]">LIVE MONITORING</span>
        </div>
      </motion.div>

      {/* Stat Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard label="Total Vulns" value={stats.total_vulnerabilities} icon={<ShieldAlert size={18} />} glowColor="cyan" />
        <StatCard label="Critical" value={stats.critical_count} icon={<AlertTriangle size={18} />} glowColor="red" />
        <StatCard label="High Risk" value={stats.high_count} icon={<Zap size={18} />} glowColor="yellow" />
        <StatCard label="Open" value={stats.open_vulns} icon={<Activity size={18} />} glowColor="yellow" />
        <StatCard label="Mitigated" value={stats.mitigated_vulns} icon={<CheckCircle2 size={18} />} glowColor="green" />
        <StatCard label="Risk Score" value={stats.risk_score_avg.toFixed(1)} icon={<Target size={18} />} glowColor="purple" />
      </motion.div>

      {/* Row 2: Donut + Trend */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SeverityDonut
          critical={stats.critical_count}
          high={stats.high_count}
          medium={stats.medium_count}
          low={stats.low_count}
          info={stats.info_count}
        />
        <div className="lg:col-span-2">
          <TrendChart data={mockTrendData} />
        </div>
      </motion.div>

      {/* Row 3: Heatmap + Gauges */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <RiskHeatmap vulnerabilities={vulns} onSelectVuln={openVuln} />
        </div>
        <div className="flex flex-col gap-4">
          <MitigationGauge mitigatedCount={stats.mitigated_vulns} totalCount={stats.total_vulnerabilities} />
          <RiskScoreMeter score={stats.risk_score_avg} />
        </div>
      </motion.div>

      {/* Row 4: Activity + Top Critical */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <RecentActivity activities={stats.recent_activity} />

        <CyberCard title="CRITICAL OPEN FINDINGS" subtitle="Requires immediate attention" glowColor="red">
          <div className="space-y-2 mt-1">
            {openCritical.length === 0 && (
              <p className="text-sm text-slate-400 font-mono text-center py-4">
                ✓ No open critical findings
              </p>
            )}
            {openCritical.map((v) => (
              <motion.div
                key={v.id}
                whileHover={{ x: 4 }}
                onClick={() => openVuln(v)}
                className="flex items-start gap-3 p-3 rounded-lg bg-red-950/20 border border-red-500/20 hover:border-red-500/50 cursor-pointer transition-all"
              >
                <AlertTriangle size={16} className="text-red-400 mt-0.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-mono text-white truncate">{v.title}</p>
                  <p className="text-xs text-slate-400 truncate font-mono mt-0.5">{v.affected_asset}</p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <Badge variant="critical" label="CRITICAL" size="sm" />
                  <span className="text-[10px] font-mono text-red-400">CVSS {v.cvss_score}</span>
                </div>
              </motion.div>
            ))}
            {vulns.filter(v => v.severity === 'high' && v.status === 'open').slice(0, 2).map(v => (
              <motion.div
                key={v.id}
                whileHover={{ x: 4 }}
                onClick={() => openVuln(v)}
                className="flex items-start gap-3 p-3 rounded-lg bg-orange-950/20 border border-orange-500/20 hover:border-orange-500/50 cursor-pointer transition-all"
              >
                <Clock size={16} className="text-orange-400 mt-0.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-mono text-white truncate">{v.title}</p>
                  <p className="text-xs text-slate-400 truncate font-mono mt-0.5">{v.affected_asset}</p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <Badge variant="high" label="HIGH" size="sm" />
                  <span className="text-[10px] font-mono text-orange-400">CVSS {v.cvss_score}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </CyberCard>
      </motion.div>

      <VulnDetailModal
        vuln={selectedVuln}
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setSelectedVuln(null); }}
      />
    </motion.div>
  );
};
