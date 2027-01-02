import React, { useRef } from 'react';
import type { Bit, HighlightTarget, SimulatorState } from '../simulation/memoryLogic';
import {
  ClockPushButton,
  DataSwitchControl,
  PowerSwitchBar,
  SaveSwitchControl,
} from './HardwareSwitches';

interface SimpleMemoryStageProps {
  state: SimulatorState;
  isPulsing: boolean;
  controlsLocked: boolean;
  soundEnabled: boolean;
  highlights?: HighlightTarget[];
  largeMode?: boolean;
  onTogglePower: () => void;
  onToggleSound: () => void;
  onToggleData: () => void;
  onToggleSave: () => void;
  onPulseClock: () => void;
  onSaveOne?: () => void;
  onSaveZero?: () => void;
  onKeepCurrent?: () => void;
  onReset?: () => void;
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

function renderHighlightedMessage(message: string): React.ReactNode {
  const parts = message.split(/(Success!|Power OFF|Power ON|SAVE|CLOCK|remembers [01]|safe|disabled|allowed|cleared|[01])/g);
  return parts.map((part, idx) => {
    if (part === 'Success!' || part.startsWith('remembers ') || part === 'Power ON') {
      return (
        <span key={idx} className="msg-kw msg-kw--green">
          {part}
        </span>
      );
    }
    if (part === 'Power OFF' || part === 'cleared') {
      return (
        <span key={idx} className="msg-kw msg-kw--orange">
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
  soundEnabled,
  highlights = [],
  largeMode = false,
  onTogglePower,
  onToggleSound,
  onToggleData,
  onToggleSave,
  onPulseClock,
  onSaveOne,
  onSaveZero,
  onKeepCurrent,
  onReset,
}) => {
  const {
    powerOn,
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

  const getHighlightState = (targets: HighlightTarget[]): 'highlighted' | 'dimmed' | 'normal' => {
    if (highlights.length === 0) return 'normal';
    return targets.some((t) => highlights.includes(t)) ? 'highlighted' : 'dimmed';
  };

  const memorySubMessage = !powerOn
    ? 'Power OFF — Memory cleared'
    : save === 0
    ? 'I am keeping my old number!'
    : 'Ready to accept new number!';

  const memoryHeadline = !powerOn
    ? 'Power is OFF'
    : storedBit === 1
    ? 'I remember 1!'
    : 'I remember 0!';

  // Left hardware panel ends at x=280; Memory Box is x=470..718; Output is x=812..1026
  const dataWirePath = 'M 280 68 L 366 68 Q 376 68 376 78 L 376 122 Q 376 132 386 132 L 466 132';
  const clockWirePath = 'M 280 302 L 366 302 Q 376 302 376 292 L 376 244 Q 376 234 386 234 L 466 234';
  const outputWirePath = 'M 718 176 L 808 176';
  const feedbackArcPath = 'M 672 292 L 672 320 Q 672 334 658 334 L 530 334 Q 516 334 516 320 L 516 296';

  const isSuccessWrite =
    powerOn && animationNonce > 0 && (lastAnimation === 'store-1' || lastAnimation === 'store-0');
  const isBlockedHold = powerOn && animationNonce > 0 && lastAnimation === 'blocked';

  const dataFlowColor = (bit: Bit) => (bit === 1 ? '#16a34a' : '#38bdf8');

  return (
    <section
      className={`panel simple-stage-card enter-card-main ${largeMode ? 'simple-stage-card--large' : ''} ${
        !powerOn ? 'is-circuit-unpowered' : ''
      }`}
      aria-label="Child-Friendly One-Bit Memory Simulation"
    >
      <PowerSwitchBar
        powerOn={powerOn}
        soundEnabled={soundEnabled}
        disabled={controlsLocked || isPulsing}
        highlighted={hasHighlight('power')}
        onTogglePower={onTogglePower}
        onToggleSound={onToggleSound}
      />

      {/* Left-to-Right Visual Stage with SVG Wires & Animated Flow */}
      <div className="simple-stage-wrap">
        <svg
          className="simple-wires-svg"
          viewBox="0 0 1044 378"
          role="img"
          aria-label="Simple visual flow from DATA, SAVE, and CLOCK into My Memory Box and OUTPUT — What I Remember"
        >
          <defs>
            <marker id="simple-arrow-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#06b6d4" />
            </marker>
            <marker id="simple-arrow-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#16a34a" />
            </marker>
            <marker id="simple-arrow-purple" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#7c3aed" />
            </marker>
            <marker id="simple-arrow-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#ea580c" />
            </marker>
            <marker id="simple-arrow-gray" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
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

          {/* 1. DATA wire */}
          <g className={!powerOn || save === 0 ? 'wire-dimmed' : ''}>
            {powerOn && data === 1 && save === 1 && (
              <path d={dataWirePath} fill="none" stroke="#86efac" strokeWidth="8" strokeLinecap="round" opacity="0.5" />
            )}
            <path
              d={dataWirePath}
              fill="none"
              stroke={!powerOn ? '#cbd5e1' : data === 1 ? '#16a34a' : '#2563eb'}
              strokeWidth={powerOn && data === 1 ? 4.5 : 3.5}
              strokeLinejoin="round"
              className={`wire-draw-in ${powerOn && save === 1 ? 'wire-flow-active' : ''}`}
              filter={powerOn && data === 1 && save === 1 ? 'url(#wire-soft-glow)' : undefined}
              markerEnd={
                !powerOn
                  ? 'url(#simple-arrow-gray)'
                  : data === 1
                  ? 'url(#simple-arrow-green)'
                  : 'url(#simple-arrow-blue)'
              }
            />
            <rect x="296" y="42" width="112" height="22" rx="8" fill="#eff6ff" stroke="#bfdbfe" />
            <text x="352" y="57" textAnchor="middle" className="simple-wire-tag" fill={powerOn ? '#1d4ed8' : '#94a3b8'}>
              {powerOn ? `Number: ${data}` : 'No Power'}
            </text>
          </g>

          {/* 2. SAVE wire */}
          <path
            d="M 280 184 L 466 184"
            fill="none"
            stroke={!powerOn ? '#cbd5e1' : save === 1 ? '#16a34a' : '#7c3aed'}
            strokeWidth="4.5"
            className={`wire-draw-in ${powerOn && save === 1 ? 'wire-flow-active' : ''}`}
            markerEnd={
              !powerOn
                ? 'url(#simple-arrow-gray)'
                : save === 1
                ? 'url(#simple-arrow-green)'
                : 'url(#simple-arrow-purple)'
            }
          />
          <rect x="298" y="156" width="144" height="22" rx="8" fill="#f5f3ff" stroke="#ddd6fe" />
          <text x="370" y="171" textAnchor="middle" className="simple-wire-tag" fill={powerOn ? '#6d28d9' : '#94a3b8'}>
            {!powerOn ? 'Power OFF' : save === 1 ? 'Unlocked (Save)' : 'Locked (Keep)'}
          </text>

          {/* 3. CLOCK wire */}
          <path
            d={clockWirePath}
            fill="none"
            stroke={!powerOn ? '#cbd5e1' : clock === 1 ? '#ea580c' : '#94a3b8'}
            strokeWidth={powerOn && clock === 1 ? 5 : 3.5}
            strokeLinejoin="round"
            className={`wire-draw-in ${powerOn && clock === 1 ? 'wire-flow-fast' : ''}`}
            filter={powerOn && clock === 1 ? 'url(#wire-soft-glow)' : undefined}
            markerEnd={powerOn && clock === 1 ? 'url(#simple-arrow-orange)' : 'url(#simple-arrow-gray)'}
          />
          <rect x="294" y="310" width="128" height="22" rx="8" fill="#fff7ed" stroke="#fed7aa" />
          <text x="358" y="325" textAnchor="middle" className="simple-wire-tag" fill={powerOn ? '#c2410c' : '#94a3b8'}>
            {!powerOn ? 'CLOCK: Off' : clock === 1 ? 'CLOCK: Pulse!' : 'CLOCK: Ready'}
          </text>

          {/* 4. OUTPUT wire */}
          {powerOn && storedBit === 1 && (
            <path d={outputWirePath} fill="none" stroke="#86efac" strokeWidth="10" strokeLinecap="round" opacity="0.45" />
          )}
          <path
            d={outputWirePath}
            fill="none"
            stroke={powerOn && storedBit === 1 ? '#16a34a' : '#94a3b8'}
            strokeWidth={powerOn && storedBit === 1 ? 5.5 : 4}
            className={`wire-draw-in ${powerOn && storedBit === 1 ? 'wire-flow-active' : ''}`}
            filter={powerOn && storedBit === 1 ? 'url(#wire-soft-glow)' : undefined}
            markerEnd={powerOn && storedBit === 1 ? 'url(#simple-arrow-green)' : 'url(#simple-arrow-gray)'}
          />
          <rect x="726" y="146" width="76" height="22" rx="8" fill={powerOn && storedBit === 1 ? '#dcfce7' : '#f1f5f9'} />
          <text
            x="764"
            y="161"
            textAnchor="middle"
            className="simple-wire-tag"
            fill={powerOn && storedBit === 1 ? '#15803d' : '#64748b'}
          >
            Out = {powerOn ? storedBit : 0}
          </text>

          {/* 5. FEEDBACK RETENTION ARC */}
          <g className={`feedback-retention-group ${powerOn && save === 0 ? 'is-active' : 'is-subtle'}`}>
            <path
              d={feedbackArcPath}
              fill="none"
              stroke={powerOn && save === 0 ? '#8b5cf6' : '#cbd5e1'}
              strokeWidth={powerOn && save === 0 ? 3.5 : 2}
              strokeDasharray={powerOn && save === 0 ? '8 5' : '4 4'}
              className={powerOn && save === 0 ? 'wire-flow-active' : ''}
              markerEnd={powerOn && save === 0 ? 'url(#simple-arrow-purple)' : 'url(#simple-arrow-gray)'}
            />
            <rect
              x="534"
              y="323"
              width="120"
              height="20"
              rx="10"
              fill={powerOn && save === 0 ? '#f5f3ff' : '#f8fafc'}
              stroke={powerOn && save === 0 ? '#c4b5fd' : '#e2e8f0'}
            />
            <text
              x="594"
              y="337"
              textAnchor="middle"
              className="simple-feedback-tag"
              fill={powerOn && save === 0 ? '#6d28d9' : '#94a3b8'}
            >
              {powerOn && save === 0 ? `Keeping ${storedBit} ↺` : 'Feedback loop'}
            </text>
          </g>

          {/* ==================== SIGNAL FLOW PULSES (Only when Power ON) ==================== */}
          {powerOn && dataNonce > 0 && (
            <g key={`data-flow-${dataNonce}`}>
              <circle r="16" fill={dataFlowColor(data)} opacity="0.25">
                <animateMotion dur="0.65s" fill="freeze" path={dataWirePath} />
              </circle>
              <circle r="12" fill={data === 1 ? '#16a34a' : '#2563eb'} stroke="#ffffff" strokeWidth="2">
                <animateMotion dur="0.65s" fill="freeze" path={dataWirePath} />
              </circle>
              <text x="0" y="4" textAnchor="middle" className="pulse-digit-text" fill="#ffffff">
                {data}
                <animateMotion dur="0.65s" fill="freeze" path={dataWirePath} />
              </text>
            </g>
          )}

          {powerOn && risingEdgeCount > 0 && (
            <g key={`clk-flow-${risingEdgeCount}`} className="pulse-fade-out">
              <circle r="15" fill="#fbbf24" opacity="0.35">
                <animateMotion dur="0.38s" fill="freeze" path={clockWirePath} />
              </circle>
              <circle r="8" fill="#ea580c" stroke="#fef3c7" strokeWidth="2">
                <animateMotion dur="0.38s" fill="freeze" path={clockWirePath} />
              </circle>
            </g>
          )}

          {powerOn && save === 0 && (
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
            {isSuccessWrite && (
              <rect
                key={`mem-glow-${animationNonce}`}
                x="470"
                y="62"
                width="248"
                height="230"
                rx="24"
                fill="none"
                stroke="#22c55e"
                strokeWidth="5"
                className="memory-expand-ring"
              />
            )}

            <rect
              x="470"
              y="62"
              width="248"
              height="230"
              rx="24"
              fill={!powerOn ? '#f1f5f9' : storedBit === 1 ? '#f0fdf4' : '#ffffff'}
              stroke={
                !powerOn
                  ? '#cbd5e1'
                  : hasHighlight('memory')
                  ? '#7c3aed'
                  : storedBit === 1
                  ? '#16a34a'
                  : '#3b82f6'
              }
              strokeWidth={powerOn && (storedBit === 1 || hasHighlight('memory')) ? 4.5 : 3}
              className={`memory-box-rect ${powerOn && storedBit === 1 ? 'memory-box-glow' : ''} ${
                isSuccessWrite ? 'memory-write-flash' : ''
              }`}
            />

            <rect
              x="484"
              y="76"
              width="220"
              height="34"
              rx="12"
              fill={!powerOn ? '#e2e8f0' : storedBit === 1 ? '#dcfce7' : '#eff6ff'}
            />
            <text x="594" y="98" textAnchor="middle" className="memory-box-title">
              MEMORY — My Memory Box
            </text>

            {/* Animated Lock / Door Status Pill */}
            <g className={hasHighlight('lock') ? 'svg-highlight-spotlight' : ''}>
              <rect
                x="500"
                y="118"
                width="188"
                height="30"
                rx="15"
                fill={!powerOn ? '#e2e8f0' : save === 1 ? '#dcfce7' : '#ede9fe'}
                stroke={!powerOn ? '#94a3b8' : save === 1 ? '#16a34a' : '#7c3aed'}
                strokeWidth="1.6"
              />
              <g transform="translate(512, 124)">
                <path
                  d="M 4 7 V 4.5 A 4 4 0 0 1 12 4.5 V 7"
                  fill="none"
                  stroke={!powerOn ? '#64748b' : save === 1 ? '#15803d' : '#5b21b6'}
                  strokeWidth="2"
                  strokeLinecap="round"
                  className={`padlock-shackle ${powerOn && save === 1 ? 'is-open' : 'is-closed'}`}
                />
                <rect
                  x="2"
                  y="7"
                  width="12"
                  height="9"
                  rx="2.5"
                  fill={!powerOn ? '#64748b' : save === 1 ? '#16a34a' : '#7c3aed'}
                />
                <circle cx="8" cy="11.5" r="1.4" fill="#ffffff" />
              </g>
              <text
                x="604"
                y="137"
                textAnchor="middle"
                className="memory-lock-label"
                fill={!powerOn ? '#475569' : save === 1 ? '#15803d' : '#5b21b6'}
              >
                {!powerOn
                  ? 'Circuit Powered OFF'
                  : save === 1
                  ? 'Open — Ready to Save'
                  : 'Locked — Keeping Old'}
              </text>
            </g>

            {/* Big Stored Number Display */}
            <rect
              x="542"
              y="156"
              width="104"
              height="76"
              rx="18"
              fill={powerOn && storedBit === 1 ? '#16a34a' : '#e2e8f0'}
              stroke={powerOn && storedBit === 1 ? '#15803d' : '#cbd5e1'}
              strokeWidth="2.5"
              className={isBlockedHold ? 'hold-gentle-pulse' : ''}
            />
            <text
              key={`mem-digit-${storedNonce}-${powerOn ? 1 : 0}`}
              x="594"
              y="212"
              textAnchor="middle"
              className={`memory-big-number ${powerOn && storedNonce > 0 ? 'svg-digit-flip' : ''} ${
                isBlockedHold ? 'hold-gentle-pulse' : ''
              }`}
              fill={powerOn && storedBit === 1 ? '#ffffff' : '#475569'}
            >
              {powerOn ? storedBit : 0}
            </text>

            <text
              x="594"
              y="254"
              textAnchor="middle"
              className="memory-speech-main"
              fill={!powerOn ? '#64748b' : storedBit === 1 ? '#15803d' : '#1e293b'}
            >
              {memoryHeadline}
            </text>
            <text
              x="594"
              y="274"
              textAnchor="middle"
              className="memory-speech-sub"
              fill={!powerOn ? '#64748b' : save === 0 ? '#6d28d9' : '#475569'}
            >
              {memorySubMessage}
            </text>
          </g>

          {/* Travelling Number on Write or Lock Bounce */}
          {powerOn && animationNonce > 0 && lastAnimation !== 'none' && (
            <g key={`action-${animationNonce}`}>
              {lastAnimation === 'blocked' ? (
                <g className="travel-bit-blocked">
                  <circle cx="446" cy="132" r="18" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2.5" />
                  <text x="446" y="139" textAnchor="middle" className="travel-bit-text" fill="#5b21b6">
                    {data}
                  </text>
                  <text x="443" y="108" textAnchor="middle" className="blocked-tag" fill="#6d28d9">
                    Blocked! 🔒
                  </text>
                </g>
              ) : (
                <>
                  <g className="travel-bit-enter">
                    <circle
                      cx="280"
                      cy="68"
                      r="18"
                      fill={lastAnimation === 'store-1' ? '#16a34a' : '#2563eb'}
                      stroke="#ffffff"
                      strokeWidth="2.5"
                    />
                    <text x="280" y="75" textAnchor="middle" className="travel-bit-text" fill="#ffffff">
                      {lastAnimation === 'store-1' ? '1' : '0'}
                    </text>
                  </g>
                  <circle r="10" fill={lastAnimation === 'store-1' ? '#4ade80' : '#60a5fa'} opacity="0.9">
                    <animateMotion begin="0.25s" dur="0.4s" fill="freeze" path={outputWirePath} />
                  </circle>
                </>
              )}
            </g>
          )}

          {/* ==================== OUTPUT — What I Remember ==================== */}
          <g
            className={`enter-output-bulb ${hasHighlight('storedOut') ? 'svg-highlight-spotlight' : ''} ${
              highlights.length > 0 && !hasHighlight('storedOut') ? 'svg-dimmed' : ''
            }`}
          >
            <rect
              x="814"
              y="62"
              width="216"
              height="230"
              rx="24"
              fill={!powerOn ? '#f1f5f9' : storedBit === 1 ? '#f0fdf4' : '#ffffff'}
              stroke={
                !powerOn
                  ? '#cbd5e1'
                  : hasHighlight('storedOut')
                  ? '#7c3aed'
                  : storedBit === 1
                  ? '#16a34a'
                  : '#cbd5e1'
              }
              strokeWidth={powerOn && (storedBit === 1 || hasHighlight('storedOut')) ? 4 : 2.5}
              className="output-card-rect"
            />
            <text x="922" y="92" textAnchor="middle" className="memory-box-title">
              OUTPUT — What I Remember
            </text>

            <circle
              cx="922"
              cy="154"
              r="52"
              fill="url(#bulb-bloom-grad)"
              className={`bulb-bloom ${powerOn && storedBit === 1 ? 'is-on' : 'is-off'}`}
            />

            <g
              stroke="#22c55e"
              strokeWidth="3.5"
              strokeLinecap="round"
              className={`bulb-rays ${powerOn && storedBit === 1 ? 'is-on' : 'is-off'}`}
            >
              <line x1="922" y1="104" x2="922" y2="114" />
              <line x1="879" y1="120" x2="887" y2="128" />
              <line x1="965" y1="120" x2="957" y2="128" />
              <line x1="865" y1="156" x2="876" y2="156" />
              <line x1="979" y1="156" x2="968" y2="156" />
            </g>

            <circle
              cx="922"
              cy="154"
              r="30"
              fill={powerOn && storedBit === 1 ? 'url(#bulb-glass-on)' : 'url(#bulb-glass-off)'}
              stroke={powerOn && storedBit === 1 ? '#16a34a' : '#94a3b8'}
              strokeWidth="3"
              filter={powerOn && storedBit === 1 ? 'url(#simple-bulb-glow)' : undefined}
              className="bulb-glass-circle"
            />
            <path
              d="M 903 141 A 20 20 0 0 1 918 130"
              fill="none"
              stroke="#ffffff"
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity={powerOn && storedBit === 1 ? 0.75 : 0.55}
            />
            <path
              d="M 912 162 L 917 148 L 922 156 L 927 148 L 932 162"
              fill="none"
              stroke={powerOn && storedBit === 1 ? '#fef9c3' : '#94a3b8'}
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="907" y="182" width="30" height="14" rx="4" fill="#64748b" />
            <rect x="911" y="196" width="22" height="6" rx="3" fill="#475569" />

            <rect
              x="858"
              y="214"
              width="128"
              height="56"
              rx="14"
              fill={powerOn && storedBit === 1 ? '#16a34a' : '#e2e8f0'}
              stroke={powerOn && storedBit === 1 ? '#15803d' : '#cbd5e1'}
              strokeWidth="2"
              className="output-pill-rect"
            />
            <text
              key={`out-digit-${storedNonce}-${powerOn ? 1 : 0}`}
              x="922"
              y="252"
              textAnchor="middle"
              className={`output-big-label ${powerOn && storedNonce > 0 ? 'svg-digit-flip' : ''}`}
              fill={powerOn && storedBit === 1 ? '#ffffff' : '#475569'}
            >
              {!powerOn ? '0 (OFF)' : `${storedBit} (${storedBit === 1 ? 'ON' : 'OFF'})`}
            </text>
          </g>

          {/* Realistic Interactive Electrical Switches on the Left */}
          <foreignObject x="12" y="14" width="270" height="352">
            <div className="simple-hw-stack">
              <DataSwitchControl
                value={data}
                powerOn={powerOn}
                disabled={controlsLocked || isPulsing}
                highlightState={getHighlightState(['data'])}
                compact
                onToggle={onToggleData}
              />
              <SaveSwitchControl
                value={save}
                powerOn={powerOn}
                disabled={controlsLocked || isPulsing}
                highlightState={getHighlightState(['save'])}
                compact
                onToggle={onToggleSave}
              />
              <ClockPushButton
                clock={clock}
                risingEdgeCount={risingEdgeCount}
                powerOn={powerOn}
                isPulsing={isPulsing}
                disabled={controlsLocked}
                highlightState={getHighlightState(['clock'])}
                compact
                onPulse={onPulseClock}
              />
            </div>
          </foreignObject>
        </svg>
      </div>

      {/* Animated Live Explanation Banner */}
      <div
        className={`live-explain-box ${isSuccessWrite ? 'is-success-flash' : ''} ${
          !powerOn ? 'is-power-off-banner' : ''
        }`}
        role="status"
        aria-live="polite"
      >
        <span className="live-explain-icon" aria-hidden="true">
          {!powerOn
            ? '⚡'
            : save === 0 && lastAnimation === 'blocked'
            ? '🔒'
            : storedBit === 1
            ? '💡'
            : '🧠'}
        </span>
        <div className="live-explain-content">
          <span className="live-explain-label">What is happening right now</span>
          <p key={eventMessage} className="live-explain-text explain-slide-in">
            {renderHighlightedMessage(eventMessage)}
          </p>
        </div>
      </div>

      {/* Quick One-Click Helper Buttons & Keyboard Shortcut Strip */}
      {!controlsLocked && (
        <div className="quick-actions-row" aria-label="Quick Memory Actions">
          {onSaveOne && (
            <button
              type="button"
              className="btn btn-quick btn-quick--green"
              onClick={onSaveOne}
              disabled={!powerOn || isPulsing}
            >
              ✓ Save 1
            </button>
          )}
          {onSaveZero && (
            <button
              type="button"
              className="btn btn-quick btn-quick--blue"
              onClick={onSaveZero}
              disabled={!powerOn || isPulsing}
            >
              ✓ Save 0
            </button>
          )}
          {onKeepCurrent && (
            <button
              type="button"
              className="btn btn-quick btn-quick--purple"
              onClick={onKeepCurrent}
              disabled={!powerOn || isPulsing}
            >
              🔒 Keep Current Value
            </button>
          )}
          <div className="shortcuts-strip" aria-label="Keyboard shortcuts">
            <span><kbd>D</kbd> DATA</span>
            <span><kbd>S</kbd> SAVE</span>
            <span><kbd>Space</kbd> CLOCK</span>
            <span><kbd>P</kbd> POWER</span>
            <span><kbd>R</kbd> Reset</span>
          </div>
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
