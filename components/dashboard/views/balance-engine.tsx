'use client';

import { motion, useAnimation } from "motion/react";
import { GitMerge, ArrowRight, TrendingDown, Infinity, Zap } from "lucide-react";
import { useEffect, useState } from "react";

export function BalanceEngine() {
  const [isOptimized, setIsOptimized] = useState(false);
  const controls = useAnimation();

  useEffect(() => {
    if (isOptimized) {
      controls.start("optimized");
    } else {
      controls.start("naive");
    }
  }, [isOptimized, controls]);

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-20">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sys-bg to-sys-bg-alt border border-sys-gray/10 mx-auto flex items-center justify-center mb-6 shadow-xl relative overflow-hidden">
          <div className="absolute inset-0 bg-[#00E5FF]/20 blur-xl" />
          <GitMerge className="w-8 h-8 text-[#00E5FF] relative z-10" />
        </div>
        <h2 className="text-3xl font-medium tracking-tight text-sys-text mb-4">Debt Simplification Engine</h2>
        <p className="text-sys-muted">
          Our proprietary algorithm computes the minimum possible transactions required to settle all debts in a group. It processes complex O(N²) relationships and reduces them to O(N) linear settlements.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <MetricCard icon={<Infinity />} title="Naive Complexity" value="O(N²)" desc="Traditional split systems" />
        <MetricCard icon={<TrendingDown />} title="Split Optimization" value="O(N)" desc="Linear settlement processing" />
        <MetricCard icon={<Zap />} title="Transactions Saved" value="73%" desc="Across all active groups" />
      </div>

      {/* Engine Simulator */}
      <div className="rounded-[32px] bg-sys-bg border border-sys-gray/10 shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-sys-gray/5 flex items-center justify-between bg-sys-bg-alt">
          <div className="flex items-center gap-4">
            <span className="text-[#e7e7e2] font-medium">Graph Visualizer</span>
            <span className="px-2 py-1 bg-sys-gray/5 rounded text-sys-muted text-xs font-mono">Tokyo Trip 2024</span>
          </div>
          
          <div className="flex items-center gap-2 p-1 bg-sys-bg border border-sys-gray/10 rounded-lg">
            <button 
              onClick={() => setIsOptimized(false)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${!isOptimized ? 'bg-sys-gray/10 text-sys-text' : 'text-sys-muted hover:text-sys-gray'}`}
            >
              Naive Graph
            </button>
            <button 
              onClick={() => setIsOptimized(true)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${isOptimized ? 'bg-[#00E5FF]/10 text-[#00E5FF]' : 'text-sys-muted hover:text-sys-gray'}`}
            >
              <Zap className="w-3.5 h-3.5" /> Optimized
            </button>
          </div>
        </div>

        <div className="relative h-[500px] w-full flex items-center justify-center bg-gradient-to-b from-sys-bg to-[#0A0D0A]">
           <div className={`absolute inset-0 transition-opacity duration-1000 ${isOptimized ? 'opacity-100' : 'opacity-0'} pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(0,229,255,0.05),transparent_70%)]`} />
           
           <div className="relative w-[400px] h-[400px]">
             <Node id="A" pos="top-0 left-1/2 -translate-x-1/2" label="Alice" />
             <Node id="B" pos="top-1/3 right-0" label="Bob" />
             <Node id="C" pos="bottom-1/4 right-[10%]" label="Charlie" />
             <Node id="D" pos="bottom-1/4 left-[10%]" label="David" />
             <Node id="E" pos="top-1/3 left-0" label="Eve" />

             {/* SVG Edges */}
             <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
                <defs>
                  <marker id="arrowHead-naive" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
                    <polygon points="0 0, 6 3, 0 6" fill="var(--text-muted)" />
                  </marker>
                  <marker id="arrowHead-opt" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
                    <polygon points="0 0, 6 3, 0 6" fill="#00E5FF" />
                  </marker>
                </defs>

                {/* Naive Graph (Complex) */}
                <motion.g
                  initial={{ opacity: 1 }}
                  animate={{ opacity: isOptimized ? 0 : 1 }}
                  transition={{ duration: 0.5 }}
                >
                  <Edge x1="50%" y1="0" x2="100%" y2="33%" label="$50" marker="arrowHead-naive" color="var(--text-muted)" dashed />
                  <Edge x1="100%" y1="33%" x2="90%" y2="75%" label="$20" marker="arrowHead-naive" color="var(--text-muted)" dashed />
                  <Edge x1="0" y1="33%" x2="50%" y2="0" label="$80" marker="arrowHead-naive" color="var(--text-muted)" dashed />
                  <Edge x1="10%" y1="75%" x2="0" y2="33%" label="$30" marker="arrowHead-naive" color="var(--text-muted)" dashed />
                  <Edge x1="50%" y1="0" x2="90%" y2="75%" label="$10" marker="arrowHead-naive" color="var(--text-muted)" dashed />
                  <Edge x1="10%" y1="75%" x2="100%" y2="33%" label="$40" marker="arrowHead-naive" color="var(--text-muted)" dashed />
                  <Edge x1="90%" y1="75%" x2="10%" y2="75%" label="$15" marker="arrowHead-naive" color="var(--text-muted)" dashed />
                </motion.g>

                {/* Optimized Graph (Simple) */}
                <motion.g
                  initial={{ opacity: 0, pathLength: 0 }}
                  animate={{ opacity: isOptimized ? 1 : 0, pathLength: isOptimized ? 1 : 0 }}
                  transition={{ duration: 1, ease: "easeInOut" }}
                >
                  <Edge x1="0" y1="33%" x2="50%" y2="0" label="$110" marker="arrowHead-opt" color="#00E5FF" glow />
                  <Edge x1="10%" y1="75%" x2="100%" y2="33%" label="$35" marker="arrowHead-opt" color="#00E5FF" glow />
                  <Edge x1="90%" y1="75%" x2="100%" y2="33%" label="$5" marker="arrowHead-opt" color="#00E5FF" glow />
                </motion.g>
             </svg>
           </div>
        </div>

        <div className="grid grid-cols-2 divide-x divide-sys-gray/5 bg-sys-bg-alt border-t border-sys-gray/5">
          <div className="p-6 text-center">
            <span className="block text-sys-muted text-xs font-mono mb-2 uppercase tracking-widest">Total Transactions</span>
            <span className={`text-3xl font-medium transition-colors ${!isOptimized ? 'text-[#f87171]' : 'text-sys-muted'}`}>
              {isOptimized ? '3' : '7'}
            </span>
          </div>
          <div className="p-6 text-center relative overflow-hidden">
            <div className={`absolute inset-0 bg-[#00E5FF]/5 transition-opacity duration-1000 ${isOptimized ? 'opacity-100' : 'opacity-0'}`} />
            <span className="block text-sys-muted text-xs font-mono mb-2 uppercase tracking-widest relative z-10">Settlement Status</span>
            <span className={`text-lg font-medium transition-colors relative z-10 ${isOptimized ? 'text-[#00E5FF]' : 'text-sys-muted'}`}>
              {isOptimized ? 'Fully Optimized' : 'Redundant Pathways'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ icon, title, value, desc }: { icon: any, title: string, value: string, desc: string }) {
  return (
    <div className="rounded-[24px] bg-sys-bg border border-sys-gray/10 p-6 flex flex-col gap-4">
      <div className="w-10 h-10 rounded-full bg-sys-gray/5 flex items-center justify-center text-sys-text">
        {icon}
      </div>
      <div>
        <h4 className="text-sys-muted text-sm font-medium mb-1">{title}</h4>
        <div className="text-2xl text-sys-text font-medium mb-2">{value}</div>
        <p className="text-xs text-sys-muted">{desc}</p>
      </div>
    </div>
  );
}

function Node({ id, pos, label }: { id: string, pos: string, label: string }) {
  return (
    <div className={`absolute ${pos} flex flex-col items-center gap-2 z-20`}>
      <div className="w-12 h-12 rounded-full bg-sys-bg border border-sys-gray/20 shadow-xl flex items-center justify-center relative group">
        <div className="absolute inset-0 bg-[#D9FF3F]/10 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
        <span className="text-sys-text font-medium">{id}</span>
      </div>
      <span className="text-xs font-mono text-sys-muted bg-sys-bg-alt px-2 py-0.5 rounded border border-sys-gray/10">{label}</span>
    </div>
  );
}

function Edge({ x1, y1, x2, y2, label, marker, color, dashed = false, glow = false }: { x1: string, y1: string, x2: string, y2: string, label: string, marker: string, color: string, dashed?: boolean, glow?: boolean }) {
  return (
    <motion.g>
      {glow && (
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="6" opacity="0.2" className="blur-[2px]" />
      )}
      <line 
        x1={x1} y1={y1} x2={x2} y2={y2} 
        stroke={color} 
        strokeWidth="1.5" 
        strokeDasharray={dashed ? "4 4" : "none"} 
        markerEnd={`url(#${marker})`} 
      />
      {/* Approximate center for label */}
      <rect x="0" y="0" width="30" height="16" fill="var(--bg-primary)" rx="4"
            className="transform -translate-x-1/2 -translate-y-1/2 border border-sys-gray/10"
            style={{ x: `calc((${x1} + ${x2}) / 2)`, y: `calc((${y1} + ${y2}) / 2)` }} />
      <text x="0" y="0" fill={color} fontSize="10" textAnchor="middle" dy="3.5"
            className="font-mono font-medium transform -translate-x-1/2 -translate-y-1/2"
            style={{ x: `calc((${x1} + ${x2}) / 2)`, y: `calc((${y1} + ${y2}) / 2)` }}>
        {label}
      </text>
    </motion.g>
  );
}
