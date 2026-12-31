import {
  createInitialState,
  pulseClock,
  setData,
  setSave,
  type HighlightTarget,
  type SimulatorState,
} from './memoryEngine';

export interface FollowBitStage {
  stageNumber: number;
  title: string;
  explanation: string;
  highlights: HighlightTarget[];
  animateClock?: boolean;
  apply: (prev: SimulatorState) => SimulatorState;
}

export const FOLLOW_THE_BIT_STAGES: FollowBitStage[] = [
  {
    stageNumber: 1,
    title: 'Stage 1 — Highlight DATA Switch',
    explanation: 'We want to store the number 1.',
    highlights: ['data'],
    apply: () => setData(createInitialState(), 1),
  },
  {
    stageNumber: 2,
    title: 'Stage 2 — Enable SAVE',
    explanation: 'SAVE allows new information to enter.',
    highlights: ['save', 'lock'],
    apply: (prev) => setSave(prev, 1),
  },
  {
    stageNumber: 3,
    title: 'Stage 3 — Multiplexer Selection',
    explanation: 'The multiplexer selects the new number.',
    highlights: ['mux', 'muxI1'],
    apply: (prev) => prev,
  },
  {
    stageNumber: 4,
    title: 'Stage 4 — Ready at D Input',
    explanation: 'The number is ready to be stored.',
    highlights: ['mux', 'flipFlop'],
    apply: (prev) => prev,
  },
  {
    stageNumber: 5,
    title: 'Stage 5 — Rising Clock Edge',
    explanation: 'The clock tells the memory to update.',
    highlights: ['clock', 'flipFlop'],
    animateClock: true,
    apply: (prev) => pulseClock(prev),
  },
  {
    stageNumber: 6,
    title: 'Stage 6 — Memory Cell Captures Bit',
    explanation: 'The flip-flop remembers 1.',
    highlights: ['flipFlop', 'memory'],
    apply: (prev) => prev,
  },
  {
    stageNumber: 7,
    title: 'Stage 7 — Output LED Illuminates',
    explanation: 'The output shows the stored number.',
    highlights: ['storedOut'],
    apply: (prev) => prev,
  },
  {
    stageNumber: 8,
    title: 'Stage 8 — Feedback Retention Loop',
    explanation:
      'The stored number can return through the feedback path so the memory can keep it.',
    highlights: ['feedback', 'muxI0'],
    apply: (prev) => prev,
  },
];

export function computeFollowBitStateAtStage(stageIndex: number): SimulatorState {
  const clamped = Math.max(0, Math.min(stageIndex, FOLLOW_THE_BIT_STAGES.length - 1));
  let state = createInitialState();
  for (let i = 0; i <= clamped; i += 1) {
    state = FOLLOW_THE_BIT_STAGES[i].apply(state);
  }
  return state;
}
