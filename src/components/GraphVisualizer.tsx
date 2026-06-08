import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

interface GraphVisualizerProps {
  nodes: { id: number; name: string }[];
  links: { source: number | any; target: number | any }[];
  startNode: number | null;
  endNode: number | null;
  path: number[];
  onNodeClick: (nodeId: number) => void;
}

export function GraphVisualizer({
  nodes,
  links,
  startNode,
  endNode,
  path,
  onNodeClick
}: GraphVisualizerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const simulationRef = useRef<d3.Simulation<any, any> | null>(null);
  
  // Track dynamically animating path reveals
  const [revealedPathEdges, setRevealedPathEdges] = useState<Set<string>>(new Set());
  const [revealedPathNodes, setRevealedPathNodes] = useState<Set<number>>(new Set());

  // Initialize D3 graph exactly once
  useEffect(() => {
    if (!containerRef.current) return;
    
    // Clear any existing graph (crucial for React Strict Mode)
    d3.select(containerRef.current).selectAll('*').remove();

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const svg = d3.select(containerRef.current)
      .append('svg')
      .attr('width', '100%')
      .attr('height', '100%')
      .attr('viewBox', [0, 0, width, height]);
      
    svgRef.current = svg.node();

    // Create a deep copy of data because D3 mutates it
    const d3Nodes = nodes.map(d => Object.create(d));
    const d3Links = links.map(d => Object.create(d));

    // Force Simulation configuration
    const simulation = d3.forceSimulation(d3Nodes)
      .force('link', d3.forceLink(d3Links).id((d: any) => d.id).distance(60))
      .force('charge', d3.forceManyBody().strength(-200))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collide', d3.forceCollide().radius(25));
      
    simulationRef.current = simulation;

    // Zoom setup
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.2, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });
    svg.call(zoom);

    const g = svg.append('g');

    // Draw Links
    const link = g.append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(d3Links)
      .join('line')
      .attr('class', 'graph-link transition-all duration-300')
      .attr('data-source', (d: any) => d.source.id)
      .attr('data-target', (d: any) => d.target.id)
      .attr('stroke', 'var(--color-sleek-edge)')
      .attr('stroke-width', 1.5)
      .attr('stroke-opacity', 1);

    // Draw Nodes group
    const node = g.append('g')
      .attr('class', 'nodes')
      .selectAll('g')
      .data(d3Nodes)
      .join('g')
      .attr('class', 'graph-node')
      .attr('data-id', (d: any) => d.id)
      .style('cursor', 'pointer')
      .on('click', (event, d: any) => {
        onNodeClick(d.id);
      });

    // Node circles
    node.append('circle')
      .attr('r', 12)
      .attr('fill', 'var(--color-sleek-node)')
      .attr('stroke', '#020617')
      .attr('stroke-width', 2)
      .attr('class', 'transition-all duration-300');

    // Node texts
    node.append('text')
      .text((d: any) => d.id)
      .attr('font-size', '10px')
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em')
      .attr('fill', 'var(--color-sleek-text)')
      .attr('font-family', 'var(--font-sans)')
      .attr('pointer-events', 'none');

    // Drag behavior
    node.call(d3.drag<any, any>()
      .on('start', dragstarted)
      .on('drag', dragged)
      .on('end', dragended));

    // Simulation Tick
    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      node
        .attr('transform', (d: any) => `translate(${d.x},${d.y})`);
    });

    function dragstarted(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event: any, d: any) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    return () => {
      simulation.stop();
    };
  }, []); // Run only on initial mount. Re-rendering nodes/links topological changes isn't needed here.

  // Handle path animation computation
  useEffect(() => {
    if (path.length > 0) {
      setRevealedPathEdges(new Set());
      setRevealedPathNodes(new Set([path[0]]));
      
      let step = 0;
      const interval = setInterval(() => {
        step++;
        if (step >= path.length) {
          clearInterval(interval);
          return;
        }
        
        setRevealedPathNodes(prev => {
          const next = new Set(prev);
          next.add(path[step]);
          return next;
        });
        
        setRevealedPathEdges(prev => {
          const next = new Set(prev);
          const u = Math.min(path[step - 1], path[step]);
          const v = Math.max(path[step - 1], path[step]);
          next.add(`${u}-${v}`);
          return next;
        });

      }, 300); // 300ms per hop
      return () => clearInterval(interval);
    } else {
      setRevealedPathEdges(new Set());
      setRevealedPathNodes(new Set([startNode, endNode].filter(Boolean) as number[]));
    }
  }, [path, startNode, endNode]);

  // Handle styling updates (Node statuses, Path highlights)
  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);

    // Update Links
    svg.selectAll('.graph-link').each(function(this: any) {
      const el = d3.select(this);
      const source = Number(el.attr('data-source'));
      const target = Number(el.attr('data-target'));
      const edgeKey = `${Math.min(source, target)}-${Math.max(source, target)}`;
      
      el.classed('path-active', revealedPathEdges.has(edgeKey));

      if (revealedPathEdges.has(edgeKey)) {
        el.attr('stroke', 'var(--color-sleek-accent)')
          .attr('stroke-width', 3)
          .attr('stroke-opacity', 1);
      } else {
        el.attr('stroke', 'var(--color-sleek-edge)')
          .attr('stroke-width', 1.5)
          .attr('stroke-opacity', 1)
          .classed('path-active', false);
      }
    });

    // Update Nodes
    svg.selectAll('.graph-node').each(function(this: any) {
      const el = d3.select(this);
      const id = Number(el.attr('data-id'));
      
      const circle = el.select('circle');
      const text = el.select('text');

      // Colors based on state
      const isStart = id === startNode;
      const isEnd = id === endNode;
      const isInPath = path.length > 0 ? revealedPathNodes.has(id) : false;
      const isEndpoint = isStart || isEnd;
      
      if (isStart || isEnd || isInPath) {
        circle.attr('fill', 'var(--color-sleek-accent)');
        text.attr('fill', '#ffffff').attr('font-weight', 'bold');
      } else {
        circle.attr('fill', 'var(--color-sleek-node)');
        text.attr('fill', 'var(--color-sleek-text)').attr('font-weight', 'normal');
      }
    });

  }, [startNode, endNode, path, revealedPathEdges, revealedPathNodes]);

  return (
    <div className="w-full h-full relative" ref={containerRef}>
      <div className="absolute top-4 left-4 z-10 flex gap-2">
        <div className="bg-slate-900/80 backdrop-blur border border-slate-700 rounded-md px-3 py-1.5 text-[10px] text-slate-400 flex items-center gap-2 uppercase tracking-wide">
          <div className="w-2 h-2 bg-sky-400 rounded-full"></div>
          Path Target
        </div>
        <div className="bg-slate-900/80 backdrop-blur border border-slate-700 rounded-md px-3 py-1.5 text-[10px] text-slate-400 flex items-center gap-2 uppercase tracking-wide">
          <div className="w-2 h-2 bg-slate-600 rounded-full"></div>
          Inactive
        </div>
      </div>
    </div>
  );
}
