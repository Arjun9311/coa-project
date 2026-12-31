import React from 'react';
import type { ClockSpeedHz, SimulatorState } from '../simulation/memoryEngine';

interface ControlPanelProps {
  state: SimulatorState;
  disabled: boolean;
  isPulsing: boolean;
  autoClockRunning: boolean;
  simPaused: boolean;
  clockSpeedHz: ClockSpeedHz;
  onToggleData: () => void;
  onToggleSave: () => void;
  onToggleClock: () => void;
  onPulseClock: () => void;
  onSingleStep: () => void;
  onToggleAutoClock: () => void;
  onChangeClockSpeed: (hz: ClockSpeedHz) => void;
  onTogglePauseSim: () => void;
  onReplayLast: () => void;
  onReset: () => void;
  onStartFollowBit: () => void;
}

const SPEED_OPTIONS: ClockSpeedHz[] = [0.25, 0.5, 1, 2, 5];

export const ControlPanel: React.FC<ControlPanelProps> = ({
  state,
  disabled,
  isPulsing,
  autoClockRunning,
  simPaused,
  clockSpeedHz,
  onToggleData,
  onToggleSave,
  onToggleClock,
  onPulseClock,
  onSingleStep,
  onToggleAutoClock,
  onChangeClockSpeed,
  onTogglePauseSim,
  onReplayLast,
  onReset,
  onStartFollowBit,
}) => {
  const { data, save, clock, muxOutput, storedBit, eventMessage } = state;
  const manualClockLocked = disabled || isPulsing || autoClockRunning || simPaused;

  return (
    <section className="panel controls-panel" aria-label="Digital Logic Engine Controls">
      <div className="controls-grid">
        <button
          type="button"
          className={`ctrl-btn ctrl-btn--data ${data === 1 ? 'is-high' : ''}`}
          onClick={onToggleData}
          disabled={disabled || simPaused}
        >
          <span className="ctrl-label">DATA Input</span>
          <span className="ctrl-state">{data}</span>
          <span className="ctrl-hint">Toggle 0 / 1</span>
        </button>

        <button
          type="button"
          className={`ctrl-btn ctrl-btn--save ${save === 1 ? 'is-high' : ''}`}
          onClick={onToggleSave}
          disabled={disabled || simPaused}
        >
          <span className="ctrl-label">SAVE Control</span>
          <span className="ctrl-state">{save === 1 ? '1 (Write)' : '0 (Hold)'}</span>
          <span className="ctrl-hint">{save === 1 ? 'Selects DATA (I1)' : 'Feedback (I0)'}</span>
        </button>

        <button
          type="button"
          className={`ctrl-btn ctrl-btn--clock ${clock === 1 ? 'is-high' : ''}`}
          onClick={onToggleClock}
          disabled={manualClockLocked}
        >
          <span className="ctrl-label">Manual CLOCK</span>
          <span className="ctrl-state">{clock === 1 ? '1 (HIGH)' : '0 (LOW)'}</span>
          <span className="ctrl-hint">0 → 1 rising edge</span>
        </button>

        <button
          type="button"
          className="ctrl-btn ctrl-btn--pulse"
          onClick={onPulseClock}
          disabled={manualClockLocked}
        >
          <span className="ctrl-label">Pulse Clock</span>
          <span className="ctrl-state">0 → 1 → 0</span>
          <span className="ctrl-hint">One full clock cycle</span>
        </button>

        <button
          type="button"
          className={`ctrl-btn ${autoClockRunning ? 'ctrl-btn--clock is-high' : 'ctrl-btn--auto'}`}
          onClick={onToggleAutoClock}
          disabled={disabled || simPaused}
        >
          <span className="ctrl-label">Automatic Clock</span>
          <span className="ctrl-state">{autoClockRunning ? '⏹ Stop Auto' : '▶ Start Auto'}</span>
          <span className="ctrl-hint">Running at {clockSpeedHz} Hz</span>
        </button>
      </div>

      {/* Advanced Clock & Engine Execution Toolbar */}
      <div className="engine-toolbar">
        <div className="speed-pills" role="group" aria-label="Clock speed selector">
          <span className="engine-toolbar-label">Clock Speed:</span>
          {SPEED_OPTIONS.map((hz) => (
            <button
              key={hz}
              type="button"
              className={`btn btn-sm ${clockSpeedHz === hz ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => onChangeClockSpeed(hz)}
            >
              {hz} Hz
            </button>
          ))}
        </div>

        <div className="engine-step-actions">
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={onSingleStep}
            disabled={manualClockLocked}
          >
            ⏭ Single Step
          </button>
          <button type="button" className="btn btn-sm btn-secondary" onClick={onTogglePauseSim}>
            {simPaused ? '▶ Resume Sim' : '⏸ Pause Sim'}
          </button>
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={onReplayLast}
            disabled={disabled || autoClockRunning || simPaused}
          >
            ⟲ Replay Last
          </button>
          <button
            type="button"
            className="btn btn-sm btn-teach"
            onClick={onStartFollowBit}
            disabled={disabled}
          >
            ✨ Follow the Bit
          </button>
          <button type="button" className="btn btn-sm btn-outline" onClick={onReset}>
            ↺ Reset
          </button>
        </div>
      </div>

      <div className="readout-strip" aria-label="Current Signal Values">
        <div className="readout-pill readout-pill--data">
          <span className="readout-name">DATA</span>
          <span className={`readout-val ${data === 1 ? 'val-one' : 'val-zero'}`}>{data}</span>
        </div>
        <div className="readout-pill readout-pill--data">
          <span className="readout-name">SAVE</span>
          <span className={`readout-val ${save === 1 ? 'val-one' : 'val-zero'}`}>{save}</span>
        </div>
        <div className="readout-pill readout-pill--clock">
          <span className="readout-name">CLOCK</span>
          <span className={`readout-val ${clock === 1 ? 'val-one' : 'val-zero'}`}>{clock}</span>
        </div>
        <div className="readout-pill">
          <span className="readout-name">MUX OUTPUT</span>
          <span className={`readout-val ${muxOutput === 1 ? 'val-one' : 'val-zero'}`}>{muxOutput}</span>
        </div>
        <div className={`readout-pill readout-pill--stored ${storedBit === 1 ? 'is-one' : ''}`}>
          <span className="readout-name">STORED Q</span>
          <span className={`readout-val ${storedBit === 1 ? 'val-one' : 'val-zero'}`}>{storedBit}</span>
        </div>
      </div>

      <div className="event-banner" role="status" aria-live="polite">
        <span className="event-tag">Engine Status</span>
        <span className="event-text">{simPaused ? 'Simulation Paused — resume to continue.' : eventMessage}</span>
      </div>
    </section>
  );
};
