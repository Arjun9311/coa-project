import React, { useMemo, useRef, useState } from 'react';
import type { Bit, TimingSample } from '../simulation/memoryEngine';

interface TimingDiagramProps {
  history: TimingSample[];
  onClearHistory?: () => void;
  defaultExpanded?: boolean;
}

interface WaveTrack {
  name: string;
  color: string;
  getValue: (sample: TimingSample) => Bit;
}

const TRACKS: WaveTrack[] = [
  { name: 'DATA', color: '#06b6d4', getValue: (s) => s.data },
  { name: 'SAVE', color: '#a855f7', getValue: (s) => s.save },
  { name: 'CLOCK', color: '#f59e0b', getValue: (s) => s.clock },
  { name: 'MUX OUT', color: '#38bdf8', getValue: (s) => s.muxOutput },
  { name: 'STORED Q', color: '#10b981', getValue: (s) => s.storedBit },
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

export const TimingDiagram: React.FC<TimingDiagramProps> = ({
  history,
  onClearHistory,
  defaultExpanded = true,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [zoom, setZoom] = useState(1);
  const [paused, setPaused] = useState(false);
  const [frozenSamples, setFrozenSamples] = useState<TimingSample[] | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const displayedSamples = useMemo(() => {
    if (paused && frozenSamples) return frozenSamples;
    return history;
  }, [frozenSamples, history, paused]);

  const handleTogglePause = () => {
    if (!paused) {
      setFrozenSamples(history);
      setPaused(true);
    } else {
      setFrozenSamples(null);
      setPaused(false);
    }
  };

  const handleDownloadPng = () => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svgEl);
    const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = svgEl.viewBox.baseVal.width * 2;
      canvas.height = svgEl.viewBox.baseVal.height * 2;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#060b19';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const pngUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = pngUrl;
        link.download = 'bitlab-oscilloscope-waveform.png';
        link.click();
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const startX = 118;
  const stepWidth = Math.round(46 * zoom);
  const svgWidth = Math.max(760, startX + displayedSamples.length * stepWidth + 32);
  const trackHeight = 52;
  const topPadding = 34;
  const svgHeight = topPadding + TRACKS.length * trackHeight + 24;

  const activeHoverSample =
    hoveredIdx !== null && displayedSamples[hoveredIdx]
      ? displayedSamples[hoveredIdx]
      : displayedSamples[displayedSamples.length - 1];

  return (
    <section className="panel oscilloscope-panel" aria-label="Real-Time Digital Oscilloscope">
      <div className="panel-heading">
        <div>
          <span className="course-pill">Real-Time Digital Oscilloscope</span>
          <h2>Live Signal Timing Analyzer</h2>
          <p className="panel-subtitle">
            Recorded from actual simulation events — Q updates strictly on vertical amber rising-edge markers.
          </p>
        </div>

        <div className="scope-toolbar">
          <div className="scope-zoom-group">
            <button
              type="button"
              className="btn btn-sm btn-outline"
              onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.25).toFixed(2))))}
            >
              − Zoom
            </button>
            <span className="scope-zoom-val">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              className="btn btn-sm btn-outline"
              onClick={() => setZoom((z) => Math.min(2, Number((z + 0.25).toFixed(2))))}
            >
              + Zoom
            </button>
          </div>

          <button type="button" className="btn btn-sm btn-secondary" onClick={handleTogglePause}>
            {paused ? '▶ Resume' : '⏸ Pause'}
          </button>
          {onClearHistory && (
            <button type="button" className="btn btn-sm btn-secondary" onClick={onClearHistory}>
              Clear
            </button>
          )}
          <button type="button" className="btn btn-sm btn-primary" onClick={handleDownloadPng}>
            ⬇ Download PNG
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline"
            onClick={() => setExpanded((prev) => !prev)}
          >
            {expanded ? 'Collapse ▲' : 'Expand ▼'}
          </button>
        </div>
      </div>

      {expanded && (
        <>
          {/* Hover Inspector */}
          {activeHoverSample && (
            <div className="scope-inspector">
              <span className="tooltip-badge">
                {hoveredIdx !== null ? `Sample #${activeHoverSample.id}` : 'Latest Sample'}
              </span>
              <span>
                Event: <strong>{activeHoverSample.label}</strong>
              </span>
              <span>DATA={activeHoverSample.data}</span>
              <span>SAVE={activeHoverSample.save}</span>
              <span>CLK={activeHoverSample.clock}</span>
              <span>MUX={activeHoverSample.muxOutput}</span>
              <span className={activeHoverSample.storedBit === 1 ? 'val-emerald' : ''}>
                Q={activeHoverSample.storedBit}
              </span>
            </div>
          )}

          <div className="timing-scroll">
            <svg
              ref={svgRef}
              className="timing-svg"
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              style={{ minWidth: `${svgWidth}px` }}
              role="img"
              aria-label="Digital Oscilloscope square waveforms for DATA, SAVE, CLOCK, MUX OUT, and STORED Q"
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <rect x="0" y="0" width={svgWidth} height={svgHeight} rx="12" fill="#060b19" />

              {/* Vertical time columns, rising-edge markers, and interactive hover slices */}
              {displayedSamples.map((sample, index) => {
                const x = startX + index * stepWidth;
                const isLast = index === displayedSamples.length - 1;
                const isHovered = hoveredIdx === index;

                return (
                  <g key={sample.id}>
                    {isHovered && (
                      <rect
                        x={x}
                        y={topPadding - 6}
                        width={stepWidth}
                        height={svgHeight - topPadding - 14}
                        fill="rgba(34, 211, 238, 0.08)"
                      />
                    )}
                    <line
                      x1={x}
                      y1={topPadding - 8}
                      x2={x}
                      y2={svgHeight - 14}
                      stroke={
                        sample.risingEdge
                          ? '#f59e0b'
                          : isLast
                          ? '#22d3ee'
                          : 'rgba(148, 163, 184, 0.16)'
                      }
                      strokeWidth={sample.risingEdge ? 2 : 1}
                      strokeDasharray={sample.risingEdge ? '4 3' : '2 3'}
                    />
                    <text
                      x={x + stepWidth / 2}
                      y={20}
                      textAnchor="middle"
                      className="timing-step-label"
                      fill={sample.risingEdge ? '#fbbf24' : '#94a3b8'}
                    >
                      {sample.label}
                    </text>

                    {/* Invisible hover hit box */}
                    <rect
                      x={x}
                      y={0}
                      width={stepWidth}
                      height={svgHeight}
                      fill="transparent"
                      onMouseEnter={() => setHoveredIdx(index)}
                      style={{ cursor: 'crosshair' }}
                    />
                  </g>
                );
              })}

              {/* Moving time cursor at right edge of latest sample */}
              {displayedSamples.length > 0 && (
                <line
                  x1={startX + displayedSamples.length * stepWidth}
                  y1={topPadding - 6}
                  x2={startX + displayedSamples.length * stepWidth}
                  y2={svgHeight - 14}
                  stroke="#22d3ee"
                  strokeWidth="2"
                />
              )}

              {/* Waveform tracks */}
              {TRACKS.map((track, idx) => {
                const baseY = topPadding + idx * trackHeight;
                const yHigh = baseY + 12;
                const yLow = baseY + 38;
                const path = buildSquareWavePath(
                  displayedSamples,
                  track.getValue,
                  startX,
                  stepWidth,
                  yHigh,
                  yLow
                );

                return (
                  <g key={track.name} pointerEvents="none">
                    <line
                      x1={startX}
                      y1={yHigh}
                      x2={svgWidth - 16}
                      y2={yHigh}
                      stroke="rgba(148, 163, 184, 0.08)"
                    />
                    <line
                      x1={startX}
                      y1={yLow}
                      x2={svgWidth - 16}
                      y2={yLow}
                      stroke="rgba(148, 163, 184, 0.14)"
                    />
                    <text x={14} y={baseY + 29} className="timing-track-label" fill={track.color}>
                      {track.name}
                    </text>
                    <text x={98} y={yHigh + 4} className="timing-level-label">
                      1
                    </text>
                    <text x={98} y={yLow + 4} className="timing-level-label">
                      0
                    </text>
                    <path
                      d={path}
                      fill="none"
                      stroke={track.color}
                      strokeWidth="2.8"
                      strokeLinejoin="round"
                    />
                  </g>
                );
              })}

              {/* Bottom Time Axis Label */}
              <text x={startX} y={svgHeight - 3} className="timing-level-label" fill="#64748b">
                Time → (each column = recorded simulation event)
              </text>
            </svg>
          </div>
        </>
      )}
    </section>
  );
};
