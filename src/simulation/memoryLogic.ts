export type Bit = 0 | 1;

export type ClockEdge = 'none' | 'rising' | 'falling';

export type HighlightTarget =
  | 'data'
  | 'save'
  | 'clock'
  | 'power'
  | 'mux'
  | 'muxI0'
  | 'muxI1'
  | 'flipFlop'
  | 'feedback'
  | 'storedOut'
  | 'memory'
  | 'lock';

export type MemoryAnimationType = 'none' | 'store-1' | 'store-0' | 'blocked';

export interface TimingSample {
  id: number;
  data: Bit;
  save: Bit;
  clock: Bit;
  storedBit: Bit;
  risingEdge: boolean;
  label: string;
}

export interface SimulatorState {
  powerOn: boolean;
  data: Bit;
  save: Bit;
  clock: Bit;
  storedBit: Bit;
  muxOutput: Bit;
  lastEdge: ClockEdge;
  risingEdgeCount: number;
  animationNonce: number;
  lastAnimation: MemoryAnimationType;
  eventMessage: string;
  history: TimingSample[];
}

const MAX_HISTORY_LENGTH = 24;

export function computeMuxOutput(save: Bit, data: Bit, storedBit: Bit): Bit {
  return save === 1 ? data : storedBit;
}

function appendHistory(
  history: TimingSample[],
  sample: Omit<TimingSample, 'id'>
): TimingSample[] {
  const nextId = history.length > 0 ? history[history.length - 1].id + 1 : 0;
  const nextHistory = [...history, { ...sample, id: nextId }];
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

  return {
    powerOn: true,
    data,
    save,
    clock,
    storedBit,
    muxOutput: computeMuxOutput(save, data, storedBit),
    lastEdge: 'none',
    risingEdgeCount: 0,
    animationNonce: 0,
    lastAnimation: 'none',
    eventMessage: 'Memory starts at 0. Choose a number, turn on SAVE, and press CLOCK.',
    history: [
      {
        id: 0,
        data,
        save,
        clock,
        storedBit,
        risingEdge: false,
        label: 'Init',
      },
    ],
  };
}

export function setPower(state: SimulatorState, nextPower: boolean): SimulatorState {
  if (state.powerOn === nextPower) {
    return state;
  }

  if (!nextPower) {
    return {
      ...state,
      powerOn: false,
      data: 0,
      save: 0,
      clock: 0,
      storedBit: 0,
      muxOutput: 0,
      lastEdge: 'none',
      lastAnimation: 'none',
      eventMessage: 'Power OFF — Memory cleared.',
      history: appendHistory(state.history, {
        data: 0,
        save: 0,
        clock: 0,
        storedBit: 0,
        risingEdge: false,
        label: 'PWR OFF',
      }),
    };
  }

  return {
    ...state,
    powerOn: true,
    data: 0,
    save: 0,
    clock: 0,
    storedBit: 0,
    muxOutput: 0,
    lastEdge: 'none',
    lastAnimation: 'none',
    eventMessage: 'Power ON — Circuit active. Memory initialized to 0.',
    history: appendHistory(state.history, {
      data: 0,
      save: 0,
      clock: 0,
      storedBit: 0,
      risingEdge: false,
      label: 'PWR ON',
    }),
  };
}

export function togglePower(state: SimulatorState): SimulatorState {
  return setPower(state, !state.powerOn);
}

export function setData(state: SimulatorState, nextData: Bit): SimulatorState {
  if (!state.powerOn || state.data === nextData) {
    return state;
  }

  const muxOutput = computeMuxOutput(state.save, nextData, state.storedBit);
  const eventMessage =
    state.save === 1
      ? `You selected ${nextData}. Press CLOCK to save your new number.`
      : `You changed the input to ${nextData}, but saving is disabled. Your memory still remembers ${state.storedBit}.`;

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
      storedBit: state.storedBit,
      risingEdge: false,
      label: `DATA=${nextData}`,
    }),
  };
}

export function toggleData(state: SimulatorState): SimulatorState {
  return setData(state, state.data === 1 ? 0 : 1);
}

export function setSave(state: SimulatorState, nextSave: Bit): SimulatorState {
  if (!state.powerOn || state.save === nextSave) {
    return state;
  }

  const muxOutput = computeMuxOutput(nextSave, state.data, state.storedBit);
  const eventMessage =
    nextSave === 1
      ? `Ready to save new information. Press CLOCK to store ${state.data}.`
      : `Keeping the previous information (${state.storedBit}).`;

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
      storedBit: state.storedBit,
      risingEdge: false,
      label: `SAVE=${nextSave}`,
    }),
  };
}

export function toggleSave(state: SimulatorState): SimulatorState {
  return setSave(state, state.save === 1 ? 0 : 1);
}

export function setClock(state: SimulatorState, nextClock: Bit): SimulatorState {
  if (!state.powerOn || state.clock === nextClock) {
    return state;
  }

  // Rising edge: 0 -> 1 captures muxOutput into storedBit
  if (state.clock === 0 && nextClock === 1) {
    const capturedBit = state.save === 1 ? state.data : state.storedBit;
    const nextMuxOutput = computeMuxOutput(state.save, state.data, capturedBit);
    const lastAnimation: MemoryAnimationType =
      state.save === 1 ? (capturedBit === 1 ? 'store-1' : 'store-0') : 'blocked';

    const eventMessage =
      state.save === 1
        ? `Success! Your memory now remembers ${capturedBit}.`
        : `Saving is disabled. Your memory still remembers ${capturedBit}!`;

    return {
      ...state,
      clock: 1,
      storedBit: capturedBit,
      muxOutput: nextMuxOutput,
      lastEdge: 'rising',
      risingEdgeCount: state.risingEdgeCount + 1,
      animationNonce: state.animationNonce + 1,
      lastAnimation,
      eventMessage,
      history: appendHistory(state.history, {
        data: state.data,
        save: state.save,
        clock: 1,
        storedBit: capturedBit,
        risingEdge: true,
        label: 'CLK ↑',
      }),
    };
  }

  // Falling edge: 1 -> 0 keeps storedBit unchanged
  return {
    ...state,
    clock: 0,
    lastEdge: 'falling',
    eventMessage: `Clock returned to 0. Memory still remembers ${state.storedBit}.`,
    history: appendHistory(state.history, {
      data: state.data,
      save: state.save,
      clock: 0,
      storedBit: state.storedBit,
      risingEdge: false,
      label: 'CLK ↓',
    }),
  };
}

export function toggleClock(state: SimulatorState): SimulatorState {
  return setClock(state, state.clock === 1 ? 0 : 1);
}

/**
 * Completes a clock pulse from a HIGH state back to LOW while preserving
 * the rising-edge indicator and the success/retention message.
 */
export function finishClockPulse(state: SimulatorState): SimulatorState {
  if (!state.powerOn || state.clock === 0) {
    return state;
  }

  const fallen = setClock(state, 0);
  const eventMessage =
    fallen.save === 1
      ? `Success! Your memory now remembers ${fallen.storedBit}.`
      : `Saving is disabled. Your memory still remembers ${fallen.storedBit}!`;

  return {
    ...fallen,
    lastEdge: 'rising',
    eventMessage,
  };
}

/**
 * Executes a full 0 -> 1 -> 0 clock pulse synchronously using the core clock logic.
 * If the clock starts at 1, it returns to 0 first so a clean rising edge occurs.
 */
export function pulseClock(state: SimulatorState): SimulatorState {
  if (!state.powerOn) {
    return state;
  }
  const lowState = state.clock === 1 ? setClock(state, 0) : state;
  const highState = setClock(lowState, 1);
  return finishClockPulse(highState);
}

export function resetSimulation(): SimulatorState {
  return createInitialState();
}
