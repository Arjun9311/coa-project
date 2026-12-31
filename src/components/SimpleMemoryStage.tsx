import React, { useRef } from 'react';
import type { Bit, HighlightTarget, SimulatorState } from '../simulation/memoryLogic';

interface SimpleMemoryStageProps {
  state: SimulatorState;
  isPulsing: boolean;
  controlsLocked: boolean;
  highlights?: HighlightTarget[];
  largeMode?: boolean;
  onToggleData: () => void;
  onToggleSave: () => void;
  onPulseClock: () => void;
  onSaveOne?: () => void;
  onSaveZero?: () => void;
  onKeepCurrent?: () => void;
  onReset?: () => void;
}

/** Tracks when a value genuinely changes so only changed digits animate. */
function useChangeNonce(value: number): number {
  const prevRef = useRef(value);
  const nonceRef = useRef(0);
  if (prevRef.current !== value) {
    prevRef.current = value;
    nonceRef.current += 1;
  }
  return nonceRef.current;
}

/** Highlights key words in the live explanation without altering text content. */
function renderHighlightedMessage(message: string): React.ReactNode {
  const parts = message.split(/(Success!|SAVE|CLOCK|remembers [01]|safe|disabled|allowed|[01])/g);
  return parts.map((part, idx) => {
    if (part === 'Success!' || part.startsWith('remembers ')) {
      return (
        <span key={idx} className="msg-kw msg-kw--green">
          {part}
        </span>
      );
    }
    if (part === 'SAVE' || part === 'allowed' || part === 'safe') {
      return (
        <span key={idx} className="msg-kw msg-kw--purple">
          {part}
        </span>
      );
    }
    if (part === 'CLOCK') {
      return (
        <span key={idx} className="msg-kw msg-kw--orange">
          {part}
        </span>
      );
    }
    if (part === '0' || part === '1') {
      return (
        <span key={idx} className={`msg-kw ${part === '1' ? 'msg-kw--green' : 'msg-kw--blue'}`}>
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const SimpleMemoryStage: React.FC<SimpleMemoryStageProps> = ({
  state,
  isPulsing,
  controlsLocked,
  highlights = [],
  largeMode = false,
  onToggleData,
  onToggleSave,
  onPulseClock,
  onSaveOne,
  onSaveZero,
  onKeepCurrent,
  onReset,
}) => {
  const {
    data,
    save,
    clock,
    storedBit,
    animationNonce,
    risingEdgeCount,
    lastAnimation,
    eventMessage,
  } = state;

  const dataNonce = useChangeNonce(data);
  const saveNonce = useChangeNonce(save);
  const storedNonce = useChangeNonce(storedBit);

  const hasHighlight = (target: HighlightTarget) =>
    highlights.length > 0 && highlights.includes(target);

  const dimIfNotHighlighted = (targets: HighlightTarget[]) => {
    if (highlights.length === 0) return '';
    return targets.some((t) => highlights.includes(t)) ? 'is-highlighted' : 'is-dimmed';
  };

  const memorySubMessage =
    save === 0 ? 'I am keeping my old number!' : 'Ready to accept new number!';
  const memoryHeadline = storedBit === 1 ? 'I remember 1!' : 'I remember 0!';

  const dataWirePath = 'M 220 68 L 306 68 Q 316 68 316 78 L 316 116 Q 316 126 326 126 L 408 126';
  const clockWirePath = 'M 220 276 L 306 276 Q 316 276 316 266 L 316 234 Q 316 224 326 224 L 408 224';
  const outputWirePath = 'M 660 170 L 750 170';
  const feedbackArcPath = 'M 615 282 L 615 308 Q 615 322 601 322 L 472 322 Q 458 322 458 308 L 458 286';

  const isSuccessWrite =
    animationNonce > 0 && (lastAnimation === 'store-1' || lastAnimation === 'store-0');
  const isBlockedHold = animationNonce > 0 && lastAnimation === 'blocked';

  const dataFlowColor = (bit: Bit) => (bit === 1 ? '#16a34a' : '#38bdf8');

  return (
    <section
      className={`panel simple-stage-card enter-card-main ${largeMode ? 'simple-stage-card--large' : ''}`}
      aria-label="Child-Friendly One-Bit Memory Simulation"
    >
      {/* Left-to-Right Visual Stage with SVG Wires & Animated Flow */}
      <div className="simple-stage-wrap">
        <svg
          className="simple-wires-svg"
          viewBox="0 0 980 352"
          role="img"
          aria-label="Simple visual flow from DATA, SAVE, and CLOCK into My Memory Box and Output Light Bulb"
        >
          <defs>
            <marker
              id="simple-arrow-blue"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#06b6d4" />
            </marker>
            <marker
              id="simple-arrow-green"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#16a34a" />
            </marker>
            <marker
              id="simple-arrow-purple"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#7c3aed" />
            </marker>
            <marker
              id="simple-arrow-orange"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#ea580c" />
            </marker>
            <marker
              id="simple-arrow-gray"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#94a3b8" />
            </marker>
            <filter id="simple-bulb-glow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="9" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="wire-soft-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <radialGradient id="bulb-bloom-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#86efac" stopOpacity="0.85" />
              <stop offset="55%" stopColor="#4ade80" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#4ade80" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="bulb-glass-on" cx="38%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="45%" stopColor="#4ade80" />
              <stop offset="100%" stopColor="#16a34a" />
            </radialGradient>
            <radialGradient id="bulb-glass-off" cx="38%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="65%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </radialGradient>
          </defs>

          {/* 1. DATA wire: DATA -> Memory Box */}
          <g className={save === 0 ? 'wire-dimmed' : ''}>
            {data === 1 && save === 1 && (
              <path
                d={dataWirePath}
                fill="none"
                stroke="#86efac"
                strokeWidth="8"
                strokeLinecap="round"
                opacity="0.5"
              />
            )}
            <path
              d={dataWirePath}
              fill="none"
              stroke={data === 1 ? '#16a34a' : '#2563eb'}
              strokeWidth={data === 1 ? 4.5 : 3.5}
              strokeLinejoin="round"
              className={`wire-draw-in ${save === 1 ? 'wire-flow-active' : ''}`}
              filter={data === 1 && save === 1 ? 'url(#wire-soft-glow)' : undefined}
              markerEnd={data === 1 ? 'url(#simple-arrow-green)' : 'url(#simple-arrow-blue)'}
            />
            <rect x="235" y="42" width="112" height="22" rx="8" fill="#eff6ff" stroke="#bfdbfe" />
            <text x="291" y="57" textAnchor="middle" className="simple-wire-tag" fill="#1d4ed8">
              Number: {data}
            </text>
          </g>

          {/* 2. SAVE wire: SAVE -> Memory Box Lock */}
          <path
            d="M 220 172 L 408 172"
            fill="none"
            stroke={save === 1 ? '#16a34a' : '#7c3aed'}
            strokeWidth="4.5"
            className={`wire-draw-in ${save === 1 ? 'wire-flow-active' : ''}`}
            markerEnd={save === 1 ? 'url(#simple-arrow-green)' : 'url(#simple-arrow-purple)'}
          />
          <rect x="240" y="144" width="136" height="22" rx="8" fill="#f5f3ff" stroke="#ddd6fe" />
          <text x="308" y="159" textAnchor="middle" className="simple-wire-tag" fill="#6d28d9">
            {save === 1 ? 'Door Open (SAVE)' : 'Door Locked (KEEP)'}
          </text>

          {/* 3. CLOCK wire: CLOCK -> Memory Box */}
          <path
            d={clockWirePath}
            fill="none"
            stroke={clock === 1 ? '#ea580c' : '#94a3b8'}
            strokeWidth={clock === 1 ? 5 : 3.5}
            strokeLinejoin="round"
            className={`wire-draw-in ${clock === 1 ? 'wire-flow-fast' : ''}`}
            filter={clock === 1 ? 'url(#wire-soft-glow)' : undefined}
            markerEnd={clock === 1 ? 'url(#simple-arrow-orange)' : 'url(#simple-arrow-gray)'}
          />
          <rect x="234" y="284" width="124" height="22" rx="8" fill="#fff7ed" stroke="#fed7aa" />
          <text x="296" y="299" textAnchor="middle" className="simple-wire-tag" fill="#c2410c">
            {clock === 1 ? 'CLOCK: DO IT!' : 'CLOCK: Waiting'}
          </text>

          {/* 4. OUTPUT wire: Memory Box -> Output Bulb */}
          {storedBit === 1 && (
            <path
              d={outputWirePath}
              fill="none"
              stroke="#86efac"
              strokeWidth="10"
              strokeLinecap="round"
              opacity="0.45"
            />
          )}
          <path
            d={outputWirePath}
            fill="none"
            stroke={storedBit === 1 ? '#16a34a' : '#94a3b8'}
            strokeWidth={storedBit === 1 ? 5.5 : 4}
            className={`wire-draw-in ${storedBit === 1 ? 'wire-flow-active' : ''}`}
            filter={storedBit === 1 ? 'url(#wire-soft-glow)' : undefined}
            markerEnd={storedBit === 1 ? 'url(#simple-arrow-green)' : 'url(#simple-arrow-gray)'}
          />
          <rect
            x="668"
            y="140"
            width="74"
            height="22"
            rx="8"
            fill={storedBit === 1 ? '#dcfce7' : '#f1f5f9'}
          />
          <text
            x="705"
            y="155"
            textAnchor="middle"
            className="simple-wire-tag"
            fill={storedBit === 1 ? '#15803d' : '#475569'}
          >
            Out = {storedBit}
          </text>

          {/* 5. FEEDBACK RETENTION ARC (highlighted when SAVE = 0) */}
          <g className={`feedback-retention-group ${save === 0 ? 'is-active' : 'is-subtle'}`}>
            <path
              d={feedbackArcPath}
              fill="none"
              stroke={save === 0 ? '#8b5cf6' : '#cbd5e1'}
              strokeWidth={save === 0 ? 3.5 : 2}
              strokeDasharray={save === 0 ? '8 5' : '4 4'}
              className={save === 0 ? 'wire-flow-active' : ''}
              markerEnd={save === 0 ? 'url(#simple-arrow-purple)' : 'url(#simple-arrow-gray)'}
            />
            <rect
              x="484"
              y="311"
              width="104"
              height="20"
              rx="10"
              fill={save === 0 ? '#f5f3ff' : '#f8fafc'}
              stroke={save === 0 ? '#c4b5fd' : '#e2e8f0'}
            />
            <text
              x="536"
              y="325"
              textAnchor="middle"
              className="simple-feedback-tag"
              fill={save === 0 ? '#6d28d9' : '#94a3b8'}
            >
              {save === 0 ? `Keeping ${storedBit} ↺` : 'Feedback loop'}
            </text>
          </g>

          {/* ==================== SIGNAL FLOW PULSES (SVG animateMotion) ==================== */}
          {/* DATA change travelling digit */}
          {dataNonce > 0 && (
            <g key={`data-flow-${dataNonce}`}>
              <circle r="16" fill={dataFlowColor(data)} opacity="0.25">
                <animateMotion dur="0.65s" fill="freeze" path={dataWirePath} />
              </circle>
              <circle r="12" fill={data === 1 ? '#16a34a' : '#2563eb'} stroke="#ffffff" strokeWidth="2">
                <animateMotion dur="0.65s" fill="freeze" path={dataWirePath} />
              </circle>
              <text
                x="0"
                y="4"
                textAnchor="middle"
                className="pulse-digit-text"
                fill="#ffffff"
              >
                {data}
                <animateMotion dur="0.65s" fill="freeze" path={dataWirePath} />
              </text>
            </g>
          )}

          {/* Amber CLOCK light pulse on rising edge */}
          {risingEdgeCount > 0 && (
            <g key={`clk-flow-${risingEdgeCount}`} className="pulse-fade-out">
              <circle r="15" fill="#fbbf24" opacity="0.35">
                <animateMotion dur="0.38s" fill="freeze" path={clockWirePath} />
              </circle>
              <circle r="8" fill="#ea580c" stroke="#fef3c7" strokeWidth="2">
                <animateMotion dur="0.38s" fill="freeze" path={clockWirePath} />
              </circle>
            </g>
          )}

          {/* Hold feedback pulse when SAVE = 0 */}
          {save === 0 && (
            <g key={`hold-loop-${animationNonce}-${saveNonce}`}>
              <circle r="10" fill="#7c3aed" stroke="#ffffff" strokeWidth="1.8" opacity="0.9">
                <animateMotion dur="1.6s" repeatCount="indefinite" path={feedbackArcPath} />
              </circle>
              <text x="0" y="3.5" textAnchor="middle" className="pulse-digit-small" fill="#ffffff">
                {storedBit}
                <animateMotion dur="1.6s" repeatCount="indefinite" path={feedbackArcPath} />
              </text>
            </g>
          )}

          {/* ==================== MEMORY BOX (Centerpiece) ==================== */}
          <g
            className={`simple-memory-group enter-memory-box ${
              hasHighlight('memory') || hasHighlight('lock') ? 'svg-highlight-spotlight' : ''
            } ${highlights.length > 0 && !hasHighlight('memory') && !hasHighlight('lock') ? 'svg-dimmed' : ''}`}
          >
            {/* Expanding glow ring on successful store */}
            {isSuccessWrite && (
              <rect
                key={`mem-glow-${animationNonce}`}
                x="412"
                y="56"
                width="248"
                height="226"
                rx="24"
                fill="none"
                stroke="#22c55e"
                strokeWidth="5"
                className="memory-expand-ring"
              />
            )}

            {/* Outer Memory Box */}
            <rect
              x="412"
              y="56"
              width="248"
              height="226"
              rx="24"
              fill={storedBit === 1 ? '#f0fdf4' : '#ffffff'}
              stroke={
                hasHighlight('memory')
                  ? '#7c3aed'
                  : storedBit === 1
                  ? '#16a34a'
                  : '#3b82f6'
              }
              strokeWidth={storedBit === 1 || hasHighlight('memory') ? 4.5 : 3}
              className={`memory-box-rect ${storedBit === 1 ? 'memory-box-glow' : ''} ${
                isSuccessWrite ? 'memory-write-flash' : ''
              }`}
            />

            {/* Header strip inside Memory Box */}
            <rect
              x="426"
              y="70"
              width="220"
              height="34"
              rx="12"
              fill={storedBit === 1 ? '#dcfce7' : '#eff6ff'}
            />
            <text x="536" y="92" textAnchor="middle" className="memory-box-title">
              MEMORY — My Memory Box
            </text>

            {/* Animated Lock / Door Status Pill */}
            <g className={hasHighlight('lock') ? 'svg-highlight-spotlight' : ''}>
              <rect
                x="442"
                y="111"
                width="188"
                height="30"
                rx="15"
                fill={save === 1 ? '#dcfce7' : '#ede9fe'}
                stroke={save === 1 ? '#16a34a' : '#7c3aed'}
                strokeWidth="1.6"
              />
              {/* Animated SVG Padlock icon */}
              <g transform="translate(454, 117)">
                <path
                  d="M 4 7 V 4.5 A 4 4 0 0 1 12 4.5 V 7"
                  fill="none"
                  stroke={save === 1 ? '#15803d' : '#5b21b6'}
                  strokeWidth="2"
                  strokeLinecap="round"
                  className={`padlock-shackle ${save === 1 ? 'is-open' : 'is-closed'}`}
                />
                <rect
                  x="2"
                  y="7"
                  width="12"
                  height="9"
                  rx="2.5"
                  fill={save === 1 ? '#16a34a' : '#7c3aed'}
                />
                <circle cx="8" cy="11.5" r="1.4" fill="#ffffff" />
              </g>
              <text
                x="546"
                y="130"
                textAnchor="middle"
                className="memory-lock-label"
                fill={save === 1 ? '#15803d' : '#5b21b6'}
              >
                {save === 1 ? 'Open — Ready to Save' : 'Locked — Keeping Old'}
              </text>
            </g>

            {/* Big Stored Number Display with smooth flip on change */}
            <rect
              x="484"
              y="148"
              width="104"
              height="76"
              rx="18"
              fill={storedBit === 1 ? '#16a34a' : '#f1f5f9'}
              stroke={storedBit === 1 ? '#15803d' : '#cbd5e1'}
              strokeWidth="2.5"
              className={isBlockedHold ? 'hold-gentle-pulse' : ''}
            />
            <text
              key={`mem-digit-${storedNonce}`}
              x="536"
              y="204"
              textAnchor="middle"
              className={`memory-big-number ${storedNonce > 0 ? 'svg-digit-flip' : ''} ${
                isBlockedHold ? 'hold-gentle-pulse' : ''
              }`}
              fill={storedBit === 1 ? '#ffffff' : '#334155'}
            >
              {storedBit}
            </text>

            {/* Friendly speech inside box */}
            <text
              x="536"
              y="246"
              textAnchor="middle"
              className="memory-speech-main"
              fill={storedBit === 1 ? '#15803d' : '#1e293b'}
            >
              {memoryHeadline}
            </text>
            <text
              x="536"
              y="266"
              textAnchor="middle"
              className="memory-speech-sub"
              fill={save === 0 ? '#6d28d9' : '#475569'}
            >
              {memorySubMessage}
            </text>
          </g>

          {/* ==================== TRAVELLING NUMBER ON WRITE OR LOCK BOUNCE ==================== */}
          {animationNonce > 0 && lastAnimation !== 'none' && (
            <g key={`action-${animationNonce}`}>
              {lastAnimation === 'blocked' ? (
                <g className="travel-bit-blocked">
                  <circle cx="388" cy="126" r="18" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2.5" />
                  <text x="388" y="133" textAnchor="middle" className="travel-bit-text" fill="#5b21b6">
                    {data}
                  </text>
                  <text x="385" y="102" textAnchor="middle" className="blocked-tag" fill="#6d28d9">
                    Blocked! 🔒
                  </text>
                </g>
              ) : (
                <>
                  <g className="travel-bit-enter">
                    <circle
                      cx="220"
                      cy="68"
                      r="18"
                      fill={lastAnimation === 'store-1' ? '#16a34a' : '#2563eb'}
                      stroke="#ffffff"
                      strokeWidth="2.5"
                    />
                    <text x="220" y="75" textAnchor="middle" className="travel-bit-text" fill="#ffffff">
                      {lastAnimation === 'store-1' ? '1' : '0'}
                    </text>
                  </g>
                  {/* Output pulse travelling from Memory Box to Bulb */}
                  <circle r="10" fill={lastAnimation === 'store-1' ? '#4ade80' : '#60a5fa'} opacity="0.9">
                    <animateMotion begin="0.25s" dur="0.4s" fill="freeze" path={outputWirePath} />
                  </circle>
                </>
              )}
            </g>
          )}

          {/* ==================== REALISTIC OUTPUT LIGHT BULB ==================== */}
          <g
            className={`enter-output-bulb ${hasHighlight('storedOut') ? 'svg-highlight-spotlight' : ''} ${
              highlights.length > 0 && !hasHighlight('storedOut') ? 'svg-dimmed' : ''
            }`}
          >
            <rect
              x="756"
              y="56"
              width="206"
              height="226"
              rx="24"
              fill={storedBit === 1 ? '#f0fdf4' : '#ffffff'}
              stroke={
                hasHighlight('storedOut')
                  ? '#7c3aed'
                  : storedBit === 1
                  ? '#16a34a'
                  : '#cbd5e1'
              }
              strokeWidth={storedBit === 1 || hasHighlight('storedOut') ? 4 : 2.5}
              className="output-card-rect"
            />
            <text x="859" y="86" textAnchor="middle" className="memory-box-title">
              OUTPUT — What I Remember
            </text>

            {/* Surrounding light bloom */}
            <circle
              cx="859"
              cy="148"
              r="52"
              fill="url(#bulb-bloom-grad)"
              className={`bulb-bloom ${storedBit === 1 ? 'is-on' : 'is-off'}`}
            />

            {/* Light rays when ON */}
            <g
              stroke="#22c55e"
              strokeWidth="3.5"
              strokeLinecap="round"
              className={`bulb-rays ${storedBit === 1 ? 'is-on' : 'is-off'}`}
            >
              <line x1="859" y1="98" x2="859" y2="108" />
              <line x1="816" y1="114" x2="824" y2="122" />
              <line x1="902" y1="114" x2="894" y2="122" />
              <line x1="802" y1="150" x2="813" y2="150" />
              <line x1="916" y1="150" x2="905" y2="150" />
            </g>

            {/* Bulb Glass with realistic reflection */}
            <circle
              cx="859"
              cy="148"
              r="30"
              fill={storedBit === 1 ? 'url(#bulb-glass-on)' : 'url(#bulb-glass-off)'}
              stroke={storedBit === 1 ? '#16a34a' : '#94a3b8'}
              strokeWidth="3"
              filter={storedBit === 1 ? 'url(#simple-bulb-glow)' : undefined}
              className="bulb-glass-circle"
            />
            {/* Glass specular reflection */}
            <path
              d="M 840 135 A 20 20 0 0 1 855 124"
              fill="none"
              stroke="#ffffff"
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity={storedBit === 1 ? 0.75 : 0.6}
            />
            {/* Bulb Filament */}
            <path
              d="M 849 156 L 854 142 L 859 150 L 864 142 L 869 156"
              fill="none"
              stroke={storedBit === 1 ? '#fef9c3' : '#94a3b8'}
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Bulb Base */}
            <rect x="844" y="176" width="30" height="14" rx="4" fill="#64748b" />
            <rect x="848" y="190" width="22" height="6" rx="3" fill="#475569" />

            {/* Large Output Number Pill */}
            <rect
              x="795"
              y="208"
              width="128"
              height="56"
              rx="14"
              fill={storedBit === 1 ? '#16a34a' : '#f1f5f9'}
              stroke={storedBit === 1 ? '#15803d' : '#cbd5e1'}
              strokeWidth="2"
              className="output-pill-rect"
            />
            <text
              key={`out-digit-${storedNonce}`}
              x="859"
              y="246"
              textAnchor="middle"
              className={`output-big-label ${storedNonce > 0 ? 'svg-digit-flip' : ''}`}
              fill={storedBit === 1 ? '#ffffff' : '#334155'}
            >
              {storedBit} ({storedBit === 1 ? 'ON' : 'OFF'})
            </text>
          </g>

          {/* Interactive Left Switch Cards with Physical Toggle Sliders & Push Ripple */}
          <foreignObject x="16" y="18" width="208" height="304">
            <div className="simple-left-switches">
              <button
                type="button"
                className={`simple-switch-card simple-switch-card--data enter-ctrl-1 ${
                  data === 1 ? 'is-one' : ''
                } ${dimIfNotHighlighted(['data'])}`}
                onClick={onToggleData}
                disabled={controlsLocked || isPulsing}
              >
                <div className="switch-top-row">
                  <span className="switch-badge">DATA</span>
                  <span className={`hw-toggle-track ${data === 1 ? 'is-on' : ''}`} aria-hidden="true">
                    <span className="hw-toggle-thumb" />
                  </span>
                </div>
                <span className="switch-friendly">Choose a Number</span>
                <span className="switch-big-val">
                  <span key={`sw-d-${dataNonce}`} className={dataNonce > 0 ? 'bit-roll' : ''}>
                    {data}
                  </span>{' '}
                  <small>(Tap to switch)</small>
                </span>
              </button>

              <button
                type="button"
                className={`simple-switch-card simple-switch-card--save enter-ctrl-2 ${
                  save === 1 ? 'is-one' : ''
                } ${dimIfNotHighlighted(['save'])}`}
                onClick={onToggleSave}
                disabled={controlsLocked || isPulsing}
              >
                <div className="switch-top-row">
                  <span className="switch-badge">SAVE</span>
                  <span
                    className={`hw-toggle-track hw-toggle-track--purple ${save === 1 ? 'is-on' : ''}`}
                    aria-hidden="true"
                  >
                    <span className="hw-toggle-thumb" />
                  </span>
                </div>
                <span className="switch-friendly">Save or Keep</span>
                <span className="switch-big-val">
                  <span key={`sw-s-${saveNonce}`} className={saveNonce > 0 ? 'bit-roll' : ''}>
                    {save === 1 ? 'ON (Save)' : 'OFF (Keep)'}
                  </span>
                </span>
              </button>

              <button
                type="button"
                className={`simple-switch-card simple-switch-card--clock enter-ctrl-3 ${
                  clock === 1 ? 'is-pulsing' : ''
                } ${dimIfNotHighlighted(['clock'])}`}
                onClick={onPulseClock}
                disabled={controlsLocked || isPulsing}
              >
                {risingEdgeCount > 0 && (
                  <span key={`clk-ripple-${risingEdgeCount}`} className="clock-btn-ripple" />
                )}
                <div className="switch-top-row">
                  <span className="switch-badge">CLOCK</span>
                  <span className={`hw-clock-led ${clock === 1 ? 'is-active' : ''}`} aria-hidden="true" />
                </div>
                <span className="switch-friendly">Do It Now</span>
                <span className="switch-big-val">
                  {clock === 1 ? '⚡ Pulsing!' : '▶ Press CLOCK'}
                </span>
              </button>
            </div>
          </foreignObject>
        </svg>
      </div>

      {/* Animated Live Explanation Banner (fixed min-height prevents layout shift) */}
      <div
        className={`live-explain-box ${isSuccessWrite ? 'is-success-flash' : ''}`}
        role="status"
        aria-live="polite"
      >
        <span className="live-explain-icon" aria-hidden="true">
          {save === 0 && lastAnimation === 'blocked' ? '🔒' : storedBit === 1 ? '💡' : '🧠'}
        </span>
        <div className="live-explain-content">
          <span className="live-explain-label">What is happening right now</span>
          <p key={eventMessage} className="live-explain-text explain-slide-in">
            {renderHighlightedMessage(eventMessage)}
          </p>
        </div>
      </div>

      {/* Quick One-Click Helper Buttons */}
      {!controlsLocked && (
        <div className="quick-actions-row" aria-label="Quick Memory Actions">
          {onSaveOne && (
            <button
              type="button"
              className="btn btn-quick btn-quick--green"
              onClick={onSaveOne}
              disabled={isPulsing}
            >
              ✓ Save 1
            </button>
          )}
          {onSaveZero && (
            <button
              type="button"
              className="btn btn-quick btn-quick--blue"
              onClick={onSaveZero}
              disabled={isPulsing}
            >
              ✓ Save 0
            </button>
          )}
          {onKeepCurrent && (
            <button
              type="button"
              className="btn btn-quick btn-quick--purple"
              onClick={onKeepCurrent}
              disabled={isPulsing}
            >
              🔒 Keep Current Value
            </button>
          )}
          {onReset && (
            <button
              type="button"
              className="btn btn-quick btn-quick--gray"
              onClick={onReset}
            >
              ↺ Reset Everything
            </button>
          )}
        </div>
      )}
    </section>
  );
};
