import React from 'react';
import type { SimulatorState } from '../simulation/memoryLogic';

interface ControlPanelProps {
  state: SimulatorState;
  disabled: boolean;
  isPulsing: boolean;
  onToggleData: () => void;
  onToggleSave: () => void;
  onToggleClock: () => void;
  onPulseClock: () => void;
  onReset: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  state,
  disabled,
  isPulsing,
  onToggleData,
  onToggleSave,
  onToggleClock,
  onPulseClock,
  onReset,
}) => {
  const { data, save, clock, muxOutput, storedBit, eventMessage } = state;

  return (
    <section className="panel controls-panel" aria-label="Simulator Controls and Live Values">
      <div className="controls-grid">
        <button
          type="button"
          className={`ctrl-btn ctrl-btn--data ${data === 1 ? 'is-high' : ''}`}
          onClick={onToggleData}
          disabled={disabled}
        >
          <span className="ctrl-label">DATA</span>
          <span className="ctrl-state">{data}</span>
          <span className="ctrl-hint">Click to toggle 0 / 1</span>
        </button>

        <button
          type="button"
          className={`ctrl-btn ctrl-btn--save ${save === 1 ? 'is-high' : ''}`}
          onClick={onToggleSave}
          disabled={disabled}
        >
          <span className="ctrl-label">SAVE</span>
          <span className="ctrl-state">{save === 1 ? '1 (Save)' : '0 (Hold)'}</span>
          <span className="ctrl-hint">{save === 1 ? 'Selects DATA (I1)' : 'Holds stored bit (I0)'}</span>
        </button>

        <button
          type="button"
          className={`ctrl-btn ctrl-btn--clock ${clock === 1 ? 'is-high' : ''}`}
          onClick={onToggleClock}
          disabled={disabled}
        >
          <span className="ctrl-label">CLOCK</span>
          <span className="ctrl-state">{clock === 1 ? '1 (HIGH)' : '0 (LOW)'}</span>
          <span className="ctrl-hint">Manual 0 / 1 toggle</span>
        </button>

        <button
          type="button"
          className="ctrl-btn ctrl-btn--pulse"
          onClick={onPulseClock}
          disabled={disabled || isPulsing}
        >
          <span className="ctrl-label">Pulse Clock</span>
          <span className="ctrl-state">0 → 1 → 0</span>
          <span className="ctrl-hint">Triggers one rising edge</span>
        </button>

        <button
          type="button"
          className="ctrl-btn ctrl-btn--reset"
          onClick={onReset}
          disabled={disabled}
        >
          <span className="ctrl-label">Reset Simulation</span>
          <span className="ctrl-state">↺ Reset</span>
          <span className="ctrl-hint">Restore initial 0 state</span>
        </button>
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
          <span className="readout-name">STORED OUT</span>
          <span className={`readout-val ${storedBit === 1 ? 'val-one' : 'val-zero'}`}>{storedBit}</span>
        </div>
      </div>

      <div className="event-banner" role="status" aria-live="polite">
        <span className="event-tag">Latest Action</span>
        <span className="event-text">{eventMessage}</span>
      </div>
    </section>
  );
};
