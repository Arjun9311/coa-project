import React, { useMemo, useState } from 'react';
import type { SimulatorState } from '../simulation/memoryEngine';
import { bitsToByte, type RegisterState } from '../simulation/registerEngine';
import { computeRamStats, type RamState } from '../simulation/ramEngine';

interface ChallengeModeProps {
  simState: SimulatorState;
  registerState: RegisterState;
  ramState: RamState;
  onJumpToModule: (tab: 'one-bit' | 'eight-bit' | 'mini-ram') => void;
  onResetAll: () => void;
}

interface ChallengeSpec {
  id: number;
  title: string;
  goal: string;
  hint: string;
  targetModule: 'one-bit' | 'eight-bit' | 'mini-ram';
  check: (ctx: {
    simState: SimulatorState;
    registerState: RegisterState;
    ramState: RamState;
    everStoredOne: boolean;
  }) => boolean;
}

const CHALLENGES: ChallengeSpec[] = [
  {
    id: 1,
    title: 'Challenge 1: Store the number 1',
    goal: 'Make 1-bit STORED Q equal 1 using DATA=1, SAVE=1, and a rising CLOCK.',
    hint: 'Go to One-Bit Simulator, set DATA = 1 and SAVE = 1, then click Pulse Clock.',
    targetModule: 'one-bit',
    check: ({ simState }) => simState.storedBit === 1,
  },
  {
    id: 2,
    title: 'Challenge 2: Change DATA to 0 while keeping Q = 1',
    goal: 'Keep 1-bit stored value at 1 while DATA switch is set to 0.',
    hint: 'First store 1, then turn SAVE = 0 (Hold) and set DATA = 0.',
    targetModule: 'one-bit',
    check: ({ simState }) => simState.storedBit === 1 && simState.data === 0,
  },
  {
    id: 3,
    title: 'Challenge 3: Store the number 0 (after storing 1)',
    goal: 'Overwrite a stored 1 back to 0 using SAVE=1, DATA=0, and CLOCK.',
    hint: 'After storing 1 at least once, set DATA = 0, SAVE = 1, and pulse CLOCK.',
    targetModule: 'one-bit',
    check: ({ simState, everStoredOne }) =>
      everStoredOne && simState.storedBit === 0 && simState.writeCount >= 2,
  },
  {
    id: 4,
    title: 'Challenge 4: Store decimal 65 in the 8-bit register',
    goal: 'Load decimal 65 (01000001) into the 8-bit register.',
    hint: 'Open Eight-Bit Register, enter 65 (or toggle D6 & D0), enable SAVE, and pulse CLOCK.',
    targetModule: 'eight-bit',
    check: ({ registerState }) => bitsToByte(registerState.storedBits) === 65,
  },
  {
    id: 5,
    title: 'Challenge 5: Store the character A',
    goal: 'Store ASCII character "A" (0x41) in the 8-bit register.',
    hint: 'Type "A" in the ASCII Char box in Eight-Bit Register, click Load Char, then Save Byte.',
    targetModule: 'eight-bit',
    check: ({ registerState }) => bitsToByte(registerState.storedBits) === 65,
  },
  {
    id: 6,
    title: 'Challenge 6: Write different values into two RAM addresses',
    goal: 'Store two distinct non-zero bytes in any two registers of Mini RAM.',
    hint: 'In Mini RAM, select address 00 and write a byte, then select 01 and write a different byte.',
    targetModule: 'mini-ram',
    check: ({ ramState }) => {
      const nonZero = ramState.registers
        .map((r) => bitsToByte(r))
        .filter((v) => v !== 0);
      return new Set(nonZero).size >= 2;
    },
  },
  {
    id: 7,
    title: 'Challenge 7: Read stored value without modifying memory',
    goal: 'Enable READ ENABLE = 1 on Mini RAM to output a register value on the read bus.',
    hint: 'In Mini RAM, click READ ENABLE to turn it to 1 while a register holds data.',
    targetModule: 'mini-ram',
    check: ({ ramState }) => ramState.readEnable === 1 && ramState.readCount >= 1,
  },
  {
    id: 8,
    title: 'Challenge 8: Store the word NIAT and retrieve it',
    goal: 'Store N, I, A, T across RAM addresses 00–11 and read from RAM.',
    hint: 'Use "Store My Name in RAM" with NIAT, then click "Read My Name".',
    targetModule: 'mini-ram',
    check: ({ ramState }) => {
      const stats = computeRamStats(ramState);
      return stats.storedText === 'NIAT' && ramState.readCount >= 1;
    },
  },
];

export const ChallengeMode: React.FC<ChallengeModeProps> = ({
  simState,
  registerState,
  ramState,
  onJumpToModule,
  onResetAll,
}) => {
  const [unlockedIds, setUnlockedIds] = useState<number[]>([]);
  const [everStoredOne, setEverStoredOne] = useState(false);
  const [showHintId, setShowHintId] = useState<number | null>(null);

  if (simState.storedBit === 1 && !everStoredOne) {
    setEverStoredOne(true);
  }

  // Evaluate live state and latch completed challenges authentically
  const completedSet = useMemo(() => {
    const set = new Set<number>(unlockedIds);
    CHALLENGES.forEach((ch) => {
      if (ch.check({ simState, registerState, ramState, everStoredOne })) {
        set.add(ch.id);
      }
    });
    return set;
  }, [everStoredOne, ramState, registerState, simState, unlockedIds]);

  if (completedSet.size > unlockedIds.length) {
    setUnlockedIds(Array.from(completedSet));
  }

  const scorePct = Math.round((completedSet.size / CHALLENGES.length) * 100);

  const handleRetry = () => {
    setUnlockedIds([]);
    setEverStoredOne(false);
    setShowHintId(null);
    onResetAll();
  };

  return (
    <section className="panel challenge-panel" aria-label="Can You Control Memory Challenge Mode">
      <div className="panel-heading">
        <div>
          <span className="course-pill">Interactive Challenge Mode</span>
          <h2>Can You Control Memory?</h2>
          <p className="panel-subtitle">
            Complete all 8 real-hardware tasks. Progress is validated directly from live simulator states!
          </p>
        </div>

        <div className="challenge-score-box">
          <div className="score-text">
            Completed: <strong>{completedSet.size} / {CHALLENGES.length}</strong> ({scorePct}%)
          </div>
          <button type="button" className="btn btn-sm btn-outline" onClick={handleRetry}>
            ↺ Retry Challenges
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="challenge-progress-track" aria-label={`Progress ${scorePct}%`}>
        <div className="challenge-progress-fill" style={{ width: `${scorePct}%` }} />
      </div>

      <div className="challenge-grid">
        {CHALLENGES.map((ch) => {
          const done = completedSet.has(ch.id);
          const hintVisible = showHintId === ch.id;
          return (
            <article key={ch.id} className={`challenge-card ${done ? 'is-completed' : ''}`}>
              <div className="challenge-card-top">
                <h3>{ch.title}</h3>
                <span className={`result-badge ${done ? 'is-pass' : 'is-pending'}`}>
                  {done ? '✓ DONE' : 'PENDING'}
                </span>
              </div>
              <p className="challenge-goal">{ch.goal}</p>

              {hintVisible && <p className="challenge-hint">💡 Hint: {ch.hint}</p>}

              <div className="challenge-card-actions">
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => onJumpToModule(ch.targetModule)}
                >
                  Open Lab →
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline"
                  onClick={() => setShowHintId(hintVisible ? null : ch.id)}
                >
                  {hintVisible ? 'Hide Hint' : 'Hint'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
