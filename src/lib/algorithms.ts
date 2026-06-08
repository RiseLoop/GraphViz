import { NUM_NODES, RAW_EDGES } from './graphData';

export interface GraphStats {
  numNodes: number;
  numEdges: number;
  density: number;
  componentsCount: number;
  componentsSizes: number[];
  maxDegreeNode: number;
  maxDegree: number;
  isolatedNodes: number;
  avgDegree: number;
}

export function buildAdjacencyList(): Map<number, number[]> {
  const adjList = new Map<number, number[]>();
  for (let i = 1; i <= NUM_NODES; i++) {
    adjList.set(i, []);
  }

  for (const [u, v] of RAW_EDGES) {
    adjList.get(u)?.push(v);
    adjList.get(v)?.push(u);
  }

  return adjList;
}

export function calculateGraphStats(): GraphStats {
  const adjList = buildAdjacencyList();
  
  // Calculate Density: 2E / V(V-1)
  const numEdges = RAW_EDGES.length;
  const numNodes = NUM_NODES;
  const density = (2 * numEdges) / (numNodes * (numNodes - 1));

  // Connected Components using BFS/DFS
  const visited = new Set<number>();
  const componentsSizes: number[] = [];
  
  for (let i = 1; i <= NUM_NODES; i++) {
    if (!visited.has(i)) {
      let size = 0;
      const queue = [i];
      visited.add(i);
      
      while (queue.length > 0) {
        const curr = queue.shift()!;
        size++;
        const neighbors = adjList.get(curr) || [];
        for (const neighbor of neighbors) {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            queue.push(neighbor);
          }
        }
      }
      componentsSizes.push(size);
    }
  }

  // Degrees
  let maxDegree = -1;
  let maxDegreeNode = -1;
  let isolatedNodes = 0;

  for (let i = 1; i <= NUM_NODES; i++) {
    const degree = (adjList.get(i) || []).length;
    if (degree > maxDegree) {
      maxDegree = degree;
      maxDegreeNode = i;
    }
    if (degree === 0) {
      isolatedNodes++;
    }
  }

  // Sort components descending
  componentsSizes.sort((a, b) => b - a);

  return {
    numNodes,
    numEdges,
    density,
    componentsCount: componentsSizes.length,
    componentsSizes,
    maxDegreeNode,
    maxDegree,
    isolatedNodes,
    avgDegree: (2 * numEdges) / numNodes
  };
}

export function findShortestPath(start: number, end: number): number[] | null {
  if (start === end) return [start];

  const adjList = buildAdjacencyList();
  const queue = [[start]];
  const visited = new Set<number>();
  visited.add(start);

  while (queue.length > 0) {
    const path = queue.shift()!;
    const node = path[path.length - 1];

    const neighbors = adjList.get(node) || [];
    for (const neighbor of neighbors) {
      if (neighbor === end) {
        return [...path, neighbor];
      }
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push([...path, neighbor]);
      }
    }
  }

  return null; // No path found
}
