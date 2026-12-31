import React, { useRef } from 'react';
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

function useChangeNonce(value: number): number {
  const prevRef = useRef(value);
  const nonceRef = useRef(0);
  if (prevRef.current !== value) {
    prevRef.current = value;
    nonceRef.current += 1;
  }
  return nonceRef.current;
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
  const {
    data,
    save,
    clock,
    muxOutput,
    storedBit,
    eventMessage,
    risingEdgeCount,
    animationNonce,
    lastAnimation,
  } = state;

  const dataNonce = useChangeNonce(data);
  const saveNonce = useChangeNonce(save);
  const clockNonce = useChangeNonce(clock);
  const muxNonce = useChangeNonce(muxOutput);
  const storedNonce = useChangeNonce(storedBit);

  const isSuccessWrite =
    animationNonce > 0 && (lastAnimation === 'store-1' || lastAnimation === 'store-0');

  return (
    <section className="panel controls-panel enter-card-sub" aria-label="Simulator Controls and Live Values">
      <div className="controls-grid">
        <button
          type="button"
          className={`ctrl-btn ctrl-btn--data ${data === 1 ? 'is-high' : ''}`}
          onClick={onToggleData}
          disabled={disabled}
        >
          <div className="ctrl-top-row">
            <span className="ctrl-label">DATA</span>
            <span className={`hw-toggle-track ${data === 1 ? 'is-on' : ''}`} aria-hidden="true">
              <span className="hw-toggle-thumb" />
            </span>
          </div>
          <span className="ctrl-state">
            <span key={`c-d-${dataNonce}`} className={dataNonce > 0 ? 'bit-roll' : ''}>
              {data}
            </span>
          </span>
          <span className="ctrl-hint">Click to toggle 0 / 1</span>
        </button>

        <button
          type="button"
          className={`ctrl-btn ctrl-btn--save ${save === 1 ? 'is-high' : ''}`}
          onClick={onToggleSave}
          disabled={disabled}
        >
          <div className="ctrl-top-row">
            <span className="ctrl-label">SAVE</span>
            <span
              className={`hw-toggle-track hw-toggle-track--purple ${save === 1 ? 'is-on' : ''}`}
              aria-hidden="true"
            >
              <span className="hw-toggle-thumb" />
            </span>
          </div>
          <span className="ctrl-state">
            <span key={`c-s-${saveNonce}`} className={saveNonce > 0 ? 'bit-roll' : ''}>
              {save === 1 ? '1 (Save)' : '0 (Hold)'}
            </span>
          </span>
          <span className="ctrl-hint">{save === 1 ? 'Selects DATA (I1)' : 'Holds stored bit (I0)'}</span>
        </button>

        <button
          type="button"
          className={`ctrl-btn ctrl-btn--clock ${clock === 1 ? 'is-high' : ''}`}
          onClick={onToggleClock}
          disabled={disabled}
        >
          <div className="ctrl-top-row">
            <span className="ctrl-label">CLOCK</span>
            <span className={`hw-clock-led ${clock === 1 ? 'is-active' : ''}`} aria-hidden="true" />
          </div>
          <span className="ctrl-state">
            <span key={`c-clk-${clockNonce}`} className={clockNonce > 0 ? 'bit-roll' : ''}>
              {clock === 1 ? '1 (HIGH)' : '0 (LOW)'}
            </span>
          </span>
          <span className="ctrl-hint">Manual 0 / 1 toggle</span>
        </button>

        <button
          type="button"
          className={`ctrl-btn ctrl-btn--pulse ${isPulsing ? 'is-pulsing' : ''}`}
          onClick={onPulseClock}
          disabled={disabled || isPulsing}
        >
          {risingEdgeCount > 0 && (
            <span key={`cp-ripple-${risingEdgeCount}`} className="clock-btn-ripple" />
          )}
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
          <span
            key={`ro-d-${dataNonce}`}
            className={`readout-val ${data === 1 ? 'val-one' : 'val-zero'} ${
              dataNonce > 0 ? 'bit-roll bit-flash' : ''
            }`}
          >
            {data}
          </span>
        </div>
        <div className="readout-pill readout-pill--data">
          <span className="readout-name">SAVE</span>
          <span
            key={`ro-s-${saveNonce}`}
            className={`readout-val ${save === 1 ? 'val-one' : 'val-zero'} ${
              saveNonce > 0 ? 'bit-roll bit-flash' : ''
            }`}
          >
            {save}
          </span>
        </div>
        <div className="readout-pill readout-pill--clock">
          <span className="readout-name">CLOCK</span>
          <span
            key={`ro-c-${clockNonce}`}
            className={`readout-val ${clock === 1 ? 'val-one' : 'val-zero'} ${
              clockNonce > 0 ? 'bit-roll' : ''
            }`}
          >
            {clock}
          </span>
        </div>
        <div className="readout-pill">
          <span className="readout-name">MUX OUTPUT</span>
          <span
            key={`ro-m-${muxNonce}`}
            className={`readout-val ${muxOutput === 1 ? 'val-one' : 'val-zero'} ${
              muxNonce > 0 ? 'bit-roll bit-flash' : ''
            }`}
          >
            {muxOutput}
          </span>
        </div>
        <div className={`readout-pill readout-pill--stored ${storedBit === 1 ? 'is-one' : ''}`}>
          <span className="readout-name">STORED OUT</span>
          <span
            key={`ro-q-${storedNonce}`}
            className={`readout-val ${storedBit === 1 ? 'val-one' : 'val-zero'} ${
              storedNonce > 0 ? 'bit-roll bit-flash' : ''
            }`}
          >
            {storedBit}
          </span>
        </div>
      </div>

      <div
        className={`event-banner ${isSuccessWrite ? 'is-success-flash' : ''}`}
        role="status"
        aria-live="polite"
      >
        <span className="event-tag">Latest Action</span>
        <span key={eventMessage} className="event-text explain-slide-in">
          {eventMessage}
        </span>
      </div>
    </section>
  );
};
