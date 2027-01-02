import React, { useRef } from 'react';
import type { SimulatorState } from '../simulation/memoryLogic';
import {
  ClockPushButton,
  DataSwitchControl,
  SaveSwitchControl,
} from './HardwareSwitches';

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
    powerOn,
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
    powerOn && animationNonce > 0 && (lastAnimation === 'store-1' || lastAnimation === 'store-0');

  return (
    <section className="panel controls-panel enter-card-sub" aria-label="Simulator Controls and Live Values">
      <div className="controls-hardware-grid">
        <DataSwitchControl
          value={data}
          powerOn={powerOn}
          disabled={disabled || isPulsing}
          onToggle={onToggleData}
        />

        <SaveSwitchControl
          value={save}
          powerOn={powerOn}
          disabled={disabled || isPulsing}
          onToggle={onToggleSave}
        />

        <ClockPushButton
          clock={clock}
          risingEdgeCount={risingEdgeCount}
          powerOn={powerOn}
          isPulsing={isPulsing}
          disabled={disabled}
          onPulse={onPulseClock}
        />

        <div className="eng-utility-stack">
          <button
            type="button"
            className={`ctrl-btn ctrl-btn--clock ${clock === 1 ? 'is-high' : ''}`}
            onClick={onToggleClock}
            disabled={disabled || isPulsing || !powerOn}
          >
            <div className="ctrl-top-row">
              <span className="ctrl-label">CLOCK Level</span>
              <span className={`hw-clock-led ${powerOn && clock === 1 ? 'is-active' : ''}`} aria-hidden="true" />
            </div>
            <span className="ctrl-state">
              <span key={`c-clk-${clockNonce}`} className={clockNonce > 0 ? 'bit-roll' : ''}>
                {clock === 1 ? '1 (HIGH)' : '0 (LOW)'}
              </span>
            </span>
            <span className="ctrl-hint">Manual 0 / 1 edge test</span>
          </button>

          <button
            type="button"
            className="ctrl-btn ctrl-btn--reset"
            onClick={onReset}
            disabled={disabled}
            title="Shortcut: R"
          >
            <span className="ctrl-label">Reset Simulation</span>
            <span className="ctrl-state">↺ Reset</span>
            <span className="ctrl-hint">Restore initial 0 state</span>
          </button>
        </div>
      </div>

      <div className="readout-strip" aria-label="Current Signal Values">
        <div className="readout-pill readout-pill--data">
          <span className="readout-name">DATA</span>
          <span
            key={`ro-d-${dataNonce}`}
            className={`readout-val ${powerOn && data === 1 ? 'val-one' : 'val-zero'} ${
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
            className={`readout-val ${powerOn && save === 1 ? 'val-one' : 'val-zero'} ${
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
            className={`readout-val ${powerOn && clock === 1 ? 'val-one' : 'val-zero'} ${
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
            className={`readout-val ${powerOn && muxOutput === 1 ? 'val-one' : 'val-zero'} ${
              muxNonce > 0 ? 'bit-roll bit-flash' : ''
            }`}
          >
            {powerOn ? muxOutput : 0}
          </span>
        </div>
        <div className={`readout-pill readout-pill--stored ${powerOn && storedBit === 1 ? 'is-one' : ''}`}>
          <span className="readout-name">STORED OUT</span>
          <span
            key={`ro-q-${storedNonce}`}
            className={`readout-val ${powerOn && storedBit === 1 ? 'val-one' : 'val-zero'} ${
              storedNonce > 0 ? 'bit-roll bit-flash' : ''
            }`}
          >
            {powerOn ? storedBit : 0}
          </span>
        </div>
      </div>

      <div
        className={`event-banner ${isSuccessWrite ? 'is-success-flash' : ''} ${
          !powerOn ? 'is-power-off-banner' : ''
        }`}
        role="status"
        aria-live="polite"
      >
        <span className="event-tag">Latest Action</span>
        <span key={eventMessage} className="event-text explain-slide-in">
          {eventMessage}
        </span>
      </div>

      <div className="shortcuts-strip shortcuts-strip--eng" aria-label="Keyboard shortcuts">
        <span><kbd>D</kbd> Toggle DATA</span>
        <span><kbd>S</kbd> Toggle SAVE</span>
        <span><kbd>Space</kbd> Pulse CLOCK</span>
        <span><kbd>P</kbd> Toggle POWER</span>
        <span><kbd>R</kbd> Reset</span>
      </div>
    </section>
  );
};
