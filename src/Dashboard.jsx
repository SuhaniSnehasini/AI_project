import React, { useState, useRef, useCallback, useEffect } from 'react';
import Sidebar from './Sidebar';
import GraphCanvas from './GraphCanvas';
import {
  METRO_STATIONS, METRO_EDGES_RAW, LAYOUT_NORM, LINE_COLORS,
  buildAdj, bidirectionalBFS,
} from './algorithm';

const LOG_ICONS = {
  fwd: (
    <svg width="13" height="13" fill="none" stroke="#5b8fd4" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  ),
  bwd: (
    <svg width="13" height="13" fill="none" stroke="#c06868" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M19 12H5M12 5l-7 7 7 7" />
    </svg>
  ),
  meet: (
    <svg width="13" height="13" fill="none" stroke="#c89a3a" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="5" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
    </svg>
  ),
  'path-log': (
    <svg width="13" height="13" fill="none" stroke="#a07828" strokeWidth="2" viewBox="0 0 24 24">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  info: (
    <svg width="13" height="13" fill="none" stroke="#6a7a96" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" />
    </svg>
  ),
};

function buildNodes(canvasW, canvasH) {
  const scale = Math.min(canvasW, canvasH) * 0.85;
  const cx = canvasW / 2, cy = canvasH / 2;
  return METRO_STATIONS.map(s => {
    const p = LAYOUT_NORM[s.id] || { dx: 0, dy: 0 };
    return {
      id: s.id,
      label: s.id,
      x: cx + p.dx * scale * 0.95,
      y: cy + p.dy * scale,
      state: 'default',
      line: s.line,
    };
  });
}

function buildEdges() {
  const seen = new Set();
  const result = [];
  Object.entries(METRO_EDGES_RAW).forEach(([from, tos]) => {
    tos.forEach(to => {
      const key = [from, to].sort().join('||');
      if (!seen.has(key)) { seen.add(key); result.push({ from, to, state: 'default' }); }
    });
  });
  return result;
}

export default function Dashboard({ onBack, toast }) {
  const [source, setSource] = useState('');
  const [dest, setDest] = useState('');
  const [speed, setSpeed] = useState(5);
  const [activeTab, setActiveTab] = useState('canvas');
  const [animRunning, setAnimRunning] = useState(false);
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [tooltip, setTooltip] = useState(null);
  const [routeCard, setRouteCard] = useState(null);
  const [logEntries, setLogEntries] = useState([]);
  const [history, setHistory] = useState([]);
  const [status, setStatus] = useState({ dot: 'var(--green)', text: 'Ready' });
  const [stats, setStats] = useState({
    visited: '0', stops: '—', time: '—', meet: '—', route: 'Run a search to see the route',
  });

  const canvasRef = useRef(null);
  const timeoutsRef = useRef([]);
  const initializedRef = useRef(false);

  // Initialize graph once canvas is ready
  const initGraph = useCallback(() => {
    // Use a default size for initial placement; canvas resize observer will fix it
    const W = 800, H = 600;
    setNodes(buildNodes(W, H));
    setEdges(buildEdges());
  }, []);

  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      initGraph();
    }
  }, [initGraph]);

  // After nodes set, trigger canvas resize
  useEffect(() => {
    if (canvasRef.current && nodes.length) {
      canvasRef.current.resize();
    }
  }, [nodes.length]);

  const resetGraph = useCallback(() => {
    timeoutsRef.current.forEach(t => clearTimeout(t));
    timeoutsRef.current = [];
    setAnimRunning(false);
    setNodes(prev => prev.map(n => ({ ...n, state: 'default' })));
    setEdges(prev => prev.map(e => ({ ...e, state: 'default' })));
    setStats({ visited: '0', stops: '—', time: '—', meet: '—', route: 'Run a search to see the route' });
    setStatus({ dot: 'var(--green)', text: 'Ready' });
    setRouteCard(null);
  }, []);

  const addLog = useCallback((type, text, detail = '') => {
    setLogEntries(prev => [...prev, { id: Date.now() + Math.random(), type, text, detail }]);
  }, []);

  const handleTooltip = useCallback((node, mx, my) => {
    if (!node) { setTooltip(null); return; }
    const stateMap = {
      default: 'Default',
      source: 'Source station',
      dest: 'Destination',
      visitedF: 'Forward visited',
      visitedB: 'Backward visited',
      meet: 'Meeting point',
      path: 'On optimal path',
    };
    setTooltip({ node, mx, my, stateLabel: stateMap[node.state] || node.state });
  }, []);

  const runSearch = useCallback((srcId, dstId) => {
    if (animRunning) return;
    if (!srcId || !dstId) { toast('Select source & destination station', 'warn'); return; }
    if (srcId === dstId) { toast('Source = Destination!', 'warn'); return; }

    resetGraph();
    setLogEntries([]);
    setRouteCard(null);

    // Rebuild fresh nodes/edges
    const freshNodes = buildNodes(800, 600);
    const freshEdges = buildEdges();

    // Mark src/dst
    const markedNodes = freshNodes.map(n => ({
      ...n,
      state: n.id === srcId ? 'source' : n.id === dstId ? 'dest' : 'default',
    }));
    setNodes(markedNodes);
    setEdges(freshEdges);

    const adj = buildAdj(freshNodes, freshEdges);
    const { steps, meet, path } = bidirectionalBFS(srcId, dstId, adj);

    if (!meet) {
      toast('No path found!', 'warn');
      setStatus({ dot: '#c06868', text: 'No path' });
      return;
    }

    const delayMs = (11 - speed) * 110;
    setAnimRunning(true);
    setStatus({ dot: '#c89a3a', text: 'Searching…' });
    addLog('info', 'Search started', `${srcId} → ${dstId}`);

    let vc = 0;
    const t0 = performance.now();
    const nodeStates = Object.fromEntries(markedNodes.map(n => [n.id, n.state]));
    const edgeStates = Object.fromEntries(freshEdges.map(e => [`${e.from}||${e.to}`, e.state]));

    steps.forEach((step, i) => {
      const tid = setTimeout(() => {
        if (step.type === 'visitF') {
          if (!['source', 'dest'].includes(nodeStates[step.id])) { nodeStates[step.id] = 'visitedF'; vc++; }
          setStats(prev => ({ ...prev, visited: String(vc) }));
          addLog('fwd', `Forward: ${step.id}`, `from ${step.from}`);
        } else if (step.type === 'visitB') {
          if (!['source', 'dest'].includes(nodeStates[step.id])) { nodeStates[step.id] = 'visitedB'; vc++; }
          setStats(prev => ({ ...prev, visited: String(vc) }));
          addLog('bwd', `Backward: ${step.id}`, `from ${step.from}`);
        } else if (step.type === 'meet') {
          nodeStates[step.id] = 'meet';
          setStats(prev => ({ ...prev, meet: step.id }));
          addLog('meet', `Meeting point: ${step.id}`, 'Frontiers intersect here!');
          toast(`Meeting point: ${step.id}`, 'success');
        } else if (step.type === 'path') {
          if (!['source', 'dest', 'meet'].includes(nodeStates[step.id])) nodeStates[step.id] = 'path';
        } else if (step.type === 'pathEdge') {
          const key1 = `${step.from}||${step.to}`;
          const key2 = `${step.to}||${step.from}`;
          if (key1 in edgeStates) edgeStates[key1] = 'path';
          if (key2 in edgeStates) edgeStates[key2] = 'path';
        }

        setNodes(freshNodes.map(n => ({ ...n, state: nodeStates[n.id] })));
        setEdges(freshEdges.map(e => ({
          ...e,
          state: edgeStates[`${e.from}||${e.to}`] || edgeStates[`${e.to}||${e.from}`] || 'default',
        })));

        if (i === steps.length - 1) {
          const elapsed = ((performance.now() - t0) / 1000).toFixed(2);
          setStats({
            visited: String(vc),
            stops: String(path.length - 1),
            time: elapsed + 's',
            meet: meet,
            route: path.join(' → '),
          });
          setStatus({ dot: '#4aad7e', text: 'Route found' });
          setAnimRunning(false);
          addLog('path-log', 'Route found!', path.join(' → '));
          addLog('info', `${path.length - 1} stops · ${vc} visited · ${elapsed}s`);

          // Build route card
          setRouteCard({
            src: path[0], dst: path[path.length - 1],
            path, meet, visited: vc, elapsed,
          });

          // Add to history
          setHistory(prev => [
            {
              id: Date.now(),
              src: srcId, dst: dstId,
              path, visited: vc, meet, elapsed,
              time: new Date().toLocaleTimeString(),
            },
            ...prev,
          ]);

          toast(`Route found: ${path.length - 1} stops`, 'success');
        }
      }, i * delayMs);
      timeoutsRef.current.push(tid);
    });
  }, [animRunning, speed, resetGraph, addLog, toast]);

  const handleRun = useCallback(() => runSearch(source, dest), [runSearch, source, dest]);

  const handleDemo = useCallback((src, dst) => {
    setSource(src);
    setDest(dst);
    setTimeout(() => runSearch(src, dst), 0);
  }, [runSearch]);

  const handleTabSwitch = name => {
    setActiveTab(name);
    if (name === 'canvas' && canvasRef.current) {
      setTimeout(() => canvasRef.current?.resize(), 10);
    }
  };

  return (
    <div id="dashboard-root">
      {/* TOP BAR */}
      <div className="db-topbar">
        <div>
          <span className="db-logo">PathFinder</span>
          <span className="db-logo-sub">AI · Namma Metro</span>
        </div>
        <div className="db-topbar-right">
          <div className="db-status-pill">
            <div className="db-status-dot" style={{ background: status.dot }} />
            <span className="db-status-text">{status.text}</span>
          </div>
          <button className="back-btn" onClick={onBack}>
            <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Intro
          </button>
        </div>
      </div>

      <div className="db-body">
        <Sidebar
          source={source} dest={dest} speed={speed} stats={stats}
          onSourceChange={setSource} onDestChange={setDest} onSpeedChange={setSpeed}
          onRun={handleRun} onReset={resetGraph} onDemo={handleDemo}
          animRunning={animRunning}
        />

        {/* MAIN */}
        <div className="db-main">
          <div className="canvas-topbar">
            {['canvas', 'log', 'history'].map(tab => (
              <span
                key={tab}
                className={`canvas-tab${activeTab === tab ? ' active' : ''}`}
                onClick={() => handleTabSwitch(tab)}
              >
                {tab === 'canvas' ? 'GRAPH' : tab === 'log' ? 'STEP LOG' : 'HISTORY'}
              </span>
            ))}
            <div className="topbar-right">
              <button className="zoom-btn" onClick={() => canvasRef.current?.zoomIn()}>+</button>
              <button className="zoom-btn" onClick={() => canvasRef.current?.zoomOut()}>−</button>
              <button className="zoom-btn zoom-btn-fit" onClick={() => canvasRef.current?.resetZoom()}>FIT</button>
            </div>
          </div>

          {/* GRAPH TAB */}
          <div className={`tab-panel${activeTab === 'canvas' ? ' active' : ''}`}>
            <GraphCanvas
              ref={canvasRef}
              nodes={nodes}
              edges={edges}
              onTooltip={handleTooltip}
            />

            {/* Tooltip */}
            {tooltip && (
              <div
                className="graph-tooltip"
                style={{ left: tooltip.mx + 16, top: tooltip.my - 10, position: 'absolute', pointerEvents: 'none' }}
              >
                <div className="tt-name">{tooltip.node.id}</div>
                <div className="tt-line" style={{ color: LINE_COLORS[tooltip.node.line]?.border || '#6a7a96' }}>
                  Line: {tooltip.node.line}
                </div>
                <div className="tt-state">{tooltip.stateLabel}</div>
              </div>
            )}

            {/* Route Card */}
            {routeCard && (
              <div className="route-card">
                <button className="rc-close" onClick={() => setRouteCard(null)}>
                  <svg width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
                <div className="rc-header">
                  <div className="rc-icon">
                    <svg width="18" height="18" fill="none" stroke="var(--blue)" strokeWidth="1.8" viewBox="0 0 24 24">
                      <rect x="5" y="2" width="14" height="20" rx="3" />
                      <path d="M9 8h6M9 12h6M9 16h6" />
                    </svg>
                  </div>
                  <div>
                    <div className="rc-title">{routeCard.src} → {routeCard.dst}</div>
                    <div className="rc-sub">Optimal route · {routeCard.path.length - 1} stops</div>
                  </div>
                </div>
                <div className="rc-stops">
                  {routeCard.path.map((id, i) => {
                    const isFirst = i === 0, isLast = i === routeCard.path.length - 1, isMeet = id === routeCard.meet;
                    const col = LINE_COLORS[METRO_STATIONS.find(s => s.id === id)?.line] || {};
                    const dotCol = isFirst ? '#4aad7e' : isLast ? '#c06868' : isMeet ? '#c89a3a' : (col.border || '#3e4d66');
                    return (
                      <div key={id} style={{ display: 'flex', alignItems: 'flex-start', gap: 9, padding: '3px 0' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 4 }}>
                          <div style={{ width: 9, height: 9, borderRadius: '50%', background: dotCol, flexShrink: 0 }} />
                          {i < routeCard.path.length - 1 && (
                            <div style={{ width: 1, height: 14, background: 'var(--border)', marginTop: 1 }} />
                          )}
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--text)', paddingTop: 2, fontFamily: "'Outfit',sans-serif" }}>
                          {id}
                          {isMeet && <span style={{ fontSize: 8, background: 'rgba(200,154,58,0.15)', color: '#c89a3a', padding: '1px 5px', borderRadius: 3, marginLeft: 4, fontFamily: 'DM Mono,monospace', letterSpacing: '.5px' }}>MEET</span>}
                          {isFirst && <span style={{ fontSize: 8, background: 'rgba(74,173,126,0.15)', color: '#4aad7e', padding: '1px 5px', borderRadius: 3, marginLeft: 4, fontFamily: 'DM Mono,monospace', letterSpacing: '.5px' }}>SRC</span>}
                          {isLast && <span style={{ fontSize: 8, background: 'rgba(192,104,104,0.15)', color: '#c06868', padding: '1px 5px', borderRadius: 3, marginLeft: 4, fontFamily: 'DM Mono,monospace', letterSpacing: '.5px' }}>DEST</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="rc-metrics">
                  <div className="rc-metric">
                    <div className="rc-metric-k">Stops</div>
                    <div className="rc-metric-v">{routeCard.path.length - 1}</div>
                  </div>
                  <div className="rc-metric">
                    <div className="rc-metric-k">Visited</div>
                    <div className="rc-metric-v">{routeCard.visited}</div>
                  </div>
                  <div className="rc-metric">
                    <div className="rc-metric-k">Meet At</div>
                    <div className="rc-metric-v" style={{ fontSize: 10, color: 'var(--amber)' }}>{routeCard.meet}</div>
                  </div>
                  <div className="rc-metric">
                    <div className="rc-metric-k">Time</div>
                    <div className="rc-metric-v" style={{ fontSize: 13 }}>{routeCard.elapsed}s</div>
                  </div>
                </div>
              </div>
            )}

            {/* Legend */}
            <div className="legend">
              <div className="legend-row"><div className="legend-dot" style={{ background: 'var(--line-green-fill)', border: '1.5px solid var(--green)' }} />Source</div>
              <div className="legend-row"><div className="legend-dot" style={{ background: 'var(--rose-dim)', border: '1.5px solid var(--rose)' }} />Destination</div>
              <div className="legend-row"><div className="legend-dot" style={{ background: '#0e1e38' }} />Forward sweep</div>
              <div className="legend-row"><div className="legend-dot" style={{ background: '#38100e' }} />Backward sweep</div>
              <div className="legend-row"><div className="legend-dot" style={{ background: 'var(--line-inter-fill)', border: '1.5px solid var(--amber)' }} />Meeting point</div>
              <div className="legend-row"><div className="legend-dot" style={{ background: '#382a0a', border: '1.5px solid var(--amber-soft)' }} />Optimal path</div>
            </div>
          </div>

          {/* LOG TAB */}
          <div className={`tab-panel${activeTab === 'log' ? ' active' : ''}`}>
            <div className="log-panel">
              {logEntries.length === 0 ? (
                <div className="log-empty">
                  <svg width="42" height="42" fill="none" stroke="currentColor" strokeWidth="1.4" viewBox="0 0 24 24">
                    <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  Run a search to see step-by-step log
                </div>
              ) : (
                logEntries.map(entry => (
                  <div key={entry.id} className={`log-entry ${entry.type}`}>
                    <span className="log-icon">{LOG_ICONS[entry.type]}</span>
                    <span className="log-text">
                      {entry.text}
                      {entry.detail && <><br /><span className="log-detail">{entry.detail}</span></>}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* HISTORY TAB */}
          <div className={`tab-panel${activeTab === 'history' ? ' active' : ''}`}>
            <div className="hist-panel">
              {history.length === 0 ? (
                <div className="hist-empty">No searches yet. Run a demo or pick stations.</div>
              ) : (
                history.map(h => (
                  <div key={h.id} className="hist-card" onClick={() => handleDemo(h.src, h.dst)}>
                    <div className="hist-header">
                      <div className="hist-route">{h.src} → {h.dst}</div>
                      <div className="hist-time">{h.time}</div>
                    </div>
                    <div className="hist-tags">
                      <span className="hist-tag">{h.path.length - 1} stops</span>
                      <span className="hist-tag">{h.visited} visited</span>
                      <span className="hist-tag">Meet: {h.meet}</span>
                      <span className="hist-tag">{h.elapsed}s</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
