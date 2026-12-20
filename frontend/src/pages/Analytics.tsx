import React from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, Legend,
  RadarChart, PolarGrid, PolarAngleAxis, Radar
} from 'recharts';
import { CyberCard } from '../components/common/CyberCard';
import { mockMonthlyAnalytics, mockOwaspTop10Coverage, mockTrendData } from '../mock/data';

const COLORS = {
  critical: '#ff4444',
  high: '#ff8800',
  medium: '#fbbf24',
  low: '#3b82f6',
  resolved: '#00ff88',
};

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0f1629] border border-[#1e2d4a] rounded-lg p-3 text-xs font-mono shadow-xl">
      <p className="text-[#00d4ff] font-bold mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }}>{p.name}: {p.value}</p>
      ))}
    </div>
  );
};

const mitigationVelocity = [
  { severity: 'Critical', avgDays: 4.2 },
  { severity: 'High', avgDays: 8.7 },
  { severity: 'Medium', avgDays: 18.3 },
  { severity: 'Low', avgDays: 35.1 },
  { severity: 'Info', avgDays: 60.0 },
];

const topCategories = [
  { category: 'Security Misconfig', count: 21 },
  { category: 'Injection', count: 14 },
  { category: 'Broken Access Control', count: 18 },
  { category: 'Crypto Failures', count: 9 },
  { category: 'Auth Failures', count: 7 },
  { category: 'SSRF', count: 3 },
  { category: 'XSS', count: 8 },
  { category: 'Deserialization', count: 5 },
];

export const Analytics: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-2xl font-bold font-mono text-white">
          <span className="text-[#8b5cf6]">//</span> THREAT ANALYTICS
        </h1>
        <p className="text-slate-400 text-sm font-mono mt-0.5">
          Intelligence trends · Risk velocity · Compliance posture
        </p>
      </div>

      {/* Monthly Severity Trend */}
      <CyberCard title="MONTHLY SEVERITY TREND" subtitle="6-month vulnerability discovery breakdown" glowColor="purple">
        <div className="h-64 mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={mockMonthlyAnalytics}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" />
              <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'monospace' }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'monospace' }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'monospace', color: '#64748b' }} />
              <Bar dataKey="critical" fill={COLORS.critical} name="Critical" radius={[2,2,0,0]} />
              <Bar dataKey="high" fill={COLORS.high} name="High" radius={[2,2,0,0]} />
              <Bar dataKey="medium" fill={COLORS.medium} name="Medium" radius={[2,2,0,0]} />
              <Bar dataKey="low" fill={COLORS.low} name="Low" radius={[2,2,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CyberCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mitigation Velocity */}
        <CyberCard title="MITIGATION VELOCITY" subtitle="Avg days to remediate by severity" glowColor="green">
          <div className="h-52 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mitigationVelocity} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'monospace' }} unit="d" />
                <YAxis dataKey="severity" type="category" tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'monospace' }} width={60} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="avgDays" name="Avg Days" fill="#00ff88" radius={[0,4,4,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CyberCard>

        {/* Top Categories */}
        <CyberCard title="TOP VULN CATEGORIES" subtitle="Finding distribution by category" glowColor="cyan">
          <div className="h-52 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topCategories} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'monospace' }} />
                <YAxis dataKey="category" type="category" tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'monospace' }} width={110} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Count" fill="#00d4ff" radius={[0,4,4,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CyberCard>
      </div>

      {/* OWASP Top 10 Radar */}
      <CyberCard title="OWASP TOP 10 COVERAGE" subtitle="Security testing coverage by OWASP category (%)" glowColor="red">
        <div className="h-72 mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={mockOwaspTop10Coverage}>
              <PolarGrid stroke="#1e2d4a" />
              <PolarAngleAxis
                dataKey="category"
                tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'monospace' }}
              />
              <Radar
                name="Coverage %"
                dataKey="percentage"
                stroke="#00d4ff"
                fill="#00d4ff"
                fillOpacity={0.15}
                dot={{ fill: '#00d4ff', r: 3 }}
              />
              <Radar
                name="Finding Count"
                dataKey="count"
                stroke="#00ff88"
                fill="#00ff88"
                fillOpacity={0.1}
                dot={{ fill: '#00ff88', r: 3 }}
              />
              <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'monospace', color: '#64748b' }} />
              <Tooltip content={<CustomTooltip />} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </CyberCard>

      {/* Discovery Trend */}
      <CyberCard title="CUMULATIVE DISCOVERY TREND" subtitle="Vulnerabilities found vs mitigated over time" glowColor="cyan">
        <div className="h-52 mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={mockTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'monospace' }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'monospace' }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'monospace', color: '#64748b' }} />
              <Line type="monotone" dataKey="critical" stroke={COLORS.critical} strokeWidth={2} dot={false} name="Critical" />
              <Line type="monotone" dataKey="high" stroke={COLORS.high} strokeWidth={2} dot={false} name="High" />
              <Line type="monotone" dataKey="mitigated" stroke={COLORS.resolved} strokeWidth={2} dot={false} name="Mitigated" strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CyberCard>
    </motion.div>
  );
};
