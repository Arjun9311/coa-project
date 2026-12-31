import React, { useState } from 'react';
import type { Bit, TimingSample } from '../simulation/memoryLogic';

interface TimingDiagramProps {
  history: TimingSample[];
}

interface WaveTrack {
  name: string;
  color: string;
  getValue: (sample: TimingSample) => Bit;
}

const TRACKS: WaveTrack[] = [
  { name: 'DATA', color: '#2563eb', getValue: (s) => s.data },
  { name: 'SAVE', color: '#4f46e5', getValue: (s) => s.save },
  { name: 'CLOCK', color: '#ea580c', getValue: (s) => s.clock },
  { name: 'STORED OUT', color: '#16a34a', getValue: (s) => s.storedBit },
];

function buildSquareWavePath(
  samples: TimingSample[],
  getValue: (s: TimingSample) => Bit,
  startX: number,
  stepWidth: number,
  yHigh: number,
  yLow: number
): string {
  if (samples.length === 0) return '';

  const firstVal = getValue(samples[0]);
  let path = `M ${startX} ${firstVal === 1 ? yHigh : yLow}`;

  for (let i = 0; i < samples.length; i += 1) {
    const val = getValue(samples[i]);
    const y = val === 1 ? yHigh : yLow;
    const xStart = startX + i * stepWidth;
    const xEnd = xStart + stepWidth;

    if (i > 0) {
      const prevY = getValue(samples[i - 1]) === 1 ? yHigh : yLow;
      if (prevY !== y) {
        path += ` L ${xStart} ${y}`;
      }
    }
    path += ` L ${xEnd} ${y}`;
  }

  return path;
}

export const TimingDiagram: React.FC<TimingDiagramProps> = ({ history }) => {
  const [expanded, setExpanded] = useState(false);

  const startX = 110;
  const stepWidth = 34;
  const svgWidth = Math.max(620, startX + history.length * stepWidth + 24);
  const trackHeight = 46;
  const topPadding = 26;
  const svgHeight = topPadding + TRACKS.length * trackHeight + 16;

  return (
    <section className="panel collapsible-panel" aria-label="Timing Diagram">
      <button
        type="button"
        className="collapse-toggle"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
      >
        <div>
          <h2>Timing Diagram</h2>
          <p className="panel-subtitle">
            Optional live square-wave history of DATA, SAVE, CLOCK, and STORED OUT
          </p>
        </div>
        <span className="collapse-pill">{expanded ? 'Hide ▲' : 'Show ▼'}</span>
      </button>

      {expanded && (
        <div className="collapsible-content">
          <div className="timing-scroll">
            <svg
              className="timing-svg"
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              style={{ minWidth: `${svgWidth}px` }}
              role="img"
              aria-label="Square wave timing diagram for DATA, SAVE, CLOCK, and STORED OUT"
            >
              {/* Vertical step guides and rising-edge markers */}
              {history.map((sample, index) => {
                const x = startX + index * stepWidth;
                return (
                  <g key={sample.id}>
                    <line
                      x1={x}
                      y1={topPadding - 8}
                      x2={x}
                      y2={svgHeight - 10}
                      stroke={sample.risingEdge ? '#fb923c' : '#e2e8f0'}
                      strokeWidth={sample.risingEdge ? 1.8 : 1}
                      strokeDasharray={sample.risingEdge ? '4 3' : '2 3'}
                    />
                    <text x={x + stepWidth / 2} y={16} textAnchor="middle" className="timing-step-label">
                      {sample.label}
                    </text>
                  </g>
                );
              })}

              {/* Waveform tracks */}
              {TRACKS.map((track, idx) => {
                const baseY = topPadding + idx * trackHeight;
                const yHigh = baseY + 10;
                const yLow = baseY + 34;
                const path = buildSquareWavePath(
                  history,
                  track.getValue,
                  startX,
                  stepWidth,
                  yHigh,
                  yLow
                );

                return (
                  <g key={track.name}>
                    <line
                      x1={startX}
                      y1={yLow}
                      x2={svgWidth - 16}
                      y2={yLow}
                      stroke="#f1f5f9"
                      strokeWidth="1"
                    />
                    <text x={12} y={baseY + 26} className="timing-track-label" fill={track.color}>
                      {track.name}
                    </text>
                    <path
                      d={path}
                      fill="none"
                      stroke={track.color}
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                    />
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      )}
    </section>
  );
};
