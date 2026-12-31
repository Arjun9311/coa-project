import React from 'react';
import type { HighlightTarget, SimulatorState } from '../simulation/memoryLogic';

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
    lastAnimation,
    eventMessage,
  } = state;

  const hasHighlight = (target: HighlightTarget) =>
    highlights.length > 0 && highlights.includes(target);

  const dimIfNotHighlighted = (targets: HighlightTarget[]) => {
    if (highlights.length === 0) return '';
    return targets.some((t) => highlights.includes(t)) ? 'is-highlighted' : 'is-dimmed';
  };

  const memorySubMessage =
    save === 0
      ? 'I am keeping my old number!'
      : storedBit === 1
      ? 'Ready to accept new number!'
      : 'Ready to accept new number!';

  const memoryHeadline = storedBit === 1 ? 'I remember 1!' : 'I remember 0!';

  return (
    <section
      className={`panel simple-stage-card ${largeMode ? 'simple-stage-card--large' : ''}`}
      aria-label="Child-Friendly One-Bit Memory Simulation"
    >
      {/* Left-to-Right Visual Stage with SVG Wires & Animated Flow */}
      <div className="simple-stage-wrap">
        <svg
          className="simple-wires-svg"
          viewBox="0 0 980 340"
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
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#2563eb" />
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
            <filter id="simple-bulb-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* 1. DATA wire: from DATA box (x=220, y=68) -> Memory Box left (x=412, y=126) */}
          <path
            d="M 220 68 L 316 68 L 316 126 L 408 126"
            fill="none"
            stroke={data === 1 ? '#16a34a' : '#2563eb'}
            strokeWidth="4.5"
            strokeLinejoin="round"
            className={save === 1 ? 'wire-flow-active' : ''}
            markerEnd={data === 1 ? 'url(#simple-arrow-green)' : 'url(#simple-arrow-blue)'}
          />
          <rect x="235" y="42" width="112" height="22" rx="8" fill="#eff6ff" stroke="#bfdbfe" />
          <text x="291" y="57" textAnchor="middle" className="simple-wire-tag" fill="#1d4ed8">
            Number: {data}
          </text>

          {/* 2. SAVE wire: from SAVE box (x=220, y=172) -> Memory Box lock (x=408, y=172) */}
          <path
            d="M 220 172 L 408 172"
            fill="none"
            stroke={save === 1 ? '#16a34a' : '#7c3aed'}
            strokeWidth="4.5"
            className={save === 1 ? 'wire-flow-active' : ''}
            markerEnd={save === 1 ? 'url(#simple-arrow-green)' : 'url(#simple-arrow-purple)'}
          />
          <rect x="242" y="144" width="132" height="22" rx="8" fill="#f5f3ff" stroke="#ddd6fe" />
          <text x="308" y="159" textAnchor="middle" className="simple-wire-tag" fill="#6d28d9">
            {save === 1 ? 'Door Open (SAVE)' : 'Door Locked (KEEP)'}
          </text>

          {/* 3. CLOCK wire: from CLOCK box (x=220, y=276) -> Memory Box bottom-left (x=408, y=224) */}
          <path
            d="M 220 276 L 316 276 L 316 224 L 408 224"
            fill="none"
            stroke={clock === 1 ? '#ea580c' : '#94a3b8'}
            strokeWidth={clock === 1 ? 5 : 3.5}
            strokeLinejoin="round"
            className={clock === 1 ? 'wire-flow-fast' : ''}
            markerEnd={clock === 1 ? 'url(#simple-arrow-orange)' : 'url(#simple-arrow-gray)'}
          />
          <rect x="234" y="284" width="124" height="22" rx="8" fill="#fff7ed" stroke="#fed7aa" />
          <text x="296" y="299" textAnchor="middle" className="simple-wire-tag" fill="#c2410c">
            {clock === 1 ? 'CLOCK: DO IT!' : 'CLOCK: Waiting'}
          </text>

          {/* 4. OUTPUT wire: Memory Box right (x=660, y=170) -> Output Bulb (x=754, y=170) */}
          <path
            d="M 660 170 L 750 170"
            fill="none"
            stroke={storedBit === 1 ? '#16a34a' : '#94a3b8'}
            strokeWidth={storedBit === 1 ? 5.5 : 4}
            className={storedBit === 1 ? 'wire-flow-active' : ''}
            markerEnd={storedBit === 1 ? 'url(#simple-arrow-green)' : 'url(#simple-arrow-gray)'}
          />
          <rect x="668" y="140" width="74" height="22" rx="8" fill={storedBit === 1 ? '#dcfce7' : '#f1f5f9'} />
          <text
            x="705"
            y="155"
            textAnchor="middle"
            className="simple-wire-tag"
            fill={storedBit === 1 ? '#15803d' : '#475569'}
          >
            Out = {storedBit}
          </text>

          {/* ==================== MEMORY BOX (Centerpiece) ==================== */}
          <g
            className={`simple-memory-group ${
              hasHighlight('memory') || hasHighlight('lock') ? 'svg-highlight-pulse' : ''
            }`}
          >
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
              className={storedBit === 1 ? 'memory-box-glow' : ''}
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

            {/* Lock / Door Status Pill */}
            <g className={hasHighlight('lock') ? 'svg-highlight-pulse' : ''}>
              <rect
                x="448"
                y="112"
                width="176"
                height="28"
                rx="14"
                fill={save === 1 ? '#dcfce7' : '#ede9fe'}
                stroke={save === 1 ? '#16a34a' : '#7c3aed'}
                strokeWidth="1.5"
              />
              <text
                x="536"
                y="130"
                textAnchor="middle"
                className="memory-lock-label"
                fill={save === 1 ? '#15803d' : '#5b21b6'}
              >
                {save === 1 ? '🔓 Open — Ready to Save' : '🔒 Locked — Keeping Old'}
              </text>
            </g>

            {/* Big Stored Number Display */}
            <rect
              x="484"
              y="148"
              width="104"
              height="76"
              rx="18"
              fill={storedBit === 1 ? '#16a34a' : '#f1f5f9'}
              stroke={storedBit === 1 ? '#15803d' : '#cbd5e1'}
              strokeWidth="2.5"
            />
            <text
              x="536"
              y="204"
              textAnchor="middle"
              className="memory-big-number"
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

          {/* ==================== TRAVELLING NUMBER ANIMATION ==================== */}
          {animationNonce > 0 && lastAnimation !== 'none' && (
            <g key={animationNonce}>
              {lastAnimation === 'blocked' ? (
                <g className="travel-bit-blocked">
                  <circle cx="385" cy="126" r="18" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2.5" />
                  <text x="385" y="133" textAnchor="middle" className="travel-bit-text" fill="#5b21b6">
                    {data}
                  </text>
                  <text x="385" y="102" textAnchor="middle" className="blocked-tag" fill="#6d28d9">
                    Blocked! 🔒
                  </text>
                </g>
              ) : (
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
              )}
            </g>
          )}

          {/* ==================== OUTPUT LIGHT BULB & BIG VALUE ==================== */}
          <g className={hasHighlight('storedOut') ? 'svg-highlight-pulse' : ''}>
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
            />
            <text x="859" y="86" textAnchor="middle" className="memory-box-title">
              OUTPUT — What I Remember
            </text>

            {/* Light rays when ON */}
            {storedBit === 1 && (
              <g stroke="#22c55e" strokeWidth="3.5" strokeLinecap="round" className="bulb-rays">
                <line x1="859" y1="98" x2="859" y2="108" />
                <line x1="816" y1="114" x2="824" y2="122" />
                <line x1="902" y1="114" x2="894" y2="122" />
                <line x1="802" y1="150" x2="813" y2="150" />
                <line x1="916" y1="150" x2="905" y2="150" />
              </g>
            )}

            {/* Bulb Glass */}
            <circle
              cx="859"
              cy="148"
              r="30"
              fill={storedBit === 1 ? '#4ade80' : '#e2e8f0'}
              stroke={storedBit === 1 ? '#16a34a' : '#94a3b8'}
              strokeWidth="3"
              filter={storedBit === 1 ? 'url(#simple-bulb-glow)' : undefined}
            />
            {/* Bulb Filament / Inner Shine */}
            <path
              d="M 849 156 L 854 142 L 859 150 L 864 142 L 869 156"
              fill="none"
              stroke={storedBit === 1 ? '#ffffff' : '#94a3b8'}
              strokeWidth="2.5"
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
            />
            <text
              x="859"
              y="246"
              textAnchor="middle"
              className="output-big-label"
              fill={storedBit === 1 ? '#ffffff' : '#334155'}
            >
              {storedBit} ({storedBit === 1 ? 'ON' : 'OFF'})
            </text>
          </g>

          {/* Interactive Left Switch Buttons embedded cleanly on the left column */}
          <foreignObject x="16" y="22" width="206" height="296">
            <div className="simple-left-switches">
              <button
                type="button"
                className={`simple-switch-card simple-switch-card--data ${
                  data === 1 ? 'is-one' : ''
                } ${dimIfNotHighlighted(['data'])}`}
                onClick={onToggleData}
                disabled={controlsLocked || isPulsing}
              >
                <span className="switch-badge">DATA</span>
                <span className="switch-friendly">Choose a Number</span>
                <span className="switch-big-val">
                  {data} <small>(Tap to switch)</small>
                </span>
              </button>

              <button
                type="button"
                className={`simple-switch-card simple-switch-card--save ${
                  save === 1 ? 'is-one' : ''
                } ${dimIfNotHighlighted(['save'])}`}
                onClick={onToggleSave}
                disabled={controlsLocked || isPulsing}
              >
                <span className="switch-badge">SAVE</span>
                <span className="switch-friendly">Save or Keep</span>
                <span className="switch-big-val">
                  {save === 1 ? 'ON (Save)' : 'OFF (Keep)'}
                </span>
              </button>

              <button
                type="button"
                className={`simple-switch-card simple-switch-card--clock ${
                  clock === 1 ? 'is-pulsing' : ''
                } ${dimIfNotHighlighted(['clock'])}`}
                onClick={onPulseClock}
                disabled={controlsLocked || isPulsing}
              >
                <span className="switch-badge">CLOCK</span>
                <span className="switch-friendly">Do It Now</span>
                <span className="switch-big-val">
                  {clock === 1 ? '⚡ Pulsing!' : '▶ Press CLOCK'}
                </span>
              </button>
            </div>
          </foreignObject>
        </svg>
      </div>

      {/* Live Explanation Banner */}
      <div className="live-explain-box" role="status" aria-live="polite">
        <span className="live-explain-icon" aria-hidden="true">
          {save === 0 && lastAnimation === 'blocked' ? '🔒' : storedBit === 1 ? '💡' : '🧠'}
        </span>
        <div>
          <span className="live-explain-label">What is happening right now</span>
          <p className="live-explain-text">{eventMessage}</p>
        </div>
      </div>

      {/* Quick One-Click Helper Buttons (Requirement 13) */}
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
