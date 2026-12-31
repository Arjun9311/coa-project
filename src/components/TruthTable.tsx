import React, { useState } from 'react';
import type { Bit } from '../simulation/memoryEngine';
import {
  EIGHT_TRUTH_CASES,
  executeOneBitTestCase,
  runAllEightTruthCases,
  type TruthTableCaseSpec,
  type VerificationSummary,
} from '../simulation/verificationEngine';

interface TruthTableProps {
  save: Bit;
  data: Bit;
  storedBit: Bit;
  onSyncRowToSimulator?: (save: Bit, data: Bit, initialQ: Bit) => void;
  onSuiteVerified?: (summary: VerificationSummary) => void;
}

export const TruthTable: React.FC<TruthTableProps> = ({
  save,
  data,
  storedBit,
  onSyncRowToSimulator,
  onSuiteVerified,
}) => {
  const [rowResults, setRowResults] = useState<
    Record<number, { actual: Bit; passed: boolean; expected: Bit }>
  >({});
  const [summary, setSummary] = useState<VerificationSummary | null>(null);

  const handleRunRow = (spec: TruthTableCaseSpec) => {
    const res = executeOneBitTestCase(spec.save, spec.data, spec.qCurrent);
    setRowResults((prev) => ({
      ...prev,
      [spec.id]: { actual: res.actual, passed: res.passed, expected: res.expected },
    }));
    onSyncRowToSimulator?.(spec.save, spec.data, spec.qCurrent);
  };

  const handleRunAll = () => {
    const all = runAllEightTruthCases();
    const mapped: Record<number, { actual: Bit; passed: boolean; expected: Bit }> = {};
    all.results.forEach((r) => {
      mapped[r.id] = {
        actual: r.actualQNext,
        passed: r.passed,
        expected: r.expectedQNext,
      };
    });
    setRowResults(mapped);
    setSummary(all);
    onSuiteVerified?.(all);
  };

  return (
    <section className="panel" aria-label="Interactive 8-Row Truth Table">
      <div className="panel-heading">
        <div>
          <h2>Interactive Truth Table</h2>
          <p className="panel-subtitle">
            Active row matches current state (SAVE={save}, DATA={data}, Q={storedBit}). Click any row to run it!
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={handleRunAll}>
          ▶ Run All 8 Cases
        </button>
      </div>

      {summary && (
        <div className="verification-summary-bar" role="status">
          <span>
            Total Cases: <strong>{summary.total}</strong>
          </span>
          <span className="summary-pass">
            Passed: <strong>{summary.passed}</strong>
          </span>
          <span className="summary-fail">
            Failed: <strong>{summary.failed}</strong>
          </span>
          <span className="summary-pct">
            Correctness: <strong>{summary.percentage}%</strong>
          </span>
        </div>
      )}

      <div className="table-wrap">
        <table className="truth-table">
          <thead>
            <tr>
              <th>SAVE</th>
              <th>DATA</th>
              <th>Q(current)</th>
              <th>Q(next) Expected</th>
              <th>OPERATION</th>
              <th>Actual / Result</th>
              <th>Test</th>
            </tr>
          </thead>
          <tbody>
            {EIGHT_TRUTH_CASES.map((row) => {
              const isActive =
                row.save === save && row.data === data && row.qCurrent === storedBit;
              const result = rowResults[row.id];

              return (
                <tr key={row.id} className={isActive ? 'is-active-row' : ''}>
                  <td>
                    <span className={`bit-chip ${row.save === 1 ? 'bit-chip--one' : 'bit-chip--zero'}`}>
                      {row.save}
                    </span>
                  </td>
                  <td>
                    <span className={`bit-chip ${row.data === 1 ? 'bit-chip--one' : 'bit-chip--zero'}`}>
                      {row.data}
                    </span>
                  </td>
                  <td>
                    <span className={`bit-chip ${row.qCurrent === 1 ? 'bit-chip--one' : 'bit-chip--zero'}`}>
                      {row.qCurrent}
                    </span>
                  </td>
                  <td>
                    <strong>{row.expectedQNext}</strong>
                  </td>
                  <td>
                    <span
                      className={`action-pill ${
                        row.operation === 'HOLD' ? 'action-pill--keep' : 'action-pill--save'
                      }`}
                    >
                      {row.operation}
                    </span>
                  </td>
                  <td>
                    {result ? (
                      <span className={`result-badge ${result.passed ? 'is-pass' : 'is-fail'}`}>
                        Actual: {result.actual} • {result.passed ? 'PASS' : 'FAIL'}
                      </span>
                    ) : isActive ? (
                      <span className="active-indicator">● Active Row</span>
                    ) : (
                      <span className="inactive-indicator">Not run</span>
                    )}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      onClick={() => handleRunRow(row)}
                    >
                      Run
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
