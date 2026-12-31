import type { Bit, SimulatorState } from './memoryEngine';
import type { RegisterState } from './registerEngine';
import type { RamAddress, RamState } from './ramEngine';

export interface SimulationSnapshot {
  simState: SimulatorState;
  registerState: RegisterState;
  ramState: RamState;
}

export interface OperationHistoryEntry {
  id: number;
  opNumber: number;
  timestamp: string;
  source: '1-Bit' | '8-Bit' | 'RAM';
  dataDisplay: string;
  save: Bit;
  previousOutput: string;
  newOutput: string;
  operationType: string;
  selectedAddress?: string;
  snapshot: SimulationSnapshot;
}

export function formatTimeStamp(date = new Date()): string {
  return date.toLocaleTimeString([], {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function createHistoryEntry(
  prevEntries: OperationHistoryEntry[],
  params: Omit<OperationHistoryEntry, 'id' | 'opNumber' | 'timestamp'>
): OperationHistoryEntry {
  const nextOp =
    prevEntries.length > 0 ? prevEntries[prevEntries.length - 1].opNumber + 1 : 1;
  return {
    ...params,
    id: Date.now() + nextOp,
    opNumber: nextOp,
    timestamp: formatTimeStamp(),
  };
}

export function buildHistoryCsv(entries: OperationHistoryEntry[]): string {
  const header = [
    'Op #',
    'Timestamp',
    'Module',
    'DATA',
    'SAVE/WE',
    'Previous Output',
    'New Output',
    'Operation Type',
    'Address',
  ].join(',');

  const rows = entries.map((e) =>
    [
      e.opNumber,
      `"${e.timestamp}"`,
      `"${e.source}"`,
      `"${e.dataDisplay}"`,
      e.save,
      `"${e.previousOutput}"`,
      `"${e.newOutput}"`,
      `"${e.operationType}"`,
      `"${e.selectedAddress ?? '—'}"`,
    ].join(',')
  );

  return [header, ...rows].join('\n');
}

export function formatAddressLabel(address?: RamAddress): string | undefined {
  if (address === undefined) return undefined;
  return `${address.toString(2).padStart(2, '0')} (R${address})`;
}
