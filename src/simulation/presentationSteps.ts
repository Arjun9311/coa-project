import {
  createInitialState,
  pulseClock,
  setData,
  setSave,
  type HighlightTarget,
  type SimulatorState,
} from './memoryLogic';

export interface PresentationStep {
  stepNumber: number;
  title: string;
  description: string;
  actionNote: string;
  highlights: HighlightTarget[];
  apply: (previousState: SimulatorState) => SimulatorState;
}

export const PRESENTATION_STEPS: PresentationStep[] = [
  {
    stepNumber: 1,
    title: 'STEP 1 — Introduction',
    description:
      'One-bit memory stores either 0 or 1. Right now, the circuit starts with STORED OUT = 0.',
    actionNote: 'Simulator initialized to 0.',
    highlights: ['flipFlop', 'storedOut'],
    apply: () => createInitialState(),
  },
  {
    stepNumber: 2,
    title: 'STEP 2 — Enter data',
    description:
      'Set DATA = 1 and SAVE = 1. The multiplexer selects the new DATA input, while STORED OUT stays 0 until a rising clock edge arrives.',
    actionNote: 'DATA = 1, SAVE = 1 selected. Waiting for clock.',
    highlights: ['data', 'save', 'mux', 'muxI1'],
    apply: (prev) => {
      const withData = setData(prev, 1);
      return setSave(withData, 1);
    },
  },
  {
    stepNumber: 3,
    title: 'STEP 3 — Save data',
    description:
      'Generate one clock pulse (0 → 1 → 0). On the rising edge, the D flip-flop captures MUX OUT (1), so STORED OUT becomes 1.',
    actionNote: 'Clock pulsed! STORED OUT is now 1.',
    highlights: ['clock', 'flipFlop', 'storedOut'],
    apply: (prev) => pulseClock(prev),
  },
  {
    stepNumber: 4,
    title: 'STEP 4 — Hold data',
    description:
      'Set SAVE = 0 and DATA = 0, then pulse the clock. Because SAVE = 0, the multiplexer routes the feedback path (Q → I0), so STORED OUT remains 1.',
    actionNote: 'Hold mode keeps STORED OUT = 1 even with DATA = 0.',
    highlights: ['save', 'data', 'feedback', 'muxI0', 'mux', 'storedOut'],
    apply: (prev) => {
      const withSaveZero = setSave(prev, 0);
      const withDataZero = setData(withSaveZero, 0);
      return pulseClock(withDataZero);
    },
  },
  {
    stepNumber: 5,
    title: 'STEP 5 — Save a new value',
    description:
      'Set SAVE = 1 (with DATA = 0) and generate a clock pulse. Now the multiplexer selects DATA = 0, and the flip-flop stores STORED OUT = 0.',
    actionNote: 'Clock pulsed with SAVE = 1! STORED OUT is now 0.',
    highlights: ['save', 'data', 'clock', 'flipFlop', 'storedOut'],
    apply: (prev) => {
      const withSaveOne = setSave(prev, 1);
      return pulseClock(withSaveOne);
    },
  },
  {
    stepNumber: 6,
    title: 'STEP 6 — Conclusion',
    description:
      'This circuit demonstrates all three memory operations: data selection (2:1 MUX), clock-controlled storage (D Flip-Flop), and bit retention (Feedback loop).',
    actionNote: 'Presentation complete. Restart or explore freely.',
    highlights: ['data', 'save', 'clock', 'mux', 'flipFlop', 'feedback', 'storedOut'],
    apply: (prev) => prev,
  },
];

/**
 * Deterministically computes the simulator state for any presentation step index (0-based)
 * by replaying steps from Step 1 using the exact simulation logic.
 */
export function computePresentationStateAtStep(stepIndex: number): SimulatorState {
  const clampedIndex = Math.max(0, Math.min(stepIndex, PRESENTATION_STEPS.length - 1));
  let state = createInitialState();
  for (let i = 0; i <= clampedIndex; i += 1) {
    state = PRESENTATION_STEPS[i].apply(state);
  }
  return state;
}
