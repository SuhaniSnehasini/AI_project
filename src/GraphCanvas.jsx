import React, { useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';
import { LAYOUT_NORM, LINE_COLORS } from './algorithm';

const BASE_R = 34;

function nCol(n) {
  if (n.state === 'source')   return { fill: '#0f2218', border: '#4aad7e', text: '#80d4a8' };
  if (n.state === 'dest')     return { fill: '#2e1010', border: '#c06868', text: '#e09090' };
  if (n.state === 'meet')     return { fill: '#2a1e08', border: '#c89a3a', text: '#e8c870' };
  if (n.state === 'path')     return { fill: '#251a06', border: '#a07828', text: '#c8a848' };
  if (n.state === 'visitedF') return { fill: '#0e1e38', border: '#5b8fd4', text: '#8ab8e8' };
  if (n.state === 'visitedB') return { fill: '#38100e', border: '#c06868', text: '#d08888' };
  return LINE_COLORS[n.line] || { fill: '#1b2030', border: '#3e4d66', text: '#dde4f0' };
}

const GraphCanvas = forwardRef(function GraphCanvas({ nodes, edges, onTooltip }, ref) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const stateRef = useRef({ zoom: 1, panX: 0, panY: 0, pathPulse: 0, rafId: null });
  const eventsAttached = useRef(false);
  const nodesRef = useRef(nodes);
  const edgesRef = useRef(edges);
  nodesRef.current = nodes;
  edgesRef.current = edges;

  const wx = (x, s) => x * s.zoom + s.panX;
  const wy = (y, s) => y * s.zoom + s.panY;
  const cxW = (px, s) => (px - s.panX) / s.zoom;
  const cyW = (py, s) => (py - s.panY) / s.zoom;

  const renderGraph = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const s = stateRef.current;
    s.pathPulse = (s.pathPulse + 1) % 60;
    if (!canvas.width || !canvas.height) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(s.panX, s.panY);
    ctx.scale(s.zoom, s.zoom);

    // Dot grid
    ctx.fillStyle = 'rgba(37,44,60,0.18)';
    const gs = 36;
    const ox = -s.panX / s.zoom, oy = -s.panY / s.zoom;
    const gx = Math.floor(ox / gs) * gs, gy = Math.floor(oy / gs) * gs;
    for (let x = gx; x < ox + canvas.width / s.zoom; x += gs)
      for (let y = gy; y < oy + canvas.height / s.zoom; y += gs) {
        ctx.beginPath(); ctx.arc(x, y, 0.7, 0, Math.PI * 2); ctx.fill();
      }

    // Edges
    edgesRef.current.forEach(e => {
      const a = nodesRef.current.find(n => n.id === e.from);
      const b = nodesRef.current.find(n => n.id === e.to);
      if (!a || !b) return;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      if (e.state === 'path') {
        const dash = 10, gap = 7, offset = -(s.pathPulse / 60) * (dash + gap) * 2;
        ctx.setLineDash([dash, gap]); ctx.lineDashOffset = offset;
        ctx.strokeStyle = '#c89a3a'; ctx.lineWidth = 3.5;
        ctx.shadowColor = 'rgba(200,154,58,0.4)'; ctx.shadowBlur = 8;
      } else if (e.state === 'active') {
        ctx.setLineDash([]); ctx.strokeStyle = '#5b8fd4'; ctx.lineWidth = 2.2;
        ctx.shadowColor = 'rgba(91,143,212,0.3)'; ctx.shadowBlur = 5;
      } else {
        ctx.setLineDash([]); ctx.strokeStyle = '#252c3c'; ctx.lineWidth = 1.8; ctx.shadowBlur = 0;
      }
      ctx.stroke();
      ctx.setLineDash([]); ctx.shadowBlur = 0;
    });

    // Nodes
    nodesRef.current.forEach(n => {
      const col = nCol(n);
      if (['source','dest','meet','path','visitedF','visitedB'].includes(n.state)) {
        ctx.shadowColor = col.border;
        ctx.shadowBlur = n.state === 'meet' ? 18 : (n.state === 'source' || n.state === 'dest') ? 14 : 8;
      }
      ctx.beginPath(); ctx.arc(n.x, n.y, BASE_R, 0, Math.PI * 2);
      ctx.fillStyle = col.fill; ctx.fill();
      ctx.strokeStyle = col.border; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.fillStyle = col.text;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const words = n.id.split(' ');
      if (words.length === 1) {
        const maxW = BASE_R * 1.55;
        let fs = 13;
        ctx.font = `600 ${fs}px "Outfit",sans-serif`;
        while (ctx.measureText(words[0]).width > maxW && fs > 8) {
          fs--; ctx.font = `600 ${fs}px "Outfit",sans-serif`;
        }
        ctx.fillText(words[0], n.x, n.y);
      } else {
        const maxW = BASE_R * 1.5;
        let fs = 11;
        ctx.font = `600 ${fs}px "Outfit",sans-serif`;
        const line1 = words[0], line2 = words.slice(1).join(' ');
        while ((ctx.measureText(line1).width > maxW || ctx.measureText(line2).width > maxW) && fs > 7) {
          fs--; ctx.font = `600 ${fs}px "Outfit",sans-serif`;
        }
        ctx.fillText(line1, n.x, n.y - 7);
        ctx.fillText(line2, n.x, n.y + 8);
      }
    });

    ctx.restore();
  }, []);

  // Expose render + zoom methods
  useImperativeHandle(ref, () => ({
    render: renderGraph,
    zoomIn: () => { stateRef.current.zoom = Math.min(stateRef.current.zoom * 1.2, 4); renderGraph(); },
    zoomOut: () => { stateRef.current.zoom = Math.max(stateRef.current.zoom / 1.2, 0.35); renderGraph(); },
    resetZoom: () => { stateRef.current.zoom = 1; stateRef.current.panX = 0; stateRef.current.panY = 0; renderGraph(); },
    resize: () => {
      const canvas = canvasRef.current;
      const wrap = wrapRef.current;
      if (!canvas || !wrap) return;
      canvas.width = wrap.offsetWidth;
      canvas.height = wrap.offsetHeight;
      renderGraph();
    },
  }));

  // Resize
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    canvas.width = wrap.offsetWidth;
    canvas.height = wrap.offsetHeight;
    renderGraph();
    const ro = new ResizeObserver(() => {
      canvas.width = wrap.offsetWidth;
      canvas.height = wrap.offsetHeight;
      renderGraph();
    });
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [renderGraph]);

  // Re-render when nodes/edges change
  useEffect(() => {
    renderGraph();
  }, [nodes, edges, renderGraph]);

  // Animate path pulse if path exists
  useEffect(() => {
    const haspath = edges.some(e => e.state === 'path');
    if (!haspath) return;
    let raf;
    const loop = () => { renderGraph(); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [edges, renderGraph]);

  // Canvas events (wheel, pan, tooltip)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || eventsAttached.current) return;
    eventsAttached.current = true;

    let isPanning = false;
    let lastPan = { x: 0, y: 0 };

    const onWheel = e => {
      e.preventDefault();
      const f = e.deltaY < 0 ? 1.1 : 0.9;
      stateRef.current.zoom = Math.min(Math.max(stateRef.current.zoom * f, 0.3), 5);
      renderGraph();
    };
    const onMouseDown = e => {
      if (e.button === 1 || e.altKey) {
        isPanning = true;
        lastPan = { x: e.clientX, y: e.clientY };
        canvas.style.cursor = 'grabbing';
      }
    };
    const onMouseMove = e => {
      if (isPanning) {
        stateRef.current.panX += e.clientX - lastPan.x;
        stateRef.current.panY += e.clientY - lastPan.y;
        lastPan = { x: e.clientX, y: e.clientY };
        renderGraph();
      } else {
        // Tooltip
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        const s = stateRef.current;
        const worldX = cxW(mx, s);
        const worldY = cyW(my, s);
        const hitR = 34 / s.zoom;
        const hov = nodesRef.current.find(n => Math.hypot(n.x - worldX, n.y - worldY) < hitR);
        onTooltip(hov, mx, my);
      }
    };
    const onMouseUp = () => { isPanning = false; canvas.style.cursor = 'default'; };

    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [onTooltip, renderGraph]);

  return (
    <div ref={wrapRef} id="canvasWrap">
      <canvas ref={canvasRef} id="graphCanvas" />
    </div>
  );
});

export default GraphCanvas;
