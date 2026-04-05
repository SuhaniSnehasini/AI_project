import React, { useEffect, useRef } from 'react';

export default function IntroPage({ onLaunch }) {
  // Intersection Observer for scroll animations
  useEffect(() => {
    const io = new IntersectionObserver(
      entries => {
        entries.forEach(e => {
          if (!e.isIntersecting) return;
          e.target.classList.add('visible');
          if (e.target.classList.contains('reveal-viz')) {
            setTimeout(() => {
              e.target
                .querySelectorAll('.bidir-line-fwd,.bidir-line-bwd')
                .forEach(l => l.classList.add('animate'));
            }, 300);
          }
          io.unobserve(e.target);
        });
      },
      { threshold: 0.2 }
    );
    document
      .querySelectorAll('.reveal,.reveal-viz,.reveal-cg,.reveal-uc,.reveal-cta')
      .forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div id="intro">
      {/* HERO */}
      <section className="intro-section hero-section">
        <div className="hero-bg" />
        <div className="hero-grain" />
        <div className="hero-grid" />
        <div className="hero-content">
          <div className="hero-badge">
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" />
              <path d="M8 12h8M12 8v8" />
            </svg>
            Namma Metro · Bengaluru Route Optimization
          </div>
          <h1 className="hero-title">PathFinder AI</h1>
          <p className="hero-sub">Bidirectional Search · Metro Network Visualisation</p>
          <a href="#concept" className="hero-cta">
            Start Exploring
            <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
              <path d="M12 5v14M5 12l7 7 7-7" />
            </svg>
          </a>
        </div>
      </section>

      {/* CONCEPT */}
      <section id="concept" className="intro-section concept-section">
        <div className="section-inner">
          <div className="section-label">Core Concept</div>
          <h2 className="section-title reveal">Bidirectional Search</h2>
          <div className="bidir-viz reveal-viz">
            <div className="bidir-node start">Yeshwant-<br />pur</div>
            <div className="bidir-track">
              <div className="bidir-line-fwd" />
              <div className="bidir-line-bwd" />
              <div className="meet-flash" />
            </div>
            <div className="bidir-node goal">Silk<br />Board</div>
          </div>
          <p className="section-desc reveal">
            Two simultaneous searches launch from both ends — racing toward each other until they meet at the optimal interchange point.
          </p>
        </div>
      </section>

      {/* COMPARE */}
      <section className="intro-section compare-section" style={{ flexDirection: 'column' }}>
        <div className="section-inner">
          <div className="section-label">Performance</div>
          <h2 className="section-title reveal">Why bidirectional?</h2>
          <div className="compare-grid reveal-cg">
            <div className="compare-side trad">
              <div className="compare-badge">TRADITIONAL BFS</div>
              <h3>Explores everything</h3>
              <p>Expands outward from source, visiting many irrelevant stations before finding the destination.</p>
              <div className="compare-bar-wrap">
                <div className="compare-bar" />
              </div>
              <div className="compare-stat">~92% nodes explored</div>
            </div>
            <div className="compare-side bidi">
              <div className="compare-badge">BIDIRECTIONAL</div>
              <h3>Meets halfway</h3>
              <p>Two fronts converge at the optimal station — dramatically reducing the search space.</p>
              <div className="compare-bar-wrap">
                <div className="compare-bar" />
              </div>
              <div className="compare-stat">~48% nodes explored</div>
            </div>
          </div>
        </div>
      </section>

      {/* USE CASES */}
      <section className="intro-section usecase-section" style={{ flexDirection: 'column' }}>
        <div className="section-inner">
          <div className="section-label">Applications</div>
          <h2 className="section-title reveal">Real-World Impact</h2>
          <p className="section-desc reveal">Optimize routes across complex metro networks in real-time.</p>
          <div className="usecase-cards reveal-uc">
            <div className="uc-card">
              <div className="uc-icon metro">
                <svg width="22" height="22" fill="none" stroke="var(--line-purple-border)" strokeWidth="1.8" viewBox="0 0 24 24">
                  <rect x="5" y="2" width="14" height="20" rx="3" />
                  <path d="M9 7h6M9 11h6M9 15h6M7 19h10" />
                </svg>
              </div>
              <div className="uc-title">Metro Navigation</div>
              <div className="uc-desc">Find the shortest path between any two stations on Namma Metro.</div>
            </div>
            <div className="uc-card">
              <div className="uc-icon inter">
                <svg width="22" height="22" fill="none" stroke="var(--line-inter-border)" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path d="M4 12h16M12 4l8 8-8 8M12 4L4 12l8 8" />
                </svg>
              </div>
              <div className="uc-title">Line Interchange</div>
              <div className="uc-desc">Automatically routes through Majestic interchange for cross-line travel.</div>
            </div>
            <div className="uc-card">
              <div className="uc-icon speed">
                <svg width="22" height="22" fill="none" stroke="var(--line-green-border)" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                </svg>
              </div>
              <div className="uc-title">Real-Time Speed</div>
              <div className="uc-desc">Bidirectional BFS finds optimal routes up to 2× faster than traditional search.</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="intro-section cta-section">
        <div className="cta-box reveal-cta">
          <div className="section-label">Ready?</div>
          <h2>Launch the Dashboard</h2>
          <p>Select source &amp; destination stations and watch the algorithm find your route.</p>
          <button className="launch-btn" onClick={onLaunch}>
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <polygon points="5,3 19,12 5,21" />
            </svg>
            Launch Dashboard
          </button>
        </div>
      </section>
    </div>
  );
}
