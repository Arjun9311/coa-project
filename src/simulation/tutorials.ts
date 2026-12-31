import {
  createInitialState,
  pulseClock,
  setData,
  setSave,
  type HighlightTarget,
  type SimulatorState,
} from './memoryLogic';

export interface TeachStep {
  stepNumber: number;
  title: string;
  explanation: string;
  highlights: HighlightTarget[];
  hasClockPulse?: boolean;
  prepareBeforePulse?: (prev: SimulatorState) => SimulatorState;
  apply: (prev: SimulatorState) => SimulatorState;
}

export const TEACH_ME_STEPS: TeachStep[] = [
  {
    stepNumber: 1,
    title: 'Step 1 — Meet the Memory Box',
    explanation: 'This little box can remember only one number, either 0 or 1.',
    highlights: ['memory', 'storedOut', 'flipFlop'],
    apply: () => createInitialState(),
  },
  {
    stepNumber: 2,
    title: 'Step 2 — Choose a Number',
    explanation: 'Let us choose number 1.',
    highlights: ['data', 'muxI1'],
    apply: (prev) => setData(prev, 1),
  },
  {
    stepNumber: 3,
    title: 'Step 3 — Allow Saving',
    explanation: 'Turn on SAVE so the box can accept our number.',
    highlights: ['save', 'mux'],
    apply: (prev) => setSave(prev, 1),
  },
  {
    stepNumber: 4,
    title: 'Step 4 — Press the Clock',
    explanation: 'Press CLOCK to tell the box to remember the number now.',
    highlights: ['clock', 'memory', 'flipFlop'],
    hasClockPulse: true,
    prepareBeforePulse: (prev) => prev,
    apply: (prev) => pulseClock(prev),
  },
  {
    stepNumber: 5,
    title: 'Step 5 — Look at the Result',
    explanation: 'Great! The box remembers 1. The bulb is glowing.',
    highlights: ['memory', 'storedOut'],
    apply: (prev) => prev,
  },
  {
    stepNumber: 6,
    title: 'Step 6 — Change the Input',
    explanation: 'Turn off SAVE and change DATA to 0.',
    highlights: ['save', 'data', 'lock'],
    apply: (prev) => setData(setSave(prev, 0), 0),
  },
  {
    stepNumber: 7,
    title: 'Step 7 — Demonstrate Memory',
    explanation: 'Press CLOCK again. The box still remembers 1 because SAVE is off.',
    highlights: ['clock', 'lock', 'memory', 'feedback', 'storedOut'],
    hasClockPulse: true,
    prepareBeforePulse: (prev) => prev,
    apply: (prev) => pulseClock(prev),
  },
  {
    stepNumber: 8,
    title: 'Step 8 — Replace the Number',
    explanation: 'Turn on SAVE and press CLOCK. Now the box remembers 0.',
    highlights: ['save', 'clock', 'memory', 'flipFlop', 'storedOut'],
    hasClockPulse: true,
    prepareBeforePulse: (prev) => setSave(prev, 1),
    apply: (prev) => pulseClock(setSave(prev, 1)),
  },
  {
    stepNumber: 9,
    title: 'Step 9 — Completion',
    explanation: 'Congratulations! You just learned how a computer remembers information.',
    highlights: ['data', 'save', 'clock', 'memory', 'storedOut', 'mux', 'flipFlop', 'feedback'],
    apply: (prev) => prev,
  },
];

export function computeTeachStateAtStep(stepIndex: number): SimulatorState {
  const clamped = Math.max(0, Math.min(stepIndex, TEACH_ME_STEPS.length - 1));
  let state = createInitialState();
  for (let i = 0; i <= clamped; i += 1) {
    state = TEACH_ME_STEPS[i].apply(state);
  }
  return state;
}

export interface AutoDemoStep {
  demoNumber: number;
  title: string;
  explanation: string;
  setupLabel: string;
  highlights: HighlightTarget[];
  prepare: (prev: SimulatorState) => SimulatorState;
  applyPulse: (prepared: SimulatorState) => SimulatorState;
}

export const AUTO_DEMO_STEPS: AutoDemoStep[] = [
  {
    demoNumber: 1,
    title: 'Demo 1 — Save 1',
    explanation: 'DATA = 1 and SAVE = 1. When CLOCK pulses, the memory box saves 1 and the bulb lights up!',
    setupLabel: 'DATA = 1, SAVE = 1 → Pulse CLOCK → OUTPUT = 1',
    highlights: ['data', 'save', 'clock', 'memory', 'storedOut'],
    prepare: () => setSave(setData(createInitialState(), 1), 1),
    applyPulse: (prepared) => pulseClock(prepared),
  },
  {
    demoNumber: 2,
    title: 'Demo 2 — Remember 1',
    explanation: 'DATA = 0 and SAVE = 0 (locked!). When CLOCK pulses, OUTPUT stays 1 because the box keeps its old number.',
    setupLabel: 'DATA = 0, SAVE = 0 → Pulse CLOCK → OUTPUT remains 1',
    highlights: ['data', 'save', 'lock', 'clock', 'feedback', 'memory', 'storedOut'],
    prepare: (prev) => setSave(setData(prev, 0), 0),
    applyPulse: (prepared) => pulseClock(prepared),
  },
  {
    demoNumber: 3,
    title: 'Demo 3 — Save 0',
    explanation: 'DATA = 0 and SAVE = 1 (unlocked!). When CLOCK pulses, the box replaces 1 with 0 and the bulb turns OFF.',
    setupLabel: 'DATA = 0, SAVE = 1 → Pulse CLOCK → OUTPUT = 0',
    highlights: ['data', 'save', 'clock', 'memory', 'storedOut'],
    prepare: (prev) => setSave(setData(prev, 0), 1),
    applyPulse: (prepared) => pulseClock(prepared),
  },
  {
    demoNumber: 4,
    title: 'Demo 4 — Remember 0',
    explanation: 'DATA = 1 and SAVE = 0 (locked!). Even with new DATA = 1, pulsing CLOCK keeps OUTPUT at 0!',
    setupLabel: 'DATA = 1, SAVE = 0 → Pulse CLOCK → OUTPUT remains 0',
    highlights: ['data', 'save', 'lock', 'clock', 'feedback', 'memory', 'storedOut'],
    prepare: (prev) => setSave(setData(prev, 1), 0),
    applyPulse: (prepared) => pulseClock(prepared),
  },
];

export function computeAutoDemoStateAtStep(stepIndex: number): SimulatorState {
  const clamped = Math.max(0, Math.min(stepIndex, AUTO_DEMO_STEPS.length - 1));
  let state = createInitialState();
  for (let i = 0; i <= clamped; i += 1) {
    const prepared = AUTO_DEMO_STEPS[i].prepare(state);
    state = AUTO_DEMO_STEPS[i].applyPulse(prepared);
  }
  return state;
}
