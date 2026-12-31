import React from 'react';
import type { Bit, ClockEdge } from '../simulation/memoryLogic';

interface TruthTableProps {
  save: Bit;
  lastEdge: ClockEdge;
  data: Bit;
  storedBit: Bit;
}

interface TruthRow {
  data: Bit;
  save: Bit;
  nextOutput: string;
  action: string;
}

const TRUTH_ROWS: TruthRow[] = [
  { data: 0, save: 0, nextOutput: 'Previous', action: 'Keep' },
  { data: 1, save: 0, nextOutput: 'Previous', action: 'Keep' },
  { data: 0, save: 1, nextOutput: '0', action: 'Save 0' },
  { data: 1, save: 1, nextOutput: '1', action: 'Save 1' },
];

export const TruthTable: React.FC<TruthTableProps> = ({
  save,
  lastEdge,
  data,
  storedBit,
}) => {
  const risingEdgeActive = lastEdge === 'rising';

  return (
    <section className="panel enter-card-sub" aria-label="Dynamic Truth Table">
      <div className="panel-heading">
        <div>
          <h2>Dynamic Truth Table (On Rising Clock Edge)</h2>
          <p className="panel-subtitle">
            Current output: <strong>{storedBit}</strong> —{' '}
            {risingEdgeActive
              ? 'Rising clock edge just ran this row!'
              : 'Press CLOCK to run the highlighted row.'}
          </p>
        </div>
      </div>

      <div className="table-wrap">
        <table className="truth-table">
          <thead>
            <tr>
              <th>DATA</th>
              <th>SAVE</th>
              <th>NEXT OUTPUT</th>
              <th>ACTION</th>
              <th>STATUS</th>
            </tr>
          </thead>
          <tbody>
            {TRUTH_ROWS.map((row) => {
              const isSelected = row.data === data && row.save === save;
              return (
                <tr key={`${row.data}-${row.save}`} className={isSelected ? 'is-active-row' : ''}>
                  <td>
                    <span className={`bit-chip ${row.data === 1 ? 'bit-chip--one' : 'bit-chip--zero'}`}>
                      {row.data}
                    </span>
                  </td>
                  <td>
                    <span className={`bit-chip ${row.save === 1 ? 'bit-chip--one' : 'bit-chip--zero'}`}>
                      {row.save}
                    </span>
                  </td>
                  <td>
                    {row.nextOutput}
                    {row.nextOutput === 'Previous' ? ` (${storedBit})` : ''}
                  </td>
                  <td>
                    <span className={`action-pill ${row.save === 1 ? 'action-pill--save' : 'action-pill--keep'}`}>
                      {row.action}
                    </span>
                  </td>
                  <td>
                    {isSelected ? (
                      <span className={`active-indicator ${risingEdgeActive ? 'status-applied-pop' : ''}`}>
                        {risingEdgeActive ? '● Applied!' : '● Selected'}
                      </span>
                    ) : (
                      <span className="inactive-indicator">—</span>
                    )}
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
