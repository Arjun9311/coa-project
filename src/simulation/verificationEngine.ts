import {
  createInitialState,
  pulseClock,
  setClock,
  setData,
  setSave,
  type Bit,
} from './memoryEngine';
import {
  bitsToByte,
  createInitialRegisterState,
  pulseRegisterClock,
  setRegisterDataByte,
  setRegisterSave,
} from './registerEngine';
import {
  createInitialRamState,
  pulseRamClock,
  readRamAddress,
  setRamAddress,
  setRamDataByte,
  setRamWriteEnable,
  type RamAddress,
} from './ramEngine';

export interface TruthTableCaseSpec {
  id: number;
  save: Bit;
  data: Bit;
  qCurrent: Bit;
  expectedQNext: Bit;
  operation: 'HOLD' | 'WRITE 0' | 'WRITE 1';
}

export interface TruthTableCaseResult extends TruthTableCaseSpec {
  actualQNext: Bit;
  passed: boolean;
}

export interface VerificationSummary {
  total: number;
  passed: number;
  failed: number;
  percentage: number;
  results: TruthTableCaseResult[];
}

export const EIGHT_TRUTH_CASES: TruthTableCaseSpec[] = [
  { id: 1, save: 0, data: 0, qCurrent: 0, expectedQNext: 0, operation: 'HOLD' },
  { id: 2, save: 0, data: 0, qCurrent: 1, expectedQNext: 1, operation: 'HOLD' },
  { id: 3, save: 0, data: 1, qCurrent: 0, expectedQNext: 0, operation: 'HOLD' },
  { id: 4, save: 0, data: 1, qCurrent: 1, expectedQNext: 1, operation: 'HOLD' },
  { id: 5, save: 1, data: 0, qCurrent: 0, expectedQNext: 0, operation: 'WRITE 0' },
  { id: 6, save: 1, data: 0, qCurrent: 1, expectedQNext: 0, operation: 'WRITE 0' },
  { id: 7, save: 1, data: 1, qCurrent: 0, expectedQNext: 1, operation: 'WRITE 1' },
  { id: 8, save: 1, data: 1, qCurrent: 1, expectedQNext: 1, operation: 'WRITE 1' },
];

/**
 * Prepares the required initial stored value (qCurrent) using the actual simulation engine,
 * sets DATA and SAVE, triggers a rising clock edge, and returns the observed output.
 */
export function executeOneBitTestCase(
  save: Bit,
  data: Bit,
  initialQ: Bit
): {
  expected: Bit;
  actual: Bit;
  passed: boolean;
  equationText: string;
} {
  let state = createInitialState();

  // Initialize Q(current) via real clock write if initialQ === 1
  if (initialQ === 1) {
    state = setData(state, 1);
    state = setSave(state, 1);
    state = pulseClock(state);
  }

  // Apply test inputs
  state = setData(state, data);
  state = setSave(state, save);
  // Trigger rising edge
  state = setClock(state, 1);
  state = setClock(state, 0);

  const expected = ((save & data) | ((save ^ 1) & initialQ)) as Bit;
  const actual = state.storedBit;
  const saveBar = save === 1 ? 0 : 1;
  const equationText = `Q(next) = (${save}×${data}) + (${saveBar}×${initialQ}) = ${expected}`;

  return {
    expected,
    actual,
    passed: actual === expected,
    equationText,
  };
}

export function runAllEightTruthCases(): VerificationSummary {
  const results: TruthTableCaseResult[] = EIGHT_TRUTH_CASES.map((spec) => {
    const res = executeOneBitTestCase(spec.save, spec.data, spec.qCurrent);
    return {
      ...spec,
      actualQNext: res.actual,
      passed: res.actual === spec.expectedQNext,
    };
  });

  const passed = results.filter((r) => r.passed).length;
  const total = results.length;
  const failed = total - passed;
  const percentage = Math.round((passed / total) * 100);

  return { total, passed, failed, percentage, results };
}

export function verifyEightBitByte(targetByte: number): {
  expected: number;
  actual: number;
  passed: boolean;
} {
  const clamped = Math.max(0, Math.min(255, Math.floor(targetByte)));
  let reg = createInitialRegisterState();
  reg = setRegisterDataByte(reg, clamped);
  reg = setRegisterSave(reg, 1);
  reg = pulseRegisterClock(reg);
  const actual = bitsToByte(reg.storedBits);
  return {
    expected: clamped,
    actual,
    passed: actual === clamped,
  };
}

export function verifyRamWriteAndIsolation(
  address: RamAddress,
  byteValue: number
): {
  expected: number;
  actualRead: number | null;
  isolationPreserved: boolean;
  passed: boolean;
} {
  const clamped = Math.max(0, Math.min(255, Math.floor(byteValue)));
  let ram = createInitialRamState();

  // Seed distinct initial values across all 4 addresses first
  const seedValues = [11, 22, 33, 44];
  for (let addr = 0; addr < 4; addr += 1) {
    ram = setRamAddress(ram, addr as RamAddress);
    ram = setRamDataByte(ram, seedValues[addr]);
    ram = setRamWriteEnable(ram, 1);
    ram = pulseRamClock(ram);
  }

  // Write new byte only to target address
  ram = setRamAddress(ram, address);
  ram = setRamDataByte(ram, clamped);
  ram = setRamWriteEnable(ram, 1);
  ram = pulseRamClock(ram);

  // Read back target address
  ram = setRamWriteEnable(ram, 0);
  ram = readRamAddress(ram, address);
  const actualRead = ram.outputBus ? bitsToByte(ram.outputBus) : null;

  // Check unselected registers kept their seed values
  let isolationPreserved = true;
  for (let addr = 0; addr < 4; addr += 1) {
    if (addr !== address && bitsToByte(ram.registers[addr]) !== seedValues[addr]) {
      isolationPreserved = false;
    }
  }

  return {
    expected: clamped,
    actualRead,
    isolationPreserved,
    passed: actualRead === clamped && isolationPreserved,
  };
}
