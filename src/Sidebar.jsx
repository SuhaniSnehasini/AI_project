import React from 'react';

const STATIONS_BY_LINE = {
  Interchange: ['Majestic'],
  'Green Line': ['Yeshwanthpur', 'Peenya', 'Jayanagar', 'Banashankari'],
  'Purple Line': ['MG Road', 'Trinity', 'Indiranagar', 'KR Puram', 'Whitefield'],
  Connector: ['BTM', 'Silk Board'],
};

const DEMO_CASES = [
  { label: 'Case 1 · Purple Line', route: 'Majestic → Whitefield', src: 'Majestic', dst: 'Whitefield' },
  { label: 'Case 2 · Cross-Line',  route: 'Yeshwanthpur → Silk Board', src: 'Yeshwanthpur', dst: 'Silk Board' },
  { label: 'Case 3 · Shortest',    route: 'Peenya → Indiranagar', src: 'Peenya', dst: 'Indiranagar' },
  { label: 'Case 4 · Long Route',  route: 'Trinity → Banashankari', src: 'Trinity', dst: 'Banashankari' },
];

export default function Sidebar({
  source, dest, speed, stats,
  onSourceChange, onDestChange, onSpeedChange,
  onRun, onReset, onDemo,
  animRunning,
}) {
  return (
    <div className="db-sidebar">
      {/* Source */}
      <div className="sb-sect">
        <div className="sb-lbl">Source Station</div>
        <select
          className="sb-select"
          value={source}
          onChange={e => onSourceChange(e.target.value)}
        >
          <option value="">— select source —</option>
          {Object.entries(STATIONS_BY_LINE).map(([group, stations]) => (
            <optgroup key={group} label={group}>
              {stations.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      {/* Destination */}
      <div className="sb-sect">
        <div className="sb-lbl">Destination Station</div>
        <select
          className="sb-select"
          value={dest}
          onChange={e => onDestChange(e.target.value)}
        >
          <option value="">— select destination —</option>
          {Object.entries(STATIONS_BY_LINE).map(([group, stations]) => (
            <optgroup key={group} label={group}>
              {stations.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      {/* Speed */}
      <div className="sb-sect">
        <div className="sb-lbl">Animation Speed</div>
        <input
          type="range"
          className="sb-slider"
          min="1"
          max="10"
          value={speed}
          onChange={e => onSpeedChange(Number(e.target.value))}
        />
        <div className="sb-slider-labels">
          <span>Slow</span>
          <span>Fast</span>
        </div>
      </div>

      {/* Buttons */}
      <div className="sb-sect">
        <div className="sb-row">
          <button
            className="sb-btn sb-btn-primary"
            onClick={onRun}
            disabled={animRunning}
          >
            <svg width="11" height="11" fill="currentColor" viewBox="0 0 24 24">
              <polygon points="5,3 19,12 5,21" />
            </svg>
            Run
          </button>
          <button className="sb-btn sb-btn-ghost" onClick={onReset}>
            <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M3 12a9 9 0 1 1 9 9" />
              <path d="M3 7v5h5" />
            </svg>
            Reset
          </button>
        </div>
      </div>

      {/* Analytics */}
      <div className="sb-sect">
        <div className="sb-lbl">Analytics</div>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-k">Visited</div>
            <div className="stat-v ac">{stats.visited}</div>
          </div>
          <div className="stat-card">
            <div className="stat-k">Stops</div>
            <div className="stat-v go">{stats.stops}</div>
          </div>
          <div className="stat-card">
            <div className="stat-k">Time</div>
            <div className="stat-v" style={{ fontSize: 14 }}>{stats.time}</div>
          </div>
          <div className="stat-card">
            <div className="stat-k">Meet</div>
            <div className="stat-v" style={{ fontSize: 11, color: 'var(--amber)' }}>{stats.meet}</div>
          </div>
          <div className="stat-card full">
            <div className="stat-k">Route</div>
            <div className="stat-v gr">{stats.route}</div>
          </div>
        </div>
      </div>

      {/* Metro Lines */}
      <div className="sb-sect">
        <div className="sb-lbl">Metro Lines</div>
        <div className="line-legend">
          <div className="line-row"><div className="line-pill" style={{ background: 'var(--amber)' }} />Interchange (Majestic)</div>
          <div className="line-row"><div className="line-pill" style={{ background: 'var(--green)' }} />Green Line</div>
          <div className="line-row"><div className="line-pill" style={{ background: 'var(--violet)' }} />Purple Line</div>
          <div className="line-row"><div className="line-pill" style={{ background: 'var(--blue)' }} />Connector</div>
        </div>
      </div>

      {/* Demo Cases */}
      <div className="sb-sect">
        <div className="sb-lbl">Demo Cases</div>
        <div className="demo-cases">
          {DEMO_CASES.map(d => (
            <button
              key={d.label}
              className="demo-btn"
              onClick={() => onDemo(d.src, d.dst)}
              disabled={animRunning}
            >
              <strong>{d.label}</strong>
              {d.route}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
