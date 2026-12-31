import React, { useEffect, useState } from 'react';
import type { Bit, SimulatorState } from '../simulation/memoryEngine';
import type { RegisterState } from '../simulation/registerEngine';
import type { RamAddress, RamState } from '../simulation/ramEngine';
import { PRESENTATION_SCENES } from '../simulation/presentationScenes';
import { CircuitDiagram } from './CircuitDiagram';
import { Register8Bit } from './Register8Bit';
import { RAMModule } from './RAMModule';
import { SimpleMemoryStage } from './SimpleMemoryStage';
import { TimingDiagram } from './TimingDiagram';
import { TruthTable } from './TruthTable';

interface PresentationModeProps {
  simState: SimulatorState;
  registerState: RegisterState;
  ramState: RamState;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onExit: () => void;
  // Interactive handlers so presenter can demo live in any scene!
  onToggleData: () => void;
  onToggleSave: () => void;
  onToggleClock: () => void;
  onPulseClock: () => void;
  onSaveOne: () => void;
  onSaveZero: () => void;
  onKeepCurrent: () => void;
  onResetAll: () => void;
  onRegToggleBit: (idx: number) => void;
  onRegSetByte: (val: number) => void;
  onRegToggleSave: () => void;
  onRegPulseClock: () => void;
  onRegSaveByte: () => void;
  onRegHoldByte: () => void;
  onRegClear: () => void;
  onRegRandom: () => void;
  onRegSetAll: () => void;
  onRegToggleAll: () => void;
  onRamSetAddrBits: (a1: Bit, a0: Bit) => void;
  onRamSelectAddr: (addr: RamAddress) => void;
  onRamToggleBit: (idx: number) => void;
  onRamSetByte: (val: number) => void;
  onRamToggleWE: () => void;
  onRamToggleRE: () => void;
  onRamPulseClock: () => void;
  onRamWriteNameByte: (addr: RamAddress, val: number) => void;
  onRamReadNameByte: (addr: RamAddress) => void;
  onRamReset: () => void;
}

export const PresentationMode: React.FC<PresentationModeProps> = (props) => {
  const {
    simState,
    registerState,
    ramState,
    isFullscreen,
    onToggleFullscreen,
    onExit,
  } = props;

  const [sceneIdx, setSceneIdx] = useState(0);
  const [showNotes, setShowNotes] = useState(false);
  const [binaryBulb, setBinaryBulb] = useState<Bit>(1);

  const scene = PRESENTATION_SCENES[sceneIdx];
  const isFirst = sceneIdx === 0;
  const isLast = sceneIdx === PRESENTATION_SCENES.length - 1;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' && !isLast) {
        e.preventDefault();
        setSceneIdx((i) => Math.min(PRESENTATION_SCENES.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft' && !isFirst) {
        e.preventDefault();
        setSceneIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'Escape' && !document.fullscreenElement) {
        onExit();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFirst, isLast, onExit]);

  const progressPct = Math.round(((sceneIdx + 1) / PRESENTATION_SCENES.length) * 100);

  return (
    <div className="pres-shell" aria-label="Fullscreen Interactive Presentation Mode">
      {/* Top Presentation Header */}
      <div className="presentation-banner">
        <div className="presentation-header">
          <div className="presentation-progress">
            <span className="presentation-badge">BITLAB Presentation</span>
            <span className="step-counter">
              Scene {scene.sceneNumber} of {PRESENTATION_SCENES.length}
            </span>
            <span className="keyboard-hint">← / → Arrow Keys</span>
          </div>

          <div className="presentation-actions">
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => setShowNotes((s) => !s)}
            >
              {showNotes ? 'Hide Notes' : '📝 Presenter Notes'}
            </button>
            <button type="button" className="btn btn-sm btn-secondary" onClick={onToggleFullscreen}>
              {isFullscreen ? '⛶ Exit Fullscreen' : '⛶ Fullscreen'}
            </button>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => {
                setSceneIdx(0);
                props.onResetAll();
              }}
            >
              ↺ Reset
            </button>
            <button type="button" className="btn btn-sm btn-outline" onClick={onExit}>
              ✕ Exit
            </button>
          </div>
        </div>

        <div className="challenge-progress-track" style={{ marginBottom: 12 }}>
          <div className="challenge-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        <div className="presentation-body">
          <h2 className="presentation-step-title">{scene.title}</h2>
          <p className="pres-subtitle">{scene.subtitle}</p>
          <p className="presentation-step-desc">{scene.explanation}</p>
          {showNotes && (
            <div className="pres-notes-box">
              <strong>Presenter Notes:</strong> {scene.presenterNotes}
            </div>
          )}
        </div>

        <div className="presentation-nav">
          <button
            type="button"
            className="btn btn-secondary btn-lg"
            onClick={() => setSceneIdx((i) => Math.max(0, i - 1))}
            disabled={isFirst}
          >
            ← Previous Scene
          </button>

          <span className="step-counter">{progressPct}%</span>

          <button
            type="button"
            className="btn btn-primary btn-lg"
            onClick={() => setSceneIdx((i) => Math.min(PRESENTATION_SCENES.length - 1, i + 1))}
            disabled={isLast}
          >
            {isLast ? 'Presentation Complete ✓' : 'Next Scene →'}
          </button>
        </div>
      </div>

      {/* Interactive Stage per Scene */}
      <div key={scene.sceneNumber} className="pres-scene-stage">
        {scene.visualKind === 'intro-hero' && (
          <section className="panel pres-hero-card">
            <div className="pres-hero-bit">0 → 1</div>
            <h2>BITLAB — Inside Computer Memory</h2>
            <p>
              From a single bit (<strong>1-bit memory cell</strong>) to 8 bits (<strong>1 Byte Register</strong>) to a functional{' '}
              <strong>4 × 8-bit RAM</strong>.
            </p>
          </section>
        )}

        {scene.visualKind === 'binary-bulb' && (
          <section className="panel pres-binary-card">
            <div className={`pres-bulb ${binaryBulb === 1 ? 'is-on' : ''}`}>
              {binaryBulb === 1 ? '💡' : '🌑'}
            </div>
            <div className="pres-binary-digit">{binaryBulb}</div>
            <p>{binaryBulb === 1 ? '1 = ON (High Voltage)' : '0 = OFF (Low Voltage)'}</p>
            <button
              type="button"
              className="btn btn-presentation btn-lg"
              onClick={() => setBinaryBulb((b) => (b === 1 ? 0 : 1))}
            >
              Toggle Switch ({binaryBulb} ↔ {binaryBulb === 1 ? 0 : 1})
            </button>
          </section>
        )}

        {(scene.visualKind === 'one-bit-simple' || scene.visualKind === 'save-demo') && (
          <SimpleMemoryStage
            state={simState}
            isPulsing={false}
            controlsLocked={false}
            largeMode
            onToggleData={props.onToggleData}
            onToggleSave={props.onToggleSave}
            onPulseClock={props.onPulseClock}
            onSaveOne={props.onSaveOne}
            onSaveZero={props.onSaveZero}
            onKeepCurrent={props.onKeepCurrent}
            onReset={props.onResetAll}
          />
        )}

        {(scene.visualKind === 'one-bit-circuit' ||
          scene.visualKind === 'hold-demo' ||
          scene.visualKind === 'clock-edge') && (
          <div className="pres-circuit-wrap">
            <CircuitDiagram
              state={simState}
              presentationMode={false}
              onToggleData={props.onToggleData}
              onToggleSave={props.onToggleSave}
              onToggleClock={props.onToggleClock}
              isPulsing={false}
            />
            <div className="quick-actions-row" style={{ justifyContent: 'center' }}>
              <button type="button" className="btn btn-outline" onClick={props.onToggleData}>
                Toggle DATA ({simState.data})
              </button>
              <button type="button" className="btn btn-outline" onClick={props.onToggleSave}>
                Toggle SAVE ({simState.save})
              </button>
              <button type="button" className="btn btn-primary" onClick={props.onPulseClock}>
                ⚡ Pulse CLOCK
              </button>
            </div>
          </div>
        )}

        {scene.visualKind === 'oscilloscope' && (
          <TimingDiagram history={simState.history} defaultExpanded />
        )}

        {(scene.visualKind === 'eight-bit-register' || scene.visualKind === 'ascii-storage') && (
          <Register8Bit
            state={registerState}
            onToggleDataBit={props.onRegToggleBit}
            onSetDataByte={props.onRegSetByte}
            onToggleSave={props.onRegToggleSave}
            onPulseClock={props.onRegPulseClock}
            onSaveByte={props.onRegSaveByte}
            onHoldByte={props.onRegHoldByte}
            onClearRegister={props.onRegClear}
            onRandomInput={props.onRegRandom}
            onSetAllBits={props.onRegSetAll}
            onToggleAllBits={props.onRegToggleAll}
          />
        )}

        {(scene.visualKind === 'mini-ram' || scene.visualKind === 'name-niat') && (
          <RAMModule
            state={ramState}
            onSetAddressBits={props.onRamSetAddrBits}
            onSelectAddress={props.onRamSelectAddr}
            onToggleDataBit={props.onRamToggleBit}
            onSetDataByte={props.onRamSetByte}
            onToggleWriteEnable={props.onRamToggleWE}
            onToggleReadEnable={props.onRamToggleRE}
            onPulseClock={props.onRamPulseClock}
            onWriteStepForName={props.onRamWriteNameByte}
            onReadStepForName={props.onRamReadNameByte}
            onResetRam={props.onRamReset}
          />
        )}

        {scene.visualKind === 'verification' && (
          <TruthTable save={simState.save} data={simState.data} storedBit={simState.storedBit} />
        )}

        {scene.visualKind === 'applications' && (
          <section className="panel understand-grid">
            <article className="info-card">
              <h3>CPU Registers</h3>
              <p>Fast 64-bit flip-flop registers inside every processor core hold operands during math instructions.</p>
            </article>
            <article className="info-card">
              <h3>Static RAM (SRAM) Cache</h3>
              <p>L1/L2 caches arrange millions of bit cells into addressable rows just like our 4×8 Mini RAM.</p>
            </article>
            <article className="info-card">
              <h3>Digital Systems &amp; Controllers</h3>
              <p>Traffic lights, keyboards, and microcontrollers rely on clocked flip-flops to hold state safely.</p>
            </article>
          </section>
        )}

        {scene.visualKind === 'conclusion' && (
          <section className="panel pres-hero-card">
            <div className="pres-hero-bit">1 → 8 → 32</div>
            <h2>Thank You!</h2>
            <p>
              One Bit (<strong>MUX + D Flip-Flop</strong>) → One Byte (<strong>8-Bit Register</strong>) →{' '}
              <strong>4 × 8-Bit RAM</strong>. Ready for live questions in Examiner Mode!
            </p>
          </section>
        )}
      </div>
    </div>
  );
};
