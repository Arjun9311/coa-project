import React from 'react';
import { AUTO_DEMO_STEPS, TEACH_ME_STEPS } from '../simulation/tutorials';

interface TeachMePanelProps {
  stepIndex: number;
  onPrevious: () => void;
  onNext: () => void;
  onReplay: () => void;
  onExit: () => void;
}

export const TeachMePanel: React.FC<TeachMePanelProps> = ({
  stepIndex,
  onPrevious,
  onNext,
  onReplay,
  onExit,
}) => {
  const step = TEACH_ME_STEPS[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TEACH_ME_STEPS.length - 1;

  return (
    <section className="guide-banner guide-banner--teach guide-enter" aria-label="Teach Me Guided Tutorial">
      <div className="guide-top">
        <div className="guide-badges">
          <span className="guide-pill guide-pill--purple">Teach Me Mode</span>
          <span className="step-counter">
            Step {step.stepNumber} of {TEACH_ME_STEPS.length}
          </span>
        </div>
        <div className="guide-top-actions">
          <button type="button" className="btn btn-sm btn-secondary" onClick={onReplay}>
            ↺ Replay
          </button>
          <button type="button" className="btn btn-sm btn-outline" onClick={onExit}>
            ✕ Exit Tutorial
          </button>
        </div>
      </div>

      <div key={step.stepNumber} className="guide-body explain-slide-in">
        <h2>{step.title}</h2>
        <p>{step.explanation}</p>
      </div>

      <div className="guide-nav">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onPrevious}
          disabled={isFirst}
        >
          ← Previous
        </button>

        <div className="step-dots" aria-hidden="true">
          {TEACH_ME_STEPS.map((s, i) => (
            <span
              key={s.stepNumber}
              className={`step-dot ${i === stepIndex ? 'is-active' : i < stepIndex ? 'is-done' : ''}`}
            />
          ))}
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={onNext}
          disabled={isLast}
        >
          {isLast ? 'Completed ✓' : 'Next Step →'}
        </button>
      </div>
    </section>
  );
};

interface AutoDemoPanelProps {
  demoIndex: number;
  isPlaying: boolean;
  onPlay: () => void;
  onPause: () => void;
  onRestart: () => void;
  onNextStep: () => void;
  onClose: () => void;
}

export const AutoDemoPanel: React.FC<AutoDemoPanelProps> = ({
  demoIndex,
  isPlaying,
  onPlay,
  onPause,
  onRestart,
  onNextStep,
  onClose,
}) => {
  const demo = AUTO_DEMO_STEPS[demoIndex];
  const isLast = demoIndex === AUTO_DEMO_STEPS.length - 1;

  return (
    <section className="guide-banner guide-banner--demo guide-enter" aria-label="Automatic Demonstration">
      <div className="guide-top">
        <div className="guide-badges">
          <span className="guide-pill guide-pill--green">Show Me How It Works</span>
          <span className="step-counter">
            Demo {demo.demoNumber} of {AUTO_DEMO_STEPS.length}
          </span>
        </div>
        <div className="guide-top-actions">
          {isPlaying ? (
            <button type="button" className="btn btn-sm btn-secondary" onClick={onPause}>
              ⏸ Pause
            </button>
          ) : (
            <button type="button" className="btn btn-sm btn-primary" onClick={onPlay}>
              ▶ Play
            </button>
          )}
          <button type="button" className="btn btn-sm btn-secondary" onClick={onRestart}>
            ↺ Restart
          </button>
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={onNextStep}
            disabled={isLast}
          >
            Next Step →
          </button>
          <button type="button" className="btn btn-sm btn-outline" onClick={onClose}>
            ✕ Close
          </button>
        </div>
      </div>

      <div key={demo.demoNumber} className="guide-body explain-slide-in">
        <div className="demo-title-row">
          <h2>{demo.title}</h2>
          <span className="demo-formula-chip">{demo.setupLabel}</span>
        </div>
        <p>{demo.explanation}</p>
      </div>
    </section>
  );
};
