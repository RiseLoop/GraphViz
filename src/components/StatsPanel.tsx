import React from 'react';
import { calculateGraphStats } from '../lib/algorithms';
import { cn } from '../lib/utils';

export function StatsPanel({ className }: { className?: string }) {
  const stats = calculateGraphStats();

  return (
    <div className={cn("flex-1 glass-panel rounded-xl p-5 flex flex-col h-full", className)}>
      <h3 className="text-xs font-bold text-sky-400 uppercase tracking-widest mb-4">Graph Metrics</h3>
      
      <div className="space-y-4 overflow-y-auto pr-1 flex-1">
        <StatWidget label="Nodes / Vertices" value={stats.numNodes} />
        <StatWidget label="Edges / Links" value={stats.numEdges} />
        <StatWidget label="Network Density" value={`${(stats.density * 100).toFixed(2)}%`} />
        <StatWidget label="Average Degree" value={stats.avgDegree.toFixed(2)} />
        <StatWidget 
          label="Max Degree Node" 
          value={`N-${stats.maxDegreeNode}`} 
          subValue={`${stats.maxDegree} connections`}
        />
        <StatWidget 
          label="Isolated Structures" 
          value={stats.componentsCount} 
          subValue={stats.componentsCount > 1 ? `Max size: ${stats.componentsSizes[0]}` : 'Fully connected'}
        />
      </div>

      <div className="mt-8 pt-4 border-t border-slate-700/50">
        <div className="flex justify-between items-center text-[10px] text-slate-500 uppercase mb-2">
          <span>Component Cohesion</span>
          <span>{Math.round((stats.componentsSizes[0] / stats.numNodes) * 100)}%</span>
        </div>
        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
          <div 
            className="bg-sky-500 h-full transition-all duration-1000" 
            style={{ width: `${(stats.componentsSizes[0] / stats.numNodes) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}

function StatWidget({ 
  label, 
  value, 
  subValue,
}: { 
  label: string; 
  value: string | number; 
  subValue?: string;
}) {
  return (
    <div className="p-3 bg-slate-900/50 rounded-lg border border-slate-700/50">
      <div className="text-slate-400 text-xs mb-1">{label}</div>
      <div className="text-2xl font-mono text-white">{value}</div>
      {subValue && (
        <div className="text-[10px] mt-1 text-slate-500">{subValue}</div>
      )}
    </div>
  );
}
