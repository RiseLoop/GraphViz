import React from 'react';
import { cn } from '../lib/utils';
import { Dices } from 'lucide-react';

interface RouteControllerProps {
  startInput: string;
  endInput: string;
  onStartInputChange: (val: string) => void;
  onEndInputChange: (val: string) => void;
  startNode: number | null;
  endNode: number | null;
  path: number[];
  onCompute: (start: number, end: number) => void;
  onReset: () => void;
  className?: string;
}

export function RouteController({ 
  startInput, 
  endInput, 
  onStartInputChange, 
  onEndInputChange, 
  startNode, 
  endNode, 
  path, 
  onCompute,
  onReset, 
  className 
}: RouteControllerProps) {
  const isRouting = startNode !== null && endNode !== null;
  const noPath = isRouting && path.length === 0;

  const handleCompute = () => {
    const s = parseInt(startInput, 10);
    const e = parseInt(endInput, 10);
    if (!isNaN(s) && !isNaN(e) && s >= 1 && s <= 40 && e >= 1 && e <= 40) {
      onCompute(s, e);
    }
  };

  const handleRandomize = () => {
    const s = Math.floor(Math.random() * 40) + 1;
    onStartInputChange(String(s));
  };

  return (
    <div className={cn("flex-1 glass-panel rounded-xl p-5 flex flex-col h-full", className)}>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xs font-bold text-sky-400 uppercase tracking-widest">Shortest Path Solver</h3>
        <button 
          onClick={onReset}
          className="p-1 px-2 border border-slate-700 bg-slate-800 text-slate-400 rounded hover:bg-slate-700 hover:text-white transition-all text-[10px] uppercase font-bold"
          title="Reset routing matrix"
        >
          Reset
        </button>
      </div>

      <div className="space-y-6">
        <div className="space-y-2">
          <label className="text-[10px] text-slate-500 uppercase">Start Terminal</label>
          <div className="flex gap-2">
            <input 
              type="text" 
              placeholder="ID: 1-40" 
              value={startInput}
              onChange={(e) => onStartInputChange(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded w-full px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-sky-500 h-10 transition-colors"
            />
            <button 
              onClick={handleRandomize} 
              className="px-3 flex items-center justify-center bg-slate-800 rounded border border-slate-700 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
              title="Randomize"
            >
              <Dices className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] text-slate-500 uppercase">Destination Terminal</label>
          <input 
            type="text" 
            placeholder="ID: 1-40" 
            value={endInput}
            onChange={(e) => onEndInputChange(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded w-full px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-sky-500 h-10 transition-colors"
          />
        </div>

        <button 
          onClick={handleCompute}
          className="w-full bg-sky-600 hover:bg-sky-500 text-white py-3 rounded-lg font-bold text-sm transition-all shadow-lg shadow-sky-900/20 active:scale-[0.98]"
        >
          INITIATE COMPUTE
        </button>
      </div>

      <div className="mt-8 space-y-3 flex flex-col flex-1">
        <div className="text-[10px] text-slate-500 uppercase">Traversal Log</div>
        <div className="bg-slate-950/50 rounded-lg p-3 flex-1 min-h-[120px] text-xs font-mono text-slate-400 border border-slate-800 leading-relaxed overflow-y-auto">
          {!startNode ? (
            <div>Waiting for parameters...</div>
          ) : !endNode ? (
            <div>
              &gt; SOURCE LOCKED: N-{String(startNode).padStart(2, '0')}<br />
              &gt; WAITING FOR TARGET...
            </div>
          ) : noPath ? (
            <div className="text-red-400">
              &gt; SOURCE LOCKED: N-{String(startNode).padStart(2, '0')}<br />
              &gt; TARGET LOCKED: N-{String(endNode).padStart(2, '0')}<br />
              &gt; NO PATH FOUND
            </div>
          ) : (
            <div>
              &gt; SOURCE LOCKED: N-{String(startNode).padStart(2, '0')}<br />
              &gt; TARGET LOCKED: N-{String(endNode).padStart(2, '0')}<br />
              &gt; CALCULATING SHORTEST PATH (BFS)...<br />
              &gt; SUCCESS!<br />
              &gt; PATH: {path.map(n => `N-${String(n).padStart(2, '0')}`).join(' → ')}<br />
              &gt; HOPS: {path.length - 1}<br />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
