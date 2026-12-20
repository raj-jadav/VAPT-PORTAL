import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Vulnerability } from '../../types';
import { CyberCard } from '../common/CyberCard';
import clsx from 'clsx';

interface RiskHeatmapProps {
  vulnerabilities: Vulnerability[];
  onSelectVuln?: (vuln: Vulnerability) => void;
}

export const RiskHeatmap: React.FC<RiskHeatmapProps> = ({
  vulnerabilities,
  onSelectVuln,
}) => {
  const [hoveredCell, setHoveredCell] = useState<{
    impact: number;
    likelihood: number;
    vulns: Vulnerability[];
  } | null>(null);

  const likelihoodLabels = ['5 - Certain', '4 - Likely', '3 - Possible', '2 - Unlikely', '1 - Rare'];
  const impactLabels = ['1 - Negl.', '2 - Minor', '3 - Mod.', '4 - Major', '5 - Catastr.'];

  // Calculate zone color for impact & likelihood (1-5)
  const getCellZone = (impact: number, likelihood: number) => {
    const score = impact * likelihood;
    if (score >= 16) {
      return {
        bg: 'bg-red-950/40 border-red-500/30 hover:border-red-400 hover:bg-red-900/50',
        label: 'CRITICAL',
        dotColor: 'bg-red-400 shadow-[0_0_8px_#ff3b3b]',
      };
    } else if (score >= 10) {
      return {
        bg: 'bg-orange-950/40 border-orange-500/30 hover:border-orange-400 hover:bg-orange-900/50',
        label: 'HIGH',
        dotColor: 'bg-orange-400 shadow-[0_0_8px_#ff8800]',
      };
    } else if (score >= 5) {
      return {
        bg: 'bg-yellow-950/40 border-yellow-500/30 hover:border-yellow-400 hover:bg-yellow-900/50',
        label: 'MEDIUM',
        dotColor: 'bg-yellow-400 shadow-[0_0_8px_#fbbf24]',
      };
    } else {
      return {
        bg: 'bg-emerald-950/40 border-emerald-500/30 hover:border-emerald-400 hover:bg-emerald-900/50',
        label: 'LOW',
        dotColor: 'bg-emerald-400 shadow-[0_0_8px_#00ff88]',
      };
    }
  };

  // Group vulnerabilities by impact (1-5) and likelihood (1-5)
  const getCellVulns = (impact: number, likelihood: number) => {
    return vulnerabilities.filter(
      (v) =>
        Math.round(v.impact || 3) === impact &&
        Math.round(v.likelihood || 3) === likelihood
    );
  };

  return (
    <CyberCard
      title="THREAT RISK MATRIX (5X5 HEATMAP)"
      subtitle="Dynamic probability vs business impact distribution"
      glowColor="cyan"
      className="h-full flex flex-col justify-between"
    >
      <div className="relative pt-2">
        {/* Y-axis label */}
        <div className="flex items-center">
          <div className="-rotate-90 text-[10px] font-mono tracking-widest text-slate-400 uppercase w-6 text-center select-none font-bold">
            LIKELIHOOD
          </div>

          <div className="flex-1">
            <div className="grid grid-rows-5 gap-1.5">
              {[5, 4, 3, 2, 1].map((likelihood, lIdx) => (
                <div key={likelihood} className="flex items-center gap-2">
                  <span className="w-20 text-[10px] font-mono text-slate-400 text-right truncate">
                    {likelihoodLabels[lIdx]}
                  </span>

                  <div className="grid grid-cols-5 gap-1.5 flex-1">
                    {[1, 2, 3, 4, 5].map((impact) => {
                      const zone = getCellZone(impact, likelihood);
                      const cellVulns = getCellVulns(impact, likelihood);
                      const hasVulns = cellVulns.length > 0;

                      return (
                        <motion.div
                          key={`${likelihood}-${impact}`}
                          whileHover={{ scale: 1.05 }}
                          onMouseEnter={() =>
                            setHoveredCell({ impact, likelihood, vulns: cellVulns })
                          }
                          onMouseLeave={() => setHoveredCell(null)}
                          className={clsx(
                            'relative h-11 rounded-md border flex items-center justify-center transition-all cursor-pointer font-mono text-xs',
                            zone.bg,
                            hasVulns && 'font-bold text-white'
                          )}
                        >
                          {hasVulns ? (
                            <div className="flex items-center gap-1">
                              <span
                                className={clsx(
                                  'w-2 h-2 rounded-full animate-pulse',
                                  zone.dotColor
                                )}
                              />
                              <span className="text-xs">{cellVulns.length}</span>
                            </div>
                          ) : (
                            <span className="text-[9px] text-slate-600 opacity-40">
                              {impact * likelihood}
                            </span>
                          )}
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* X-axis labels */}
            <div className="flex items-center gap-2 mt-2">
              <span className="w-20" />
              <div className="grid grid-cols-5 gap-1.5 flex-1 text-center font-mono text-[10px] text-slate-400">
                {impactLabels.map((label) => (
                  <span key={label} className="truncate">
                    {label}
                  </span>
                ))}
              </div>
            </div>

            <div className="text-center text-[10px] font-mono tracking-widest text-slate-400 uppercase mt-1 select-none font-bold">
              IMPACT
            </div>
          </div>
        </div>

        {/* Hover detail tooltip */}
        <AnimatePresence>
          {hoveredCell && hoveredCell.vulns.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 5 }}
              className="absolute left-6 right-6 -bottom-2 translate-y-full z-30 bg-[#0f1629] border border-[#00d4ff]/50 rounded-lg p-3 shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-center justify-between border-b border-[#1e2d4a] pb-1.5 mb-2 font-mono text-xs">
                <span className="text-[#00d4ff] font-semibold">
                  Impact {hoveredCell.impact} / Likelihood {hoveredCell.likelihood}
                </span>
                <span className="text-slate-400">
                  {hoveredCell.vulns.length} Vulnerabilit{hoveredCell.vulns.length === 1 ? 'y' : 'ies'}
                </span>
              </div>
              <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                {hoveredCell.vulns.map((v) => (
                  <div
                    key={v.id}
                    onClick={() => onSelectVuln && onSelectVuln(v)}
                    className="flex items-center justify-between text-[11px] p-1.5 rounded bg-slate-900/60 hover:bg-[#131c35] text-slate-200 cursor-pointer font-mono"
                  >
                    <span className="truncate max-w-[220px]">{v.title}</span>
                    <span className="uppercase text-[10px] text-[#00ff88]">
                      CVSS {v.cvss_score}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 mt-3 pt-3 border-t border-[#1e2d4a]/70 font-mono text-[10px] text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400" /> Low (1-4)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-yellow-400" /> Med (5-9)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-orange-400" /> High (10-15)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-red-400" /> Crit (16-25)
        </span>
      </div>
    </CyberCard>
  );
};
