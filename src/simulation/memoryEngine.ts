export type Bit = 0 | 1;

export type ClockEdge = 'none' | 'rising' | 'falling';

export type ClockSpeedHz = 0.25 | 0.5 | 1 | 2 | 5;

export type HighlightTarget =
  | 'data'
  | 'save'
  | 'clock'
  | 'mux'
  | 'muxI0'
  | 'muxI1'
  | 'flipFlop'
  | 'feedback'
  | 'storedOut'
  | 'memory'
  | 'lock';

export type MemoryAnimationType = 'none' | 'store-1' | 'store-0' | 'blocked';

export type OperationMarker =
  | 'INIT'
  | 'WRITE 1'
  | 'WRITE 0'
  | 'HOLD 1'
  | 'HOLD 0'
  | 'COMB'
  | 'CLK ↓';

export interface TimingSample {
  id: number;
  timestamp: number;
  data: Bit;
  save: Bit;
  clock: Bit;
  muxOutput: Bit;
  storedBit: Bit;
  risingEdge: boolean;
  label: string;
  operationLabel: OperationMarker;
}

export interface SimulatorState {
  data: Bit;
  save: Bit;
  clock: Bit;
  previousClock: Bit;
  storedBit: Bit;
  previousValue: Bit;
  muxOutput: Bit;
  clockCount: number;
  writeCount: number;
  holdCount: number;
  readCount: number;
  lastEdge: ClockEdge;
  risingEdgeCount: number;
  animationNonce: number;
  lastAnimation: MemoryAnimationType;
  eventMessage: string;
  history: TimingSample[];
}

const MAX_HISTORY_LENGTH = 64;

export function computeMuxOutput(save: Bit, data: Bit, storedBit: Bit): Bit {
  return save === 1 ? data : storedBit;
}

function appendHistory(
  history: TimingSample[],
  sample: Omit<TimingSample, 'id' | 'timestamp'>
): TimingSample[] {
  const nextId = history.length > 0 ? history[history.length - 1].id + 1 : 0;
  const nextHistory = [
    ...history,
    { ...sample, id: nextId, timestamp: Date.now() },
  ];
  if (nextHistory.length > MAX_HISTORY_LENGTH) {
    return nextHistory.slice(nextHistory.length - MAX_HISTORY_LENGTH);
  }
  return nextHistory;
}

export function createInitialState(): SimulatorState {
  const data: Bit = 0;
  const save: Bit = 0;
  const clock: Bit = 0;
  const storedBit: Bit = 0;
  const muxOutput = computeMuxOutput(save, data, storedBit);

  return {
    data,
    save,
    clock,
    previousClock: 0,
    storedBit,
    previousValue: 0,
    muxOutput,
    clockCount: 0,
    writeCount: 0,
    holdCount: 0,
    readCount: 0,
    lastEdge: 'none',
    risingEdgeCount: 0,
    animationNonce: 0,
    lastAnimation: 'none',
    eventMessage: 'Memory starts at 0. Choose DATA, set SAVE, and pulse CLOCK.',
    history: [
      {
        id: 0,
        timestamp: Date.now(),
        data,
        save,
        clock,
        muxOutput,
        storedBit,
        risingEdge: false,
        label: 'Init',
        operationLabel: 'INIT',
      },
    ],
  };
}

export function setData(state: SimulatorState, nextData: Bit): SimulatorState {
  if (state.data === nextData) {
    return state;
  }

  const muxOutput = computeMuxOutput(state.save, nextData, state.storedBit);
  const eventMessage =
    state.save === 1
      ? `DATA set to ${nextData}. Press CLOCK to store ${nextData}.`
      : `DATA changed to ${nextData}, but SAVE = 0. New data ignored on clock; memory holds ${state.storedBit}.`;

  return {
    ...state,
    data: nextData,
    muxOutput,
    lastEdge: 'none',
    eventMessage,
    history: appendHistory(state.history, {
      data: nextData,
      save: state.save,
      clock: state.clock,
      muxOutput,
      storedBit: state.storedBit,
      risingEdge: false,
      label: `D=${nextData}`,
      operationLabel: 'COMB',
    }),
  };
}

export function toggleData(state: SimulatorState): SimulatorState {
  return setData(state, state.data === 1 ? 0 : 1);
}

export function setSave(state: SimulatorState, nextSave: Bit): SimulatorState {
  if (state.save === nextSave) {
    return state;
  }

  const muxOutput = computeMuxOutput(nextSave, state.data, state.storedBit);
  const eventMessage =
    nextSave === 1
      ? `SAVE enabled (1). Multiplexer routes DATA (${state.data}) to D input.`
      : `SAVE disabled (0). Lock closed — feedback keeps ${state.storedBit}.`;

  return {
    ...state,
    save: nextSave,
    muxOutput,
    lastEdge: 'none',
    eventMessage,
    history: appendHistory(state.history, {
      data: state.data,
      save: nextSave,
      clock: state.clock,
      muxOutput,
      storedBit: state.storedBit,
      risingEdge: false,
      label: `S=${nextSave}`,
      operationLabel: 'COMB',
    }),
  };
}

export function toggleSave(state: SimulatorState): SimulatorState {
  return setSave(state, state.save === 1 ? 0 : 1);
}

export function setClock(state: SimulatorState, nextClock: Bit): SimulatorState {
  if (state.clock === nextClock) {
    return state;
  }

  const prevClock = state.clock;
  const isRisingEdge = prevClock === 0 && nextClock === 1;

  if (isRisingEdge) {
    const muxBeforeEdge = computeMuxOutput(state.save, state.data, state.storedBit);
    const nextStored = muxBeforeEdge;
    const nextMuxOutput = computeMuxOutput(state.save, state.data, nextStored);
    const isWrite = state.save === 1;
    const lastAnimation: MemoryAnimationType = isWrite
      ? nextStored === 1
        ? 'store-1'
        : 'store-0'
      : 'blocked';

    const operationLabel: OperationMarker = isWrite
      ? nextStored === 1
        ? 'WRITE 1'
        : 'WRITE 0'
      : nextStored === 1
      ? 'HOLD 1'
      : 'HOLD 0';

    const eventMessage = isWrite
      ? `Rising clock edge: ${operationLabel}. Memory now stores ${nextStored}.`
      : `New data ignored. Previous information (${nextStored}) retained. Memory hold successful.`;

    return {
      ...state,
      clock: 1,
      previousClock: prevClock,
      previousValue: state.storedBit,
      storedBit: nextStored,
      muxOutput: nextMuxOutput,
      clockCount: state.clockCount + 1,
      writeCount: state.writeCount + (isWrite ? 1 : 0),
      holdCount: state.holdCount + (isWrite ? 0 : 1),
      lastEdge: 'rising',
      risingEdgeCount: state.risingEdgeCount + 1,
      animationNonce: state.animationNonce + 1,
      lastAnimation,
      eventMessage,
      history: appendHistory(state.history, {
        data: state.data,
        save: state.save,
        clock: 1,
        muxOutput: nextMuxOutput,
        storedBit: nextStored,
        risingEdge: true,
        label: operationLabel,
        operationLabel,
      }),
    };
  }

  // Falling edge: 1 -> 0 keeps storedBit unchanged
  return {
    ...state,
    clock: 0,
    previousClock: prevClock,
    lastEdge: 'falling',
    eventMessage: `Clock fell to 0. Stored value remains ${state.storedBit}.`,
    history: appendHistory(state.history, {
      data: state.data,
      save: state.save,
      clock: 0,
      muxOutput: state.muxOutput,
      storedBit: state.storedBit,
      risingEdge: false,
      label: 'CLK ↓',
      operationLabel: 'CLK ↓',
    }),
  };
}

export function toggleClock(state: SimulatorState): SimulatorState {
  return setClock(state, state.clock === 1 ? 0 : 1);
}

export function finishClockPulse(state: SimulatorState): SimulatorState {
  if (state.clock === 0) {
    return state;
  }

  const fallen = setClock(state, 0);
  const eventMessage =
    fallen.save === 1
      ? `Success! Memory wrote ${fallen.storedBit} on the rising clock edge.`
      : `Memory hold successful. Previous value (${fallen.storedBit}) retained.`;

  return {
    ...fallen,
    lastEdge: 'rising',
    eventMessage,
  };
}

export function pulseClock(state: SimulatorState): SimulatorState {
  const lowState = state.clock === 1 ? setClock(state, 0) : state;
  const highState = setClock(lowState, 1);
  return finishClockPulse(highState);
}

export function clearWaveformHistory(state: SimulatorState): SimulatorState {
  return {
    ...state,
    history: [
      {
        id: 0,
        timestamp: Date.now(),
        data: state.data,
        save: state.save,
        clock: state.clock,
        muxOutput: state.muxOutput,
        storedBit: state.storedBit,
        risingEdge: false,
        label: 'Clear',
        operationLabel: 'INIT',
      },
    ],
  };
}

export function recordReadObservation(state: SimulatorState): SimulatorState {
  return {
    ...state,
    readCount: state.readCount + 1,
  };
}

export function resetSimulation(): SimulatorState {
  return createInitialState();
}
