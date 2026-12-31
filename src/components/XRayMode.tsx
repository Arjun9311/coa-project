import React, { useState } from 'react';
import type { SimulatorState } from '../simulation/memoryEngine';
import {
  bitsToBinaryString,
  bitsToByte,
  type RegisterState,
} from '../simulation/registerEngine';
import { addressToBinary, type RamAddress, type RamState } from '../simulation/ramEngine';

interface XRayModeProps {
  simState: SimulatorState;
  registerState: RegisterState;
  ramState: RamState;
}

type XRayLevel = 1 | 2 | 3 | 4 | 5;

const LEVEL_META: Record<XRayLevel, { title: string; summary: string }> = {
  1: {
    title: 'Level 1 — One-Bit Memory Box',
    summary: 'Highest abstraction: 1 bit stored behind DATA, SAVE, and CLOCK.',
  },
  2: {
    title: 'Level 2 — Multiplexer & D Flip-Flop',
    summary: 'Inside the memory cell: a 2:1 MUX selects DATA or Feedback Q for the D Flip-Flop.',
  },
  3: {
    title: 'Level 3 — Gate-Level Multiplexer (NOT, AND, OR)',
    summary: 'How the 2:1 MUX works using basic logic gates: D = (SAVE · DATA) + (NOT(SAVE) · Q).',
  },
  4: {
    title: 'Level 4 — Eight One-Bit Memory Cells (1 Byte Register)',
    summary: 'Eight identical 1-bit cells wired to shared SAVE and CLOCK lines store an 8-bit number.',
  },
  5: {
    title: 'Level 5 — Four Registers Forming a 4×8-Bit RAM',
    summary: 'A 2-to-4 Address Decoder routes writes to one of 4 registers (32 memory cells total).',
  },
};

export const XRayMode: React.FC<XRayModeProps> = ({
  simState,
  registerState,
  ramState,
}) => {
  const [level, setLevel] = useState<XRayLevel>(5);
  const [selectedRegisterIdx, setSelectedRegisterIdx] = useState<RamAddress>(2);
  const [selectedBitIdx, setSelectedBitIdx] = useState<number>(5);
  const [inspectedText, setInspectedText] = useState<string>(
    'Click any level or block below to zoom through hardware layers.'
  );

  // Live gate values for Level 3
  const notSave = simState.save === 1 ? 0 : 1;
  const andNew = simState.save & simState.data;
  const andOld = notSave & simState.storedBit;
  const orOut = andNew | andOld;

  const activeRegBits = ramState.registers[selectedRegisterIdx];
  const activeBitValue = activeRegBits[selectedBitIdx];

  return (
    <section className="panel xray-panel" aria-label="Hardware X-Ray Mode">
      <div className="panel-heading">
        <div>
          <span className="course-pill">Hardware X-Ray Mode</span>
          <h2>Zoom Through Memory Hardware Layers</h2>
          <p className="panel-subtitle">{LEVEL_META[level].summary}</p>
        </div>
      </div>

      {/* Breadcrumb Navigation */}
      <nav className="xray-breadcrumb" aria-label="Hardware Hierarchy Breadcrumb">
        <button
          type="button"
          className={`crumb-btn ${level === 5 ? 'is-active' : ''}`}
          onClick={() => setLevel(5)}
        >
          RAM (4×8)
        </button>
        <span className="crumb-sep">→</span>
        <button
          type="button"
          className={`crumb-btn ${level === 4 ? 'is-active' : ''}`}
          onClick={() => setLevel(4)}
        >
          Register {selectedRegisterIdx} ({addressToBinary(selectedRegisterIdx)})
        </button>
        <span className="crumb-sep">→</span>
        <button
          type="button"
          className={`crumb-btn ${level === 1 || level === 2 ? 'is-active' : ''}`}
          onClick={() => setLevel(2)}
        >
          Bit {selectedBitIdx} (Cell)
        </button>
        <span className="crumb-sep">→</span>
        <button
          type="button"
          className={`crumb-btn ${level === 3 ? 'is-active' : ''}`}
          onClick={() => setLevel(3)}
        >
          Multiplexer Gates
        </button>
      </nav>

      {/* Level Selector Pills */}
      <div className="xray-levels">
        {([1, 2, 3, 4, 5] as XRayLevel[]).map((lvl) => (
          <button
            key={lvl}
            type="button"
            className={`btn btn-sm ${level === lvl ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setLevel(lvl)}
          >
            Level {lvl}
          </button>
        ))}
      </div>

      {/* Animated Level Stage */}
      <div key={level} className="xray-stage">
        {level === 1 && (
          <div className="xray-box-card" onClick={() => setLevel(2)} role="button" tabIndex={0}>
            <h3>Level 1: One-Bit Memory Box</h3>
            <div className="xray-big-bit">{simState.storedBit}</div>
            <p>
              Inputs: DATA = {simState.data}, SAVE = {simState.save}, CLOCK = {simState.clock}
            </p>
            <span className="xray-click-hint">Click to zoom into Multiplexer &amp; Flip-Flop →</span>
          </div>
        )}

        {level === 2 && (
          <div className="xray-grid-2">
            <div
              className="xray-component-card xray-cyan"
              onClick={() => {
                setInspectedText('2:1 Multiplexer chooses DATA (I1) or Feedback Q (I0) using SAVE.');
                setLevel(3);
              }}
              role="button"
              tabIndex={0}
            >
              <h3>2:1 Multiplexer</h3>
              <p>I1 (DATA) = {simState.data} | I0 (Q) = {simState.storedBit}</p>
              <p>Selected Output D = <strong>{simState.muxOutput}</strong></p>
              <span className="xray-click-hint">Click to open NOT / AND / OR gates →</span>
            </div>

            <div
              className="xray-component-card xray-purple"
              onClick={() =>
                setInspectedText(
                  'D Flip-Flop: Master-Slave edge-triggered latch stores D into Q on rising clock edges.'
                )
              }
              role="button"
              tabIndex={0}
            >
              <h3>D Flip-Flop</h3>
              <p>Input D = {simState.muxOutput} | CLOCK = {simState.clock}</p>
              <p>Stored Output Q = <strong>{simState.storedBit}</strong></p>
              <span className="xray-click-hint">Feeds Q back into MUX I0</span>
            </div>
          </div>
        )}

        {level === 3 && (
          <div className="xray-gates-view">
            <h3>Level 3: Gate-Level 2:1 Multiplexer</h3>
            <svg viewBox="0 0 760 220" className="circuit-svg">
              {/* NOT gate */}
              <rect x="40" y="135" width="90" height="44" rx="8" fill="#1e1b4b" stroke="#a855f7" strokeWidth="2" />
              <text x="85" y="162" textAnchor="middle" fill="#e9d5ff" fontWeight="700" fontSize="13">
                NOT(S) = {notSave}
              </text>

              {/* AND1: SAVE & DATA */}
              <rect x="210" y="34" width="160" height="54" rx="10" fill="#083344" stroke="#06b6d4" strokeWidth="2" />
              <text x="290" y="57" textAnchor="middle" fill="#67e8f9" fontWeight="700" fontSize="13">
                AND1: SAVE · DATA
              </text>
              <text x="290" y="76" textAnchor="middle" fill="#34d399" fontWeight="800" fontSize="14">
                {simState.save} · {simState.data} = {andNew}
              </text>

              {/* AND2: NOT(SAVE) & Q */}
              <rect x="210" y="130" width="160" height="54" rx="10" fill="#2e1065" stroke="#a855f7" strokeWidth="2" />
              <text x="290" y="153" textAnchor="middle" fill="#e9d5ff" fontWeight="700" fontSize="13">
                AND2: SAVE&apos; · Q
              </text>
              <text x="290" y="172" textAnchor="middle" fill="#34d399" fontWeight="800" fontSize="14">
                {notSave} · {simState.storedBit} = {andOld}
              </text>

              {/* OR Gate */}
              <rect x="470" y="82" width="160" height="58" rx="12" fill="#064e3b" stroke="#10b981" strokeWidth="2.5" />
              <text x="550" y="106" textAnchor="middle" fill="#a7f3d0" fontWeight="700" fontSize="13">
                OR Gate → D
              </text>
              <text x="550" y="126" textAnchor="middle" fill="#ffffff" fontWeight="800" fontSize="16">
                {andNew} + {andOld} = {orOut}
              </text>

              {/* Wires */}
              <path d="M 130 157 L 210 157" stroke={notSave === 1 ? '#10b981' : '#64748b'} strokeWidth="3" />
              <path d="M 370 61 L 420 61 L 420 100 L 470 100" fill="none" stroke={andNew === 1 ? '#10b981' : '#64748b'} strokeWidth="3" />
              <path d="M 370 157 L 420 157 L 420 122 L 470 122" fill="none" stroke={andOld === 1 ? '#10b981' : '#64748b'} strokeWidth="3" />
              <path d="M 630 111 L 710 111" stroke={orOut === 1 ? '#10b981' : '#64748b'} strokeWidth="4" />
              <text x="716" y="116" fill="#e2e8f0" fontWeight="800" fontSize="15">
                D={orOut}
              </text>
            </svg>
          </div>
        )}

        {level === 4 && (
          <div>
            <h3>
              Level 4: 8-Bit Register Cells (Live 8-Bit Register ={' '}
              {bitsToBinaryString(registerState.storedBits)} | RAM R{selectedRegisterIdx} ={' '}
              {bitsToBinaryString(activeRegBits)})
            </h3>
            <div className="xray-cells-row">
              {[7, 6, 5, 4, 3, 2, 1, 0].map((bitIdx) => {
                const bitVal = registerState.storedBits[bitIdx];
                return (
                  <button
                    key={bitIdx}
                    type="button"
                    className={`xray-cell-btn ${bitVal === 1 ? 'is-one' : ''} ${
                      selectedBitIdx === bitIdx ? 'is-selected' : ''
                    }`}
                    onClick={() => {
                      setSelectedBitIdx(bitIdx);
                      setInspectedText(
                        `Bit ${bitIdx} cell contains a 2:1 MUX + D Flip-Flop storing ${bitVal} (RAM R${selectedRegisterIdx} bit ${bitIdx} = ${activeBitValue}).`
                      );
                      setLevel(2);
                    }}
                  >
                    <span className="xray-cell-name">Q{bitIdx}</span>
                    <span className="xray-cell-val">{bitVal}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {level === 5 && (
          <div className="xray-ram-grid">
            {([0, 1, 2, 3] as RamAddress[]).map((addr) => {
              const bits = ramState.registers[addr];
              const isSelected = ramState.selectedAddress === addr;
              return (
                <button
                  key={addr}
                  type="button"
                  className={`xray-ram-row ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => {
                    setSelectedRegisterIdx(addr);
                    setInspectedText(
                      `Register ${addr} (Address ${addressToBinary(addr)}) holds ${bitsToBinaryString(
                        bits
                      )} (decimal ${bitsToByte(bits)}).`
                    );
                    setLevel(4);
                  }}
                >
                  <span className="ram-addr-badge">Addr {addressToBinary(addr)}</span>
                  <span className="ram-reg-label">Register {addr}</span>
                  <code className="ram-bin-code">{bitsToBinaryString(bits)}</code>
                  <span className="ram-dec-label">Dec: {bitsToByte(bits)}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="chip-inspector-bar">
        <span className="tooltip-badge">X-Ray Inspector</span>
        <span>{inspectedText}</span>
      </div>
    </section>
  );
};
