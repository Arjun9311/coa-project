import React, { useState } from 'react';
import type { Bit, HighlightTarget, SimulatorState } from '../simulation/memoryEngine';

interface CircuitDiagramProps {
  state: SimulatorState;
  presentationMode: boolean;
  highlights?: HighlightTarget[];
  onToggleData: () => void;
  onToggleSave: () => void;
  onToggleClock: () => void;
  isPulsing: boolean;
}

const LOGIC_ONE_GREEN = '#10b981';
const LOGIC_ZERO_SLATE = '#64748b';
const SELECTED_CYAN = '#06b6d4';
const FEEDBACK_PURPLE = '#a855f7';
const CLOCK_AMBER = '#f59e0b';

const COMPONENT_TOOLTIPS: Record<string, string> = {
  save: 'SAVE Control: Selects whether the 2:1 MUX passes new DATA (SAVE=1) or Feedback Q (SAVE=0).',
  data: 'DATA Input: Provides the new binary bit (0 or 1) to multiplexer input I1.',
  clock: 'CLOCK Input: Triggers storage only on the rising edge (0 → 1 transition).',
  mux: '2:1 Multiplexer: Chooses I1 (DATA) when SEL=1, or I0 (Feedback Q) when SEL=0.',
  flipFlop: 'D Flip-Flop: Captures input D onto output Q at the rising clock edge and holds it.',
  feedback: 'Feedback Connection: Purple active retention loop routing Q back into MUX input I0.',
  storedOut: 'Q Output Indicator: Displays the current stored bit (1 = Emerald LED ON, 0 = OFF).',
};

function signalWireStroke(bit: Bit): string {
  return bit === 1 ? LOGIC_ONE_GREEN : LOGIC_ZERO_SLATE;
}

function wireWidth(bit: Bit): number {
  return bit === 1 ? 3.8 : 2.5;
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
  const {
    data,
    save,
    clock,
    storedBit,
    muxOutput,
    risingEdgeCount,
    animationNonce,
    lastAnimation,
  } = state;

  const [hoveredInfo, setHoveredInfo] = useState<string>(
    'Hover over any component to inspect its digital electronics role.'
  );

  const isHighlighted = (target: HighlightTarget): boolean => {
    if (!presentationMode || highlights.length === 0) return false;
    return highlights.includes(target);
  };

  const componentOpacity = (target: HighlightTarget): number => {
    if (!presentationMode || highlights.length === 0) return 1;
    return highlights.includes(target) ? 1 : 0.36;
  };

  const selectedIsI1 = save === 1;
  const holdMode = save === 0;
  const interactiveDisabled = presentationMode || isPulsing;
  const saveBar = save === 1 ? 0 : 1;
  const qNext = save === 1 ? data : storedBit;

  return (
    <div className={`circuit-card ${presentationMode ? 'circuit-card--presentation' : ''}`}>
      <div className="circuit-legend" aria-label="Signal color legend">
        <span className="legend-item">
          <span className="legend-dot legend-dot--active" />
          <span>Logic 1 (Emerald)</span>
        </span>
        <span className="legend-item">
          <span className="legend-dot legend-dot--inactive" />
          <span>Logic 0 (Slate)</span>
        </span>
        <span className="legend-item">
          <span className="legend-dot legend-dot--cyan" />
          <span>Selected MUX Route (Cyan)</span>
        </span>
        <span className="legend-item">
          <span className="legend-dot legend-dot--purple" />
          <span>Hold Feedback (Purple)</span>
        </span>
        <span className="legend-item">
          <span className="legend-dot legend-dot--clock" />
          <span>Clock Pulse (Amber)</span>
        </span>
      </div>

      <svg
        className="circuit-svg"
        viewBox="0 0 960 460"
        role="img"
        aria-label="Advanced Live Circuit Simulator showing DATA, SAVE, CLOCK, 2:1 Multiplexer, D Flip-Flop, Feedback Wire, and Output LED"
      >
        <defs>
          <filter id="led-glow-emerald" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="highlight-glow-cyan" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="0" stdDeviation="4.5" floodColor="#06b6d4" floodOpacity="0.45" />
          </filter>
          <marker
            id="eng-arrow-green"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill={LOGIC_ONE_GREEN} />
          </marker>
          <marker
            id="eng-arrow-purple"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill={FEEDBACK_PURPLE} />
          </marker>
          <marker
            id="eng-arrow-slate"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill={LOGIC_ZERO_SLATE} />
          </marker>
        </defs>

        {/* Circuit board surface */}
        <rect
          x="8"
          y="8"
          width="944"
          height="444"
          rx="16"
          className="circuit-board-rect"
          strokeWidth="1.5"
        />

        {/* 1. SAVE -> MUX SEL */}
        <g opacity={componentOpacity('save')}>
          <path
            d="M 165 68 L 357 68 Q 365 68 365 76 L 365 118"
            fill="none"
            stroke={save === 1 ? SELECTED_CYAN : FEEDBACK_PURPLE}
            strokeWidth={wireWidth(save)}
            strokeLinejoin="round"
            className={save === 1 ? 'wire-flow-active' : ''}
          />
          <circle cx="365" cy="118" r="4" fill={save === 1 ? SELECTED_CYAN : FEEDBACK_PURPLE} />
          <rect x="210" y="47" width="118" height="20" rx="5" className="wire-pill-bg" />
          <text x="269" y="61" textAnchor="middle" className="wire-label wire-label--cyan">
            SAVE = {save}
          </text>
        </g>

        {/* 2. DATA -> MUX I1 (dimmed when SAVE=0, cyan/emerald when SAVE=1) */}
        <g opacity={holdMode && !isHighlighted('data') ? 0.55 : componentOpacity('data')}>
          <path
            d="M 165 162 L 227 162 Q 235 162 235 154 L 235 158 Q 235 150 243 150 L 315 150"
            fill="none"
            stroke={selectedIsI1 ? (data === 1 ? LOGIC_ONE_GREEN : SELECTED_CYAN) : LOGIC_ZERO_SLATE}
            strokeWidth={selectedIsI1 ? 4 : 2.2}
            strokeDasharray={selectedIsI1 && data === 1 ? '8 5' : undefined}
            className={selectedIsI1 && data === 1 ? 'wire-flow-active' : ''}
          />
          <circle
            cx="315"
            cy="150"
            r="4"
            fill={selectedIsI1 ? (data === 1 ? LOGIC_ONE_GREEN : SELECTED_CYAN) : LOGIC_ZERO_SLATE}
          />
          <rect x="176" y="130" width="96" height="20" rx="5" className="wire-pill-bg" />
          <text x="224" y="144" textAnchor="middle" className="wire-label">
            DATA = {data}
          </text>
        </g>

        {/* 3. MUX Y -> Flip-Flop D */}
        <g opacity={Math.max(componentOpacity('mux'), componentOpacity('flipFlop'))}>
          <path
            d="M 420 185 L 535 185"
            fill="none"
            stroke={muxOutput === 1 ? LOGIC_ONE_GREEN : SELECTED_CYAN}
            strokeWidth={muxOutput === 1 ? 4.2 : 3}
            className={muxOutput === 1 ? 'wire-flow-active' : ''}
          />
          <circle cx="420" cy="185" r="4" fill={muxOutput === 1 ? LOGIC_ONE_GREEN : SELECTED_CYAN} />
          <circle cx="535" cy="185" r="4" fill={muxOutput === 1 ? LOGIC_ONE_GREEN : SELECTED_CYAN} />
          <rect x="432" y="159" width="92" height="20" rx="5" className="wire-pill-bg" />
          <text x="478" y="173" textAnchor="middle" className="wire-label wire-label--cyan">
            D = {muxOutput}
          </text>
        </g>

        {/* 4. CLOCK -> Flip-Flop CLK (Amber pulse) */}
        <g opacity={componentOpacity('clock')}>
          <path
            d="M 165 322 L 472 322 Q 480 322 480 314 L 480 253 Q 480 245 488 245 L 535 245"
            fill="none"
            stroke={clock === 1 ? CLOCK_AMBER : LOGIC_ZERO_SLATE}
            strokeWidth={clock === 1 ? 4 : 2.5}
            className={clock === 1 ? 'wire-flow-fast' : ''}
          />
          <rect x="302" y="298" width="112" height="20" rx="5" className="wire-pill-bg" />
          <text x="358" y="312" textAnchor="middle" className="wire-label wire-label--amber">
            CLOCK = {clock}
          </text>
        </g>

        {/* 5. Flip-Flop Q -> Output LED */}
        <g opacity={Math.max(componentOpacity('flipFlop'), componentOpacity('storedOut'))}>
          <path
            d="M 695 185 L 785 185"
            fill="none"
            stroke={signalWireStroke(storedBit)}
            strokeWidth={wireWidth(storedBit)}
            className={storedBit === 1 ? 'wire-flow-active' : ''}
          />
          <circle cx="740" cy="185" r="5.5" fill={signalWireStroke(storedBit)} />
          <circle cx="785" cy="185" r="4" fill={signalWireStroke(storedBit)} />
          <rect x="702" y="159" width="76" height="20" rx="5" className="wire-pill-bg" />
          <text x="740" y="173" textAnchor="middle" className="wire-label">
            Q = {storedBit}
          </text>
        </g>

        {/* 6. FEEDBACK WIRE (Purple highlighted when SAVE=0 holding) */}
        <g
          opacity={Math.max(componentOpacity('feedback'), componentOpacity('muxI0'))}
          onMouseEnter={() => setHoveredInfo(COMPONENT_TOOLTIPS.feedback)}
        >
          <title>{COMPONENT_TOOLTIPS.feedback}</title>
          {(holdMode || isHighlighted('feedback')) && (
            <path
              d="M 740 185 L 740 392 Q 740 400 732 400 L 263 400 Q 255 400 255 392 L 255 330 A 8 8 0 0 1 255 314 L 255 228 Q 255 220 263 220 L 312 220"
              fill="none"
              stroke="rgba(168, 85, 247, 0.25)"
              strokeWidth="9"
            />
          )}
          <path
            d="M 740 185 L 740 392 Q 740 400 732 400 L 263 400 Q 255 400 255 392 L 255 330 A 8 8 0 0 1 255 314 L 255 228 Q 255 220 263 220 L 312 220"
            fill="none"
            stroke={holdMode ? FEEDBACK_PURPLE : signalWireStroke(storedBit)}
            strokeWidth={holdMode ? 3.8 : 2.2}
            className={holdMode ? 'wire-flow-active' : ''}
            markerEnd={
              holdMode
                ? 'url(#eng-arrow-purple)'
                : storedBit === 1
                ? 'url(#eng-arrow-green)'
                : 'url(#eng-arrow-slate)'
            }
          />
          <rect x="366" y="409" width="268" height="24" rx="7" className="wire-pill-bg" />
          <text x="500" y="425" textAnchor="middle" className="wire-label wire-label--purple">
            {holdMode
              ? `Feedback Hold Active: Q (${storedBit}) → I0`
              : `Feedback Loop: Q (${storedBit}) → I0`}
          </text>
        </g>

        {/* Hold Lock / Blocked Data Indicator */}
        {holdMode && (
          <g opacity={componentOpacity('lock')}>
            <rect x="242" y="102" width="66" height="22" rx="11" fill="#2e1065" stroke="#a855f7" strokeWidth="1.5" />
            <text x="275" y="117" textAnchor="middle" fill="#e9d5ff" fontSize="11" fontWeight="800">
              🔒 HOLD
            </text>
          </g>
        )}

        {/* Ignored data animation when clock pulses in hold mode */}
        {animationNonce > 0 && lastAnimation === 'blocked' && (
          <g key={`eng-blk-${animationNonce}`} className="travel-bit-blocked">
            <circle cx="290" cy="150" r="13" fill="#2e1065" stroke="#a855f7" strokeWidth="2" />
            <text x="290" y="155" textAnchor="middle" fill="#e9d5ff" fontSize="13" fontWeight="800">
              {data}
            </text>
          </g>
        )}

        {/* COMPONENT 1: SAVE Switch */}
        <g
          opacity={componentOpacity('save')}
          className={interactiveDisabled ? 'svg-node' : 'svg-node svg-node--interactive'}
          onMouseEnter={() => setHoveredInfo(COMPONENT_TOOLTIPS.save)}
          onClick={() => !interactiveDisabled && onToggleSave()}
          role="button"
          tabIndex={interactiveDisabled ? -1 : 0}
          aria-label={`SAVE switch, currently ${save}`}
        >
          <title>{COMPONENT_TOOLTIPS.save}</title>
          <rect
            x="35"
            y="34"
            width="130"
            height="68"
            rx="12"
            className={`comp-box ${save === 1 ? 'comp-box--cyan' : 'comp-box--purple'}`}
            stroke={isHighlighted('save') ? SELECTED_CYAN : save === 1 ? SELECTED_CYAN : FEEDBACK_PURPLE}
            strokeWidth={isHighlighted('save') ? 3.2 : 2}
            filter={isHighlighted('save') ? 'url(#highlight-glow-cyan)' : undefined}
          />
          <text x="100" y="56" textAnchor="middle" className="comp-title">
            SAVE
          </text>
          <text x="100" y="76" textAnchor="middle" className="comp-value" fill={save === 1 ? '#22d3ee' : '#c084fc'}>
            {save} ({save === 1 ? 'Write' : 'Hold'})
          </text>
          <text x="100" y="93" textAnchor="middle" className="comp-sub">
            {save === 1 ? '🔓 Unlocked' : '🔒 Locked'}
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
        >
          <title>{COMPONENT_TOOLTIPS.data}</title>
          <rect
            x="35"
            y="128"
            width="130"
            height="68"
            rx="12"
            className="comp-box comp-box--cyan"
            stroke={isHighlighted('data') ? SELECTED_CYAN : data === 1 ? LOGIC_ONE_GREEN : '#38bdf8'}
            strokeWidth={isHighlighted('data') ? 3.2 : 2}
            filter={isHighlighted('data') ? 'url(#highlight-glow-cyan)' : undefined}
          />
          <text x="100" y="150" textAnchor="middle" className="comp-title">
            DATA
          </text>
          <text x="100" y="171" textAnchor="middle" className="comp-value" fill={data === 1 ? '#34d399' : '#94a3b8'}>
            {data}
          </text>
          <text x="100" y="188" textAnchor="middle" className="comp-sub">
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
        >
          <title>{COMPONENT_TOOLTIPS.clock}</title>
          <rect
            x="35"
            y="288"
            width="130"
            height="68"
            rx="12"
            className="comp-box comp-box--amber"
            stroke={isHighlighted('clock') ? CLOCK_AMBER : clock === 1 ? CLOCK_AMBER : '#d97706'}
            strokeWidth={isHighlighted('clock') ? 3.2 : 2}
            filter={isHighlighted('clock') ? 'url(#highlight-glow-cyan)' : undefined}
          />
          <text x="100" y="310" textAnchor="middle" className="comp-title">
            CLOCK
          </text>
          <text x="100" y="331" textAnchor="middle" className="comp-value" fill={clock === 1 ? '#fbbf24' : '#94a3b8'}>
            {clock} ({clock === 1 ? 'HIGH' : 'LOW'})
          </text>
          <text x="100" y="348" textAnchor="middle" className="comp-sub">
            Rising Edge 0→1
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
            className="comp-box"
            stroke={isHighlighted('mux') ? SELECTED_CYAN : '#38bdf8'}
            strokeWidth={isHighlighted('mux') ? 3.2 : 2.2}
            strokeLinejoin="round"
            filter={isHighlighted('mux') ? 'url(#highlight-glow-cyan)' : undefined}
          />
          {/* Unselected internal route */}
          <path
            d={selectedIsI1 ? 'M 315 220 L 420 185' : 'M 315 150 L 420 185'}
            fill="none"
            stroke="#475569"
            strokeWidth="2"
            strokeDasharray="4 4"
            opacity="0.5"
          />
          {/* Selected internal route */}
          <path
            d={selectedIsI1 ? 'M 315 150 L 420 185' : 'M 315 220 L 420 185'}
            fill="none"
            stroke={selectedIsI1 ? 'rgba(6, 182, 212, 0.35)' : 'rgba(168, 85, 247, 0.35)'}
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d={selectedIsI1 ? 'M 315 150 L 420 185' : 'M 315 220 L 420 185'}
            fill="none"
            stroke={muxOutput === 1 ? LOGIC_ONE_GREEN : selectedIsI1 ? SELECTED_CYAN : FEEDBACK_PURPLE}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <text x="323" y="155" className="pin-label" fill={selectedIsI1 ? '#22d3ee' : '#64748b'}>
            I1
          </text>
          <text x="323" y="224" className="pin-label" fill={!selectedIsI1 ? '#c084fc' : '#64748b'}>
            I0
          </text>
          <text x="365" y="137" textAnchor="middle" className="pin-label" fill="#22d3ee">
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
            Route: {selectedIsI1 ? 'I1 (DATA)' : 'I0 (Q)'}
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
            rx="12"
            className="comp-box comp-box--purple"
            stroke={isHighlighted('flipFlop') || isHighlighted('memory') ? FEEDBACK_PURPLE : '#a855f7'}
            strokeWidth={isHighlighted('flipFlop') || isHighlighted('memory') ? 3.2 : 2.2}
            filter={isHighlighted('flipFlop') ? 'url(#highlight-glow-cyan)' : undefined}
          />
          <text x="615" y="136" textAnchor="middle" className="comp-title">
            D Flip-Flop
          </text>
          <text x="545" y="190" className="pin-label">
            D
          </text>
          <polygon
            points="535,235 551,245 535,255"
            fill={clock === 1 ? CLOCK_AMBER : '#451a03'}
            stroke={CLOCK_AMBER}
            strokeWidth="2"
          />
          <text x="556" y="250" className="pin-label" fill="#fbbf24">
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
            rx="10"
            className={`ff-stored-box ${storedBit === 1 ? 'is-one' : ''}`}
            stroke={storedBit === 1 ? LOGIC_ONE_GREEN : '#475569'}
            strokeWidth="2"
          />
          <text x="619" y="173" textAnchor="middle" className="ff-stored-label">
            STORED
          </text>
          <text
            x="619"
            y="207"
            textAnchor="middle"
            className="ff-stored-digit"
            fill={storedBit === 1 ? '#34d399' : '#94a3b8'}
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
                stroke={CLOCK_AMBER}
                strokeWidth="3"
                className="clock-edge-ring"
              />
              <rect x="464" y="211" width="66" height="20" rx="5" fill="#d97706" />
              <text x="497" y="225" textAnchor="middle" className="edge-badge-text">
                ↑ EDGE
              </text>
            </g>
          )}
        </g>

        {/* COMPONENT 6: Output LED */}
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
            rx="14"
            className={`comp-box ${storedBit === 1 ? 'comp-box--emerald' : ''}`}
            stroke={isHighlighted('storedOut') ? SELECTED_CYAN : storedBit === 1 ? LOGIC_ONE_GREEN : '#475569'}
            strokeWidth={isHighlighted('storedOut') ? 3.2 : 2.2}
            filter={isHighlighted('storedOut') ? 'url(#highlight-glow-cyan)' : undefined}
          />
          <text x="855" y="146" textAnchor="middle" className="comp-title">
            Q OUTPUT
          </text>
          <circle
            cx="826"
            cy="192"
            r="18"
            fill={storedBit === 1 ? LOGIC_ONE_GREEN : '#475569'}
            stroke={storedBit === 1 ? '#34d399' : '#64748b'}
            strokeWidth="2.5"
            filter={storedBit === 1 ? 'url(#led-glow-emerald)' : undefined}
          />
          <circle cx="820" cy="186" r="5" fill="#ffffff" opacity="0.4" />
          <rect
            x="858"
            y="164"
            width="48"
            height="56"
            rx="8"
            className="ff-stored-box"
            stroke={storedBit === 1 ? LOGIC_ONE_GREEN : '#475569'}
            strokeWidth="2"
          />
          <text
            x="882"
            y="204"
            textAnchor="middle"
            className="out-digital-value"
            fill={storedBit === 1 ? '#34d399' : '#94a3b8'}
          >
            {storedBit}
          </text>
          <text x="855" y="236" textAnchor="middle" className="comp-sub">
            {storedBit === 1 ? 'LED ON (1)' : 'LED OFF (0)'}
          </text>
        </g>
      </svg>

      <div className="engineering-footer">
        <div className="tooltip-strip">
          <span className="tooltip-badge">Component Inspector</span>
          <span>{hoveredInfo}</span>
        </div>

        <div className="equation-box" aria-label="Next-State Equation">
          <span className="equation-label">Q(next) =</span>
          <code className="equation-formula">SAVE·DATA + SAVE&apos;·Q</code>
          <span className="equation-live">
            = ({save}·{data})+({saveBar}·{storedBit}) = <strong>{qNext}</strong>
          </span>
        </div>
      </div>
    </div>
  );
};
