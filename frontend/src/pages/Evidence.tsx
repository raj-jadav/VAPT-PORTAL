import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FileSearch, Image, FileText, Upload, ExternalLink } from 'lucide-react';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { mockEvidenceItems, mockVulnerabilities } from '../mock/data';

export const Evidence: React.FC = () => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const items = mockEvidenceItems.filter(e => {
    if (search && !e.filename.toLowerCase().includes(search.toLowerCase()) &&
        !e.description.toLowerCase().includes(search.toLowerCase())) return false;
    if (typeFilter === 'image' && !e.file_type.startsWith('image/')) return false;
    if (typeFilter === 'text' && e.file_type.startsWith('image/')) return false;
    return true;
  });

  const getVuln = (id: string) => mockVulnerabilities.find(v => v.id === id);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-mono text-white">
            <span className="text-[#00d4ff]">//</span> EVIDENCE VAULT
          </h1>
          <p className="text-slate-400 text-sm font-mono mt-0.5">
            {mockEvidenceItems.length} proof-of-concept files across all engagements
          </p>
        </div>
        <Button variant="primary" icon={<Upload size={16} />}>Upload Evidence</Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <FileSearch size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search evidence..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-[#0f1629] border border-[#1e2d4a] rounded-lg pl-9 pr-4 py-2.5 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-[#00d4ff]/60"
          />
        </div>
        <div className="flex gap-2">
          {[['all', 'All'], ['image', 'Images'], ['text', 'Logs/Text']].map(([val, label]) => (
            <button
              key={val}
              onClick={() => setTypeFilter(val)}
              className={`text-xs font-mono px-3 py-2 rounded-lg border transition-all ${
                typeFilter === val
                  ? 'bg-[#00d4ff]/10 border-[#00d4ff]/50 text-[#00d4ff]'
                  : 'border-[#1e2d4a] text-slate-400 hover:border-[#00d4ff]/30'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Evidence Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {items.map((item, i) => {
          const vuln = getVuln(item.vulnerability_id);
          const isImage = item.file_type.startsWith('image/');

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="glass-card rounded-xl border border-[#1e2d4a] hover:border-[#00d4ff]/40 transition-all overflow-hidden group"
            >
              {/* Thumbnail */}
              <div className="h-36 bg-[#0a0e1a] relative overflow-hidden">
                {isImage && item.thumbnail_url ? (
                  <img
                    src={item.thumbnail_url}
                    alt={item.filename}
                    className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <FileText size={40} className="text-[#1e2d4a]" />
                  </div>
                )}
                <div className="absolute top-2 right-2">
                  {isImage
                    ? <Image size={14} className="text-[#00d4ff]" />
                    : <FileText size={14} className="text-slate-400" />
                  }
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#0f1629] via-transparent to-transparent" />
              </div>

              <div className="p-4">
                <p className="text-sm font-mono text-white font-bold truncate">{item.filename}</p>
                <p className="text-xs text-slate-400 font-mono mt-0.5 line-clamp-2 leading-relaxed">
                  {item.description}
                </p>

                {vuln && (
                  <div className="mt-3 flex items-center gap-2">
                    <Badge variant={vuln.severity} label={vuln.severity.toUpperCase()} size="sm" />
                    <span className="text-[10px] font-mono text-slate-400 truncate">{vuln.title}</span>
                  </div>
                )}

                <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#1e2d4a]/60">
                  <div>
                    <p className="text-[10px] font-mono text-slate-500">{item.uploaded_by}</p>
                    <p className="text-[10px] font-mono text-slate-600">{item.uploaded_at}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] font-mono text-slate-500">{item.file_size}</span>
                    <button className="ml-2 text-slate-500 hover:text-[#00d4ff] transition-colors">
                      <ExternalLink size={13} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};
