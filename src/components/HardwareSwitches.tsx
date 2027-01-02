import React, { useRef } from 'react';
import type { Bit } from '../simulation/memoryLogic';

function useChangeNonce(value: number): number {
  const prevRef = useRef(value);
  const nonceRef = useRef(0);
  if (prevRef.current !== value) {
    prevRef.current = value;
    nonceRef.current += 1;
  }
  return nonceRef.current;
}

interface PowerSwitchBarProps {
  powerOn: boolean;
  soundEnabled: boolean;
  disabled?: boolean;
  highlighted?: boolean;
  onTogglePower: () => void;
  onToggleSound: () => void;
}

export const PowerSwitchBar: React.FC<PowerSwitchBarProps> = ({
  powerOn,
  soundEnabled,
  disabled = false,
  highlighted = false,
  onTogglePower,
  onToggleSound,
}) => {
  return (
    <div className="sim-topbar">
      <div className="sim-topbar-status">
        <span className={`power-status-dot ${powerOn ? 'is-on' : 'is-off'}`} />
        <span className="sim-topbar-title">
          {powerOn ? 'Hardware Circuit Powered ON' : 'Power OFF — Volatile Memory Cleared'}
        </span>
      </div>

      <div className="sim-topbar-controls">
        <button
          type="button"
          className={`sound-pill-btn ${soundEnabled ? 'is-on' : ''}`}
          onClick={onToggleSound}
          title={soundEnabled ? 'Mute switch click sounds' : 'Enable switch click sounds'}
          aria-pressed={soundEnabled}
        >
          {soundEnabled ? '🔊 Sound ON' : '🔇 Sound OFF'}
        </button>

        <button
          type="button"
          className={`master-power-module ${powerOn ? 'is-on' : 'is-off'} ${
            highlighted ? 'is-highlighted' : ''
          }`}
          onClick={onTogglePower}
          disabled={disabled}
          role="switch"
          aria-checked={powerOn}
          aria-label={`POWER — Turn Circuit ON/OFF, currently ${powerOn ? 'ON' : 'OFF'}`}
          title="Shortcut: P"
        >
          <div className="power-module-text">
            <span className="power-module-code">POWER</span>
            <span className="power-module-sub">Turn Circuit ON/OFF</span>
          </div>
          <div className={`power-rocker-bezel ${powerOn ? 'is-on' : 'is-off'}`} aria-hidden="true">
            <span className="power-rocker-lever">
              <span className="power-lever-grip" />
            </span>
          </div>
          <span className={`power-led-badge ${powerOn ? 'is-on' : 'is-off'}`}>
            {powerOn ? 'ON' : 'OFF'}
          </span>
        </button>
      </div>
    </div>
  );
};

interface DataSwitchProps {
  value: Bit;
  powerOn: boolean;
  disabled: boolean;
  highlightState?: 'highlighted' | 'dimmed' | 'normal';
  compact?: boolean;
  onToggle: () => void;
}

export const DataSwitchControl: React.FC<DataSwitchProps> = ({
  value,
  powerOn,
  disabled,
  highlightState = 'normal',
  compact = false,
  onToggle,
}) => {
  const nonce = useChangeNonce(value);
  const isOn = powerOn && value === 1;

  return (
    <button
      type="button"
      className={`hw-module hw-module--data ${isOn ? 'is-on' : 'is-off'} ${
        !powerOn ? 'is-unpowered' : ''
      } ${highlightState === 'highlighted' ? 'is-highlighted' : ''} ${
        highlightState === 'dimmed' ? 'is-dimmed' : ''
      } ${compact ? 'is-compact' : ''}`}
      onClick={onToggle}
      disabled={disabled || !powerOn}
      role="switch"
      aria-checked={value === 1}
      aria-label={`DATA — Choose 0 or 1, currently ${value}`}
      title="Shortcut: D"
    >
      <div className="hw-module-head">
        <div>
          <span className="hw-code-tag hw-code-tag--data">DATA</span>
          <span className="hw-friendly-label">Choose 0 or 1</span>
        </div>
        <span className={`hw-bit-readout ${isOn ? 'is-on' : ''}`}>
          <span key={`d-val-${nonce}`} className={nonce > 0 ? 'bit-roll' : ''}>
            {value}
          </span>
        </span>
      </div>

      <div className="hw-switch-row">
        <div className={`metal-toggle-housing ${isOn ? 'is-on' : 'is-off'}`} aria-hidden="true">
          <span className="toggle-end-lbl">OFF</span>
          <span className="metal-toggle-slot">
            <span className="metal-toggle-knob" />
          </span>
          <span className="toggle-end-lbl">ON</span>
        </div>
        <span className={`hw-status-led ${isOn ? 'is-green' : ''}`} aria-hidden="true" />
      </div>

      <span className="hw-desc-line">Choose the number you want to store.</span>
    </button>
  );
};

interface SaveSwitchProps {
  value: Bit;
  powerOn: boolean;
  disabled: boolean;
  highlightState?: 'highlighted' | 'dimmed' | 'normal';
  compact?: boolean;
  onToggle: () => void;
}

export const SaveSwitchControl: React.FC<SaveSwitchProps> = ({
  value,
  powerOn,
  disabled,
  highlightState = 'normal',
  compact = false,
  onToggle,
}) => {
  const nonce = useChangeNonce(value);
  const isOn = powerOn && value === 1;

  return (
    <button
      type="button"
      className={`hw-module hw-module--save ${isOn ? 'is-on' : 'is-off'} ${
        !powerOn ? 'is-unpowered' : ''
      } ${highlightState === 'highlighted' ? 'is-highlighted' : ''} ${
        highlightState === 'dimmed' ? 'is-dimmed' : ''
      } ${compact ? 'is-compact' : ''}`}
      onClick={onToggle}
      disabled={disabled || !powerOn}
      role="switch"
      aria-checked={value === 1}
      aria-label={`SAVE — Save or Remember, currently SAVE = ${value}`}
      title="Shortcut: S"
    >
      <div className="hw-module-head">
        <div>
          <span className="hw-code-tag hw-code-tag--save">SAVE</span>
          <span className="hw-friendly-label">Save or Remember</span>
        </div>
        <span className={`hw-save-pill ${isOn ? 'is-on' : ''}`}>
          SAVE ={' '}
          <span key={`s-val-${nonce}`} className={nonce > 0 ? 'bit-roll' : ''}>
            {value}
          </span>
        </span>
      </div>

      <div className="hw-switch-row">
        <div
          className={`metal-toggle-housing metal-toggle-housing--save ${isOn ? 'is-on' : 'is-off'}`}
          aria-hidden="true"
        >
          <span className="toggle-end-lbl">OFF</span>
          <span className="metal-toggle-slot">
            <span className="metal-toggle-knob" />
          </span>
          <span className="toggle-end-lbl">ON</span>
        </div>

        {/* Animated Padlock Icon */}
        <svg className="hw-padlock-svg" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M7 11V7.5a5 5 0 0 1 10 0V11"
            fill="none"
            stroke={isOn ? '#16a34a' : '#7c3aed'}
            strokeWidth="2.3"
            strokeLinecap="round"
            className={`padlock-shackle-ui ${isOn ? 'is-open' : 'is-closed'}`}
          />
          <rect
            x="4"
            y="10.5"
            width="16"
            height="11"
            rx="3"
            fill={isOn ? '#16a34a' : '#7c3aed'}
          />
          <circle cx="12" cy="16" r="1.7" fill="#ffffff" />
        </svg>
      </div>

      <span className="hw-desc-line">
        {isOn ? 'Ready to save new information.' : 'Keeping the previous information.'}
      </span>
    </button>
  );
};

interface ClockPushButtonProps {
  clock: Bit;
  risingEdgeCount: number;
  powerOn: boolean;
  isPulsing: boolean;
  disabled: boolean;
  highlightState?: 'highlighted' | 'dimmed' | 'normal';
  compact?: boolean;
  onPulse: () => void;
}

export const ClockPushButton: React.FC<ClockPushButtonProps> = ({
  clock,
  risingEdgeCount,
  powerOn,
  isPulsing,
  disabled,
  highlightState = 'normal',
  compact = false,
  onPulse,
}) => {
  const activeHigh = powerOn && (clock === 1 || isPulsing);

  return (
    <button
      type="button"
      className={`hw-module hw-module--clock ${activeHigh ? 'is-pressed' : ''} ${
        !powerOn ? 'is-unpowered' : ''
      } ${highlightState === 'highlighted' ? 'is-highlighted' : ''} ${
        highlightState === 'dimmed' ? 'is-dimmed' : ''
      } ${compact ? 'is-compact' : ''}`}
      onClick={onPulse}
      disabled={disabled || isPulsing || !powerOn}
      aria-label="CLOCK — Update Memory, Press to update memory"
      title="Shortcut: Space"
    >
      {risingEdgeCount > 0 && powerOn && (
        <span key={`clk-rip-${risingEdgeCount}`} className="clock-btn-ripple" />
      )}

      <div className="hw-module-head">
        <div>
          <span className="hw-code-tag hw-code-tag--clock">CLOCK</span>
          <span className="hw-friendly-label">Update Memory</span>
        </div>
        <span className={`hw-clock-badge ${activeHigh ? 'is-active' : ''}`}>
          {activeHigh ? 'PULSE 1' : 'CLK 0'}
        </span>
      </div>

      <div className="hw-push-row">
        <div className={`push-btn-ring ${activeHigh ? 'is-pressed' : ''}`} aria-hidden="true">
          <span className="push-btn-cap">
            <span className="push-btn-icon">{activeHigh ? '⚡' : '▶'}</span>
          </span>
        </div>
        <span className="push-btn-caption">{activeHigh ? 'Pulsing!' : 'PRESS'}</span>
      </div>

      <span className="hw-desc-line">Press to update memory.</span>
    </button>
  );
};
