import React from 'react';
import { FOLLOW_THE_BIT_STAGES } from '../simulation/followTheBit';

interface FollowTheBitPanelProps {
  stageIndex: number;
  isPlaying: boolean;
  speedMultiplier: number;
  onChangeSpeed: (speed: number) => void;
  onPrevious: () => void;
  onNext: () => void;
  onPlay: () => void;
  onPause: () => void;
  onReplay: () => void;
  onExit: () => void;
}

export const FollowTheBitPanel: React.FC<FollowTheBitPanelProps> = ({
  stageIndex,
  isPlaying,
  speedMultiplier,
  onChangeSpeed,
  onPrevious,
  onNext,
  onPlay,
  onPause,
  onReplay,
  onExit,
}) => {
  const stage = FOLLOW_THE_BIT_STAGES[stageIndex];
  const isFirst = stageIndex === 0;
  const isLast = stageIndex === FOLLOW_THE_BIT_STAGES.length - 1;

  return (
    <section className="guide-banner guide-banner--follow" aria-label="Follow the Bit Slow-Motion Walkthrough">
      <div className="guide-top">
        <div className="guide-badges">
          <span className="guide-pill guide-pill--cyan">Follow the Bit</span>
          <span className="step-counter">
            Stage {stage.stageNumber} of {FOLLOW_THE_BIT_STAGES.length}
          </span>
          <span className="slowmo-note">
            Explanatory Slow-Motion (Real hardware updates in nanoseconds)
          </span>
        </div>

        <div className="guide-top-actions">
          <label className="speed-select-label">
            <span>Speed:</span>
            <select
              value={speedMultiplier}
              onChange={(e) => onChangeSpeed(Number(e.target.value))}
              className="speed-select"
            >
              <option value={0.5}>0.5×</option>
              <option value={1}>1×</option>
              <option value={1.5}>1.5×</option>
            </select>
          </label>
          {isPlaying ? (
            <button type="button" className="btn btn-sm btn-secondary" onClick={onPause}>
              ⏸ Pause
            </button>
          ) : (
            <button type="button" className="btn btn-sm btn-primary" onClick={onPlay}>
              ▶ Play
            </button>
          )}
          <button type="button" className="btn btn-sm btn-secondary" onClick={onReplay}>
            ↺ Replay
          </button>
          <button type="button" className="btn btn-sm btn-outline" onClick={onExit}>
            ✕ Exit Walkthrough
          </button>
        </div>
      </div>

      <div className="guide-body">
        <h2>{stage.title}</h2>
        <p>{stage.explanation}</p>
      </div>

      <div className="guide-nav">
        <button type="button" className="btn btn-secondary" onClick={onPrevious} disabled={isFirst}>
          ← Previous
        </button>

        <div className="step-dots" aria-hidden="true">
          {FOLLOW_THE_BIT_STAGES.map((s, idx) => (
            <span
              key={s.stageNumber}
              className={`step-dot ${
                idx === stageIndex ? 'is-active' : idx < stageIndex ? 'is-done' : ''
              }`}
            />
          ))}
        </div>

        <button type="button" className="btn btn-primary" onClick={onNext} disabled={isLast}>
          {isLast ? 'Journey Complete ✓' : 'Next →'}
        </button>
      </div>
    </section>
  );
};
