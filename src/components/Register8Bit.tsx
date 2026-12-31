import React, { useState } from 'react';
import {
  bitsToBinaryString,
  bitsToByte,
  byteToHex,
  byteToPrintableAscii,
  type RegisterState,
} from '../simulation/registerEngine';

interface Register8BitProps {
  state: RegisterState;
  onToggleDataBit: (bitIndex: number) => void;
  onSetDataByte: (value: number) => void;
  onToggleSave: () => void;
  onPulseClock: () => void;
  onSaveByte: () => void;
  onHoldByte: () => void;
  onClearRegister: () => void;
  onRandomInput: () => void;
  onSetAllBits: () => void;
  onToggleAllBits: () => void;
}

const BIT_INDICES = [7, 6, 5, 4, 3, 2, 1, 0];

export const Register8Bit: React.FC<Register8BitProps> = ({
  state,
  onToggleDataBit,
  onSetDataByte,
  onToggleSave,
  onPulseClock,
  onSaveByte,
  onHoldByte,
  onClearRegister,
  onRandomInput,
  onSetAllBits,
  onToggleAllBits,
}) => {
  const [asciiInput, setAsciiInput] = useState('A');
  const [decimalInput, setDecimalInput] = useState('65');
  const [inspectedCell, setInspectedCell] = useState<number | null>(null);

  const storedDecimal = bitsToByte(state.storedBits);
  const storedBinary = bitsToBinaryString(state.storedBits);
  const storedHex = byteToHex(storedDecimal);
  const storedAscii = byteToPrintableAscii(storedDecimal);

  const inputDecimal = bitsToByte(state.dataBits);
  const inputBinary = bitsToBinaryString(state.dataBits);

  const handleApplyAscii = () => {
    const ch = asciiInput.trim().slice(0, 1);
    if (!ch) return;
    const code = ch.charCodeAt(0);
    if (code >= 0 && code <= 255) {
      onSetDataByte(code);
      setDecimalInput(String(code));
    }
  };

  const handleApplyDecimal = () => {
    const num = Number(decimalInput);
    if (Number.isNaN(num)) return;
    const clamped = Math.max(0, Math.min(255, Math.floor(num)));
    setDecimalInput(String(clamped));
    onSetDataByte(clamped);
  };

  return (
    <section className="panel register-panel" aria-label="Eight-Bit Memory Register">
      <div className="panel-heading">
        <div>
          <span className="course-pill">From One Bit to One Byte</span>
          <h2>8-Bit Memory Register (8 × 1-Bit Cells)</h2>
          <p className="panel-subtitle">
            Eight individual one-bit memory cells working together create an eight-bit register.
          </p>
        </div>

        <div className="reg-shared-controls">
          <button
            type="button"
            className={`btn btn-sm ${state.save === 1 ? 'btn-demo' : 'btn-teach'}`}
            onClick={onToggleSave}
          >
            Shared SAVE: {state.save} ({state.save === 1 ? 'Write' : 'Hold'})
          </button>
          <button type="button" className="btn btn-sm btn-primary" onClick={onPulseClock}>
            ⚡ Shared CLOCK (0→1→0)
          </button>
        </div>
      </div>

      {/* Quick Byte Actions + ASCII / Decimal Converter */}
      <div className="reg-toolbar">
        <div className="reg-action-buttons">
          <button type="button" className="btn btn-sm btn-demo" onClick={onSaveByte}>
            Save Byte
          </button>
          <button type="button" className="btn btn-sm btn-teach" onClick={onHoldByte}>
            Hold Byte
          </button>
          <button type="button" className="btn btn-sm btn-secondary" onClick={onClearRegister}>
            Clear Register
          </button>
          <button type="button" className="btn btn-sm btn-outline" onClick={onRandomInput}>
            Random Input
          </button>
          <button type="button" className="btn btn-sm btn-outline" onClick={onSetAllBits}>
            Set All Bits
          </button>
          <button type="button" className="btn btn-sm btn-outline" onClick={onToggleAllBits}>
            Toggle All Bits
          </button>
        </div>

        <div className="reg-converters">
          <div className="converter-group">
            <label>
              <span>ASCII Char:</span>
              <input
                type="text"
                maxLength={1}
                value={asciiInput}
                onChange={(e) => setAsciiInput(e.target.value)}
                className="mini-input mini-input--char"
                aria-label="Enter single ASCII character"
              />
            </label>
            <button type="button" className="btn btn-sm btn-secondary" onClick={handleApplyAscii}>
              Load Char → Binary
            </button>
          </div>

          <div className="converter-group">
            <label>
              <span>Decimal (0–255):</span>
              <input
                type="number"
                min={0}
                max={255}
                value={decimalInput}
                onChange={(e) => setDecimalInput(e.target.value)}
                className="mini-input mini-input--num"
                aria-label="Enter decimal number 0 to 255"
              />
            </label>
            <button type="button" className="btn btn-sm btn-secondary" onClick={handleApplyDecimal}>
              Load Dec
            </button>
          </div>
        </div>
      </div>

      {/* 8 Input Switches D7..D0 */}
      <div className="reg-section-block">
        <div className="reg-row-header">
          <span>Input Switches (D7 … D0)</span>
          <code>Input Binary: {inputBinary} (Dec {inputDecimal})</code>
        </div>
        <div className="eight-bit-grid">
          {BIT_INDICES.map((bitIdx) => {
            const val = state.dataBits[bitIdx];
            return (
              <button
                key={`d-${bitIdx}`}
                type="button"
                className={`bit-switch-tile ${val === 1 ? 'is-one' : ''}`}
                onClick={() => onToggleDataBit(bitIdx)}
              >
                <span className="bit-tile-label">D{bitIdx}</span>
                <span className="bit-tile-val">{val}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated parallel signal bus arrow */}
      <div className="reg-bus-indicator">
        <span>
          {state.save === 1
            ? '⬇ Shared SAVE = 1: All 8 bits flow into cells on rising CLOCK'
            : '🔒 Shared SAVE = 0: Feedback holds all 8 stored bits'}
        </span>
      </div>

      {/* 8 Stored Output Cells Q7..Q0 */}
      <div className="reg-section-block">
        <div className="reg-row-header">
          <span>Stored Memory Cells (Q7 … Q0) — Click any cell to inspect its 1-bit circuit</span>
          <span>Pulses: {state.clockCount} | Writes: {state.writeCount}</span>
        </div>
        <div className="eight-bit-grid" key={state.pulseNonce}>
          {BIT_INDICES.map((bitIdx) => {
            const qVal = state.storedBits[bitIdx];
            const dVal = state.dataBits[bitIdx];
            return (
              <button
                key={`q-${bitIdx}`}
                type="button"
                className={`bit-cell-tile ${qVal === 1 ? 'is-one' : ''} ${
                  state.pulseNonce > 0 && state.save === 1 ? 'cell-write-pulse' : ''
                } ${inspectedCell === bitIdx ? 'is-inspected' : ''}`}
                onClick={() => setInspectedCell(inspectedCell === bitIdx ? null : bitIdx)}
              >
                <span className="bit-tile-label">Q{bitIdx}</span>
                <span className="bit-tile-val">{qVal}</span>
                <span className="bit-tile-sub">MUX→D={state.muxBits[bitIdx]} (in {dVal})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Clicked Cell Internal 1-Bit Inspector */}
      {inspectedCell !== null && (
        <div className="cell-mini-inspector">
          <div className="panel-heading" style={{ marginBottom: 8 }}>
            <strong>
              Internal 1-Bit Circuit for Cell #{inspectedCell} (D{inspectedCell} → Q{inspectedCell})
            </strong>
            <button
              type="button"
              className="btn btn-sm btn-outline"
              onClick={() => setInspectedCell(null)}
            >
              Close
            </button>
          </div>
          <p className="panel-subtitle">
            MUX Inputs: I1 (D{inspectedCell}) = <strong>{state.dataBits[inspectedCell]}</strong>, I0 (Feedback Q{inspectedCell}) ={' '}
            <strong>{state.storedBits[inspectedCell]}</strong>, SEL (Shared SAVE) ={' '}
            <strong>{state.save}</strong> → D = <strong>{state.muxBits[inspectedCell]}</strong> → Flip-Flop Q{inspectedCell} ={' '}
            <strong>{state.storedBits[inspectedCell]}</strong>.
          </p>
        </div>
      )}

      {/* Multi-Format Readout (Binary, Decimal, Hex, ASCII) */}
      <div className="byte-readouts-grid">
        <div className="byte-stat-card">
          <span>Binary</span>
          <code>{storedBinary}</code>
        </div>
        <div className="byte-stat-card">
          <span>Decimal</span>
          <strong>{storedDecimal}</strong>
        </div>
        <div className="byte-stat-card">
          <span>Hexadecimal</span>
          <code>{storedHex}</code>
        </div>
        <div className="byte-stat-card byte-stat-card--ascii">
          <span>ASCII Character</span>
          <strong>{storedAscii}</strong>
        </div>
      </div>

      <div className="event-banner" style={{ marginTop: 12 }}>
        <span className="event-tag">Register Status</span>
        <span className="event-text">{state.lastAction}</span>
      </div>
    </section>
  );
};
