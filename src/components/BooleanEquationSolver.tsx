import React, { useEffect, useState } from 'react';
import type { SimulatorState } from '../simulation/memoryEngine';

interface BooleanEquationSolverProps {
  state: SimulatorState;
}

export const BooleanEquationSolver: React.FC<BooleanEquationSolverProps> = ({
  state,
}) => {
  const { data, save, storedBit, lastEdge } = state;
  const saveBar = save === 1 ? 0 : 1;
  const term1 = save * data;
  const term2 = saveBar * storedBit;
  const predictedNext = term1 + term2 > 0 ? 1 : 0;

  const [animStep, setAnimStep] = useState<number>(3);

  useEffect(() => {
    setAnimStep(1);
    const t1 = window.setTimeout(() => setAnimStep(2), 260);
    const t2 = window.setTimeout(() => setAnimStep(3), 560);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [data, save, storedBit]);

  const explanation =
    save === 1
      ? `Since SAVE is 1, the circuit selects the new DATA value (${data}).`
      : `Since SAVE is 0, the circuit selects the current stored value Q (${storedBit}) via feedback.`;

  return (
    <section className="panel equation-panel" aria-label="Live Boolean Equation Solver">
      <div className="panel-heading">
        <div>
          <span className="course-pill">Live Boolean Equation Solver</span>
          <h2>Q(next) = S·D + S&apos;·Q</h2>
        </div>
        <div className="eq-status-pills">
          <span className="eq-stat">
            Current Q: <strong>{storedBit}</strong>
          </span>
          <span className="eq-stat eq-stat--pred">
            Predicted Q(next): <strong>{predictedNext}</strong>
          </span>
          <span className="eq-stat eq-stat--actual">
            Actual Q {lastEdge === 'rising' ? '(after CLK ↑)' : '(waiting CLK ↑)'}:{' '}
            <strong>{storedBit}</strong>
          </span>
        </div>
      </div>

      <div className="eq-steps-grid">
        <div className={`eq-step-card ${animStep >= 1 ? 'is-visible' : ''} ${animStep === 1 ? 'is-active' : ''}`}>
          <span className="eq-step-num">Step 1 — Substitute</span>
          <code className="eq-code">
            Q(next) = (
            <span className={save === 1 ? 'term-highlight-cyan' : 'term-dim'}>
              {save} × {data}
            </span>
            ) + (
            <span className={save === 0 ? 'term-highlight-purple' : 'term-dim'}>
              {saveBar} × {storedBit}
            </span>
            )
          </code>
        </div>

        <div className={`eq-step-card ${animStep >= 2 ? 'is-visible' : ''} ${animStep === 2 ? 'is-active' : ''}`}>
          <span className="eq-step-num">Step 2 — Multiply</span>
          <code className="eq-code">
            Q(next) ={' '}
            <span className={save === 1 ? 'term-highlight-cyan' : 'term-dim'}>{term1}</span> +{' '}
            <span className={save === 0 ? 'term-highlight-purple' : 'term-dim'}>{term2}</span>
          </code>
        </div>

        <div className={`eq-step-card ${animStep >= 3 ? 'is-visible' : ''} ${animStep === 3 ? 'is-active' : ''}`}>
          <span className="eq-step-num">Step 3 — Predicted Result</span>
          <code className="eq-code eq-result">Q(next) = {predictedNext}</code>
        </div>
      </div>

      <p className="eq-explanation">{explanation}</p>
    </section>
  );
};
