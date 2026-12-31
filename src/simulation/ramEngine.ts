import { type Bit } from './memoryEngine';
import {
  bitsToBinaryString,
  bitsToByte,
  byteToBits,
  byteToPrintableAscii,
  computeRegisterMuxBits,
  type ByteBits,
} from './registerEngine';

export type RamAddress = 0 | 1 | 2 | 3;

export interface RamState {
  registers: [ByteBits, ByteBits, ByteBits, ByteBits];
  a1: Bit;
  a0: Bit;
  selectedAddress: RamAddress;
  decoderOutputs: [boolean, boolean, boolean, boolean];
  dataInput: ByteBits;
  writeEnable: Bit;
  readEnable: Bit;
  clock: Bit;
  previousClock: Bit;
  outputBus: ByteBits | null; // null when READ ENABLE = 0 (Disabled / Hi-Z)
  clockCount: number;
  writeCount: number;
  holdCount: number;
  readCount: number;
  lastWrittenAddress: RamAddress | null;
  lastReadAddress: RamAddress | null;
  pulseNonce: number;
  lastAction: string;
}

export function decodeAddress(a1: Bit, a0: Bit): {
  selectedAddress: RamAddress;
  decoderOutputs: [boolean, boolean, boolean, boolean];
} {
  const selectedAddress = (((a1 << 1) | a0) & 3) as RamAddress;
  const decoderOutputs: [boolean, boolean, boolean, boolean] = [
    selectedAddress === 0,
    selectedAddress === 1,
    selectedAddress === 2,
    selectedAddress === 3,
  ];
  return { selectedAddress, decoderOutputs };
}

export function addressToBinary(addr: RamAddress): string {
  return addr.toString(2).padStart(2, '0');
}

function computeRamOutputBus(
  readEnable: Bit,
  selectedAddress: RamAddress,
  registers: [ByteBits, ByteBits, ByteBits, ByteBits]
): ByteBits | null {
  if (readEnable === 0) return null;
  return [...registers[selectedAddress]] as ByteBits;
}

export function createInitialRamState(): RamState {
  const emptyByte = byteToBits(0);
  const registers: [ByteBits, ByteBits, ByteBits, ByteBits] = [
    [...emptyByte] as ByteBits,
    [...emptyByte] as ByteBits,
    [...emptyByte] as ByteBits,
    [...emptyByte] as ByteBits,
  ];

  return {
    registers,
    a1: 0,
    a0: 0,
    selectedAddress: 0,
    decoderOutputs: [true, false, false, false],
    dataInput: [...emptyByte] as ByteBits,
    writeEnable: 0,
    readEnable: 0,
    clock: 0,
    previousClock: 0,
    outputBus: null,
    clockCount: 0,
    writeCount: 0,
    holdCount: 0,
    readCount: 0,
    lastWrittenAddress: null,
    lastReadAddress: null,
    pulseNonce: 0,
    lastAction: '4×8-bit RAM initialized (32 cells = 0). READ output is DISABLED.',
  };
}

export function setRamAddressBits(state: RamState, a1: Bit, a0: Bit): RamState {
  const { selectedAddress, decoderOutputs } = decodeAddress(a1, a0);
  const outputBus = computeRamOutputBus(state.readEnable, selectedAddress, state.registers);
  const readIncrement = state.readEnable === 1 ? 1 : 0;

  return {
    ...state,
    a1,
    a0,
    selectedAddress,
    decoderOutputs,
    outputBus,
    readCount: state.readCount + readIncrement,
    lastReadAddress: state.readEnable === 1 ? selectedAddress : state.lastReadAddress,
    lastAction: `2-to-4 Decoder selected Address ${addressToBinary(selectedAddress)} (Register ${selectedAddress}).`,
  };
}

export function setRamAddress(state: RamState, address: RamAddress): RamState {
  const a1 = ((address >> 1) & 1) as Bit;
  const a0 = (address & 1) as Bit;
  return setRamAddressBits(state, a1, a0);
}

export function setRamDataByte(state: RamState, byteValue: number): RamState {
  const nextData = byteToBits(byteValue);
  const dec = bitsToByte(nextData);
  return {
    ...state,
    dataInput: nextData,
    lastAction: `RAM 8-bit DATA bus set to ${bitsToBinaryString(nextData)} (${dec}).`,
  };
}

export function toggleRamDataBit(state: RamState, bitIndex: number): RamState {
  if (bitIndex < 0 || bitIndex > 7) return state;
  const nextData = [...state.dataInput] as ByteBits;
  nextData[bitIndex] = nextData[bitIndex] === 1 ? 0 : 1;
  return {
    ...state,
    dataInput: nextData,
    lastAction: `RAM DATA bit D${bitIndex} set to ${nextData[bitIndex]}.`,
  };
}

export function setRamWriteEnable(state: RamState, writeEnable: Bit): RamState {
  return {
    ...state,
    writeEnable,
    lastAction:
      writeEnable === 1
        ? `WRITE ENABLE = 1. Address ${addressToBinary(state.selectedAddress)} ready to write on rising clock edge.`
        : 'WRITE ENABLE = 0. All 4 registers protected from writes.',
  };
}

export function setRamReadEnable(state: RamState, readEnable: Bit): RamState {
  const outputBus = computeRamOutputBus(readEnable, state.selectedAddress, state.registers);
  const val = outputBus ? bitsToByte(outputBus) : null;
  return {
    ...state,
    readEnable,
    outputBus,
    readCount: state.readCount + (readEnable === 1 ? 1 : 0),
    lastReadAddress: readEnable === 1 ? state.selectedAddress : state.lastReadAddress,
    lastAction:
      readEnable === 1 && outputBus
        ? `READ ENABLE = 1. Output MUX reads Register ${state.selectedAddress} (${addressToBinary(
            state.selectedAddress
          )}): ${bitsToBinaryString(outputBus)} (${val}).`
        : 'READ ENABLE = 0. Output bus is DISABLED (not outputting a value).',
  };
}

export function setRamClock(state: RamState, nextClock: Bit): RamState {
  if (state.clock === nextClock) return state;
  const prevClock = state.clock;
  const risingEdge = prevClock === 0 && nextClock === 1;

  if (risingEdge) {
    const nextRegisters = state.registers.map((regBits, idx) => {
      const cellSave: Bit =
        state.writeEnable === 1 && state.decoderOutputs[idx] ? 1 : 0;
      return computeRegisterMuxBits(cellSave, state.dataInput, regBits);
    }) as [ByteBits, ByteBits, ByteBits, ByteBits];

    const isWrite = state.writeEnable === 1;
    const outputBus = computeRamOutputBus(
      state.readEnable,
      state.selectedAddress,
      nextRegisters
    );
    const writtenByte = bitsToByte(nextRegisters[state.selectedAddress]);

    return {
      ...state,
      registers: nextRegisters,
      clock: 1,
      previousClock: prevClock,
      outputBus,
      clockCount: state.clockCount + 1,
      writeCount: state.writeCount + (isWrite ? 1 : 0),
      holdCount: state.holdCount + (isWrite ? 0 : 1),
      lastWrittenAddress: isWrite ? state.selectedAddress : state.lastWrittenAddress,
      pulseNonce: state.pulseNonce + 1,
      lastAction: isWrite
        ? `Rising edge wrote ${bitsToBinaryString(
            nextRegisters[state.selectedAddress]
          )} (${writtenByte}) into Register ${state.selectedAddress} (${addressToBinary(
            state.selectedAddress
          )}). Other registers unchanged.`
        : 'Rising edge with WRITE ENABLE = 0. All 4 registers retained their data.',
    };
  }

  return {
    ...state,
    clock: 0,
    previousClock: prevClock,
    lastAction: 'RAM CLOCK returned to 0.',
  };
}

export function pulseRamClock(state: RamState): RamState {
  const low = state.clock === 1 ? setRamClock(state, 0) : state;
  const high = setRamClock(low, 1);
  const end = setRamClock(high, 0);
  return {
    ...end,
    lastAction: high.lastAction,
  };
}

export function readRamAddress(state: RamState, address: RamAddress): RamState {
  const withAddr = setRamAddress(state, address);
  return setRamReadEnable(withAddr, 1);
}

export function writeByteToRamAddress(
  state: RamState,
  address: RamAddress,
  byteValue: number
): RamState {
  let next = setRamAddress(state, address);
  next = setRamDataByte(next, byteValue);
  next = setRamWriteEnable(next, 1);
  return pulseRamClock(next);
}

export interface RamUtilizationStats {
  nonZeroBytes: number;
  bytesUsed: number;
  bitsUsed: number;
  totalBytes: number;
  totalBits: number;
  utilizationPercent: number;
  storedText: string;
}

export function computeRamStats(
  state: RamState,
  explicitBytesUsed?: number
): RamUtilizationStats {
  let nonZeroBytes = 0;
  let storedText = '';
  for (let i = 0; i < 4; i += 1) {
    const val = bitsToByte(state.registers[i]);
    if (val !== 0) nonZeroBytes += 1;
    const ch = byteToPrintableAscii(val);
    if (val !== 0) {
      storedText += ch === 'SPACE' ? ' ' : ch === '—' ? '?' : ch;
    }
  }

  const bytesUsed = explicitBytesUsed ?? nonZeroBytes;
  const bitsUsed = bytesUsed * 8;
  const totalBytes = 4;
  const totalBits = 32;
  const utilizationPercent = Math.round((bytesUsed / totalBytes) * 100);

  return {
    nonZeroBytes,
    bytesUsed,
    bitsUsed,
    totalBytes,
    totalBits,
    utilizationPercent,
    storedText,
  };
}
