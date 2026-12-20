import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { CyberCard } from '../common/CyberCard';
import { mockTrendData } from '../../mock/data';

interface TrendChartProps {
  data?: typeof mockTrendData;
}

export const TrendChart: React.FC<TrendChartProps> = ({ data = mockTrendData }) => {
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#0f1629] border border-[#1e2d4a] p-3 rounded-lg shadow-2xl font-mono text-xs">
          <p className="text-slate-300 font-bold mb-1.5 border-b border-[#1e2d4a] pb-1">
            Timeline: {label}
          </p>
          <div className="space-y-1">
            <p className="text-red-400">Critical: {payload[0]?.payload.critical}</p>
            <p className="text-orange-400">High: {payload[0]?.payload.high}</p>
            <p className="text-[#00ff88]">Mitigated: {payload[0]?.payload.mitigated}</p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <CyberCard
      title="DISCOVERY & REMEDIATION VELOCITY (30 DAYS)"
      subtitle="Cumulative findings vs verified mitigations"
      glowColor="green"
      className="h-full flex flex-col justify-between"
    >
      <div className="h-56 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              {/* Neon Green Gradient */}
              <linearGradient id="neonGreenGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00ff88" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#00ff88" stopOpacity={0.0} />
              </linearGradient>

              {/* Cyan Gradient */}
              <linearGradient id="neonCyanGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#00d4ff" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" opacity={0.5} />
            <XAxis
              dataKey="date"
              stroke="#64748b"
              fontSize={10}
              tickLine={false}
              axisLine={{ stroke: '#1e2d4a' }}
              fontFamily="monospace"
            />
            <YAxis
              stroke="#64748b"
              fontSize={10}
              tickLine={false}
              axisLine={{ stroke: '#1e2d4a' }}
              fontFamily="monospace"
            />
            <Tooltip content={<CustomTooltip />} />

            <Area
              type="monotone"
              dataKey="critical"
              stroke="#ff3b3b"
              strokeWidth={2}
              fill="none"
              name="Critical"
            />
            <Area
              type="monotone"
              dataKey="high"
              stroke="#00d4ff"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#neonCyanGradient)"
              name="High"
            />
            <Area
              type="monotone"
              dataKey="mitigated"
              stroke="#00ff88"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#neonGreenGradient)"
              name="Mitigated"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center justify-end gap-4 mt-3 pt-3 border-t border-[#1e2d4a]/70 font-mono text-[10px]">
        <span className="flex items-center gap-1.5 text-slate-300">
          <span className="w-2.5 h-0.5 bg-[#00ff88] rounded" /> Mitigated
        </span>
        <span className="flex items-center gap-1.5 text-slate-300">
          <span className="w-2.5 h-0.5 bg-[#00d4ff] rounded" /> High Findings
        </span>
        <span className="flex items-center gap-1.5 text-slate-300">
          <span className="w-2.5 h-0.5 bg-[#ff3b3b] rounded" /> Critical Findings
        </span>
      </div>
    </CyberCard>
  );
};
