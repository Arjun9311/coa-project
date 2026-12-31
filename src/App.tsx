import { useCallback, useEffect, useRef, useState } from 'react';
import { CircuitDiagram } from './components/CircuitDiagram';
import { ControlPanel } from './components/ControlPanel';
import { InteractiveQuiz } from './components/InteractiveQuiz';
import {
  ProjectInfoSection,
  UnderstandCircuitSection,
  VivaSection,
} from './components/LearningSections';
import { PresentationBanner } from './components/PresentationBanner';
import { SchoolNotebook } from './components/SchoolNotebook';
import { SimpleMemoryStage } from './components/SimpleMemoryStage';
import { AutoDemoPanel, TeachMePanel } from './components/TeachAndDemoBar';
import { TimingDiagram } from './components/TimingDiagram';
import { TruthTable } from './components/TruthTable';
import {
  createInitialState,
  finishClockPulse,
  resetSimulation,
  setClock,
  setData,
  setSave,
  toggleClock,
  toggleData,
  toggleSave,
  type Bit,
  type HighlightTarget,
  type SimulatorState,
} from './simulation/memoryLogic';
import {
  computePresentationStateAtStep,
  PRESENTATION_STEPS,
} from './simulation/presentationSteps';
import {
  AUTO_DEMO_STEPS,
  computeAutoDemoStateAtStep,
  computeTeachStateAtStep,
  TEACH_ME_STEPS,
} from './simulation/tutorials';

type ViewMode = 'simple' | 'engineering';
type ActiveActivity = 'free' | 'teach' | 'demo' | 'presentation';

const PULSE_HIGH_DURATION_MS = 480;
const AUTO_DEMO_PREPARE_MS = 950;
const AUTO_DEMO_HOLD_MS = 2300;

export function App() {
  const [simState, setSimState] = useState<SimulatorState>(() => createInitialState());
  const [viewMode, setViewMode] = useState<ViewMode>('simple');
  const [activity, setActivity] = useState<ActiveActivity>('free');

  const [teachIndex, setTeachIndex] = useState(0);
  const [demoIndex, setDemoIndex] = useState(0);
  const [demoPlaying, setDemoPlaying] = useState(false);
  const [presentationIndex, setPresentationIndex] = useState(0);

  const [isPulsing, setIsPulsing] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const appRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setIsPulsing(false);
  }, []);

  const scheduleTimer = useCallback((fn: () => void, delayMs: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, delayMs);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      clearAllTimers();
    };
  }, [clearAllTimers]);

  // Core visual pulse helper (0 -> 1 -> 0)
  const triggerVisualPulse = useCallback(
    (prepareState?: (prev: SimulatorState) => SimulatorState) => {
      clearAllTimers();
      setIsPulsing(true);

      setSimState((prev) => {
        const prepared = prepareState ? prepareState(prev) : prev;
        const lowFirst = prepared.clock === 1 ? setClock(prepared, 0) : prepared;
        return setClock(lowFirst, 1);
      });

      scheduleTimer(() => {
        setSimState((prev) => finishClockPulse(prev));
        setIsPulsing(false);
      }, PULSE_HIGH_DURATION_MS);
    },
    [clearAllTimers, scheduleTimer]
  );

  // Manual controls
  const handleToggleData = () => {
    if (activity === 'demo' || activity === 'presentation' || isPulsing) return;
    setSimState((prev) => toggleData(prev));
  };

  const handleToggleSave = () => {
    if (activity === 'demo' || activity === 'presentation' || isPulsing) return;
    setSimState((prev) => toggleSave(prev));
  };

  const handleToggleClock = () => {
    if (activity === 'demo' || activity === 'presentation' || isPulsing) return;
    setSimState((prev) => toggleClock(prev));
  };

  const handlePulseClock = () => {
    if (activity === 'demo' || activity === 'presentation' || isPulsing) return;
    triggerVisualPulse();
  };

  const handleQuickSaveBit = (bit: Bit) => {
    if (activity !== 'free' || isPulsing) return;
    triggerVisualPulse((prev) => setSave(setData(prev, bit), 1));
  };

  const handleKeepCurrentValue = () => {
    if (activity !== 'free' || isPulsing) return;
    setSimState((prev) => setSave(prev, 0));
  };

  const handleResetEverything = () => {
    clearAllTimers();
    setDemoPlaying(false);
    setActivity('free');
    setSimState(resetSimulation());
  };

  // Mode switching (keeps simulation state intact!)
  const handleSelectViewMode = (mode: ViewMode) => {
    setViewMode(mode);
  };

  // ==================== TEACH ME MODE ====================
  const applyTeachStep = useCallback(
    (index: number, animatePulse: boolean) => {
      clearAllTimers();
      setTeachIndex(index);

      const step = TEACH_ME_STEPS[index];
      if (!animatePulse || !step.hasClockPulse) {
        setSimState(computeTeachStateAtStep(index));
        return;
      }

      const prevState = index > 0 ? computeTeachStateAtStep(index - 1) : createInitialState();
      const prepared = step.prepareBeforePulse ? step.prepareBeforePulse(prevState) : prevState;
      const lowFirst = prepared.clock === 1 ? setClock(prepared, 0) : prepared;

      setIsPulsing(true);
      setSimState(setClock(lowFirst, 1));

      scheduleTimer(() => {
        setSimState(computeTeachStateAtStep(index));
        setIsPulsing(false);
      }, PULSE_HIGH_DURATION_MS);
    },
    [clearAllTimers, scheduleTimer]
  );

  const handleStartTeachMe = () => {
    clearAllTimers();
    setDemoPlaying(false);
    setActivity('teach');
    applyTeachStep(0, false);
  };

  const handleTeachNext = () => {
    if (teachIndex >= TEACH_ME_STEPS.length - 1) return;
    const next = teachIndex + 1;
    applyTeachStep(next, Boolean(TEACH_ME_STEPS[next].hasClockPulse));
  };

  const handleTeachPrevious = () => {
    if (teachIndex <= 0) return;
    applyTeachStep(teachIndex - 1, false);
  };

  const handleTeachReplay = () => {
    applyTeachStep(0, false);
  };

  const handleTeachExit = () => {
    clearAllTimers();
    setActivity('free');
  };

  // ==================== AUTO DEMO ("Show Me How It Works") ====================
  const runAutoDemoStep = useCallback(
    (index: number, shouldContinue: boolean) => {
      clearAllTimers();
      setDemoIndex(index);

      const baseState =
        index === 0 ? createInitialState() : computeAutoDemoStateAtStep(index - 1);
      const prepared = AUTO_DEMO_STEPS[index].prepare(baseState);
      setSimState(prepared);

      scheduleTimer(() => {
        setIsPulsing(true);
        setSimState((curr) => {
          const lowFirst = curr.clock === 1 ? setClock(curr, 0) : curr;
          return setClock(lowFirst, 1);
        });

        scheduleTimer(() => {
          setSimState(computeAutoDemoStateAtStep(index));
          setIsPulsing(false);

          if (shouldContinue) {
            if (index < AUTO_DEMO_STEPS.length - 1) {
              scheduleTimer(() => {
                runAutoDemoStep(index + 1, true);
              }, AUTO_DEMO_HOLD_MS);
            } else {
              scheduleTimer(() => {
                setDemoPlaying(false);
              }, 800);
            }
          }
        }, PULSE_HIGH_DURATION_MS);
      }, AUTO_DEMO_PREPARE_MS);
    },
    [clearAllTimers, scheduleTimer]
  );

  const handleStartAutoDemo = () => {
    clearAllTimers();
    setActivity('demo');
    setDemoPlaying(true);
    runAutoDemoStep(0, true);
  };

  const handleAutoDemoPlay = () => {
    setDemoPlaying(true);
    const nextToRun = demoIndex === AUTO_DEMO_STEPS.length - 1 ? 0 : demoIndex;
    runAutoDemoStep(nextToRun, true);
  };

  const handleAutoDemoPause = () => {
    clearAllTimers();
    setDemoPlaying(false);
  };

  const handleAutoDemoRestart = () => {
    setDemoPlaying(true);
    runAutoDemoStep(0, true);
  };

  const handleAutoDemoNext = () => {
    if (demoIndex >= AUTO_DEMO_STEPS.length - 1) return;
    runAutoDemoStep(demoIndex + 1, demoPlaying);
  };

  const handleAutoDemoClose = () => {
    clearAllTimers();
    setDemoPlaying(false);
    setActivity('free');
  };

  // ==================== PRESENTATION MODE ====================
  const applyPresentationStep = useCallback(
    (targetIndex: number, animatePulse: boolean) => {
      clearAllTimers();
      setPresentationIndex(targetIndex);

      if (!animatePulse) {
        setSimState(computePresentationStateAtStep(targetIndex));
        return;
      }

      const prevBase = computePresentationStateAtStep(targetIndex - 1);
      let prepared = prevBase;
      if (targetIndex === 3) {
        prepared = setData(setSave(prevBase, 0), 0);
      } else if (targetIndex === 4) {
        prepared = setSave(prevBase, 1);
      }

      setIsPulsing(true);
      setSimState(setClock(prepared, 1));

      scheduleTimer(() => {
        setSimState(computePresentationStateAtStep(targetIndex));
        setIsPulsing(false);
      }, PULSE_HIGH_DURATION_MS);
    },
    [clearAllTimers, scheduleTimer]
  );

  const handleStartPresentation = () => {
    clearAllTimers();
    setDemoPlaying(false);
    setActivity('presentation');
    applyPresentationStep(0, false);
  };

  const handleExitPresentation = useCallback(() => {
    clearAllTimers();
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    setActivity('free');
  }, [clearAllTimers]);

  const handlePresentationNext = () => {
    if (presentationIndex >= PRESENTATION_STEPS.length - 1) return;
    const nextIdx = presentationIndex + 1;
    const hasPulse = nextIdx === 2 || nextIdx === 3 || nextIdx === 4;
    applyPresentationStep(nextIdx, hasPulse);
  };

  const handlePresentationPrevious = () => {
    if (presentationIndex <= 0) return;
    applyPresentationStep(presentationIndex - 1, false);
  };

  const handlePresentationRestart = () => {
    applyPresentationStep(0, false);
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      (appRef.current ?? document.documentElement).requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  // Active component highlights
  let activeHighlights: HighlightTarget[] = [];
  if (activity === 'presentation') {
    activeHighlights = PRESENTATION_STEPS[presentationIndex].highlights;
  } else if (activity === 'teach') {
    activeHighlights = TEACH_ME_STEPS[teachIndex].highlights;
  } else if (activity === 'demo') {
    activeHighlights = AUTO_DEMO_STEPS[demoIndex].highlights;
  }

  const isPresentation = activity === 'presentation';
  const controlsLocked = activity === 'demo' || activity === 'presentation';

  return (
    <div
      ref={appRef}
      className={`app-shell ${isPresentation ? 'app-shell--presentation' : ''}`}
    >
      <header className="app-header">
        <div className="header-titles">
          <span className="course-pill">B.Tech COA Project • Interactive Simulator</span>
          <h1>One-Bit Memory — How Computers Remember</h1>
          <p className="header-subtitle">
            {viewMode === 'simple'
              ? 'Watch how a computer remembers 0 or 1 using a simple Memory Box and Light Bulb.'
              : 'Engineering view: 2:1 Multiplexer + D Flip-Flop with feedback retention and live waveforms.'}
          </p>
        </div>

        {!isPresentation && (
          <div className="header-toolbar">
            <div className="mode-switcher" role="group" aria-label="Viewing Mode">
              <button
                type="button"
                className={`mode-btn ${viewMode === 'simple' ? 'is-active' : ''}`}
                onClick={() => handleSelectViewMode('simple')}
              >
                ✨ Simple Mode
              </button>
              <button
                type="button"
                className={`mode-btn ${viewMode === 'engineering' ? 'is-active' : ''}`}
                onClick={() => handleSelectViewMode('engineering')}
              >
                ⚙ Engineering Mode
              </button>
            </div>

            <div className="toolbar-actions">
              <button
                type="button"
                className={`btn btn-teach ${activity === 'teach' ? 'is-active' : ''}`}
                onClick={handleStartTeachMe}
              >
                🎓 Teach Me
              </button>
              <button
                type="button"
                className={`btn btn-demo ${activity === 'demo' ? 'is-active' : ''}`}
                onClick={handleStartAutoDemo}
              >
                ▶ Show Me How It Works
              </button>
              <button
                type="button"
                className="btn btn-presentation"
                onClick={handleStartPresentation}
              >
                🖥 Presentation Mode
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="main-content">
        {activity === 'teach' && (
          <TeachMePanel
            stepIndex={teachIndex}
            onPrevious={handleTeachPrevious}
            onNext={handleTeachNext}
            onReplay={handleTeachReplay}
            onExit={handleTeachExit}
          />
        )}

        {activity === 'demo' && (
          <AutoDemoPanel
            demoIndex={demoIndex}
            isPlaying={demoPlaying}
            onPlay={handleAutoDemoPlay}
            onPause={handleAutoDemoPause}
            onRestart={handleAutoDemoRestart}
            onNextStep={handleAutoDemoNext}
            onClose={handleAutoDemoClose}
          />
        )}

        {isPresentation && (
          <PresentationBanner
            currentStepIndex={presentationIndex}
            viewMode={viewMode}
            isFullscreen={isFullscreen}
            onToggleViewMode={handleSelectViewMode}
            onToggleFullscreen={handleToggleFullscreen}
            onPrevious={handlePresentationPrevious}
            onNext={handlePresentationNext}
            onRestart={handlePresentationRestart}
            onExit={handleExitPresentation}
          />
        )}

        {/* MAIN VISUALIZATION STAGE */}
        {viewMode === 'simple' ? (
          <SimpleMemoryStage
            state={simState}
            isPulsing={isPulsing}
            controlsLocked={controlsLocked}
            highlights={activeHighlights}
            largeMode={isPresentation}
            onToggleData={handleToggleData}
            onToggleSave={handleToggleSave}
            onPulseClock={handlePulseClock}
            onSaveOne={() => handleQuickSaveBit(1)}
            onSaveZero={() => handleQuickSaveBit(0)}
            onKeepCurrent={handleKeepCurrentValue}
            onReset={handleResetEverything}
          />
        ) : (
          <>
            <CircuitDiagram
              state={simState}
              presentationMode={isPresentation || activity === 'teach' || activity === 'demo'}
              highlights={activeHighlights}
              onToggleData={handleToggleData}
              onToggleSave={handleToggleSave}
              onToggleClock={handleToggleClock}
              isPulsing={isPulsing}
            />

            {!isPresentation && (
              <ControlPanel
                state={simState}
                disabled={controlsLocked}
                isPulsing={isPulsing}
                onToggleData={handleToggleData}
                onToggleSave={handleToggleSave}
                onToggleClock={handleToggleClock}
                onPulseClock={handlePulseClock}
                onReset={handleResetEverything}
              />
            )}
          </>
        )}

        {/* Presentation live values strip for Engineering view */}
        {isPresentation && viewMode === 'engineering' && (
          <section className="panel presentation-readout" aria-label="Presentation Live Values">
            <div className="readout-strip">
              <div className="readout-pill readout-pill--data">
                <span className="readout-name">DATA</span>
                <span className={`readout-val ${simState.data === 1 ? 'val-one' : 'val-zero'}`}>
                  {simState.data}
                </span>
              </div>
              <div className="readout-pill readout-pill--data">
                <span className="readout-name">SAVE</span>
                <span className={`readout-val ${simState.save === 1 ? 'val-one' : 'val-zero'}`}>
                  {simState.save}
                </span>
              </div>
              <div className="readout-pill readout-pill--clock">
                <span className="readout-name">CLOCK</span>
                <span className={`readout-val ${simState.clock === 1 ? 'val-one' : 'val-zero'}`}>
                  {simState.clock}
                </span>
              </div>
              <div className="readout-pill">
                <span className="readout-name">MUX OUTPUT</span>
                <span className={`readout-val ${simState.muxOutput === 1 ? 'val-one' : 'val-zero'}`}>
                  {simState.muxOutput}
                </span>
              </div>
              <div
                className={`readout-pill readout-pill--stored ${
                  simState.storedBit === 1 ? 'is-one' : ''
                }`}
              >
                <span className="readout-name">STORED OUT</span>
                <span
                  className={`readout-val ${simState.storedBit === 1 ? 'val-one' : 'val-zero'}`}
                >
                  {simState.storedBit}
                </span>
              </div>
            </div>
          </section>
        )}

        {/* SECONDARY SECTIONS (hidden during Presentation Mode for zero distractions) */}
        {!isPresentation && (
          <>
            <div className="two-col-sections">
              <SchoolNotebook state={simState} />
              <TruthTable
                save={simState.save}
                lastEdge={simState.lastEdge}
                data={simState.data}
                storedBit={simState.storedBit}
              />
            </div>

            {viewMode === 'engineering' && (
              <>
                <TimingDiagram history={simState.history} />
                <UnderstandCircuitSection />
                <VivaSection />
              </>
            )}

            <InteractiveQuiz />

            <ProjectInfoSection />
          </>
        )}
      </main>
    </div>
  );
}

export default App;
