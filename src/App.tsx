import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { BooleanEquationSolver } from './components/BooleanEquationSolver';
import { ChallengeMode } from './components/ChallengeMode';
import { CinematicIntro } from './components/CinematicIntro';
import { CircuitDiagram } from './components/CircuitDiagram';
import { CircuitVerseGuide } from './components/CircuitVerseGuide';
import { ControlPanel } from './components/ControlPanel';
import { ExaminerMode } from './components/ExaminerMode';
import { FollowTheBitPanel } from './components/FollowTheBitPanel';
import { HistoryTimeTravel } from './components/HistoryTimeTravel';
import { InteractiveQuiz } from './components/InteractiveQuiz';
import {
  ProjectInfoSection,
  UnderstandCircuitSection,
  VivaSection,
} from './components/LearningSections';
import { PresentationMode } from './components/PresentationMode';
import { RAMModule } from './components/RAMModule';
import { Register8Bit } from './components/Register8Bit';
import { SchoolNotebook } from './components/SchoolNotebook';
import { SimpleMemoryStage } from './components/SimpleMemoryStage';
import { AutoDemoPanel, TeachMePanel } from './components/TeachAndDemoBar';
import { TimingDiagram } from './components/TimingDiagram';
import { TruthTable } from './components/TruthTable';
import { XRayMode } from './components/XRayMode';
import {
  clearWaveformHistory,
  createInitialState,
  finishClockPulse,
  pulseClock,
  resetSimulation,
  setClock,
  setData,
  setSave,
  toggleClock,
  toggleData,
  toggleSave,
  type Bit,
  type ClockSpeedHz,
  type HighlightTarget,
  type SimulatorState,
} from './simulation/memoryEngine';
import {
  bitsToBinaryString,
  bitsToByte,
  clearRegister,
  createInitialRegisterState,
  holdByteInRegister,
  pulseRegisterClock,
  saveByteToRegister,
  setAllRegisterDataBits,
  setRegisterDataByte,
  setRegisterSave,
  toggleAllRegisterDataBits,
  toggleRegisterDataBit,
  type RegisterState,
} from './simulation/registerEngine';
import {
  createInitialRamState,
  pulseRamClock,
  readRamAddress,
  setRamAddress,
  setRamAddressBits,
  setRamDataByte,
  setRamReadEnable,
  setRamWriteEnable,
  toggleRamDataBit,
  writeByteToRamAddress,
  type RamAddress,
  type RamState,
} from './simulation/ramEngine';
import {
  createHistoryEntry,
  formatAddressLabel,
  type OperationHistoryEntry,
} from './simulation/historyEngine';
import {
  computeFollowBitStateAtStage,
  FOLLOW_THE_BIT_STAGES,
} from './simulation/followTheBit';
import {
  AUTO_DEMO_STEPS,
  computeAutoDemoStateAtStep,
  computeTeachStateAtStep,
  TEACH_ME_STEPS,
} from './simulation/tutorials';
import { soundEngine } from './utils/soundEngine';
import { voiceNarrator } from './utils/voiceNarrator';

const LazyMemoryChip3D = React.lazy(() =>
  import('./components/MemoryChip3D').then((m) => ({ default: m.MemoryChip3D }))
);

export type NavModule =
  | 'home'
  | 'learn'
  | 'one-bit'
  | 'explore'
  | 'eight-bit'
  | 'mini-ram'
  | 'timing'
  | 'challenges'
  | 'examiner'
  | 'presentation';

const NAV_ITEMS: { id: NavModule; label: string; icon: string }[] = [
  { id: 'home', label: 'Home', icon: '🏠' },
  { id: 'learn', label: 'Learn the Basics', icon: '🎓' },
  { id: 'one-bit', label: 'One-Bit Simulator', icon: '⚡' },
  { id: 'explore', label: 'Explore Inside', icon: '🧊' },
  { id: 'eight-bit', label: 'Eight-Bit Register', icon: '🧩' },
  { id: 'mini-ram', label: 'Mini RAM', icon: '🗄️' },
  { id: 'timing', label: 'Timing Analyzer', icon: '📈' },
  { id: 'challenges', label: 'Challenge Mode', icon: '🏆' },
  { id: 'examiner', label: 'Examiner Mode', icon: '🧪' },
  { id: 'presentation', label: 'Presentation Mode', icon: '🖥️' },
];

const INTRO_STORAGE_KEY = 'bitlab-intro-seen-v1';
const PULSE_HIGH_MS = 450;

export function App() {
  // Navigation & Theme
  const [activeNav, setActiveNav] = useState<NavModule>('home');
  const [navCollapsed, setNavCollapsed] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [lowPerfMode, setLowPerfMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  // Cinematic Intro (show only once automatically, replayable anytime)
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(INTRO_STORAGE_KEY) !== '1';
    } catch {
      return false;
    }
  });

  // Core Centralized Simulation States (Single Source of Truth)
  const [simState, setSimState] = useState<SimulatorState>(() => createInitialState());
  const [registerState, setRegisterState] = useState<RegisterState>(() =>
    createInitialRegisterState()
  );
  const [ramState, setRamState] = useState<RamState>(() => createInitialRamState());

  // 1-Bit Engine Execution Controls
  const [oneBitView, setOneBitView] = useState<'simple' | 'engineering'>('engineering');
  const [clockSpeedHz, setClockSpeedHz] = useState<ClockSpeedHz>(1);
  const [autoClockRunning, setAutoClockRunning] = useState(false);
  const [simPaused, setSimPaused] = useState(false);
  const [isPulsing, setIsPulsing] = useState(false);

  // Walkthroughs & Demos
  const [walkthrough, setWalkthrough] = useState<'none' | 'teach' | 'demo' | 'follow'>('none');
  const [teachIndex, setTeachIndex] = useState(0);
  const [demoIndex, setDemoIndex] = useState(0);
  const [demoPlaying, setDemoPlaying] = useState(false);
  const [followIndex, setFollowIndex] = useState(0);
  const [followPlaying, setFollowPlaying] = useState(false);
  const [followSpeed, setFollowSpeed] = useState(1);

  // History & Time Travel
  const [opHistory, setOpHistory] = useState<OperationHistoryEntry[]>([]);
  const [historyCursor, setHistoryCursor] = useState<number>(-1);

  // Audio & Voice
  const [soundMuted, setSoundMuted] = useState(true);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [voiceSpeaking, setVoiceSpeaking] = useState(false);
  const [voicePaused, setVoicePaused] = useState(false);
  const [voiceRate, setVoiceRate] = useState(1);

  // Fullscreen
  const [isFullscreen, setIsFullscreen] = useState(false);
  const appRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const simRef = useRef(simState);
  simRef.current = simState;
  const regRef = useRef(registerState);
  regRef.current = registerState;
  const ramRef = useRef(ramState);
  ramRef.current = ramState;

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setIsPulsing(false);
  }, []);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      clearAllTimers();
      voiceNarrator.stop();
    };
  }, [clearAllTimers]);

  const recordOperation = useCallback(
    (
      source: '1-Bit' | '8-Bit' | 'RAM',
      dataDisplay: string,
      save: Bit,
      previousOutput: string,
      newOutput: string,
      operationType: string,
      nextSim: SimulatorState,
      nextReg: RegisterState,
      nextRam: RamState,
      selectedAddress?: RamAddress
    ) => {
      setOpHistory((prev) => {
        const sliced = historyCursor >= 0 ? prev.slice(0, historyCursor + 1) : [];
        const entry = createHistoryEntry(sliced, {
          source,
          dataDisplay,
          save,
          previousOutput,
          newOutput,
          operationType,
          selectedAddress: formatAddressLabel(selectedAddress),
          snapshot: {
            simState: nextSim,
            registerState: nextReg,
            ramState: nextRam,
          },
        });
        const nextList = [...sliced, entry];
        setHistoryCursor(nextList.length - 1);
        return nextList;
      });
    },
    [historyCursor]
  );

  // ==================== 1-BIT HANDLERS ====================
  const handleToggleData = () => {
    if (simPaused || isPulsing || walkthrough === 'demo') return;
    soundEngine.playToggle();
    setSimState((prev) => toggleData(prev));
  };

  const handleToggleSave = () => {
    if (simPaused || isPulsing || walkthrough === 'demo') return;
    soundEngine.playToggle();
    setSimState((prev) => toggleSave(prev));
  };

  const handleToggleClock = () => {
    if (simPaused || isPulsing || autoClockRunning || walkthrough === 'demo') return;
    soundEngine.playClockPulse();
    const prev = simRef.current;
    const next = toggleClock(prev);
    setSimState(next);
    if (next.lastEdge === 'rising') {
      if (next.save === 1) soundEngine.playWriteSuccess();
      else soundEngine.playLockHold();
      recordOperation(
        '1-Bit',
        String(next.data),
        next.save,
        String(prev.storedBit),
        String(next.storedBit),
        next.save === 1 ? `WRITE ${next.storedBit}` : `HOLD ${next.storedBit}`,
        next,
        regRef.current,
        ramRef.current
      );
    }
  };

  const triggerVisualPulse = useCallback(
    (prepare?: (prev: SimulatorState) => SimulatorState) => {
      clearAllTimers();
      setIsPulsing(true);
      soundEngine.playClockPulse();

      const base = prepare ? prepare(simRef.current) : simRef.current;
      const lowFirst = base.clock === 1 ? setClock(base, 0) : base;
      const risen = setClock(lowFirst, 1);
      setSimState(risen);

      if (risen.save === 1) soundEngine.playWriteSuccess();
      else soundEngine.playLockHold();

      scheduleTimer(() => {
        const finished = finishClockPulse(risen);
        setSimState(finished);
        setIsPulsing(false);
        recordOperation(
          '1-Bit',
          String(finished.data),
          finished.save,
          String(base.storedBit),
          String(finished.storedBit),
          finished.save === 1 ? `WRITE ${finished.storedBit}` : `HOLD ${finished.storedBit}`,
          finished,
          regRef.current,
          ramRef.current
        );
      }, lowPerfMode ? 180 : PULSE_HIGH_MS);
    },
    [clearAllTimers, lowPerfMode, recordOperation, scheduleTimer]
  );

  const handlePulseClock = () => {
    if (simPaused || isPulsing || autoClockRunning || walkthrough === 'demo') return;
    triggerVisualPulse();
  };

  const handleSingleStep = () => {
    if (simPaused || isPulsing || autoClockRunning) return;
    handleToggleClock();
  };

  // Automatic Clock Loop
  useEffect(() => {
    if (!autoClockRunning || simPaused) return;
    const halfPeriodMs = Math.max(100, Math.round(500 / clockSpeedHz));
    const timer = window.setInterval(() => {
      setSimState((prev) => {
        const nextClock: Bit = prev.clock === 0 ? 1 : 0;
        const updated = setClock(prev, nextClock);
        if (nextClock === 1) {
          soundEngine.playClockPulse();
        }
        return updated;
      });
    }, halfPeriodMs);
    return () => window.clearInterval(timer);
  }, [autoClockRunning, clockSpeedHz, simPaused]);

  const handleReplayLastOneBit = () => {
    if (simPaused || autoClockRunning) return;
    const prev = simRef.current;
    triggerVisualPulse(() => prev);
  };

  const handleResetEverything = () => {
    clearAllTimers();
    setAutoClockRunning(false);
    setSimPaused(false);
    setDemoPlaying(false);
    setFollowPlaying(false);
    setWalkthrough('none');
    setSimState(resetSimulation());
    setRegisterState(createInitialRegisterState());
    setRamState(createInitialRamState());
  };

  // ==================== TEACH ME, AUTO DEMO, FOLLOW THE BIT ====================
  const applyTeachStep = useCallback(
    (index: number, animatePulse: boolean) => {
      clearAllTimers();
      setTeachIndex(index);
      const step = TEACH_ME_STEPS[index];
      if (!animatePulse || !step.hasClockPulse) {
        setSimState(computeTeachStateAtStep(index));
        return;
      }
      const prev = index > 0 ? computeTeachStateAtStep(index - 1) : createInitialState();
      const prepared = step.prepareBeforePulse ? step.prepareBeforePulse(prev) : prev;
      setIsPulsing(true);
      setSimState(setClock(prepared.clock === 1 ? setClock(prepared, 0) : prepared, 1));
      scheduleTimer(() => {
        setSimState(computeTeachStateAtStep(index));
        setIsPulsing(false);
      }, PULSE_HIGH_MS);
    },
    [clearAllTimers, scheduleTimer]
  );

  const runAutoDemoStep = useCallback(
    (index: number, shouldContinue: boolean) => {
      clearAllTimers();
      setDemoIndex(index);
      const base = index === 0 ? createInitialState() : computeAutoDemoStateAtStep(index - 1);
      const prepared = AUTO_DEMO_STEPS[index].prepare(base);
      setSimState(prepared);

      scheduleTimer(() => {
        setIsPulsing(true);
        setSimState((curr) => setClock(curr.clock === 1 ? setClock(curr, 0) : curr, 1));
        scheduleTimer(() => {
          setSimState(computeAutoDemoStateAtStep(index));
          setIsPulsing(false);
          if (shouldContinue && index < AUTO_DEMO_STEPS.length - 1) {
            scheduleTimer(() => runAutoDemoStep(index + 1, true), 2100);
          } else if (shouldContinue) {
            scheduleTimer(() => setDemoPlaying(false), 700);
          }
        }, PULSE_HIGH_MS);
      }, 900);
    },
    [clearAllTimers, scheduleTimer]
  );

  const applyFollowStage = useCallback(
    (stageIdx: number) => {
      clearAllTimers();
      setFollowIndex(stageIdx);
      const stage = FOLLOW_THE_BIT_STAGES[stageIdx];
      if (!stage.animateClock) {
        setSimState(computeFollowBitStateAtStage(stageIdx));
        return;
      }
      const prev = stageIdx > 0 ? computeFollowBitStateAtStage(stageIdx - 1) : createInitialState();
      setIsPulsing(true);
      setSimState(setClock(prev, 1));
      scheduleTimer(() => {
        setSimState(computeFollowBitStateAtStage(stageIdx));
        setIsPulsing(false);
      }, PULSE_HIGH_MS);
    },
    [clearAllTimers, scheduleTimer]
  );

  useEffect(() => {
    if (walkthrough !== 'follow' || !followPlaying) return;
    if (followIndex >= FOLLOW_THE_BIT_STAGES.length - 1) {
      setFollowPlaying(false);
      return;
    }
    const delay = Math.round(2200 / followSpeed);
    const id = window.setTimeout(() => {
      applyFollowStage(followIndex + 1);
    }, delay);
    return () => window.clearTimeout(id);
  }, [applyFollowStage, followIndex, followPlaying, followSpeed, walkthrough]);

  // ==================== 8-BIT REGISTER HANDLERS ====================
  const handleRegToggleBit = (bitIndex: number) => {
    soundEngine.playToggle();
    setRegisterState((prev) => toggleRegisterDataBit(prev, bitIndex));
  };

  const handleRegSetByte = (val: number) => {
    soundEngine.playToggle();
    setRegisterState((prev) => setRegisterDataByte(prev, val));
  };

  const handleRegToggleSave = () => {
    soundEngine.playToggle();
    setRegisterState((prev) => setRegisterSave(prev, prev.save === 1 ? 0 : 1));
  };

  const handleRegPulseClock = () => {
    soundEngine.playClockPulse();
    const prev = regRef.current;
    const next = pulseRegisterClock(prev);
    setRegisterState(next);
    if (next.save === 1) soundEngine.playWriteSuccess();
    else soundEngine.playLockHold();
    recordOperation(
      '8-Bit',
      bitsToBinaryString(next.dataBits),
      next.save,
      `${bitsToByte(prev.storedBits)}`,
      `${bitsToByte(next.storedBits)}`,
      next.save === 1 ? 'WRITE BYTE' : 'HOLD BYTE',
      simRef.current,
      next,
      ramRef.current
    );
  };

  const handleRegSaveByte = () => {
    const prev = regRef.current;
    const next = saveByteToRegister(prev);
    setRegisterState(next);
    soundEngine.playWriteSuccess();
    recordOperation(
      '8-Bit',
      bitsToBinaryString(next.dataBits),
      1,
      `${bitsToByte(prev.storedBits)}`,
      `${bitsToByte(next.storedBits)}`,
      'WRITE BYTE',
      simRef.current,
      next,
      ramRef.current
    );
  };

  const handleRegHoldByte = () => {
    const prev = regRef.current;
    const next = holdByteInRegister(prev);
    setRegisterState(next);
    soundEngine.playLockHold();
    recordOperation(
      '8-Bit',
      bitsToBinaryString(next.dataBits),
      0,
      `${bitsToByte(prev.storedBits)}`,
      `${bitsToByte(next.storedBits)}`,
      'HOLD BYTE',
      simRef.current,
      next,
      ramRef.current
    );
  };

  // ==================== MINI RAM HANDLERS ====================
  const handleRamPulseClock = () => {
    soundEngine.playClockPulse();
    const prev = ramRef.current;
    const next = pulseRamClock(prev);
    setRamState(next);
    if (next.writeEnable === 1) soundEngine.playWriteSuccess();
    else soundEngine.playLockHold();
    recordOperation(
      'RAM',
      bitsToBinaryString(next.dataInput),
      next.writeEnable,
      `${bitsToByte(prev.registers[next.selectedAddress])}`,
      `${bitsToByte(next.registers[next.selectedAddress])}`,
      next.writeEnable === 1 ? 'RAM WRITE' : 'RAM HOLD',
      simRef.current,
      regRef.current,
      next,
      next.selectedAddress
    );
  };

  const handleRamWriteNameByte = (addr: RamAddress, byteVal: number) => {
    const prev = ramRef.current;
    const next = writeByteToRamAddress(prev, addr, byteVal);
    setRamState(next);
    soundEngine.playWriteSuccess();
    recordOperation(
      'RAM',
      bitsToBinaryString(next.dataInput),
      1,
      `${bitsToByte(prev.registers[addr])}`,
      `${bitsToByte(next.registers[addr])}`,
      `WRITE '${String.fromCharCode(byteVal)}'`,
      simRef.current,
      regRef.current,
      next,
      addr
    );
  };

  const handleRamReadNameByte = (addr: RamAddress) => {
    const next = readRamAddress(ramRef.current, addr);
    setRamState(next);
    soundEngine.playToggle();
  };

  // ==================== HISTORY TIME TRAVEL ====================
  const handleScrubHistory = (idx: number) => {
    const entry = opHistory[idx];
    if (!entry) return;
    setHistoryCursor(idx);
    setSimState(entry.snapshot.simState);
    setRegisterState(entry.snapshot.registerState);
    setRamState(entry.snapshot.ramState);
  };

  const handleReplayEntry = (entry: OperationHistoryEntry) => {
    if (entry.source === '1-Bit') {
      triggerVisualPulse(() => entry.snapshot.simState);
    } else if (entry.source === '8-Bit') {
      setRegisterState(pulseRegisterClock(entry.snapshot.registerState));
    } else {
      setRamState(pulseRamClock(entry.snapshot.ramState));
    }
  };

  // ==================== VOICE & AUDIO ====================
  const buildCurrentVoiceSummary = (): string => {
    if (activeNav === 'eight-bit') {
      const dec = bitsToByte(registerState.storedBits);
      return `The 8-bit register combines eight one-bit memory cells. Right now it stores decimal ${dec}, which is binary ${bitsToBinaryString(
        registerState.storedBits
      )}.`;
    }
    if (activeNav === 'mini-ram') {
      return `The mini RAM holds four 8-bit registers. Address ${ramState.selectedAddress} is currently selected. Enable write and pulse clock to store a byte.`;
    }
    if (walkthrough === 'follow') {
      return `${FOLLOW_THE_BIT_STAGES[followIndex].title}. ${FOLLOW_THE_BIT_STAGES[followIndex].explanation}`;
    }
    return `${simState.eventMessage} Currently, DATA is ${simState.data}, SAVE is ${simState.save}, and stored output Q is ${simState.storedBit}.`;
  };

  const handleExplainThis = () => {
    setVoiceOpen(true);
    setVoiceSpeaking(true);
    setVoicePaused(false);
    voiceNarrator.speak(buildCurrentVoiceSummary(), voiceRate, () => {
      setVoiceSpeaking(false);
      setVoicePaused(false);
    });
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      (appRef.current ?? document.documentElement).requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleCloseIntro = () => {
    setShowIntro(false);
    try {
      window.localStorage.setItem(INTRO_STORAGE_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  };

  // Active highlights for 1-bit visualizers
  let activeHighlights: HighlightTarget[] = [];
  if (walkthrough === 'teach') activeHighlights = TEACH_ME_STEPS[teachIndex].highlights;
  else if (walkthrough === 'demo') activeHighlights = AUTO_DEMO_STEPS[demoIndex].highlights;
  else if (walkthrough === 'follow') activeHighlights = FOLLOW_THE_BIT_STAGES[followIndex].highlights;

  // Fullscreen 15-Scene Presentation Mode takes the main stage cleanly
  if (activeNav === 'presentation') {
    return (
      <div ref={appRef} className="app-shell app-shell--presentation">
        <PresentationMode
          simState={simState}
          registerState={registerState}
          ramState={ramState}
          isFullscreen={isFullscreen}
          onToggleFullscreen={handleToggleFullscreen}
          onExit={() => {
            if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
            setActiveNav('home');
          }}
          onToggleData={handleToggleData}
          onToggleSave={handleToggleSave}
          onToggleClock={handleToggleClock}
          onPulseClock={handlePulseClock}
          onSaveOne={() => triggerVisualPulse((p) => setSave(setData(p, 1), 1))}
          onSaveZero={() => triggerVisualPulse((p) => setSave(setData(p, 0), 1))}
          onKeepCurrent={() => setSimState((p) => setSave(p, 0))}
          onResetAll={handleResetEverything}
          onRegToggleBit={handleRegToggleBit}
          onRegSetByte={handleRegSetByte}
          onRegToggleSave={handleRegToggleSave}
          onRegPulseClock={handleRegPulseClock}
          onRegSaveByte={handleRegSaveByte}
          onRegHoldByte={handleRegHoldByte}
          onRegClear={() => setRegisterState(clearRegister(regRef.current))}
          onRegRandom={() => handleRegSetByte(Math.floor(Math.random() * 256))}
          onRegSetAll={() => setRegisterState(setAllRegisterDataBits(regRef.current))}
          onRegToggleAll={() => setRegisterState(toggleAllRegisterDataBits(regRef.current))}
          onRamSetAddrBits={(a1, a0) => setRamState((p) => setRamAddressBits(p, a1, a0))}
          onRamSelectAddr={(a) => setRamState((p) => setRamAddress(p, a))}
          onRamToggleBit={(idx) => setRamState((p) => toggleRamDataBit(p, idx))}
          onRamSetByte={(v) => setRamState((p) => setRamDataByte(p, v))}
          onRamToggleWE={() => setRamState((p) => setRamWriteEnable(p, p.writeEnable === 1 ? 0 : 1))}
          onRamToggleRE={() => setRamState((p) => setRamReadEnable(p, p.readEnable === 1 ? 0 : 1))}
          onRamPulseClock={handleRamPulseClock}
          onRamWriteNameByte={handleRamWriteNameByte}
          onRamReadNameByte={handleRamReadNameByte}
          onRamReset={() => setRamState(createInitialRamState())}
        />
      </div>
    );
  }

  return (
    <div ref={appRef} className="app-shell">
      {showIntro && (
        <CinematicIntro reducedMotion={lowPerfMode} onComplete={handleCloseIntro} />
      )}

      {/* ==================== TOP HEADER & UTILITIES ==================== */}
      <header className="app-header">
        <div className="header-brand-block">
          <button
            type="button"
            className="btn btn-sm btn-outline nav-collapse-btn"
            onClick={() => setNavCollapsed((c) => !c)}
            aria-expanded={!navCollapsed}
            title="Toggle navigation bar"
          >
            {navCollapsed ? '☰ Menu' : '✕ Hide Nav'}
          </button>
          <div>
            <div className="brand-title-row">
              <span className="brand-logo-chip">BITLAB</span>
              <h1>Inside Computer Memory</h1>
            </div>
            <p className="header-subtitle">
              Discover How Computers Remember • From a single bit to a complete memory system.
            </p>
          </div>
        </div>

        <div className="header-utilities">
          <button
            type="button"
            className="btn btn-sm btn-outline"
            onClick={() => setShowIntro(true)}
            title="Replay opening animation"
          >
            🎬 Intro
          </button>
          <button
            type="button"
            className={`btn btn-sm ${soundMuted ? 'btn-outline' : 'btn-demo'}`}
            onClick={() => {
              const nextMuted = !soundMuted;
              setSoundMuted(nextMuted);
              soundEngine.setMuted(nextMuted);
              if (!nextMuted) soundEngine.playToggle();
            }}
            aria-pressed={!soundMuted}
          >
            {soundMuted ? '🔇 Sound OFF' : '🔊 Sound ON'}
          </button>
          <button
            type="button"
            className={`btn btn-sm ${voiceOpen ? 'btn-teach' : 'btn-outline'}`}
            onClick={handleExplainThis}
          >
            🗣 Explain This
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline"
            onClick={() => setLowPerfMode((v) => !v)}
            title="Toggle reduced motion and lightweight 2D mode"
          >
            {lowPerfMode ? '⚡ Low-Perf ON' : '⚡ Smooth'}
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          >
            {theme === 'dark' ? '☀ Light' : '🌙 Dark'}
          </button>
        </div>
      </header>

      {/* Optional Voice Narration Control Bar */}
      {voiceOpen && (
        <div className="voice-bar" role="region" aria-label="Voice Narration Controls">
          <span className="tooltip-badge">Voice Explanation</span>
          {!voiceNarrator.isSupported() ? (
            <span>Speech synthesis is unavailable in this browser.</span>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={handleExplainThis}
              >
                ▶ Play
              </button>
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={() => {
                  if (voicePaused) {
                    voiceNarrator.resume();
                    setVoicePaused(false);
                  } else {
                    voiceNarrator.pause();
                    setVoicePaused(true);
                  }
                }}
                disabled={!voiceSpeaking}
              >
                {voicePaused ? 'Resume' : '⏸ Pause'}
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={() => {
                  voiceNarrator.stop();
                  setVoiceSpeaking(false);
                  setVoicePaused(false);
                }}
              >
                ⏹ Stop
              </button>
              <label className="speed-select-label">
                <span>Speed:</span>
                <select
                  value={voiceRate}
                  onChange={(e) => setVoiceRate(Number(e.target.value))}
                  className="speed-select"
                >
                  <option value={0.8}>0.8×</option>
                  <option value={1}>1.0×</option>
                  <option value={1.25}>1.25×</option>
                </select>
              </label>
            </>
          )}
          <button
            type="button"
            className="btn btn-sm btn-outline"
            style={{ marginLeft: 'auto' }}
            onClick={() => {
              voiceNarrator.stop();
              setVoiceOpen(false);
            }}
          >
            Mute / Close
          </button>
        </div>
      )}

      {/* ==================== COLLAPSIBLE 10-MODULE NAVIGATION BAR ==================== */}
      {!navCollapsed && (
        <nav className="module-nav" aria-label="BITLAB Lab Modules">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-pill ${activeNav === item.id ? 'is-active' : ''}`}
              onClick={() => setActiveNav(item.id)}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      )}

      {/* ==================== MODULE ROUTING ==================== */}
      <main className="main-content">
        {/* 1. HOME */}
        {activeNav === 'home' && (
          <>
            <section className="panel home-hero-panel">
              <div className="home-hero-copy">
                <span className="course-pill">COA Virtual Hardware Laboratory</span>
                <h2>From One Bit to a Working Computer Memory</h2>
                <p>
                  Interact directly with the 1-bit memory cell below, or jump straight into the 3D chip, 8-bit register, 4×8 Mini RAM, and Examiner Mode.
                </p>
              </div>
              <div className="home-quick-links">
                <button type="button" className="btn btn-teach" onClick={() => setActiveNav('learn')}>
                  🎓 Learn Basics (5-Yr-Old Friendly)
                </button>
                <button type="button" className="btn btn-demo" onClick={() => setActiveNav('one-bit')}>
                  ⚡ One-Bit Circuit Lab
                </button>
                <button type="button" className="btn btn-presentation" onClick={() => setActiveNav('explore')}>
                  🧊 3D Chip &amp; X-Ray
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setActiveNav('eight-bit')}>
                  🧩 8-Bit Register
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setActiveNav('mini-ram')}>
                  🗄️ 4×8 Mini RAM
                </button>
              </div>
            </section>

            <SimpleMemoryStage
              state={simState}
              isPulsing={isPulsing}
              controlsLocked={walkthrough === 'demo'}
              highlights={activeHighlights}
              onToggleData={handleToggleData}
              onToggleSave={handleToggleSave}
              onPulseClock={handlePulseClock}
              onSaveOne={() => triggerVisualPulse((p) => setSave(setData(p, 1), 1))}
              onSaveZero={() => triggerVisualPulse((p) => setSave(setData(p, 0), 1))}
              onKeepCurrent={() => {
                soundEngine.playLockHold();
                setSimState((p) => setSave(p, 0));
              }}
              onReset={handleResetEverything}
            />

            <ProjectInfoSection />
          </>
        )}

        {/* 2. LEARN THE BASICS */}
        {activeNav === 'learn' && (
          <>
            <div className="learn-toolbar">
              <button
                type="button"
                className={`btn btn-teach ${walkthrough === 'teach' ? 'is-active' : ''}`}
                onClick={() => {
                  setWalkthrough('teach');
                  applyTeachStep(0, false);
                }}
              >
                🎓 Teach Me (9 Steps)
              </button>
              <button
                type="button"
                className={`btn btn-demo ${walkthrough === 'demo' ? 'is-active' : ''}`}
                onClick={() => {
                  setWalkthrough('demo');
                  setDemoPlaying(true);
                  runAutoDemoStep(0, true);
                }}
              >
                ▶ Show Me How It Works
              </button>
              <button
                type="button"
                className={`btn btn-primary ${walkthrough === 'follow' ? 'is-active' : ''}`}
                onClick={() => {
                  setWalkthrough('follow');
                  setFollowPlaying(false);
                  applyFollowStage(0);
                }}
              >
                ✨ Follow the Bit (Slow-Mo)
              </button>
            </div>

            {walkthrough === 'teach' && (
              <TeachMePanel
                stepIndex={teachIndex}
                onPrevious={() => teachIndex > 0 && applyTeachStep(teachIndex - 1, false)}
                onNext={() =>
                  teachIndex < TEACH_ME_STEPS.length - 1 &&
                  applyTeachStep(teachIndex + 1, Boolean(TEACH_ME_STEPS[teachIndex + 1].hasClockPulse))
                }
                onReplay={() => applyTeachStep(0, false)}
                onExit={() => {
                  clearAllTimers();
                  setWalkthrough('none');
                }}
              />
            )}

            {walkthrough === 'demo' && (
              <AutoDemoPanel
                demoIndex={demoIndex}
                isPlaying={demoPlaying}
                onPlay={() => {
                  setDemoPlaying(true);
                  runAutoDemoStep(demoIndex === AUTO_DEMO_STEPS.length - 1 ? 0 : demoIndex, true);
                }}
                onPause={() => {
                  clearAllTimers();
                  setDemoPlaying(false);
                }}
                onRestart={() => {
                  setDemoPlaying(true);
                  runAutoDemoStep(0, true);
                }}
                onNextStep={() =>
                  demoIndex < AUTO_DEMO_STEPS.length - 1 && runAutoDemoStep(demoIndex + 1, demoPlaying)
                }
                onClose={() => {
                  clearAllTimers();
                  setDemoPlaying(false);
                  setWalkthrough('none');
                }}
              />
            )}

            {walkthrough === 'follow' && (
              <FollowTheBitPanel
                stageIndex={followIndex}
                isPlaying={followPlaying}
                speedMultiplier={followSpeed}
                onChangeSpeed={setFollowSpeed}
                onPrevious={() => followIndex > 0 && applyFollowStage(followIndex - 1)}
                onNext={() =>
                  followIndex < FOLLOW_THE_BIT_STAGES.length - 1 && applyFollowStage(followIndex + 1)
                }
                onPlay={() => {
                  if (followIndex >= FOLLOW_THE_BIT_STAGES.length - 1) applyFollowStage(0);
                  setFollowPlaying(true);
                }}
                onPause={() => setFollowPlaying(false)}
                onReplay={() => {
                  setFollowPlaying(false);
                  applyFollowStage(0);
                }}
                onExit={() => {
                  setFollowPlaying(false);
                  setWalkthrough('none');
                }}
              />
            )}

            <SimpleMemoryStage
              state={simState}
              isPulsing={isPulsing}
              controlsLocked={walkthrough === 'demo'}
              highlights={activeHighlights}
              onToggleData={handleToggleData}
              onToggleSave={handleToggleSave}
              onPulseClock={handlePulseClock}
              onSaveOne={() => triggerVisualPulse((p) => setSave(setData(p, 1), 1))}
              onSaveZero={() => triggerVisualPulse((p) => setSave(setData(p, 0), 1))}
              onKeepCurrent={() => setSimState((p) => setSave(p, 0))}
              onReset={handleResetEverything}
            />

            <SchoolNotebook state={simState} />
            <InteractiveQuiz />
          </>
        )}

        {/* 3. ONE-BIT SIMULATOR */}
        {activeNav === 'one-bit' && (
          <>
            <div className="learn-toolbar" style={{ justifyContent: 'space-between' }}>
              <div className="mode-switcher" role="group" aria-label="1-Bit View Mode">
                <button
                  type="button"
                  className={`mode-btn ${oneBitView === 'simple' ? 'is-active' : ''}`}
                  onClick={() => setOneBitView('simple')}
                >
                  ✨ Simple View
                </button>
                <button
                  type="button"
                  className={`mode-btn ${oneBitView === 'engineering' ? 'is-active' : ''}`}
                  onClick={() => setOneBitView('engineering')}
                >
                  ⚙ Engineering Circuit
                </button>
              </div>

              <button
                type="button"
                className={`btn btn-sm ${walkthrough === 'follow' ? 'btn-primary' : 'btn-teach'}`}
                onClick={() => {
                  if (walkthrough === 'follow') {
                    setFollowPlaying(false);
                    setWalkthrough('none');
                  } else {
                    setWalkthrough('follow');
                    applyFollowStage(0);
                  }
                }}
              >
                ✨ {walkthrough === 'follow' ? 'Exit Follow the Bit' : 'Follow the Bit (Slow-Mo)'}
              </button>
            </div>

            {walkthrough === 'follow' && (
              <FollowTheBitPanel
                stageIndex={followIndex}
                isPlaying={followPlaying}
                speedMultiplier={followSpeed}
                onChangeSpeed={setFollowSpeed}
                onPrevious={() => followIndex > 0 && applyFollowStage(followIndex - 1)}
                onNext={() =>
                  followIndex < FOLLOW_THE_BIT_STAGES.length - 1 && applyFollowStage(followIndex + 1)
                }
                onPlay={() => {
                  if (followIndex >= FOLLOW_THE_BIT_STAGES.length - 1) applyFollowStage(0);
                  setFollowPlaying(true);
                }}
                onPause={() => setFollowPlaying(false)}
                onReplay={() => {
                  setFollowPlaying(false);
                  applyFollowStage(0);
                }}
                onExit={() => {
                  setFollowPlaying(false);
                  setWalkthrough('none');
                }}
              />
            )}

            {oneBitView === 'simple' ? (
              <SimpleMemoryStage
                state={simState}
                isPulsing={isPulsing}
                controlsLocked={false}
                highlights={activeHighlights}
                onToggleData={handleToggleData}
                onToggleSave={handleToggleSave}
                onPulseClock={handlePulseClock}
                onSaveOne={() => triggerVisualPulse((p) => setSave(setData(p, 1), 1))}
                onSaveZero={() => triggerVisualPulse((p) => setSave(setData(p, 0), 1))}
                onKeepCurrent={() => setSimState((p) => setSave(p, 0))}
                onReset={handleResetEverything}
              />
            ) : (
              <>
                <CircuitDiagram
                  state={simState}
                  presentationMode={walkthrough === 'follow'}
                  highlights={activeHighlights}
                  onToggleData={handleToggleData}
                  onToggleSave={handleToggleSave}
                  onToggleClock={handleToggleClock}
                  isPulsing={isPulsing}
                />
                <ControlPanel
                  state={simState}
                  disabled={false}
                  isPulsing={isPulsing}
                  autoClockRunning={autoClockRunning}
                  simPaused={simPaused}
                  clockSpeedHz={clockSpeedHz}
                  onToggleData={handleToggleData}
                  onToggleSave={handleToggleSave}
                  onToggleClock={handleToggleClock}
                  onPulseClock={handlePulseClock}
                  onSingleStep={handleSingleStep}
                  onToggleAutoClock={() => setAutoClockRunning((r) => !r)}
                  onChangeClockSpeed={setClockSpeedHz}
                  onTogglePauseSim={() => setSimPaused((p) => !p)}
                  onReplayLast={handleReplayLastOneBit}
                  onReset={handleResetEverything}
                  onStartFollowBit={() => {
                    setWalkthrough('follow');
                    applyFollowStage(0);
                  }}
                />
              </>
            )}

            <BooleanEquationSolver state={simState} />
            <TruthTable
              save={simState.save}
              data={simState.data}
              storedBit={simState.storedBit}
              onSyncRowToSimulator={(s, d, qInit) => {
                let next = createInitialState();
                if (qInit === 1) {
                  next = pulseClock(setSave(setData(next, 1), 1));
                }
                next = setSave(setData(next, d), s);
                setSimState(pulseClock(next));
                soundEngine.playTestComplete();
              }}
              onSuiteVerified={() => soundEngine.playTestComplete()}
            />
            <HistoryTimeTravel
              entries={opHistory}
              cursorIndex={historyCursor}
              onScrubTo={handleScrubHistory}
              onUndo={() => historyCursor > 0 && handleScrubHistory(historyCursor - 1)}
              onRedo={() =>
                historyCursor < opHistory.length - 1 && handleScrubHistory(historyCursor + 1)
              }
              onReplayEntry={handleReplayEntry}
              onClearHistory={() => {
                setOpHistory([]);
                setHistoryCursor(-1);
              }}
            />
            <UnderstandCircuitSection />
            <VivaSection />
          </>
        )}

        {/* 4. EXPLORE INSIDE (3D CHIP + HARDWARE X-RAY) */}
        {activeNav === 'explore' && (
          <>
            <Suspense fallback={<div className="panel">Loading Interactive 3D Memory Chip...</div>}>
              <LazyMemoryChip3D
                state={simState}
                lowPerfMode={lowPerfMode}
                onToggleData={handleToggleData}
                onToggleSave={handleToggleSave}
                onPulseClock={handlePulseClock}
              />
            </Suspense>
            <XRayMode simState={simState} registerState={registerState} ramState={ramState} />
          </>
        )}

        {/* 5. EIGHT-BIT REGISTER */}
        {activeNav === 'eight-bit' && (
          <Register8Bit
            state={registerState}
            onToggleDataBit={handleRegToggleBit}
            onSetDataByte={handleRegSetByte}
            onToggleSave={handleRegToggleSave}
            onPulseClock={handleRegPulseClock}
            onSaveByte={handleRegSaveByte}
            onHoldByte={handleRegHoldByte}
            onClearRegister={() => {
              const prev = regRef.current;
              const next = clearRegister(prev);
              setRegisterState(next);
              recordOperation(
                '8-Bit',
                '00000000',
                1,
                `${bitsToByte(prev.storedBits)}`,
                '0',
                'CLEAR REG',
                simRef.current,
                next,
                ramRef.current
              );
            }}
            onRandomInput={() => handleRegSetByte(Math.floor(Math.random() * 256))}
            onSetAllBits={() => setRegisterState(setAllRegisterDataBits(regRef.current))}
            onToggleAllBits={() => setRegisterState(toggleAllRegisterDataBits(regRef.current))}
          />
        )}

        {/* 6. MINI RAM + STORE MY NAME + CIRCUITVERSE */}
        {activeNav === 'mini-ram' && (
          <>
            <RAMModule
              state={ramState}
              onSetAddressBits={(a1, a0) => setRamState((p) => setRamAddressBits(p, a1, a0))}
              onSelectAddress={(addr) => setRamState((p) => setRamAddress(p, addr))}
              onToggleDataBit={(idx) => setRamState((p) => toggleRamDataBit(p, idx))}
              onSetDataByte={(val) => setRamState((p) => setRamDataByte(p, val))}
              onToggleWriteEnable={() =>
                setRamState((p) => setRamWriteEnable(p, p.writeEnable === 1 ? 0 : 1))
              }
              onToggleReadEnable={() =>
                setRamState((p) => setRamReadEnable(p, p.readEnable === 1 ? 0 : 1))
              }
              onPulseClock={handleRamPulseClock}
              onWriteStepForName={handleRamWriteNameByte}
              onReadStepForName={handleRamReadNameByte}
              onResetRam={() => setRamState(createInitialRamState())}
            />
            <CircuitVerseGuide />
          </>
        )}

        {/* 7. TIMING ANALYZER */}
        {activeNav === 'timing' && (
          <>
            <TimingDiagram
              history={simState.history}
              onClearHistory={() => setSimState((p) => clearWaveformHistory(p))}
              defaultExpanded
            />
            <ControlPanel
              state={simState}
              disabled={false}
              isPulsing={isPulsing}
              autoClockRunning={autoClockRunning}
              simPaused={simPaused}
              clockSpeedHz={clockSpeedHz}
              onToggleData={handleToggleData}
              onToggleSave={handleToggleSave}
              onToggleClock={handleToggleClock}
              onPulseClock={handlePulseClock}
              onSingleStep={handleSingleStep}
              onToggleAutoClock={() => setAutoClockRunning((r) => !r)}
              onChangeClockSpeed={setClockSpeedHz}
              onTogglePauseSim={() => setSimPaused((p) => !p)}
              onReplayLast={handleReplayLastOneBit}
              onReset={handleResetEverything}
              onStartFollowBit={() => {
                setActiveNav('one-bit');
                setWalkthrough('follow');
                applyFollowStage(0);
              }}
            />
          </>
        )}

        {/* 8. CHALLENGE MODE */}
        {activeNav === 'challenges' && (
          <ChallengeMode
            simState={simState}
            registerState={registerState}
            ramState={ramState}
            onJumpToModule={(tab) => setActiveNav(tab)}
            onResetAll={handleResetEverything}
          />
        )}

        {/* 9. EXAMINER MODE + TECHNICAL DASHBOARD */}
        {activeNav === 'examiner' && (
          <ExaminerMode
            simState={simState}
            registerState={registerState}
            ramState={ramState}
            clockSpeedHz={clockSpeedHz}
            onOneBitTestComplete={(passed) => {
              if (passed) soundEngine.playTestComplete();
            }}
          />
        )}
      </main>
    </div>
  );
}

export default App;
