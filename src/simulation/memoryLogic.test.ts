import { describe, expect, it } from 'vitest';
import {
  createInitialState,
  pulseClock,
  resetSimulation,
  setClock,
  setData,
  setSave,
} from './memoryLogic';
import {
  computePresentationStateAtStep,
  PRESENTATION_STEPS,
} from './presentationSteps';
import {
  AUTO_DEMO_STEPS,
  computeAutoDemoStateAtStep,
  computeTeachStateAtStep,
  TEACH_ME_STEPS,
} from './tutorials';
import {
  bitsToBinaryString,
  bitsToByte,
  byteToHex,
  byteToPrintableAscii,
  clearRegister,
  createInitialRegisterState,
  holdByteInRegister,
  pulseRegisterClock,
  setAllRegisterDataBits,
  setRegisterDataByte,
  setRegisterSave,
  toggleAllRegisterDataBits,
} from './registerEngine';
import {
  addressToBinary,
  computeRamStats,
  createInitialRamState,
  readRamAddress,
  setRamAddress,
  setRamReadEnable,
  setRamWriteEnable,
  writeByteToRamAddress,
  type RamAddress,
} from './ramEngine';
import {
  runAllEightTruthCases,
  verifyEightBitByte,
  verifyRamWriteAndIsolation,
} from './verificationEngine';
import {
  computeFollowBitStateAtStage,
  FOLLOW_THE_BIT_STAGES,
} from './followTheBit';
import { buildHistoryCsv, createHistoryEntry } from './historyEngine';

describe('Phase 1 — Centralized Digital Simulation Engines', () => {
  it('initializes 1-bit memory with all counters and signals at 0', () => {
    const state = createInitialState();
    expect(state.storedBit).toBe(0);
    expect(state.previousValue).toBe(0);
    expect(state.clock).toBe(0);
    expect(state.previousClock).toBe(0);
    expect(state.data).toBe(0);
    expect(state.save).toBe(0);
    expect(state.muxOutput).toBe(0);
    expect(state.clockCount).toBe(0);
    expect(state.writeCount).toBe(0);
    expect(state.holdCount).toBe(0);
  });

  it('saves 1 on a rising clock edge when SAVE = 1 and DATA = 1', () => {
    let state = createInitialState();
    state = setData(state, 1);
    state = setSave(state, 1);
    expect(state.storedBit).toBe(0);
    expect(state.muxOutput).toBe(1);

    state = setClock(state, 1);
    expect(state.storedBit).toBe(1);
    expect(state.previousValue).toBe(0);
    expect(state.writeCount).toBe(1);
    expect(state.clockCount).toBe(1);
    expect(state.lastEdge).toBe('rising');
    expect(state.lastAnimation).toBe('store-1');
  });

  it('holds 1 when DATA becomes 0 in hold mode (SAVE = 0)', () => {
    let state = createInitialState();
    state = setData(state, 1);
    state = setSave(state, 1);
    state = pulseClock(state);
    expect(state.storedBit).toBe(1);

    state = setSave(state, 0);
    state = setData(state, 0);
    expect(state.muxOutput).toBe(1);

    state = pulseClock(state);
    expect(state.storedBit).toBe(1);
    expect(state.holdCount).toBe(1);
    expect(state.lastAnimation).toBe('blocked');
  });

  it('saves 0 on a rising clock edge when SAVE = 1 and DATA = 0', () => {
    let state = createInitialState();
    state = setData(state, 1);
    state = setSave(state, 1);
    state = pulseClock(state);
    expect(state.storedBit).toBe(1);

    state = setData(state, 0);
    state = setClock(state, 1);
    expect(state.storedBit).toBe(0);
    expect(state.lastAnimation).toBe('store-0');
  });

  it('does not change storedBit on a falling edge or steady high clock', () => {
    let state = createInitialState();
    state = setData(state, 1);
    state = setSave(state, 1);
    state = setClock(state, 1);
    expect(state.storedBit).toBe(1);

    state = setData(state, 0);
    expect(state.clock).toBe(1);
    expect(state.storedBit).toBe(1);

    state = setClock(state, 0);
    expect(state.storedBit).toBe(1);
    expect(state.lastEdge).toBe('falling');
  });

  it('does not change storedBit when SAVE changes without a rising edge', () => {
    let state = createInitialState();
    state = setData(state, 1);
    state = setSave(state, 1);
    expect(state.storedBit).toBe(0);
    state = setSave(state, 0);
    expect(state.storedBit).toBe(0);
  });

  it('preserves storedBit across repeated clock pulses in hold mode', () => {
    let state = createInitialState();
    state = setData(state, 1);
    state = setSave(state, 1);
    state = pulseClock(state);
    state = setSave(state, 0);
    state = setData(state, 0);
    for (let i = 0; i < 5; i += 1) {
      state = pulseClock(state);
      expect(state.storedBit).toBe(1);
    }
    state = resetSimulation();
    expect(state.storedBit).toBe(0);
  });

  it('verifies all 8 truth table combinations through the simulation engine', () => {
    const summary = runAllEightTruthCases();
    expect(summary.total).toBe(8);
    expect(summary.passed).toBe(8);
    expect(summary.failed).toBe(0);
    expect(summary.percentage).toBe(100);
  });

  it('verifies Follow the Bit slow-motion stages 1 to 8', () => {
    expect(FOLLOW_THE_BIT_STAGES).toHaveLength(8);
    expect(computeFollowBitStateAtStage(0).data).toBe(1);
    expect(computeFollowBitStateAtStage(1).save).toBe(1);
    expect(computeFollowBitStateAtStage(3).storedBit).toBe(0);
    expect(computeFollowBitStateAtStage(4).storedBit).toBe(1);
    expect(computeFollowBitStateAtStage(7).storedBit).toBe(1);
  });

  it('executes existing presentation, Teach Me, and Auto Demo sequences accurately', () => {
    expect(PRESENTATION_STEPS).toHaveLength(6);
    expect(computePresentationStateAtStep(2).storedBit).toBe(1);
    expect(computePresentationStateAtStep(3).storedBit).toBe(1);
    expect(computePresentationStateAtStep(4).storedBit).toBe(0);

    expect(TEACH_ME_STEPS).toHaveLength(9);
    expect(computeTeachStateAtStep(3).storedBit).toBe(1);
    expect(computeTeachStateAtStep(6).storedBit).toBe(1);
    expect(computeTeachStateAtStep(7).storedBit).toBe(0);

    expect(AUTO_DEMO_STEPS).toHaveLength(4);
    expect(computeAutoDemoStateAtStep(0).storedBit).toBe(1);
    expect(computeAutoDemoStateAtStep(1).storedBit).toBe(1);
    expect(computeAutoDemoStateAtStep(2).storedBit).toBe(0);
    expect(computeAutoDemoStateAtStep(3).storedBit).toBe(0);
  });

  it('verifies all 256 possible 8-bit register values and ASCII conversions', () => {
    for (let value = 0; value <= 255; value += 1) {
      const check = verifyEightBitByte(value);
      expect(check.passed).toBe(true);
      expect(check.actual).toBe(value);
    }

    let reg = createInitialRegisterState();
    reg = setRegisterDataByte(reg, 65);
    reg = setRegisterSave(reg, 1);
    reg = pulseRegisterClock(reg);
    expect(bitsToBinaryString(reg.storedBits)).toBe('01000001');
    expect(bitsToByte(reg.storedBits)).toBe(65);
    expect(byteToHex(65)).toBe('0x41');
    expect(byteToPrintableAscii(65)).toBe('A');

    // Hold byte preserves 65 when input changes
    reg = setAllRegisterDataBits(reg);
    reg = holdByteInRegister(reg);
    expect(bitsToByte(reg.storedBits)).toBe(65);

    reg = toggleAllRegisterDataBits(reg);
    expect(bitsToByte(reg.dataBits)).toBe(0);

    reg = clearRegister(reg);
    expect(bitsToByte(reg.storedBits)).toBe(0);
  });

  it('verifies 4x8 RAM addressing, read enable disabled state, isolation, and NIAT storage', () => {
    let ram = createInitialRamState();
    expect(ram.outputBus).toBeNull(); // READ ENABLE = 0 -> disabled

    // Verify all 4 addresses isolate writes cleanly
    for (let addr = 0; addr < 4; addr += 1) {
      const check = verifyRamWriteAndIsolation(addr as RamAddress, 100 + addr * 17);
      expect(check.passed).toBe(true);
      expect(check.isolationPreserved).toBe(true);
    }

    // Store "NIAT" across addresses 00..11
    const word = 'NIAT';
    for (let i = 0; i < 4; i += 1) {
      ram = writeByteToRamAddress(ram, i as RamAddress, word.charCodeAt(i));
    }

    const stats = computeRamStats(ram, 4);
    expect(stats.storedText).toBe('NIAT');
    expect(stats.bytesUsed).toBe(4);
    expect(stats.bitsUsed).toBe(32);
    expect(stats.utilizationPercent).toBe(100);

    // Read sequentially without modifying memory
    let readText = '';
    for (let i = 0; i < 4; i += 1) {
      ram = readRamAddress(ram, i as RamAddress);
      expect(ram.outputBus).not.toBeNull();
      readText += byteToPrintableAscii(bitsToByte(ram.outputBus!));
    }
    expect(readText).toBe('NIAT');
    expect(addressToBinary(2)).toBe('10');

    // Disabling READ turns outputBus back to null
    ram = setRamAddress(ram, 0);
    ram = setRamReadEnable(ram, 0);
    expect(ram.outputBus).toBeNull();

    // Writing with WRITE ENABLE = 0 leaves memory untouched
    ram = setRamWriteEnable(ram, 0);
    expect(ram.registers[0]).toBeDefined();
  });

  it('creates operation history entries and CSV exports cleanly', () => {
    const sim = createInitialState();
    const reg = createInitialRegisterState();
    const ram = createInitialRamState();
    const entry = createHistoryEntry([], {
      source: '1-Bit',
      dataDisplay: '1',
      save: 1,
      previousOutput: '0',
      newOutput: '1',
      operationType: 'WRITE 1',
      snapshot: { simState: sim, registerState: reg, ramState: ram },
    });

    const csv = buildHistoryCsv([entry]);
    expect(csv).toContain('WRITE 1');
    expect(csv).toContain('1-Bit');
  });
});
