// ══════════════════════════════════════════
//   METRO DATA
// ══════════════════════════════════════════
export const METRO_STATIONS = [
  { id: 'Majestic',       line: 'Interchange' },
  { id: 'Yeshwanthpur',   line: 'Green' },
  { id: 'Peenya',         line: 'Green' },
  { id: 'KR Puram',       line: 'Purple' },
  { id: 'Indiranagar',    line: 'Purple' },
  { id: 'Whitefield',     line: 'Purple' },
  { id: 'MG Road',        line: 'Purple' },
  { id: 'Trinity',        line: 'Purple' },
  { id: 'Jayanagar',      line: 'Green' },
  { id: 'Banashankari',   line: 'Green' },
  { id: 'BTM',            line: 'Connector' },
  { id: 'Silk Board',     line: 'Connector' },
];

export const METRO_EDGES_RAW = {
  Majestic:     ['Yeshwanthpur', 'Jayanagar', 'MG Road'],
  Yeshwanthpur: ['Majestic', 'Peenya'],
  Peenya:       ['Yeshwanthpur', 'KR Puram'],
  'KR Puram':   ['Peenya', 'Whitefield', 'Indiranagar'],
  Indiranagar:  ['MG Road', 'Whitefield', 'KR Puram'],
  Whitefield:   ['Indiranagar', 'KR Puram'],
  'MG Road':    ['Majestic', 'Trinity', 'Indiranagar'],
  Trinity:      ['MG Road'],
  Jayanagar:    ['Majestic', 'Banashankari', 'BTM'],
  Banashankari: ['Jayanagar', 'Silk Board'],
  BTM:          ['Jayanagar', 'Silk Board'],
  'Silk Board': ['BTM', 'Banashankari'],
};

export const LAYOUT_NORM = {
  Yeshwanthpur: { dx: -0.42, dy: -0.26 },
  Peenya:       { dx: -0.42, dy: -0.06 },
  Majestic:     { dx: -0.20, dy: -0.06 },
  'MG Road':    { dx:  0.02, dy: -0.22 },
  Trinity:      { dx:  0.22, dy: -0.36 },
  Indiranagar:  { dx:  0.24, dy: -0.06 },
  'KR Puram':   { dx:  0.24, dy:  0.22 },
  Whitefield:   { dx:  0.44, dy:  0.08 },
  Jayanagar:    { dx: -0.20, dy:  0.22 },
  Banashankari: { dx: -0.20, dy:  0.42 },
  BTM:          { dx:  0.02, dy:  0.35 },
  'Silk Board': { dx:  0.02, dy:  0.52 },
};

export const LINE_COLORS = {
  Interchange: { fill: '#261e08', border: '#c89a3a', text: '#e8c870' },
  Green:       { fill: '#0f2218', border: '#4aad7e', text: '#7ed4a8' },
  Purple:      { fill: '#1e1630', border: '#7e6bb8', text: '#b0a0e0' },
  Connector:   { fill: '#0c1828', border: '#5b8fd4', text: '#8ab8e8' },
};

// ══════════════════════════════════════════
//   BUILD ADJACENCY
// ══════════════════════════════════════════
export function buildAdj(nodes, edges) {
  const adj = {};
  nodes.forEach(n => (adj[n.id] = []));
  edges.forEach(e => {
    adj[e.from].push(e.to);
    adj[e.to].push(e.from);
  });
  return adj;
}

// ══════════════════════════════════════════
//   BIDIRECTIONAL BFS
// ══════════════════════════════════════════
export function bidirectionalBFS(srcId, dstId, adj) {
  const vF = new Map([[srcId, null]]);
  const vB = new Map([[dstId, null]]);
  let qF = [srcId];
  let qB = [dstId];
  const steps = [];
  let meet = null;

  outer:
  while (qF.length || qB.length) {
    const nF = [];
    for (const nid of qF) {
      for (const nb of adj[nid] || []) {
        if (!vF.has(nb)) {
          vF.set(nb, nid);
          nF.push(nb);
          steps.push({ type: 'visitF', id: nb, from: nid });
          if (vB.has(nb)) { meet = nb; break outer; }
        }
      }
    }
    qF = nF;

    const nB = [];
    for (const nid of qB) {
      for (const nb of adj[nid] || []) {
        if (!vB.has(nb)) {
          vB.set(nb, nid);
          nB.push(nb);
          steps.push({ type: 'visitB', id: nb, from: nid });
          if (vF.has(nb)) { meet = nb; break outer; }
        }
      }
    }
    qB = nB;

    if (!qF.length && !qB.length) break;
  }

  if (!meet) return { steps, meet: null, path: [] };

  // Reconstruct path
  const pF = [];
  let cur = meet;
  while (cur !== undefined && cur !== null) {
    pF.unshift(cur);
    const p = vF.get(cur);
    cur = p === undefined ? null : p;
  }
  const pB = [];
  cur = vB.get(meet);
  while (cur !== undefined && cur !== null) {
    pB.push(cur);
    const p = vB.get(cur);
    cur = p === undefined ? null : p;
  }
  const full = [...pF, ...pB];

  steps.push({ type: 'meet', id: meet });
  full.forEach(id => steps.push({ type: 'path', id }));
  for (let i = 0; i < full.length - 1; i++) {
    steps.push({ type: 'pathEdge', from: full[i], to: full[i + 1] });
  }

  return { steps, meet, path: full };
}
