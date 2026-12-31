import React, { useRef } from 'react';
import type { SimulatorState } from '../simulation/memoryLogic';

interface SchoolNotebookProps {
  state: SimulatorState;
}

function useChangeNonce(value: number): number {
  const prevRef = useRef(value);
  const nonceRef = useRef(0);
  if (prevRef.current !== value) {
    prevRef.current = value;
    nonceRef.current += 1;
  }
  return nonceRef.current;
}

export const SchoolNotebook: React.FC<SchoolNotebookProps> = ({ state }) => {
  const { data, save, clock, storedBit, animationNonce, lastAnimation } = state;
  const storedNonce = useChangeNonce(storedBit);

  const isWriting =
    animationNonce > 0 && (lastAnimation === 'store-1' || lastAnimation === 'store-0') && clock === 1;
  const isBlocked = animationNonce > 0 && lastAnimation === 'blocked';

  return (
    <section className="panel notebook-panel enter-card-sub" aria-label="Imagine a School Notebook Real-Life Example">
      <div className="panel-heading">
        <div>
          <h2>Imagine a School Notebook</h2>
          <p className="panel-subtitle">
            Watch how a notebook and pencil work just like one-bit computer memory!
          </p>
        </div>
        <span className={`notebook-status-badge ${save === 1 ? 'is-open' : 'is-locked'}`}>
          {save === 1 ? '✏️ Permission ON — Ready to Write' : '🔒 Permission OFF — Notebook Protected'}
        </span>
      </div>

      <div className="notebook-layout">
        {/* Animated SVG Notebook & Pencil */}
        <div className="notebook-visual">
          <svg
            viewBox="0 0 380 215"
            className="notebook-svg"
            role="img"
            aria-label={`School notebook currently showing the number ${storedBit}`}
          >
            <rect x="44" y="24" width="210" height="168" rx="14" fill="#dbeafe" stroke="#2563eb" strokeWidth="2.5" />
            <rect x="64" y="34" width="180" height="148" rx="8" fill="#ffffff" stroke="#93c5fd" strokeWidth="1.5" />
            {[48, 72, 96, 120, 144, 168].map((cy) => (
              <g key={cy}>
                <circle cx="54" cy={cy} r="5.5" fill="#f8fafc" stroke="#1d4ed8" strokeWidth="2" />
                <line x1="38" y1={cy} x2="54" y2={cy} stroke="#1d4ed8" strokeWidth="3" strokeLinecap="round" />
              </g>
            ))}
            <line x1="78" y1="68" x2="230" y2="68" stroke="#e2e8f0" strokeWidth="1.5" />
            <line x1="78" y1="158" x2="230" y2="158" stroke="#e2e8f0" strokeWidth="1.5" />

            <text x="154" y="57" textAnchor="middle" className="notebook-page-title">
              MY NOTEBOOK (MEMORY)
            </text>

            {/* Stored value written in notebook */}
            <text
              key={`nb-${storedNonce}`}
              x="154"
              y="138"
              textAnchor="middle"
              className={`notebook-written-digit ${
                storedNonce > 0 ? 'svg-digit-flip' : isBlocked ? 'hold-gentle-pulse' : ''
              }`}
              fill={storedBit === 1 ? '#16a34a' : '#334155'}
            >
              {storedBit}
            </text>

            {/* Animated Pencil */}
            <g
              key={`pencil-${animationNonce}`}
              className={
                isWriting
                  ? 'pencil-group pencil-writing'
                  : save === 1
                  ? 'pencil-group pencil-ready'
                  : 'pencil-group pencil-paused'
              }
            >
              <g transform="translate(260, 74) rotate(-28)">
                <rect x="0" y="0" width="76" height="18" rx="3" fill="#facc15" stroke="#ca8a04" strokeWidth="1.8" />
                <rect x="66" y="0" width="14" height="18" rx="3" fill="#f472b6" stroke="#db2777" strokeWidth="1.5" />
                <polygon points="0,0 -18,9 0,18" fill="#fde68a" stroke="#ca8a04" strokeWidth="1.5" />
                <polygon points="-11,5.5 -18,9 -11,12.5" fill="#1e293b" />
              </g>
            </g>

            {/* Status label under pencil */}
            <rect
              x="262"
              y="138"
              width="106"
              height="52"
              rx="10"
              fill={save === 1 ? '#dcfce7' : '#f5f3ff'}
              stroke={save === 1 ? '#16a34a' : '#7c3aed'}
              strokeWidth="1.5"
            />
            <text
              x="315"
              y="159"
              textAnchor="middle"
              className="pencil-note-title"
              fill={save === 1 ? '#15803d' : '#5b21b6'}
            >
              {save === 1 ? `Next: Write ${data}` : 'Pencil Paused'}
            </text>
            <text x="315" y="177" textAnchor="middle" className="pencil-note-sub" fill="#475569">
              {isBlocked
                ? 'Blocked! Kept old'
                : save === 1
                ? 'Press CLOCK!'
                : 'SAVE is OFF'}
            </text>
          </svg>
        </div>

        {/* Simple 5-Item Mapping List */}
        <div className="notebook-mapping">
          <div className="map-row">
            <span className="map-tag map-tag--blue">DATA ({data})</span>
            <span>The number you want to write.</span>
          </div>
          <div className="map-row">
            <span className="map-tag map-tag--purple">SAVE ({save === 1 ? 'ON' : 'OFF'})</span>
            <span>Permission to write in the notebook.</span>
          </div>
          <div className="map-row">
            <span className="map-tag map-tag--orange">CLOCK</span>
            <span>The exact moment you touch the pencil to write.</span>
          </div>
          <div className="map-row">
            <span className="map-tag map-tag--green">MEMORY</span>
            <span>Your school notebook holding one number.</span>
          </div>
          <div className="map-row">
            <span className="map-tag map-tag--gray">OUTPUT ({storedBit})</span>
            <span>The number currently written on the page.</span>
          </div>
        </div>
      </div>
    </section>
  );
};
