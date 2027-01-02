import React, { useRef, useState } from 'react';
import type { Bit, HighlightTarget, SimulatorState } from '../simulation/memoryLogic';
import { PowerSwitchBar } from './HardwareSwitches';

interface CircuitDiagramProps {
  state: SimulatorState;
  presentationMode: boolean;
  soundEnabled?: boolean;
  highlights?: HighlightTarget[];
  onTogglePower?: () => void;
  onToggleSound?: () => void;
  onToggleData: () => void;
  onToggleSave: () => void;
  onToggleClock: () => void;
  isPulsing: boolean;
}

const ACTIVE_COLOR = '#16a34a';
const INACTIVE_COLOR = '#64748b';
const UNPOWERED_COLOR = '#cbd5e1';
const DATA_BLUE = '#2563eb';
const CYAN_ROUTE = '#06b6d4';
const PURPLE_FEEDBACK = '#7c3aed';
const CLOCK_ORANGE = '#ea580c';

const COMPONENT_TOOLTIPS: Record<string, string> = {
  save: 'SAVE Control: Selects whether the 2:1 MUX passes new DATA (SAVE=1) or old stored Q (SAVE=0).',
  data: 'DATA Input: Provides the new binary bit (0 or 1) to multiplexer input I1.',
  clock: 'CLOCK Input: Triggers storage only on the rising edge (0 → 1 transition).',
  mux: '2:1 Multiplexer: Chooses I1 (DATA) when SEL=1, or I0 (Feedback Q) when SEL=0.',
  flipFlop: 'D Flip-Flop: Captures input D onto output Q at the rising clock edge and holds it.',
  feedback: 'Feedback Connection: Routes stored output Q back into MUX input I0 so the bit is retained.',
  storedOut: 'OUTPUT — What I Remember: Displays the current stored bit Q (1 = LED ON, 0 = LED OFF).',
};

function useChangeNonce(value: number): number {
  const prevRef = useRef(value);
  const nonceRef = useRef(0);
  if (prevRef.current !== value) {
    prevRef.current = value;
    nonceRef.current += 1;
  }
  return nonceRef.current;
}

function wireColor(powerOn: boolean, bit: Bit): string {
  if (!powerOn) return UNPOWERED_COLOR;
  return bit === 1 ? ACTIVE_COLOR : INACTIVE_COLOR;
}

function wireWidth(powerOn: boolean, bit: Bit): number {
  if (!powerOn) return 2.4;
  return bit === 1 ? 3.8 : 2.6;
}

export const CircuitDiagram: React.FC<CircuitDiagramProps> = ({
  state,
  presentationMode,
  soundEnabled = true,
  highlights = [],
  onTogglePower,
  onToggleSound,
  onToggleData,
  onToggleSave,
  onToggleClock,
  isPulsing,
}) => {
  const {
    powerOn,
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
    'Hover over any component to view its engineering role.'
  );

  const dataNonce = useChangeNonce(data);
  const saveNonce = useChangeNonce(save);
  const muxNonce = useChangeNonce(muxOutput);
  const storedNonce = useChangeNonce(storedBit);

  const isHighlighted = (target: HighlightTarget): boolean => {
    if (!presentationMode || highlights.length === 0) return false;
    return highlights.includes(target);
  };

  const componentClass = (target: HighlightTarget, base = ''): string => {
    if (!presentationMode || highlights.length === 0) return base;
    return highlights.includes(target)
      ? `${base} svg-spotlight-active`
      : `${base} svg-dimmed`;
  };

  const selectedIsI1 = save === 1;
  const interactiveDisabled = presentationMode || isPulsing || !powerOn;
  const saveBar = save === 1 ? 0 : 1;
  const qNext = powerOn ? (save === 1 ? data : storedBit) : 0;
  const isWaitingForClock = powerOn && muxOutput !== storedBit;
  const isSuccessWrite =
    powerOn && animationNonce > 0 && (lastAnimation === 'store-1' || lastAnimation === 'store-0');

  const saveWirePath = 'M 165 68 L 355 68 Q 365 68 365 78 L 365 118';
  const dataWirePath = 'M 165 162 L 227 162 Q 235 162 235 156 L 235 156 Q 235 150 243 150 L 315 150';
  const muxToDPath = 'M 420 185 L 535 185';
  const clockWirePath = 'M 165 322 L 470 322 Q 480 322 480 312 L 480 255 Q 480 245 490 245 L 535 245';
  const qToOutPath = 'M 695 185 L 785 185';
  const feedbackPath =
    'M 740 185 L 740 386 Q 740 398 728 398 L 267 398 Q 255 398 255 386 L 255 330 A 8 8 0 0 1 255 314 L 255 230 Q 255 220 265 220 L 312 220';

  const feedbackStroke = !powerOn
    ? UNPOWERED_COLOR
    : save === 0
    ? PURPLE_FEEDBACK
    : storedBit === 1
    ? ACTIVE_COLOR
    : INACTIVE_COLOR;

  return (
    <div
      className={`circuit-card enter-card-main ${presentationMode ? 'circuit-card--presentation' : ''} ${
        !powerOn ? 'is-circuit-unpowered' : ''
      }`}
    >
      {onTogglePower && onToggleSound && (
        <PowerSwitchBar
          powerOn={powerOn}
          soundEnabled={soundEnabled}
          disabled={presentationMode || isPulsing}
          highlighted={isHighlighted('power')}
          onTogglePower={onTogglePower}
          onToggleSound={onToggleSound}
        />
      )}

      <div className="circuit-legend" aria-label="Signal color legend">
        <span className="legend-item">
          <span className="legend-dot legend-dot--active" />
          <span>1 = Active (Emerald Glow)</span>
        </span>
        <span className="legend-item">
          <span className="legend-dot legend-dot--inactive" />
          <span>0 = Inactive (Blue-Gray)</span>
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
        viewBox="0 0 960 455"
        role="img"
        aria-label="Engineering Circuit Diagram showing DATA, SAVE, CLOCK, 2:1 Multiplexer, D Flip-Flop, Feedback Loop, and Q Output"
      >
        <defs>
          <filter id="led-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="eng-wire-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="highlight-glow" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="#06b6d4" floodOpacity="0.45" />
          </filter>
          <radialGradient id="eng-led-bloom" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#4ade80" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#22c55e" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
          </radialGradient>
          <marker id="arrow-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill={ACTIVE_COLOR} />
          </marker>
          <marker id="arrow-purple" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill={PURPLE_FEEDBACK} />
          </marker>
          <marker id="arrow-inactive" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill={INACTIVE_COLOR} />
          </marker>
        </defs>

        <rect x="8" y="8" width="944" height="439" rx="14" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.5" />

        {/* 1. SAVE -> MUX SEL */}
        <g className={componentClass('save')}>
          <path
            d={saveWirePath}
            fill="none"
            stroke={!powerOn ? UNPOWERED_COLOR : save === 1 ? CYAN_ROUTE : INACTIVE_COLOR}
            strokeWidth={wireWidth(powerOn, save)}
            strokeLinejoin="round"
            className={`wire-draw-in ${powerOn && save === 1 ? 'wire-flow-active' : ''}`}
            filter={powerOn && save === 1 ? 'url(#eng-wire-glow)' : undefined}
          />
          <circle cx="365" cy="118" r="4" fill={!powerOn ? UNPOWERED_COLOR : save === 1 ? CYAN_ROUTE : INACTIVE_COLOR} />
          <rect x="212" y="47" width="112" height="18" rx="4" fill="#ffffff" />
          <text x="268" y="60" textAnchor="middle" className="wire-label wire-label--data">
            SAVE = {save}
          </text>
        </g>

        {/* 2. DATA -> MUX I1 */}
        <g className={componentClass('data')}>
          {powerOn && data === 1 && save === 1 && (
            <path d={dataWirePath} fill="none" stroke="#86efac" strokeWidth="7" opacity="0.45" />
          )}
          <path
            d={dataWirePath}
            fill="none"
            stroke={wireColor(powerOn, data)}
            strokeWidth={wireWidth(powerOn, data)}
            strokeLinejoin="round"
            opacity={!powerOn ? 0.65 : save === 1 ? 1 : 0.6}
            className={`wire-draw-in ${powerOn && data === 1 && save === 1 ? 'wire-flow-active' : ''}`}
            filter={powerOn && data === 1 && save === 1 ? 'url(#eng-wire-glow)' : undefined}
          />
          <circle cx="315" cy="150" r="3.5" fill={wireColor(powerOn, data)} />
          <rect x="182" y="128" width="94" height="18" rx="4" fill="#ffffff" />
          <text x="229" y="141" textAnchor="middle" className="wire-label wire-label--data">
            DATA = {data}
          </text>
        </g>

        {/* 3. MUX Y -> Flip-Flop D */}
        <g className={componentClass('mux')}>
          {powerOn && muxOutput === 1 && (
            <path d={muxToDPath} fill="none" stroke="#67e8f9" strokeWidth="7" opacity="0.45" />
          )}
          <path
            d={muxToDPath}
            fill="none"
            stroke={!powerOn ? UNPOWERED_COLOR : muxOutput === 1 ? ACTIVE_COLOR : CYAN_ROUTE}
            strokeWidth={wireWidth(powerOn, muxOutput)}
            strokeLinejoin="round"
            className={`wire-draw-in ${powerOn && muxOutput === 1 ? 'wire-flow-active' : ''}`}
            filter={powerOn && muxOutput === 1 ? 'url(#eng-wire-glow)' : undefined}
          />
          <circle cx="420" cy="185" r="4" fill={!powerOn ? UNPOWERED_COLOR : muxOutput === 1 ? ACTIVE_COLOR : CYAN_ROUTE} />
          <circle
            cx="535"
            cy="185"
            r={isWaitingForClock ? 6 : 4}
            fill={!powerOn ? UNPOWERED_COLOR : muxOutput === 1 ? ACTIVE_COLOR : CYAN_ROUTE}
            className={isWaitingForClock ? 'd-waiting-dot' : ''}
          />
          <rect x="432" y="159" width="92" height="18" rx="4" fill="#ffffff" />
          <text x="478" y="172" textAnchor="middle" className="wire-label">
            D = {powerOn ? muxOutput : 0}
          </text>
        </g>

        {/* 4. CLOCK -> Flip-Flop CLK */}
        <g className={componentClass('clock')}>
          <path
            d={clockWirePath}
            fill="none"
            stroke={!powerOn ? UNPOWERED_COLOR : clock === 1 ? CLOCK_ORANGE : INACTIVE_COLOR}
            strokeWidth={powerOn && clock === 1 ? 4 : 2.6}
            strokeLinejoin="round"
            className={`wire-draw-in ${powerOn && clock === 1 ? 'wire-flow-fast' : ''}`}
            filter={powerOn && clock === 1 ? 'url(#eng-wire-glow)' : undefined}
          />
          <rect x="305" y="299" width="106" height="18" rx="4" fill="#ffffff" />
          <text x="358" y="312" textAnchor="middle" className="wire-label wire-label--clock">
            CLOCK = {clock}
          </text>
        </g>

        {/* 5. Flip-Flop Q -> STORED OUT */}
        <g className={componentClass('storedOut')}>
          {powerOn && storedBit === 1 && (
            <path d={qToOutPath} fill="none" stroke="#86efac" strokeWidth="8" opacity="0.45" />
          )}
          <path
            d={qToOutPath}
            fill="none"
            stroke={wireColor(powerOn, storedBit)}
            strokeWidth={wireWidth(powerOn, storedBit)}
            strokeLinejoin="round"
            className={`wire-draw-in ${powerOn && storedBit === 1 ? 'wire-flow-active' : ''}`}
            filter={powerOn && storedBit === 1 ? 'url(#eng-wire-glow)' : undefined}
          />
          <circle cx="740" cy="185" r="5" fill={wireColor(powerOn, storedBit)} />
          <circle cx="785" cy="185" r="4" fill={wireColor(powerOn, storedBit)} />
          <rect x="702" y="159" width="76" height="18" rx="4" fill="#ffffff" />
          <text x="740" y="172" textAnchor="middle" className="wire-label">
            Q = {powerOn ? storedBit : 0}
          </text>
        </g>

        {/* 6. FEEDBACK WIRE */}
        <g
          className={componentClass('feedback')}
          onMouseEnter={() => setHoveredInfo(COMPONENT_TOOLTIPS.feedback)}
        >
          <title>{COMPONENT_TOOLTIPS.feedback}</title>
          {powerOn && (isHighlighted('feedback') || save === 0) && (
            <path
              d={feedbackPath}
              fill="none"
              stroke="#ddd6fe"
              strokeWidth="8"
              strokeLinejoin="round"
              opacity={isHighlighted('feedback') ? 0.9 : 0.65}
            />
          )}
          <path
            d={feedbackPath}
            fill="none"
            stroke={feedbackStroke}
            strokeWidth={powerOn && save === 0 ? 3.8 : wireWidth(powerOn, storedBit)}
            strokeLinejoin="round"
            opacity={!powerOn ? 0.6 : save === 0 ? 1 : 0.65}
            className={`wire-draw-in ${powerOn && (save === 0 || storedBit === 1) ? 'wire-flow-active' : ''}`}
            markerEnd={
              !powerOn
                ? 'url(#arrow-inactive)'
                : save === 0
                ? 'url(#arrow-purple)'
                : storedBit === 1
                ? 'url(#arrow-active)'
                : 'url(#arrow-inactive)'
            }
          />
          <rect
            x="378"
            y="407"
            width="244"
            height="22"
            rx="6"
            fill={powerOn && save === 0 ? '#f5f3ff' : '#f8fafc'}
            stroke={powerOn && save === 0 ? '#c4b5fd' : '#e2e8f0'}
          />
          <text
            x="500"
            y="422"
            textAnchor="middle"
            className="wire-label"
            fill={!powerOn ? '#94a3b8' : save === 0 ? '#5b21b6' : '#334155'}
          >
            {!powerOn
              ? 'Power OFF — Feedback Inactive'
              : save === 0
              ? `Feedback Active (Hold): Q → I0 (${storedBit})`
              : `Feedback Path: Stored Q → MUX I0 (${storedBit})`}
          </text>
        </g>

        {/* ==================== SVG SIGNAL MOTION PULSES ==================== */}
        {powerOn && dataNonce > 0 && (
          <g key={`eng-data-${dataNonce}`}>
            <circle r="11" fill={data === 1 ? ACTIVE_COLOR : '#38bdf8'} opacity="0.28">
              <animateMotion dur="0.55s" fill="freeze" path={dataWirePath} />
            </circle>
            <circle r="8" fill={data === 1 ? ACTIVE_COLOR : DATA_BLUE} stroke="#ffffff" strokeWidth="1.5">
              <animateMotion dur="0.55s" fill="freeze" path={dataWirePath} />
            </circle>
            <text x="0" y="3.5" textAnchor="middle" className="pulse-digit-small" fill="#ffffff">
              {data}
              <animateMotion dur="0.55s" fill="freeze" path={dataWirePath} />
            </text>
          </g>
        )}

        {powerOn && (muxNonce > 0 || saveNonce > 0 || dataNonce > 0) && (
          <g key={`eng-muxd-${muxNonce}-${saveNonce}-${dataNonce}`}>
            <circle r="7.5" fill={muxOutput === 1 ? ACTIVE_COLOR : CYAN_ROUTE} stroke="#ffffff" strokeWidth="1.5">
              <animateMotion begin="0.15s" dur="0.45s" fill="freeze" path={muxToDPath} />
            </circle>
            <text x="0" y="3.5" textAnchor="middle" className="pulse-digit-small" fill="#ffffff">
              {muxOutput}
              <animateMotion begin="0.15s" dur="0.45s" fill="freeze" path={muxToDPath} />
            </text>
          </g>
        )}

        {powerOn && risingEdgeCount > 0 && (
          <g key={`eng-clk-${risingEdgeCount}`} className="pulse-fade-out">
            <circle r="13" fill="#fbbf24" opacity="0.35">
              <animateMotion dur="0.42s" fill="freeze" path={clockWirePath} />
            </circle>
            <circle r="7" fill={CLOCK_ORANGE} stroke="#fef3c7" strokeWidth="1.8">
              <animateMotion dur="0.42s" fill="freeze" path={clockWirePath} />
            </circle>
          </g>
        )}

        {powerOn && animationNonce > 0 && (
          <g key={`eng-q-${animationNonce}`}>
            <circle r="8" fill={storedBit === 1 ? ACTIVE_COLOR : INACTIVE_COLOR} stroke="#ffffff" strokeWidth="1.5">
              <animateMotion begin="0.2s" dur="0.45s" fill="freeze" path={qToOutPath} />
            </circle>
          </g>
        )}

        {powerOn && save === 0 && (
          <g key={`eng-fb-${animationNonce}-${saveNonce}`}>
            <circle r="7" fill={PURPLE_FEEDBACK} stroke="#ffffff" strokeWidth="1.5" opacity="0.9">
              <animateMotion dur="2.2s" repeatCount="indefinite" path={feedbackPath} />
            </circle>
            <text x="0" y="3" textAnchor="middle" className="pulse-digit-tiny" fill="#ffffff">
              {storedBit}
              <animateMotion dur="2.2s" repeatCount="indefinite" path={feedbackPath} />
            </text>
          </g>
        )}

        {/* COMPONENT 1: SAVE Switch */}
        <g
          className={componentClass(
            'save',
            interactiveDisabled ? 'svg-node' : 'svg-node svg-node--interactive'
          )}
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
            fill={!powerOn ? '#f1f5f9' : save === 1 ? '#ecfeff' : '#f5f3ff'}
            stroke={!powerOn ? '#cbd5e1' : isHighlighted('save') ? CYAN_ROUTE : save === 1 ? CYAN_ROUTE : '#c4b5fd'}
            strokeWidth={isHighlighted('save') ? 3 : 2}
            filter={isHighlighted('save') ? 'url(#highlight-glow)' : undefined}
          />
          <text x="100" y="56" textAnchor="middle" className="comp-title">
            SAVE
          </text>
          <text x="100" y="75" textAnchor="middle" className="comp-value" fill={!powerOn ? '#94a3b8' : save === 1 ? '#0891b2' : '#5b21b6'}>
            {save} ({save === 1 ? 'Save' : 'Hold'})
          </text>
          <text x="100" y="92" textAnchor="middle" className="comp-sub">
            {interactiveDisabled ? 'Control Bit' : 'Click to toggle'}
          </text>
        </g>

        {/* COMPONENT 2: DATA Switch */}
        <g
          className={componentClass(
            'data',
            interactiveDisabled ? 'svg-node' : 'svg-node svg-node--interactive'
          )}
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
            fill={!powerOn ? '#f1f5f9' : data === 1 ? '#f0fdf4' : '#eff6ff'}
            stroke={!powerOn ? '#cbd5e1' : isHighlighted('data') ? CYAN_ROUTE : data === 1 ? ACTIVE_COLOR : '#93c5fd'}
            strokeWidth={isHighlighted('data') ? 3 : 2}
            filter={isHighlighted('data') ? 'url(#highlight-glow)' : undefined}
          />
          <text x="100" y="150" textAnchor="middle" className="comp-title" fill={!powerOn ? '#64748b' : '#1e40af'}>
            DATA
          </text>
          <text
            key={`eng-d-txt-${dataNonce}`}
            x="100"
            y="170"
            textAnchor="middle"
            className={`comp-value ${powerOn && dataNonce > 0 ? 'svg-digit-flip' : ''}`}
            fill={!powerOn ? '#94a3b8' : data === 1 ? ACTIVE_COLOR : '#475569'}
          >
            {data}
          </text>
          <text x="100" y="187" textAnchor="middle" className="comp-sub">
            {interactiveDisabled ? 'Input Bit' : 'Click to toggle'}
          </text>
        </g>

        {/* COMPONENT 3: CLOCK Switch */}
        <g
          className={componentClass(
            'clock',
            interactiveDisabled ? 'svg-node' : 'svg-node svg-node--interactive'
          )}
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
            fill={!powerOn ? '#f1f5f9' : clock === 1 ? '#ffedd5' : '#fff7ed'}
            stroke={!powerOn ? '#cbd5e1' : isHighlighted('clock') ? CLOCK_ORANGE : clock === 1 ? CLOCK_ORANGE : '#fdba74'}
            strokeWidth={isHighlighted('clock') || (powerOn && clock === 1) ? 3 : 2}
            filter={isHighlighted('clock') ? 'url(#highlight-glow)' : undefined}
          />
          <text x="100" y="310" textAnchor="middle" className="comp-title" fill={!powerOn ? '#64748b' : '#9a3412'}>
            CLOCK
          </text>
          <text x="100" y="330" textAnchor="middle" className="comp-value" fill={!powerOn ? '#94a3b8' : clock === 1 ? CLOCK_ORANGE : '#475569'}>
            {clock} ({clock === 1 ? 'HIGH' : 'LOW'})
          </text>
          <text x="100" y="347" textAnchor="middle" className="comp-sub">
            {interactiveDisabled ? 'Clock Signal' : 'Click to toggle'}
          </text>
        </g>

        {/* COMPONENT 4: 2:1 Multiplexer */}
        <g
          className={componentClass('mux')}
          onMouseEnter={() => setHoveredInfo(COMPONENT_TOOLTIPS.mux)}
        >
          <title>{COMPONENT_TOOLTIPS.mux}</title>
          <polygon
            points="315,105 420,133 420,237 315,265"
            fill={!powerOn ? '#f1f5f9' : '#f8fafc'}
            stroke={!powerOn ? '#94a3b8' : isHighlighted('mux') ? CYAN_ROUTE : '#334155'}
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
            opacity="0.55"
          />
          {powerOn && (
            <path
              key={`mux-route-${saveNonce}`}
              d={selectedIsI1 ? 'M 315 150 L 420 185' : 'M 315 220 L 420 185'}
              fill="none"
              stroke="#a5f3fc"
              strokeWidth="8"
              strokeLinecap="round"
              className="mux-switch-flash"
            />
          )}
          <path
            d={selectedIsI1 ? 'M 315 150 L 420 185' : 'M 315 220 L 420 185'}
            fill="none"
            stroke={!powerOn ? '#94a3b8' : muxOutput === 1 ? ACTIVE_COLOR : CYAN_ROUTE}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <text x="323" y="155" className="pin-label" fill={!powerOn ? '#94a3b8' : selectedIsI1 ? CYAN_ROUTE : '#94a3b8'}>
            I1
          </text>
          <text x="323" y="224" className="pin-label" fill={!powerOn ? '#94a3b8' : !selectedIsI1 ? PURPLE_FEEDBACK : '#94a3b8'}>
            I0
          </text>
          <text x="365" y="137" textAnchor="middle" className="pin-label" fill={!powerOn ? '#94a3b8' : DATA_BLUE}>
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
            {!powerOn ? 'Unpowered' : `Selected: ${selectedIsI1 ? 'I1 (DATA)' : 'I0 (Q)'}`}
          </text>
        </g>

        {/* COMPONENT 5: D Flip-Flop */}
        <g
          className={componentClass('flipFlop')}
          onMouseEnter={() => setHoveredInfo(COMPONENT_TOOLTIPS.flipFlop)}
        >
          <title>{COMPONENT_TOOLTIPS.flipFlop}</title>
          {isSuccessWrite && (
            <rect
              key={`ff-ring-${animationNonce}`}
              x="535"
              y="112"
              width="160"
              height="168"
              rx="10"
              fill="none"
              stroke="#22c55e"
              strokeWidth="4.5"
              className="memory-expand-ring"
            />
          )}
          <rect
            x="535"
            y="112"
            width="160"
            height="168"
            rx="10"
            fill={!powerOn ? '#f1f5f9' : '#ffffff'}
            stroke={!powerOn ? '#94a3b8' : isHighlighted('flipFlop') ? CYAN_ROUTE : '#334155'}
            strokeWidth={isHighlighted('flipFlop') ? 3 : 2.2}
            filter={isHighlighted('flipFlop') ? 'url(#highlight-glow)' : undefined}
            className={isSuccessWrite ? 'memory-write-flash' : ''}
          />
          <text x="615" y="136" textAnchor="middle" className="comp-title">
            D Flip-Flop
          </text>
          <text
            x="545"
            y="190"
            className="pin-label"
            fill={isWaitingForClock ? CYAN_ROUTE : '#334155'}
          >
            D
          </text>
          <polygon
            points="535,235 551,245 535,255"
            fill={!powerOn ? '#e2e8f0' : clock === 1 ? CLOCK_ORANGE : '#fff7ed'}
            stroke={!powerOn ? '#94a3b8' : CLOCK_ORANGE}
            strokeWidth="2"
          />
          <text x="556" y="250" className="pin-label" fill={!powerOn ? '#94a3b8' : '#9a3412'}>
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
            fill={!powerOn ? '#e2e8f0' : storedBit === 1 ? '#dcfce7' : '#f1f5f9'}
            stroke={!powerOn ? '#cbd5e1' : storedBit === 1 ? ACTIVE_COLOR : '#cbd5e1'}
            strokeWidth="1.8"
            className={isSuccessWrite ? 'memory-write-flash' : ''}
          />
          <text x="619" y="173" textAnchor="middle" className="ff-stored-label">
            STORED
          </text>
          <text
            key={`ff-digit-${storedNonce}`}
            x="619"
            y="207"
            textAnchor="middle"
            className={`ff-stored-digit ${powerOn && storedNonce > 0 ? 'svg-digit-flip' : ''}`}
            fill={!powerOn ? '#94a3b8' : storedBit === 1 ? '#15803d' : '#334155'}
          >
            {powerOn ? storedBit : 0}
          </text>
          {isWaitingForClock && (
            <text x="615" y="266" textAnchor="middle" className="waiting-clk-note" fill="#0891b2">
              D={muxOutput} waiting for CLK ↑
            </text>
          )}

          {powerOn && risingEdgeCount > 0 && (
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
          className={componentClass('storedOut')}
          onMouseEnter={() => setHoveredInfo(COMPONENT_TOOLTIPS.storedOut)}
        >
          <title>{COMPONENT_TOOLTIPS.storedOut}</title>
          <rect
            x="785"
            y="122"
            width="140"
            height="126"
            rx="12"
            fill={!powerOn ? '#f1f5f9' : storedBit === 1 ? '#f0fdf4' : '#f8fafc'}
            stroke={!powerOn ? '#cbd5e1' : isHighlighted('storedOut') ? CYAN_ROUTE : storedBit === 1 ? ACTIVE_COLOR : '#cbd5e1'}
            strokeWidth={isHighlighted('storedOut') ? 3 : 2.2}
            filter={isHighlighted('storedOut') ? 'url(#highlight-glow)' : undefined}
          />
          <text x="855" y="146" textAnchor="middle" className="comp-title">
            Q OUTPUT
          </text>
          <circle
            cx="826"
            cy="192"
            r="30"
            fill="url(#eng-led-bloom)"
            className={`bulb-bloom ${powerOn && storedBit === 1 ? 'is-on' : 'is-off'}`}
          />
          <circle
            cx="826"
            cy="192"
            r="18"
            fill={powerOn && storedBit === 1 ? ACTIVE_COLOR : '#94a3b8'}
            stroke={powerOn && storedBit === 1 ? '#15803d' : '#64748b'}
            strokeWidth="2.5"
            filter={powerOn && storedBit === 1 ? 'url(#led-glow)' : undefined}
            className="bulb-glass-circle"
          />
          <circle cx="820" cy="186" r="5" fill="#ffffff" opacity="0.55" />
          <rect
            x="858"
            y="164"
            width="48"
            height="56"
            rx="8"
            fill="#ffffff"
            stroke={powerOn && storedBit === 1 ? ACTIVE_COLOR : '#cbd5e1'}
            strokeWidth="2"
          />
          <text
            key={`eng-out-${storedNonce}`}
            x="882"
            y="204"
            textAnchor="middle"
            className={`out-digital-value ${powerOn && storedNonce > 0 ? 'svg-digit-flip' : ''}`}
            fill={powerOn && storedBit === 1 ? '#15803d' : '#475569'}
          >
            {powerOn ? storedBit : 0}
          </text>
          <text x="855" y="236" textAnchor="middle" className="comp-sub">
            {!powerOn ? 'Power OFF' : storedBit === 1 ? 'LED ON (Bit = 1)' : 'LED OFF (Bit = 0)'}
          </text>
        </g>
      </svg>

      {/* Component Tooltip Strip + Next-State Equation */}
      <div className="engineering-footer">
        <div className="tooltip-strip">
          <span className="tooltip-badge">Component Tip</span>
          <span key={hoveredInfo} className="explain-slide-in">
            {hoveredInfo}
          </span>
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
