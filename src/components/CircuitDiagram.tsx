import React, { useState } from 'react';
import type { Bit, HighlightTarget, SimulatorState } from '../simulation/memoryLogic';

interface CircuitDiagramProps {
  state: SimulatorState;
  presentationMode: boolean;
  highlights?: HighlightTarget[];
  onToggleData: () => void;
  onToggleSave: () => void;
  onToggleClock: () => void;
  isPulsing: boolean;
}

const ACTIVE_COLOR = '#16a34a';
const INACTIVE_COLOR = '#94a3b8';
const DATA_BLUE = '#2563eb';
const CLOCK_ORANGE = '#ea580c';

const COMPONENT_TOOLTIPS: Record<string, string> = {
  save: 'SAVE Control: Selects whether the 2:1 MUX passes new DATA (SAVE=1) or old stored Q (SAVE=0).',
  data: 'DATA Input: Provides the new binary bit (0 or 1) to multiplexer input I1.',
  clock: 'CLOCK Input: Triggers storage only on the rising edge (0 → 1 transition).',
  mux: '2:1 Multiplexer: Chooses I1 (DATA) when SEL=1, or I0 (Feedback Q) when SEL=0.',
  flipFlop: 'D Flip-Flop: Captures input D onto output Q at the rising clock edge and holds it.',
  feedback: 'Feedback Connection: Routes stored output Q back into MUX input I0 so the bit is retained.',
  storedOut: 'Q Output Indicator: Displays the current stored bit (1 = LED ON, 0 = LED OFF).',
};

function wireColor(bit: Bit): string {
  return bit === 1 ? ACTIVE_COLOR : INACTIVE_COLOR;
}

function wireWidth(bit: Bit): number {
  return bit === 1 ? 3.5 : 2.5;
}

export const CircuitDiagram: React.FC<CircuitDiagramProps> = ({
  state,
  presentationMode,
  highlights = [],
  onToggleData,
  onToggleSave,
  onToggleClock,
  isPulsing,
}) => {
  const { data, save, clock, storedBit, muxOutput, risingEdgeCount } = state;
  const [hoveredInfo, setHoveredInfo] = useState<string>(
    'Hover over any component to view its engineering role.'
  );

  const isHighlighted = (target: HighlightTarget): boolean => {
    if (!presentationMode || highlights.length === 0) return false;
    return highlights.includes(target);
  };

  const componentOpacity = (target: HighlightTarget): number => {
    if (!presentationMode || highlights.length === 0) return 1;
    return highlights.includes(target) ? 1 : 0.38;
  };

  const selectedIsI1 = save === 1;
  const interactiveDisabled = presentationMode || isPulsing;
  const saveBar = save === 1 ? 0 : 1;
  const qNext = save === 1 ? data : storedBit;

  return (
    <div className={`circuit-card ${presentationMode ? 'circuit-card--presentation' : ''}`}>
      <div className="circuit-legend" aria-label="Signal color legend">
        <span className="legend-item">
          <span className="legend-dot legend-dot--active" />
          <span>1 = Active (Green)</span>
        </span>
        <span className="legend-item">
          <span className="legend-dot legend-dot--inactive" />
          <span>0 = Inactive (Gray)</span>
        </span>
        <span className="legend-item">
          <span className="legend-dot legend-dot--data" />
          <span>Data / Selected Path (Blue)</span>
        </span>
        <span className="legend-item">
          <span className="legend-dot legend-dot--clock" />
          <span>Clock / Rising Edge (Orange)</span>
        </span>
      </div>

      <svg
        className="circuit-svg"
        viewBox="0 0 960 455"
        role="img"
        aria-label="Engineering Circuit Diagram showing DATA, SAVE, CLOCK, 2:1 Multiplexer, D Flip-Flop, Feedback Loop, and Q Output"
      >
        <defs>
          <filter id="led-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="highlight-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#2563eb" floodOpacity="0.35" />
          </filter>
          <marker
            id="arrow-active"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill={ACTIVE_COLOR} />
          </marker>
          <marker
            id="arrow-inactive"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill={INACTIVE_COLOR} />
          </marker>
        </defs>

        <rect x="8" y="8" width="944" height="439" rx="14" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.5" />

        {/* 1. SAVE -> MUX SEL */}
        <g opacity={componentOpacity('save')}>
          <path
            d="M 165 68 L 365 68 L 365 118"
            fill="none"
            stroke={wireColor(save)}
            strokeWidth={wireWidth(save)}
            strokeLinejoin="round"
          />
          <circle cx="365" cy="118" r="3.5" fill={wireColor(save)} />
          <rect x="212" y="47" width="112" height="18" rx="4" fill="#ffffff" />
          <text x="268" y="60" textAnchor="middle" className="wire-label wire-label--data">
            SAVE = {save}
          </text>
        </g>

        {/* 2. DATA -> MUX I1 */}
        <g opacity={componentOpacity('data')}>
          <path
            d="M 165 162 L 235 162 L 235 150 L 315 150"
            fill="none"
            stroke={wireColor(data)}
            strokeWidth={wireWidth(data)}
            strokeLinejoin="round"
          />
          <circle cx="315" cy="150" r="3.5" fill={wireColor(data)} />
          <rect x="182" y="130" width="94" height="18" rx="4" fill="#ffffff" />
          <text x="229" y="143" textAnchor="middle" className="wire-label wire-label--data">
            DATA = {data}
          </text>
        </g>

        {/* 3. MUX Y -> Flip-Flop D */}
        <g opacity={Math.max(componentOpacity('mux'), componentOpacity('flipFlop'))}>
          <path
            d="M 420 185 L 535 185"
            fill="none"
            stroke={wireColor(muxOutput)}
            strokeWidth={wireWidth(muxOutput)}
            strokeLinejoin="round"
          />
          <circle cx="420" cy="185" r="3.5" fill={wireColor(muxOutput)} />
          <circle cx="535" cy="185" r="3.5" fill={wireColor(muxOutput)} />
          <rect x="432" y="160" width="92" height="18" rx="4" fill="#ffffff" />
          <text x="478" y="173" textAnchor="middle" className="wire-label">
            D = {muxOutput}
          </text>
        </g>

        {/* 4. CLOCK -> Flip-Flop CLK */}
        <g opacity={componentOpacity('clock')}>
          <path
            d="M 165 322 L 480 322 L 480 245 L 535 245"
            fill="none"
            stroke={wireColor(clock)}
            strokeWidth={wireWidth(clock)}
            strokeLinejoin="round"
          />
          <rect x="305" y="299" width="106" height="18" rx="4" fill="#ffffff" />
          <text x="358" y="312" textAnchor="middle" className="wire-label wire-label--clock">
            CLOCK = {clock}
          </text>
        </g>

        {/* 5. Flip-Flop Q -> STORED OUT */}
        <g opacity={Math.max(componentOpacity('flipFlop'), componentOpacity('storedOut'))}>
          <path
            d="M 695 185 L 785 185"
            fill="none"
            stroke={wireColor(storedBit)}
            strokeWidth={wireWidth(storedBit)}
            strokeLinejoin="round"
          />
          <circle cx="740" cy="185" r="5" fill={wireColor(storedBit)} />
          <circle cx="785" cy="185" r="3.5" fill={wireColor(storedBit)} />
          <rect x="702" y="160" width="76" height="18" rx="4" fill="#ffffff" />
          <text x="740" y="173" textAnchor="middle" className="wire-label">
            Q = {storedBit}
          </text>
        </g>

        {/* 6. FEEDBACK WIRE */}
        <g
          opacity={Math.max(componentOpacity('feedback'), componentOpacity('muxI0'))}
          onMouseEnter={() => setHoveredInfo(COMPONENT_TOOLTIPS.feedback)}
        >
          <title>{COMPONENT_TOOLTIPS.feedback}</title>
          {isHighlighted('feedback') && (
            <path
              d="M 740 185 L 740 398 L 255 398 L 255 330 A 8 8 0 0 1 255 314 L 255 220 L 315 220"
              fill="none"
              stroke="#bfdbfe"
              strokeWidth="9"
              strokeLinejoin="round"
            />
          )}
          <path
            d="M 740 185 L 740 398 L 255 398 L 255 330 A 8 8 0 0 1 255 314 L 255 220 L 312 220"
            fill="none"
            stroke={wireColor(storedBit)}
            strokeWidth={wireWidth(storedBit)}
            strokeLinejoin="round"
            markerEnd={storedBit === 1 ? 'url(#arrow-active)' : 'url(#arrow-inactive)'}
          />
          <rect x="385" y="407" width="230" height="22" rx="6" fill="#f8fafc" stroke="#e2e8f0" />
          <text x="500" y="422" textAnchor="middle" className="wire-label">
            Feedback Path: Stored Q → MUX I0 ({storedBit})
          </text>
        </g>

        {/* COMPONENT 1: SAVE Switch */}
        <g
          opacity={componentOpacity('save')}
          className={interactiveDisabled ? 'svg-node' : 'svg-node svg-node--interactive'}
          onMouseEnter={() => setHoveredInfo(COMPONENT_TOOLTIPS.save)}
          onClick={() => !interactiveDisabled && onToggleSave()}
          role="button"
          tabIndex={interactiveDisabled ? -1 : 0}
          aria-label={`SAVE switch, currently ${save}`}
          onKeyDown={(e) => {
            if (!interactiveDisabled && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              onToggleSave();
            }
          }}
        >
          <title>{COMPONENT_TOOLTIPS.save}</title>
          <rect
            x="35"
            y="34"
            width="130"
            height="68"
            rx="10"
            fill={save === 1 ? '#eff6ff' : '#f8fafc'}
            stroke={isHighlighted('save') ? DATA_BLUE : save === 1 ? DATA_BLUE : '#cbd5e1'}
            strokeWidth={isHighlighted('save') ? 3 : 2}
            filter={isHighlighted('save') ? 'url(#highlight-glow)' : undefined}
          />
          <text x="100" y="56" textAnchor="middle" className="comp-title">
            SAVE
          </text>
          <text x="100" y="75" textAnchor="middle" className="comp-value" fill={save === 1 ? ACTIVE_COLOR : '#475569'}>
            {save} ({save === 1 ? 'Save' : 'Hold'})
          </text>
          <text x="100" y="92" textAnchor="middle" className="comp-sub">
            {interactiveDisabled ? 'Control Bit' : 'Click to toggle'}
          </text>
        </g>

        {/* COMPONENT 2: DATA Switch */}
        <g
          opacity={componentOpacity('data')}
          className={interactiveDisabled ? 'svg-node' : 'svg-node svg-node--interactive'}
          onMouseEnter={() => setHoveredInfo(COMPONENT_TOOLTIPS.data)}
          onClick={() => !interactiveDisabled && onToggleData()}
          role="button"
          tabIndex={interactiveDisabled ? -1 : 0}
          aria-label={`DATA switch, currently ${data}`}
          onKeyDown={(e) => {
            if (!interactiveDisabled && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              onToggleData();
            }
          }}
        >
          <title>{COMPONENT_TOOLTIPS.data}</title>
          <rect
            x="35"
            y="128"
            width="130"
            height="68"
            rx="10"
            fill="#eff6ff"
            stroke={isHighlighted('data') ? DATA_BLUE : '#93c5fd'}
            strokeWidth={isHighlighted('data') ? 3 : 2}
            filter={isHighlighted('data') ? 'url(#highlight-glow)' : undefined}
          />
          <text x="100" y="150" textAnchor="middle" className="comp-title" fill="#1e40af">
            DATA
          </text>
          <text x="100" y="170" textAnchor="middle" className="comp-value" fill={data === 1 ? ACTIVE_COLOR : '#475569'}>
            {data}
          </text>
          <text x="100" y="187" textAnchor="middle" className="comp-sub">
            {interactiveDisabled ? 'Input Bit' : 'Click to toggle'}
          </text>
        </g>

        {/* COMPONENT 3: CLOCK Switch */}
        <g
          opacity={componentOpacity('clock')}
          className={interactiveDisabled ? 'svg-node' : 'svg-node svg-node--interactive'}
          onMouseEnter={() => setHoveredInfo(COMPONENT_TOOLTIPS.clock)}
          onClick={() => !interactiveDisabled && onToggleClock()}
          role="button"
          tabIndex={interactiveDisabled ? -1 : 0}
          aria-label={`CLOCK switch, currently ${clock}`}
          onKeyDown={(e) => {
            if (!interactiveDisabled && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              onToggleClock();
            }
          }}
        >
          <title>{COMPONENT_TOOLTIPS.clock}</title>
          <rect
            x="35"
            y="288"
            width="130"
            height="68"
            rx="10"
            fill="#fff7ed"
            stroke={isHighlighted('clock') ? CLOCK_ORANGE : '#fdba74'}
            strokeWidth={isHighlighted('clock') ? 3 : 2}
            filter={isHighlighted('clock') ? 'url(#highlight-glow)' : undefined}
          />
          <text x="100" y="310" textAnchor="middle" className="comp-title" fill="#9a3412">
            CLOCK
          </text>
          <text x="100" y="330" textAnchor="middle" className="comp-value" fill={clock === 1 ? ACTIVE_COLOR : '#475569'}>
            {clock} ({clock === 1 ? 'HIGH' : 'LOW'})
          </text>
          <text x="100" y="347" textAnchor="middle" className="comp-sub">
            {interactiveDisabled ? 'Clock Signal' : 'Click to toggle'}
          </text>
        </g>

        {/* COMPONENT 4: 2:1 Multiplexer */}
        <g
          opacity={componentOpacity('mux')}
          onMouseEnter={() => setHoveredInfo(COMPONENT_TOOLTIPS.mux)}
        >
          <title>{COMPONENT_TOOLTIPS.mux}</title>
          <polygon
            points="315,105 420,133 420,237 315,265"
            fill="#f8fafc"
            stroke={isHighlighted('mux') ? DATA_BLUE : '#334155'}
            strokeWidth={isHighlighted('mux') ? 3 : 2.2}
            strokeLinejoin="round"
            filter={isHighlighted('mux') ? 'url(#highlight-glow)' : undefined}
          />
          <path
            d={selectedIsI1 ? 'M 315 220 L 420 185' : 'M 315 150 L 420 185'}
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <path
            d={selectedIsI1 ? 'M 315 150 L 420 185' : 'M 315 220 L 420 185'}
            fill="none"
            stroke="#bfdbfe"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d={selectedIsI1 ? 'M 315 150 L 420 185' : 'M 315 220 L 420 185'}
            fill="none"
            stroke={muxOutput === 1 ? ACTIVE_COLOR : DATA_BLUE}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <text x="323" y="155" className="pin-label" fill={selectedIsI1 ? DATA_BLUE : '#64748b'}>
            I1
          </text>
          <text x="323" y="224" className="pin-label" fill={!selectedIsI1 ? DATA_BLUE : '#64748b'}>
            I0
          </text>
          <text x="365" y="137" textAnchor="middle" className="pin-label" fill={DATA_BLUE}>
            SEL
          </text>
          <text x="412" y="189" textAnchor="end" className="pin-label">
            Y
          </text>
          <text x="370" y="177" textAnchor="middle" className="comp-title">
            2:1
          </text>
          <text x="370" y="195" textAnchor="middle" className="comp-title">
            MUX
          </text>
          <text x="368" y="284" textAnchor="middle" className="comp-sub">
            Selected: {selectedIsI1 ? 'I1 (DATA)' : 'I0 (Q)'}
          </text>
        </g>

        {/* COMPONENT 5: D Flip-Flop */}
        <g
          opacity={componentOpacity('flipFlop')}
          onMouseEnter={() => setHoveredInfo(COMPONENT_TOOLTIPS.flipFlop)}
        >
          <title>{COMPONENT_TOOLTIPS.flipFlop}</title>
          <rect
            x="535"
            y="112"
            width="160"
            height="168"
            rx="10"
            fill="#ffffff"
            stroke={isHighlighted('flipFlop') ? DATA_BLUE : '#334155'}
            strokeWidth={isHighlighted('flipFlop') ? 3 : 2.2}
            filter={isHighlighted('flipFlop') ? 'url(#highlight-glow)' : undefined}
          />
          <text x="615" y="136" textAnchor="middle" className="comp-title">
            D Flip-Flop
          </text>
          <text x="545" y="190" className="pin-label">
            D
          </text>
          <polygon
            points="535,235 551,245 535,255"
            fill={clock === 1 ? CLOCK_ORANGE : '#fff7ed'}
            stroke={CLOCK_ORANGE}
            strokeWidth="2"
          />
          <text x="556" y="250" className="pin-label" fill="#9a3412">
            CLK
          </text>
          <text x="685" y="190" textAnchor="end" className="pin-label">
            Q
          </text>
          <rect
            x="580"
            y="156"
            width="78"
            height="64"
            rx="8"
            fill={storedBit === 1 ? '#dcfce7' : '#f1f5f9'}
            stroke={storedBit === 1 ? ACTIVE_COLOR : '#cbd5e1'}
            strokeWidth="1.8"
          />
          <text x="619" y="173" textAnchor="middle" className="ff-stored-label">
            STORED
          </text>
          <text
            x="619"
            y="207"
            textAnchor="middle"
            className="ff-stored-digit"
            fill={storedBit === 1 ? '#15803d' : '#334155'}
          >
            {storedBit}
          </text>

          {risingEdgeCount > 0 && (
            <g key={risingEdgeCount} className="clock-edge-flash">
              <circle
                cx="535"
                cy="245"
                r="14"
                fill="none"
                stroke={CLOCK_ORANGE}
                strokeWidth="3"
                className="clock-edge-ring"
              />
              <rect x="466" y="212" width="64" height="20" rx="5" fill="#ea580c" />
              <text x="498" y="226" textAnchor="middle" className="edge-badge-text">
                ↑ EDGE
              </text>
            </g>
          )}
        </g>

        {/* COMPONENT 6: STORED OUT */}
        <g
          opacity={componentOpacity('storedOut')}
          onMouseEnter={() => setHoveredInfo(COMPONENT_TOOLTIPS.storedOut)}
        >
          <title>{COMPONENT_TOOLTIPS.storedOut}</title>
          <rect
            x="785"
            y="122"
            width="140"
            height="126"
            rx="12"
            fill={storedBit === 1 ? '#f0fdf4' : '#f8fafc'}
            stroke={isHighlighted('storedOut') ? DATA_BLUE : storedBit === 1 ? ACTIVE_COLOR : '#cbd5e1'}
            strokeWidth={isHighlighted('storedOut') ? 3 : 2.2}
            filter={isHighlighted('storedOut') ? 'url(#highlight-glow)' : undefined}
          />
          <text x="855" y="146" textAnchor="middle" className="comp-title">
            Q OUTPUT
          </text>
          <circle
            cx="826"
            cy="192"
            r="18"
            fill={storedBit === 1 ? ACTIVE_COLOR : '#94a3b8'}
            stroke={storedBit === 1 ? '#15803d' : '#64748b'}
            strokeWidth="2.5"
            filter={storedBit === 1 ? 'url(#led-glow)' : undefined}
          />
          <circle cx="820" cy="186" r="5" fill="#ffffff" opacity="0.45" />
          <rect
            x="858"
            y="164"
            width="48"
            height="56"
            rx="8"
            fill="#ffffff"
            stroke={storedBit === 1 ? ACTIVE_COLOR : '#cbd5e1'}
            strokeWidth="2"
          />
          <text
            x="882"
            y="204"
            textAnchor="middle"
            className="out-digital-value"
            fill={storedBit === 1 ? '#15803d' : '#475569'}
          >
            {storedBit}
          </text>
          <text x="855" y="236" textAnchor="middle" className="comp-sub">
            {storedBit === 1 ? 'LED ON (Bit = 1)' : 'LED OFF (Bit = 0)'}
          </text>
        </g>
      </svg>

      {/* Component Tooltip Strip + Next-State Equation */}
      <div className="engineering-footer">
        <div className="tooltip-strip">
          <span className="tooltip-badge">Component Tip</span>
          <span>{hoveredInfo}</span>
        </div>

        <div className="equation-box" aria-label="Next-State Equation">
          <span className="equation-label">Next-State Equation:</span>
          <code className="equation-formula">
            Q(next) = SAVE · DATA + SAVE&apos; · Q(current)
          </code>
          <span className="equation-live">
            = ({save} · {data}) + ({saveBar} · {storedBit}) = <strong>{qNext}</strong>
          </span>
        </div>
      </div>
    </div>
  );
};
