import React from 'react';
import {
  buildHistoryCsv,
  type OperationHistoryEntry,
} from '../simulation/historyEngine';

interface HistoryTimeTravelProps {
  entries: OperationHistoryEntry[];
  cursorIndex: number; // -1 when empty, otherwise index in entries
  onScrubTo: (index: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  onReplayEntry: (entry: OperationHistoryEntry) => void;
  onClearHistory: () => void;
}

export const HistoryTimeTravel: React.FC<HistoryTimeTravelProps> = ({
  entries,
  cursorIndex,
  onScrubTo,
  onUndo,
  onRedo,
  onReplayEntry,
  onClearHistory,
}) => {
  const canUndo = cursorIndex > 0;
  const canRedo = cursorIndex >= 0 && cursorIndex < entries.length - 1;
  const activeEntry = cursorIndex >= 0 ? entries[cursorIndex] : undefined;

  const handleExportCsv = () => {
    const csv = buildHistoryCsv(entries);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bitlab-operation-history.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="panel history-panel" aria-label="Simulation History and Time Travel">
      <div className="panel-heading">
        <div>
          <span className="course-pill">Simulation History &amp; Time Travel</span>
          <h2>Operation Timeline</h2>
          <p className="panel-subtitle">
            Note: Undo and timeline scrubbing are simulator features, not physical memory hardware operations.
          </p>
        </div>

        <div className="history-toolbar">
          <button type="button" className="btn btn-sm btn-secondary" onClick={onUndo} disabled={!canUndo}>
            ↶ Undo
          </button>
          <button type="button" className="btn btn-sm btn-secondary" onClick={onRedo} disabled={!canRedo}>
            ↷ Redo
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline"
            onClick={() => activeEntry && onReplayEntry(activeEntry)}
            disabled={!activeEntry}
          >
            ⟲ Replay Op
          </button>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={handleExportCsv}
            disabled={entries.length === 0}
          >
            ⬇ Export CSV
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline"
            onClick={onClearHistory}
            disabled={entries.length === 0}
          >
            Clear
          </button>
        </div>
      </div>

      {entries.length > 0 ? (
        <>
          <div className="timeline-slider-row">
            <span>Timeline:</span>
            <input
              type="range"
              min={0}
              max={entries.length - 1}
              value={Math.max(0, cursorIndex)}
              onChange={(e) => onScrubTo(Number(e.target.value))}
              className="timeline-slider"
              aria-label="Time travel through recorded clock operations"
            />
            <span className="step-counter">
              Op {cursorIndex + 1} / {entries.length}
            </span>
          </div>

          <div className="table-wrap history-table-wrap">
            <table className="truth-table">
              <thead>
                <tr>
                  <th>Op #</th>
                  <th>Time</th>
                  <th>Module</th>
                  <th>DATA</th>
                  <th>SAVE/WE</th>
                  <th>Prev</th>
                  <th>New</th>
                  <th>Operation</th>
                  <th>Address</th>
                </tr>
              </thead>
              <tbody>
                {entries
                  .slice()
                  .reverse()
                  .slice(0, 12)
                  .map((entry) => {
                    const realIdx = entries.findIndex((e) => e.id === entry.id);
                    const isCurrent = realIdx === cursorIndex;
                    return (
                      <tr
                        key={entry.id}
                        className={isCurrent ? 'is-active-row' : ''}
                        onClick={() => onScrubTo(realIdx)}
                        style={{ cursor: 'pointer' }}
                      >
                        <td>#{entry.opNumber}</td>
                        <td>{entry.timestamp}</td>
                        <td>{entry.source}</td>
                        <td><code>{entry.dataDisplay}</code></td>
                        <td>{entry.save}</td>
                        <td><code>{entry.previousOutput}</code></td>
                        <td><code>{entry.newOutput}</code></td>
                        <td>
                          <span className="action-pill action-pill--save">{entry.operationType}</span>
                        </td>
                        <td>{entry.selectedAddress ?? '—'}</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p className="panel-subtitle">
          No clock operations recorded yet. Pulse CLOCK in 1-Bit, 8-Bit, or RAM to record history.
        </p>
      )}
    </section>
  );
};
