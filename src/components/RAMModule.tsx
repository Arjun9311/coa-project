import React, { useEffect, useRef, useState } from 'react';
import { type Bit } from '../simulation/memoryEngine';
import {
  bitsToBinaryString,
  bitsToByte,
  byteToHex,
  byteToPrintableAscii,
} from '../simulation/registerEngine';
import {
  addressToBinary,
  computeRamStats,
  type RamAddress,
  type RamState,
} from '../simulation/ramEngine';

interface RAMModuleProps {
  state: RamState;
  onSetAddressBits: (a1: Bit, a0: Bit) => void;
  onSelectAddress: (addr: RamAddress) => void;
  onToggleDataBit: (bitIndex: number) => void;
  onSetDataByte: (val: number) => void;
  onToggleWriteEnable: () => void;
  onToggleReadEnable: () => void;
  onPulseClock: () => void;
  onWriteStepForName: (addr: RamAddress, byteVal: number) => void;
  onReadStepForName: (addr: RamAddress) => void;
  onResetRam: () => void;
}

const BIT_INDICES = [7, 6, 5, 4, 3, 2, 1, 0];

export const RAMModule: React.FC<RAMModuleProps> = ({
  state,
  onSetAddressBits,
  onSelectAddress,
  onToggleDataBit,
  onSetDataByte,
  onToggleWriteEnable,
  onToggleReadEnable,
  onPulseClock,
  onWriteStepForName,
  onReadStepForName,
  onResetRam,
}) => {
  const [nameInput, setNameInput] = useState('NIAT');
  const [decInput, setDecInput] = useState('78');
  const [nameRunning, setNameRunning] = useState(false);
  const [namePhaseText, setNamePhaseText] = useState(
    'Enter up to 4 characters (e.g. NIAT) and click Store My Name.'
  );
  const [readBackChars, setReadBackChars] = useState<string[]>([]);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const clearNameTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setNameRunning(false);
  };

  const sanitizedName = nameInput
    .replace(/[^\x20-\x7E]/g, '')
    .slice(0, 4);

  const handleStoreMyName = () => {
    if (!sanitizedName) return;
    clearNameTimers();
    setNameRunning(true);
    setReadBackChars([]);

    const chars = sanitizedName.split('');
    chars.forEach((ch, idx) => {
      const t = window.setTimeout(() => {
        const code = ch.charCodeAt(0);
        onWriteStepForName(idx as RamAddress, code);
        setNamePhaseText(
          `Writing "${ch}" (${code.toString(2).padStart(8, '0')}) into Address ${addressToBinary(
            idx as RamAddress
          )} on rising CLOCK edge...`
        );
        if (idx === chars.length - 1) {
          const doneT = window.setTimeout(() => {
            setNameRunning(false);
            setNamePhaseText(
              `Stored "${sanitizedName}" across ${chars.length} RAM addresses! Now click "Read My Name".`
            );
          }, 550);
          timersRef.current.push(doneT);
        }
      }, idx * 750);
      timersRef.current.push(t);
    });
  };

  const handleReadMyName = () => {
    clearNameTimers();
    setNameRunning(true);
    setReadBackChars([]);
    const count = Math.max(1, sanitizedName.length || 4);

    for (let idx = 0; idx < count; idx += 1) {
      const t = window.setTimeout(() => {
        onReadStepForName(idx as RamAddress);
        const regVal = bitsToByte(state.registers[idx]);
        const ch = byteToPrintableAscii(regVal);
        const resolved = ch === 'SPACE' ? ' ' : ch === '—' ? '?' : ch;
        setReadBackChars((prev) => [...prev, resolved]);
        setNamePhaseText(
          `Reading Address ${addressToBinary(idx as RamAddress)}: ${bitsToBinaryString(
            state.registers[idx]
          )} → "${resolved}"`
        );
        if (idx === count - 1) {
          const doneT = window.setTimeout(() => {
            setNameRunning(false);
          }, 500);
          timersRef.current.push(doneT);
        }
      }, idx * 700);
      timersRef.current.push(t);
    }
  };

  const stats = computeRamStats(state);
  const dataByte = bitsToByte(state.dataInput);
  const outByte = state.outputBus ? bitsToByte(state.outputBus) : null;

  return (
    <div className="ram-module-stack">
      <section className="panel ram-panel" aria-label="4 by 8-bit Mini RAM System">
        <div className="panel-heading">
          <div>
            <span className="course-pill">Build Your Own RAM • 4 × 8-Bit (32 Cells)</span>
            <h2>Functional Mini RAM System</h2>
            <p className="panel-subtitle">
              2-to-4 Address Decoder selects 1 of 4 registers; 4-to-1 Output MUX reads only when READ ENABLE = 1.
            </p>
          </div>

          <button type="button" className="btn btn-sm btn-outline" onClick={onResetRam}>
            ↺ Clear All RAM
          </button>
        </div>

        {/* RAM Controls Row: Address A1 A0, Write/Read Enable, Clock */}
        <div className="ram-controls-grid">
          <div className="ram-control-box">
            <span className="ram-box-label">Address Lines (2-to-4 Decoder)</span>
            <div className="ram-addr-controls">
              <button
                type="button"
                className={`btn btn-sm ${state.a1 === 1 ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => onSetAddressBits(state.a1 === 1 ? 0 : 1, state.a0)}
              >
                A1 = {state.a1}
              </button>
              <button
                type="button"
                className={`btn btn-sm ${state.a0 === 1 ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => onSetAddressBits(state.a1, state.a0 === 1 ? 0 : 1)}
              >
                A0 = {state.a0}
              </button>
              <span className="ram-decoded-pill">
                Decoded: <strong>{addressToBinary(state.selectedAddress)}</strong> (Reg {state.selectedAddress})
              </span>
            </div>
          </div>

          <div className="ram-control-box">
            <span className="ram-box-label">Control Signals &amp; Clock</span>
            <div className="ram-addr-controls">
              <button
                type="button"
                className={`btn btn-sm ${state.writeEnable === 1 ? 'btn-demo' : 'btn-outline'}`}
                onClick={onToggleWriteEnable}
              >
                WRITE ENABLE: {state.writeEnable}
              </button>
              <button
                type="button"
                className={`btn btn-sm ${state.readEnable === 1 ? 'btn-primary' : 'btn-outline'}`}
                onClick={onToggleReadEnable}
              >
                READ ENABLE: {state.readEnable}
              </button>
              <button type="button" className="btn btn-sm btn-presentation" onClick={onPulseClock}>
                ⚡ Pulse CLOCK
              </button>
            </div>
          </div>
        </div>

        {/* 8-Bit RAM Data Input Bus */}
        <div className="reg-section-block" style={{ marginTop: 14 }}>
          <div className="reg-row-header">
            <span>8-Bit DATA Input Bus: {bitsToBinaryString(state.dataInput)} (Dec {dataByte})</span>
            <div className="converter-group">
              <input
                type="number"
                min={0}
                max={255}
                value={decInput}
                onChange={(e) => setDecInput(e.target.value)}
                className="mini-input mini-input--num"
                aria-label="RAM Data Byte Decimal"
              />
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={() => {
                  const n = Number(decInput);
                  if (!Number.isNaN(n)) onSetDataByte(Math.max(0, Math.min(255, Math.floor(n))));
                }}
              >
                Set Byte
              </button>
            </div>
          </div>
          <div className="eight-bit-grid">
            {BIT_INDICES.map((bitIdx) => (
              <button
                key={`ram-d-${bitIdx}`}
                type="button"
                className={`bit-switch-tile ${state.dataInput[bitIdx] === 1 ? 'is-one' : ''}`}
                onClick={() => onToggleDataBit(bitIdx)}
              >
                <span className="bit-tile-label">D{bitIdx}</span>
                <span className="bit-tile-val">{state.dataInput[bitIdx]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Interactive 4-Row RAM Grid */}
        <div className="table-wrap" style={{ marginTop: 14 }}>
          <table className="truth-table ram-grid-table">
            <thead>
              <tr>
                <th>Address</th>
                <th>Decoder</th>
                <th>Stored Binary (8 bits)</th>
                <th>Decimal</th>
                <th>Hex</th>
                <th>ASCII</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {([0, 1, 2, 3] as RamAddress[]).map((addr) => {
                const bits = state.registers[addr];
                const dec = bitsToByte(bits);
                const isSelected = state.selectedAddress === addr;
                const justWrote = state.lastWrittenAddress === addr && state.pulseNonce > 0;

                return (
                  <tr
                    key={addr}
                    className={`${isSelected ? 'is-active-row' : ''} ${
                      justWrote ? 'ram-write-flash' : ''
                    }`}
                    onClick={() => onSelectAddress(addr)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td>
                      <code>{addressToBinary(addr)}</code> (Reg {addr})
                    </td>
                    <td>
                      <span className={`decoder-dot ${state.decoderOutputs[addr] ? 'is-on' : ''}`}>
                        {state.decoderOutputs[addr] ? '1 (Active)' : '0'}
                      </span>
                    </td>
                    <td>
                      <code className="ram-bin-code">{bitsToBinaryString(bits)}</code>
                    </td>
                    <td>{dec}</td>
                    <td>
                      <code>{byteToHex(dec)}</code>
                    </td>
                    <td>
                      <strong>{byteToPrintableAscii(dec)}</strong>
                    </td>
                    <td>
                      {isSelected ? (
                        <span className="active-indicator">● Selected</span>
                      ) : (
                        <span className="inactive-indicator">Idle (Protected)</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* 4-to-1 Output Multiplexer Readout */}
        <div className={`ram-output-mux ${state.readEnable === 1 ? 'is-enabled' : 'is-disabled'}`}>
          <div>
            <span className="ram-box-label">4-to-1 Output Multiplexer (Read Bus)</span>
            {state.outputBus !== null && outByte !== null ? (
              <p className="ram-out-value">
                Address {addressToBinary(state.selectedAddress)} →{' '}
                <code>{bitsToBinaryString(state.outputBus)}</code> (Dec{' '}
                <strong>{outByte}</strong>, Hex <code>{byteToHex(outByte)}</code>, ASCII{' '}
                <strong>{byteToPrintableAscii(outByte)}</strong>)
              </p>
            ) : (
              <p className="ram-out-disabled">
                OUTPUT DISABLED (READ ENABLE = 0 — Enable READ to inspect selected register)
              </p>
            )}
          </div>
          <span className="ram-metrics-mini">
            Writes: {state.writeCount} | Reads: {state.readCount}
          </span>
        </div>

        <div className="event-banner" style={{ marginTop: 12 }}>
          <span className="event-tag">RAM Bus</span>
          <span className="event-text">{state.lastAction}</span>
        </div>
      </section>

      {/* ==================== STORE MY NAME DEMONSTRATION ==================== */}
      <section className="panel name-demo-panel" aria-label="How Does a Computer Remember Your Name">
        <div className="panel-heading">
          <div>
            <span className="course-pill">Live Demonstration • ASCII in RAM</span>
            <h2>How Does a Computer Remember Your Name?</h2>
            <p className="panel-subtitle">
              Computer memory stores letters as binary numbers. Enter up to 4 characters (e.g. NIAT).
            </p>
          </div>
        </div>

        <div className="name-demo-controls">
          <input
            type="text"
            maxLength={4}
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value.toUpperCase())}
            className="name-input-box"
            placeholder="NIAT"
            aria-label="Enter up to 4 ASCII characters"
          />
          <button
            type="button"
            className="btn btn-demo"
            onClick={handleStoreMyName}
            disabled={nameRunning || !sanitizedName}
          >
            💾 Store My Name in RAM
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleReadMyName}
            disabled={nameRunning}
          >
            📖 Read My Name
          </button>
        </div>

        {/* Character -> Binary Mapping Cards */}
        <div className="name-char-grid">
          {[0, 1, 2, 3].map((slot) => {
            const ch = sanitizedName[slot];
            const storedDec = bitsToByte(state.registers[slot]);
            const storedBin = bitsToBinaryString(state.registers[slot]);
            const storedCh = byteToPrintableAscii(storedDec);
            return (
              <div key={slot} className={`name-slot-card ${storedDec !== 0 ? 'is-filled' : ''}`}>
                <span className="name-slot-addr">Address {addressToBinary(slot as RamAddress)}</span>
                <div className="name-slot-arrow">
                  <span className="name-char-big">{ch ?? '—'}</span>
                  <span>→</span>
                  <code>{ch ? ch.charCodeAt(0).toString(2).padStart(8, '0') : '00000000'}</code>
                </div>
                <span className="name-slot-ram">
                  In RAM: <code>{storedBin}</code> ({storedDec === 0 ? 'empty' : storedCh})
                </span>
              </div>
            );
          })}
        </div>

        {readBackChars.length > 0 && (
          <div className="readback-banner">
            <span>Reconstructed from RAM:</span>
            <strong className="readback-word">{readBackChars.join('')}</strong>
          </div>
        )}

        <p className="eq-explanation" style={{ marginTop: 10 }}>
          {namePhaseText}
        </p>

        {/* Dynamic Memory Utilization Stats */}
        <div className="byte-readouts-grid" style={{ marginTop: 12 }}>
          <div className="byte-stat-card">
            <span>Characters Stored</span>
            <strong>{stats.nonZeroBytes}</strong>
          </div>
          <div className="byte-stat-card">
            <span>Bytes Used</span>
            <strong>
              {stats.bytesUsed} / {stats.totalBytes}
            </strong>
          </div>
          <div className="byte-stat-card">
            <span>Bits Used</span>
            <strong>
              {stats.bitsUsed} / {stats.totalBits}
            </strong>
          </div>
          <div className="byte-stat-card byte-stat-card--ascii">
            <span>Memory Utilization</span>
            <strong>{stats.utilizationPercent}%</strong>
          </div>
        </div>
      </section>
    </div>
  );
};
