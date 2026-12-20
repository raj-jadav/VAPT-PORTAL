import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { CyberCard } from '../common/CyberCard';

interface SeverityDonutProps {
  critical: number;
  high: number;
  medium: number;
  low: number;
  info: number;
}

export const SeverityDonut: React.FC<SeverityDonutProps> = ({
  critical,
  high,
  medium,
  low,
  info,
}) => {
  const data = [
    { name: 'Critical', value: critical, color: '#ff3b3b' },
    { name: 'High', value: high, color: '#ff8800' },
    { name: 'Medium', value: medium, color: '#fbbf24' },
    { name: 'Low', value: low, color: '#00d4ff' },
    { name: 'Informational', value: info, color: '#94a3b8' },
  ].filter((item) => item.value > 0);

  const total = critical + high + medium + low + info;

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const p = payload[0];
      const pct = total > 0 ? ((p.value / total) * 100).toFixed(1) : 0;
      return (
        <div className="bg-[#0f1629] border border-[#1e2d4a] p-2.5 rounded-lg shadow-xl font-mono text-xs">
          <p className="font-semibold text-slate-200 flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: p.payload.color }}
            />
            {p.name}: {p.value} findings
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5">{pct}% of total findings</p>
        </div>
      );
    }
    return null;
  };

  return (
    <CyberCard
      title="SEVERITY BREAKDOWN"
      subtitle="Findings classified by CVSS severity impact"
      glowColor="green"
      className="h-full flex flex-col justify-between"
    >
      <div className="relative h-56 flex items-center justify-center">
        {/* Center overlay stat */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-3xl font-extrabold font-mono text-slate-100 neon-text">
            {total}
          </span>
          <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">
            TOTAL FINDINGS
          </span>
        </div>

        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip content={<CustomTooltip />} />
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={62}
              outerRadius={84}
              paddingAngle={4}
              dataKey="value"
              stroke="#0a0e1a"
              strokeWidth={2}
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.color}
                  style={{
                    filter: `drop-shadow(0 0 6px ${entry.color}88)`,
                  }}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Cyber legend */}
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 pt-3 border-t border-[#1e2d4a]/70 font-mono text-[10px]">
        {data.map((d) => (
          <div key={d.name} className="flex flex-col items-center p-1.5 rounded bg-slate-900/40">
            <div className="flex items-center gap-1 text-slate-400 mb-0.5">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: d.color }}
              />
              <span className="truncate">{d.name.substring(0, 4)}</span>
            </div>
            <span className="font-bold text-slate-200">{d.value}</span>
          </div>
        ))}
      </div>
    </CyberCard>
  );
};
