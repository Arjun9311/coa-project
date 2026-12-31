import React, { useEffect, useState } from 'react';

interface CinematicIntroProps {
  reducedMotion: boolean;
  onComplete: () => void;
}

export const CinematicIntro: React.FC<CinematicIntroProps> = ({
  reducedMotion,
  onComplete,
}) => {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (reducedMotion) {
      setPhase(4);
      const t = window.setTimeout(onComplete, 1200);
      return () => window.clearTimeout(t);
    }

    const t1 = window.setTimeout(() => setPhase(1), 900); // 0 -> 1
    const t2 = window.setTimeout(() => setPhase(2), 1850); // reveal circuit traces
    const t3 = window.setTimeout(() => setPhase(3), 2950); // zoom & illuminate chip
    const t4 = window.setTimeout(() => setPhase(4), 3900); // reveal BITLAB title
    const t5 = window.setTimeout(onComplete, 5800); // transition into lab

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(t5);
    };
  }, [onComplete, reducedMotion]);

  return (
    <div className="intro-overlay" role="dialog" aria-label="BITLAB Introduction">
      <div className="intro-grid-bg" />

      <button type="button" className="btn btn-outline intro-skip-btn" onClick={onComplete}>
        Skip Intro →
      </button>

      <div className={`intro-stage phase-${phase}`}>
        {/* Animated Circuit Traces SVG */}
        <svg className="intro-svg" viewBox="0 0 600 320" aria-hidden="true">
          <g className={`intro-traces ${phase >= 2 ? 'is-visible' : ''}`}>
            <path d="M 40 160 L 210 160" stroke="#06b6d4" strokeWidth="3" />
            <path d="M 390 160 L 560 160" stroke="#10b981" strokeWidth="3" />
            <path d="M 100 85 L 185 85 L 220 120" stroke="#38bdf8" strokeWidth="2.5" fill="none" />
            <path d="M 100 235 L 185 235 L 220 200" stroke="#f59e0b" strokeWidth="2.5" fill="none" />
            <path d="M 380 120 L 415 85 L 500 85" stroke="#a855f7" strokeWidth="2.5" fill="none" />
            <path d="M 380 200 L 415 235 L 500 235" stroke="#10b981" strokeWidth="2.5" fill="none" />
          </g>

          {/* Stylized Memory Chip */}
          <g className={`intro-chip ${phase >= 3 ? 'is-illuminated' : ''}`}>
            {/* Pins */}
            {[112, 144, 176, 208].map((y) => (
              <g key={y}>
                <rect x="206" y={y - 4} width="16" height="8" rx="2" fill="#94a3b8" />
                <rect x="378" y={y - 4} width="16" height="8" rx="2" fill="#94a3b8" />
              </g>
            ))}
            <rect
              x="222"
              y="88"
              width="156"
              height="144"
              rx="18"
              fill="#0b1328"
              stroke={phase >= 3 ? '#22d3ee' : '#1e293b'}
              strokeWidth="3"
            />
            <rect
              x="244"
              y="110"
              width="112"
              height="100"
              rx="12"
              fill="#0f172a"
              stroke={phase >= 3 ? '#a855f7' : '#334155'}
              strokeWidth="2"
            />
          </g>

          {/* Central Glowing Bit */}
          <text
            x="300"
            y="181"
            textAnchor="middle"
            className={`intro-bit ${phase >= 1 ? 'is-one' : 'is-zero'} ${
              phase >= 3 ? 'is-glow' : ''
            }`}
          >
            {phase >= 1 ? '1' : '0'}
          </text>
        </svg>

        {/* Title Reveal */}
        <div className={`intro-copy ${phase >= 4 ? 'is-visible' : ''}`}>
          <h1 className="intro-brand">BITLAB</h1>
          <p className="intro-sub">Inside Computer Memory</p>
          <p className="intro-quote">&ldquo;Every computer starts with a single bit.&rdquo;</p>
        </div>
      </div>
    </div>
  );
};
