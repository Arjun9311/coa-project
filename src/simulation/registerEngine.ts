import { computeMuxOutput, type Bit } from './memoryEngine';

export type ByteBits = [Bit, Bit, Bit, Bit, Bit, Bit, Bit, Bit]; // index 0 = bit0 (LSB), index 7 = bit7 (MSB)

export interface RegisterState {
  dataBits: ByteBits;
  storedBits: ByteBits;
  muxBits: ByteBits;
  save: Bit;
  clock: Bit;
  previousClock: Bit;
  clockCount: number;
  writeCount: number;
  holdCount: number;
  lastAction: string;
  pulseNonce: number;
}

export function byteToBits(value: number): ByteBits {
  const clamped = Math.max(0, Math.min(255, Math.floor(value)));
  const bits: Bit[] = [];
  for (let i = 0; i < 8; i += 1) {
    bits.push(((clamped >> i) & 1) as Bit);
  }
  return bits as ByteBits;
}

export function bitsToByte(bits: ByteBits): number {
  let value = 0;
  for (let i = 0; i < 8; i += 1) {
    value += bits[i] << i;
  }
  return value;
}

export function bitsToBinaryString(bits: ByteBits): string {
  let str = '';
  for (let i = 7; i >= 0; i -= 1) {
    str += String(bits[i]);
  }
  return str;
}

export function byteToHex(value: number): string {
  return `0x${value.toString(16).toUpperCase().padStart(2, '0')}`;
}

export function byteToPrintableAscii(value: number): string {
  if (value >= 32 && value <= 126) {
    return value === 32 ? 'SPACE' : String.fromCharCode(value);
  }
  return '—';
}

export function computeRegisterMuxBits(
  save: Bit,
  dataBits: ByteBits,
  storedBits: ByteBits
): ByteBits {
  const result = new Array<Bit>(8);
  for (let i = 0; i < 8; i += 1) {
    result[i] = computeMuxOutput(save, dataBits[i], storedBits[i]);
  }
  return result as ByteBits;
}

export function createInitialRegisterState(): RegisterState {
  const zeroBits = byteToBits(0);
  return {
    dataBits: [...zeroBits] as ByteBits,
    storedBits: [...zeroBits] as ByteBits,
    muxBits: [...zeroBits] as ByteBits,
    save: 0,
    clock: 0,
    previousClock: 0,
    clockCount: 0,
    writeCount: 0,
    holdCount: 0,
    lastAction: '8-bit register initialized to 00000000 (0).',
    pulseNonce: 0,
  };
}

export function setRegisterDataBit(
  state: RegisterState,
  bitIndex: number,
  bitValue: Bit
): RegisterState {
  if (bitIndex < 0 || bitIndex > 7) return state;
  const nextData = [...state.dataBits] as ByteBits;
  nextData[bitIndex] = bitValue;
  const nextMux = computeRegisterMuxBits(state.save, nextData, state.storedBits);
  return {
    ...state,
    dataBits: nextData,
    muxBits: nextMux,
    lastAction: `D${bitIndex} set to ${bitValue} (Input = ${bitsToBinaryString(nextData)}).`,
  };
}

export function toggleRegisterDataBit(
  state: RegisterState,
  bitIndex: number
): RegisterState {
  const current = state.dataBits[bitIndex];
  return setRegisterDataBit(state, bitIndex, current === 1 ? 0 : 1);
}

export function setRegisterDataByte(
  state: RegisterState,
  value: number
): RegisterState {
  const nextData = byteToBits(value);
  const nextMux = computeRegisterMuxBits(state.save, nextData, state.storedBits);
  const dec = bitsToByte(nextData);
  return {
    ...state,
    dataBits: nextData,
    muxBits: nextMux,
    lastAction: `8-bit input set to ${bitsToBinaryString(nextData)} (${dec}).`,
  };
}

export function setRegisterSave(state: RegisterState, save: Bit): RegisterState {
  const nextMux = computeRegisterMuxBits(save, state.dataBits, state.storedBits);
  return {
    ...state,
    save,
    muxBits: nextMux,
    lastAction:
      save === 1
        ? 'Shared SAVE = 1. All 8 cells ready to load D7..D0 on rising clock edge.'
        : 'Shared SAVE = 0. All 8 cells locked in Hold mode.',
  };
}

export function setRegisterClock(state: RegisterState, nextClock: Bit): RegisterState {
  if (state.clock === nextClock) return state;
  const prevClock = state.clock;
  const risingEdge = prevClock === 0 && nextClock === 1;

  if (risingEdge) {
    const nextStored = computeRegisterMuxBits(
      state.save,
      state.dataBits,
      state.storedBits
    );
    const nextMux = computeRegisterMuxBits(state.save, state.dataBits, nextStored);
    const isWrite = state.save === 1;
    const dec = bitsToByte(nextStored);
    return {
      ...state,
      clock: 1,
      previousClock: prevClock,
      storedBits: nextStored,
      muxBits: nextMux,
      clockCount: state.clockCount + 1,
      writeCount: state.writeCount + (isWrite ? 1 : 0),
      holdCount: state.holdCount + (isWrite ? 0 : 1),
      pulseNonce: state.pulseNonce + 1,
      lastAction: isWrite
        ? `Rising edge stored ${bitsToBinaryString(nextStored)} (${dec}) across all 8 cells.`
        : `Hold mode active. All 8 cells retained ${bitsToBinaryString(nextStored)} (${dec}).`,
    };
  }

  return {
    ...state,
    clock: 0,
    previousClock: prevClock,
    lastAction: `Clock returned to 0. Stored byte = ${bitsToBinaryString(state.storedBits)}.`,
  };
}

export function pulseRegisterClock(state: RegisterState): RegisterState {
  const low = state.clock === 1 ? setRegisterClock(state, 0) : state;
  const high = setRegisterClock(low, 1);
  const end = setRegisterClock(high, 0);
  return {
    ...end,
    lastAction: high.lastAction,
  };
}

export function saveByteToRegister(state: RegisterState): RegisterState {
  return pulseRegisterClock(setRegisterSave(state, 1));
}

export function holdByteInRegister(state: RegisterState): RegisterState {
  return pulseRegisterClock(setRegisterSave(state, 0));
}

export function clearRegister(state: RegisterState): RegisterState {
  return pulseRegisterClock(setRegisterSave(setRegisterDataByte(state, 0), 1));
}

export function setAllRegisterDataBits(state: RegisterState): RegisterState {
  return setRegisterDataByte(state, 255);
}

export function toggleAllRegisterDataBits(state: RegisterState): RegisterState {
  const inverted = state.dataBits.map((b) => (b === 1 ? 0 : 1)) as ByteBits;
  const nextMux = computeRegisterMuxBits(state.save, inverted, state.storedBits);
  return {
    ...state,
    dataBits: inverted,
    muxBits: nextMux,
    lastAction: `Toggled all 8 input bits to ${bitsToBinaryString(inverted)}.`,
  };
}
