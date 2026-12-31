import React, { useEffect } from 'react';
import { PRESENTATION_STEPS } from '../simulation/presentationSteps';

interface PresentationBannerProps {
  currentStepIndex: number;
  viewMode: 'simple' | 'engineering';
  isFullscreen: boolean;
  onToggleViewMode: (mode: 'simple' | 'engineering') => void;
  onToggleFullscreen: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onRestart: () => void;
  onExit: () => void;
}

export const PresentationBanner: React.FC<PresentationBannerProps> = ({
  currentStepIndex,
  viewMode,
  isFullscreen,
  onToggleViewMode,
  onToggleFullscreen,
  onPrevious,
  onNext,
  onRestart,
  onExit,
}) => {
  const step = PRESENTATION_STEPS[currentStepIndex];
  const isFirst = currentStepIndex === 0;
  const isLast = currentStepIndex === PRESENTATION_STEPS.length - 1;

  // Keyboard arrow navigation for classroom presentations
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        if (!isLast) onNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        if (!isFirst) onPrevious();
      } else if (event.key === 'Escape' && !document.fullscreenElement) {
        onExit();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFirst, isLast, onExit, onNext, onPrevious]);

  return (
    <section className="presentation-banner" aria-label="Presentation Mode Guide">
      <div className="presentation-header">
        <div className="presentation-progress">
          <span className="presentation-badge">Presentation Mode</span>
          <span className="step-counter">
            Step {step.stepNumber} of {PRESENTATION_STEPS.length}
          </span>
          <span className="keyboard-hint">Use ← / → Arrow Keys</span>
        </div>

        <div className="presentation-actions">
          <div className="mode-pill-group" role="group" aria-label="Switch diagram view">
            <button
              type="button"
              className={`btn btn-sm ${viewMode === 'simple' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => onToggleViewMode('simple')}
            >
              Simple View
            </button>
            <button
              type="button"
              className={`btn btn-sm ${viewMode === 'engineering' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => onToggleViewMode('engineering')}
            >
              Engineering View
            </button>
          </div>

          <button type="button" className="btn btn-secondary" onClick={onToggleFullscreen}>
            {isFullscreen ? '⛶ Exit Fullscreen' : '⛶ Fullscreen'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={onRestart}>
            ↺ Reset Demo
          </button>
          <button type="button" className="btn btn-outline" onClick={onExit}>
            ✕ Exit
          </button>
        </div>
      </div>

      <div className="presentation-body">
        <h2 className="presentation-step-title">{step.title}</h2>
        <p className="presentation-step-desc">{step.description}</p>
      </div>

      <div className="presentation-nav">
        <button
          type="button"
          className="btn btn-secondary btn-lg"
          onClick={onPrevious}
          disabled={isFirst}
        >
          ← Previous
        </button>

        <div className="step-dots" aria-hidden="true">
          {PRESENTATION_STEPS.map((s, index) => (
            <span
              key={s.stepNumber}
              className={`step-dot ${
                index === currentStepIndex ? 'is-active' : index < currentStepIndex ? 'is-done' : ''
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          className="btn btn-primary btn-lg"
          onClick={onNext}
          disabled={isLast}
        >
          {isLast ? 'Finished ✓' : 'Next →'}
        </button>
      </div>
    </section>
  );
};
