import { useState } from 'react';
import { getGraphData } from './lib/graphData';
import { findShortestPath } from './lib/algorithms';
import { GraphVisualizer } from './components/GraphVisualizer';
import { StatsPanel } from './components/StatsPanel';
import { RouteController } from './components/RouteController';
import { Activity } from 'lucide-react';

function App() {
  const [graphData] = useState(getGraphData());
  const [startInput, setStartInput] = useState('');
  const [endInput, setEndInput] = useState('');
  const [startNode, setStartNode] = useState<number | null>(null);
  const [endNode, setEndNode] = useState<number | null>(null);
  const [path, setPath] = useState<number[]>([]);

  const handleNodeClick = (nodeId: number) => {
    if (!startInput || (startInput && endInput)) {
      setStartInput(String(nodeId));
      setEndInput('');
    } else {
      setEndInput(String(nodeId));
    }
  };

  const handleCompute = (start: number, end: number) => {
    setStartNode(start);
    setEndNode(end);
    const calculatedPath = findShortestPath(start, end);
    setPath(calculatedPath || []);
  };

  const handleReset = () => {
    setStartInput('');
    setEndInput('');
    setStartNode(null);
    setEndNode(null);
    setPath([]);
  };

  return (
    <div className="h-screen w-full p-4 gap-4 flex flex-col font-sans">
      
      {/* Header */}
      <header className="flex items-center justify-between h-14 px-6 glass-panel rounded-xl shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-sky-500/20 rounded-lg">
            <Activity className="w-6 h-6 text-sky-400" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-100">
            GraphViz <span className="text-sky-400 font-medium">Nexus-40</span>
          </h1>
        </div>
        <div className="flex items-center gap-6 text-xs font-mono uppercase tracking-widest text-slate-400">
          <div className="flex items-center gap-2">
            <div className="status-dot"></div>SYSTEM NOMINAL
          </div>
          <div className="hidden sm:block">LATENCY: 14ms</div>
          <div className="hidden sm:block">CLUSTER: GRID-A</div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex gap-4 min-h-0 flex-col lg:flex-row">
        
        {/* Left Aside (Stats) */}
        <aside className="w-full lg:w-64 flex flex-col gap-4 shrink-0 overflow-y-auto">
          <StatsPanel />
        </aside>

        {/* Center Section (Graph) */}
        <section className="flex-1 glass-panel rounded-xl relative overflow-hidden flex flex-col min-h-[400px]">
          <GraphVisualizer 
            nodes={graphData.nodes}
            links={graphData.links}
            startNode={startNode}
            endNode={endNode}
            path={path}
            onNodeClick={handleNodeClick}
          />
        </section>

        {/* Right Aside (Routing) */}
        <aside className="w-full lg:w-72 flex flex-col gap-4 shrink-0 overflow-y-auto">
          <RouteController 
            startInput={startInput}
            endInput={endInput}
            onStartInputChange={setStartInput}
            onEndInputChange={setEndInput}
            startNode={startNode} 
            endNode={endNode} 
            path={path} 
            onCompute={handleCompute}
            onReset={handleReset} 
          />
        </aside>

      </main>

    </div>
  );
}

export default App;
