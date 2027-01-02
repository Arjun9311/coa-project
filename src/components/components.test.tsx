import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import {
  createInitialState,
  pulseClock,
  setData,
  setPower,
  setSave,
} from '../simulation/memoryLogic';
import { CircuitDiagram } from './CircuitDiagram';
import { ControlPanel } from './ControlPanel';
import { InteractiveQuiz } from './InteractiveQuiz';
import {
  ProjectInfoSection,
  UnderstandCircuitSection,
  VivaSection,
} from './LearningSections';
import { PresentationBanner } from './PresentationBanner';
import { SchoolNotebook } from './SchoolNotebook';
import { SimpleMemoryStage } from './SimpleMemoryStage';
import { AutoDemoPanel, TeachMePanel } from './TeachAndDemoBar';
import { TimingDiagram } from './TimingDiagram';
import { TruthTable } from './TruthTable';

const noop = () => {};

describe('Complete Component Rendering & UI Integration', () => {
  it('renders App directly on Simple Mode with expected title and controls', () => {
    const html = renderToStaticMarkup(<App />);
    expect(html).toContain('One-Bit Memory — How Computers Remember');
    expect(html).toContain('Simple Mode');
    expect(html).toContain('Engineering Mode');
    expect(html).toContain('Teach Me');
    expect(html).toContain('Show Me How It Works');
    expect(html).toContain('Presentation Mode');
    expect(html).toContain('MEMORY — My Memory Box');
    expect(html).toContain('Imagine a School Notebook');
    expect(html).toContain('Dynamic Truth Table');
    expect(html).toContain('Quick Fun Quiz');
  });

  it('renders SimpleMemoryStage for storing 1, holding 1, storing 0, and Power OFF', () => {
    let state = createInitialState();
    const initialHtml = renderToStaticMarkup(
      <SimpleMemoryStage
        state={state}
        isPulsing={false}
        controlsLocked={false}
        soundEnabled={true}
        onTogglePower={noop}
        onToggleSound={noop}
        onToggleData={noop}
        onToggleSave={noop}
        onPulseClock={noop}
      />
    );
    expect(initialHtml).toContain('I remember 0!');
    expect(initialHtml).toContain('I am keeping my old number!');
    expect(initialHtml).toContain('Choose 0 or 1');
    expect(initialHtml).toContain('Save or Remember');
    expect(initialHtml).toContain('Update Memory');
    expect(initialHtml).toContain('Turn Circuit ON/OFF');

    state = pulseClock(setSave(setData(state, 1), 1));
    const storedOneHtml = renderToStaticMarkup(
      <SimpleMemoryStage
        state={state}
        isPulsing={false}
        controlsLocked={false}
        soundEnabled={true}
        onTogglePower={noop}
        onToggleSound={noop}
        onToggleData={noop}
        onToggleSave={noop}
        onPulseClock={noop}
      />
    );
    expect(storedOneHtml).toContain('I remember 1!');
    expect(storedOneHtml).toContain('1 (ON)');

    // Hold mode block
    state = pulseClock(setData(setSave(state, 0), 0));
    const holdHtml = renderToStaticMarkup(
      <SimpleMemoryStage
        state={state}
        isPulsing={false}
        controlsLocked={false}
        soundEnabled={true}
        onTogglePower={noop}
        onToggleSound={noop}
        onToggleData={noop}
        onToggleSave={noop}
        onPulseClock={noop}
      />
    );
    expect(holdHtml).toContain('I remember 1!');
    expect(holdHtml).toContain('Blocked!');

    // Power OFF clears memory
    state = setPower(state, false);
    const powerOffHtml = renderToStaticMarkup(
      <SimpleMemoryStage
        state={state}
        isPulsing={false}
        controlsLocked={false}
        soundEnabled={true}
        onTogglePower={noop}
        onToggleSound={noop}
        onToggleData={noop}
        onToggleSave={noop}
        onPulseClock={noop}
      />
    );
    expect(powerOffHtml.replace(/<[^>]+>/g, '')).toContain('Power OFF — Memory cleared.');
  });

  it('renders Engineering CircuitDiagram with MUX, Flip-Flop, Feedback, and Next-State Equation', () => {
    let state = createInitialState();
    state = setSave(setData(state, 1), 1);

    const html = renderToStaticMarkup(
      <CircuitDiagram
        state={state}
        presentationMode={false}
        onToggleData={noop}
        onToggleSave={noop}
        onToggleClock={noop}
        isPulsing={false}
      />
    );
    expect(html).toContain('2:1');
    expect(html).toContain('MUX');
    expect(html).toContain('D Flip-Flop');
    expect(html).toContain('Feedback Path');
    expect(html).toContain('Q(next) = SAVE · DATA + SAVE&#x27; · Q(current)');
    expect(html).toContain('Selected: I1 (DATA)');
  });

  it('renders ControlPanel, TruthTable, TimingDiagram, and SchoolNotebook cleanly', () => {
    const state = pulseClock(setSave(setData(createInitialState(), 1), 1));

    const ctrlHtml = renderToStaticMarkup(
      <ControlPanel
        state={state}
        disabled={false}
        isPulsing={false}
        onToggleData={noop}
        onToggleSave={noop}
        onToggleClock={noop}
        onPulseClock={noop}
        onReset={noop}
      />
    );
    expect(ctrlHtml).toContain('MUX OUTPUT');
    expect(ctrlHtml).toContain('STORED OUT');

    const truthHtml = renderToStaticMarkup(
      <TruthTable
        save={state.save}
        lastEdge={state.lastEdge}
        data={state.data}
        storedBit={state.storedBit}
      />
    );
    expect(truthHtml).toContain('Save 1');
    expect(truthHtml).toContain('Applied!');

    const timingHtml = renderToStaticMarkup(<TimingDiagram history={state.history} />);
    expect(timingHtml).toContain('Timing Diagram');

    const notebookHtml = renderToStaticMarkup(<SchoolNotebook state={state} />);
    expect(notebookHtml).toContain('MY NOTEBOOK (MEMORY)');
    expect(notebookHtml).toContain('Next: Write 1');
  });

  it('renders TeachMePanel, AutoDemoPanel, PresentationBanner, Quiz, and LearningSections', () => {
    const teachHtml = renderToStaticMarkup(
      <TeachMePanel
        stepIndex={0}
        onPrevious={noop}
        onNext={noop}
        onReplay={noop}
        onExit={noop}
      />
    );
    expect(teachHtml).toContain('Step 1 — Meet the Memory Box');

    const demoHtml = renderToStaticMarkup(
      <AutoDemoPanel
        demoIndex={0}
        isPlaying={true}
        onPlay={noop}
        onPause={noop}
        onRestart={noop}
        onNextStep={noop}
        onClose={noop}
      />
    );
    expect(demoHtml).toContain('Demo 1 — Save 1');

    const presHtml = renderToStaticMarkup(
      <PresentationBanner
        currentStepIndex={0}
        viewMode="simple"
        isFullscreen={false}
        onToggleViewMode={noop}
        onToggleFullscreen={noop}
        onPrevious={noop}
        onNext={noop}
        onRestart={noop}
        onExit={noop}
      />
    );
    expect(presHtml).toContain('STEP 1 — Introduction');

    const quizHtml = renderToStaticMarkup(<InteractiveQuiz />);
    expect(quizHtml).toContain('1. How many numbers can one bit remember at a time?');

    const learnHtml = renderToStaticMarkup(<UnderstandCircuitSection />);
    expect(learnHtml).toContain('Understand the Circuit');

    const vivaHtml = renderToStaticMarkup(<VivaSection />);
    expect(vivaHtml).toContain('Viva Preparation');

    const infoHtml = renderToStaticMarkup(<ProjectInfoSection />);
    expect(infoHtml).toContain('One-Bit Memory Using D Flip-Flop and Multiplexer');
    expect(infoHtml).toContain('LG-06');
    expect(infoHtml).toContain('Pravallika, Shashank, Rishi, Abhiram, Manivardhan, Arjun');
  });
});
