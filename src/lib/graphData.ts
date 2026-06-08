export const NUM_NODES = 40;

export const RAW_EDGES: [number, number][] = [
  [1, 13], [1, 18], [1, 21],
  [2, 3], [2, 26],
  [3, 26], [3, 30], [3, 38],
  [4, 5], [4, 6],
  [5, 11], [5, 24],
  [6, 23], [6, 24], [6, 30],
  [7, 33],
  [8, 10], [8, 11],
  [9, 17], [9, 22], [9, 28],
  [10, 12], [10, 22],
  [11, 16],
  [12, 23], [12, 26],
  [13, 18], [13, 21],
  [14, 16], [14, 22], [14, 28], [14, 30],
  [15, 36],
  [16, 20], [16, 22], [16, 25], [16, 30],
  [17, 22], [17, 30], [17, 37],
  [18, 21], [18, 30],
  [20, 22],
  [22, 23], [22, 30],
  [23, 37],
  [24, 32], [24, 36],
  [25, 31],
  [26, 32],
  [27, 33], [27, 39],
  [29, 33],
  [30, 31], [30, 32]
];

// Provide structured D3-friendly data
export const getGraphData = () => {
  const nodes = Array.from({ length: NUM_NODES }, (_, i) => ({
    id: i + 1,
    name: `N-${String(i + 1).padStart(2, '0')}`
  }));

  const links = RAW_EDGES.map(([source, target]) => ({
    source,
    target
  }));

  return { nodes, links };
};
