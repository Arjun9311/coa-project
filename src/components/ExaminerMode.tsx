import React, { useState } from 'react';
import type { Bit, ClockSpeedHz, SimulatorState } from '../simulation/memoryEngine';
import {
  bitsToBinaryString,
  bitsToByte,
  type RegisterState,
} from '../simulation/registerEngine';
import { addressToBinary, computeRamStats, type RamAddress, type RamState } from '../simulation/ramEngine';
import {
  executeOneBitTestCase,
  runAllEightTruthCases,
  verifyEightBitByte,
  verifyRamWriteAndIsolation,
} from '../simulation/verificationEngine';

interface ExaminerModeProps {
  simState: SimulatorState;
  registerState: RegisterState;
  ramState: RamState;
  clockSpeedHz: ClockSpeedHz;
  onOneBitTestComplete?: (passed: boolean) => void;
}

export const ExaminerMode: React.FC<ExaminerModeProps> = ({
  simState,
  registerState,
  ramState,
  clockSpeedHz,
  onOneBitTestComplete,
}) => {
  // 1-Bit Examiner controls
  const [exData, setExData] = useState<Bit>(1);
  const [exSave, setExSave] = useState<Bit>(1);
  const [exInitQ, setExInitQ] = useState<Bit>(0);
  const [oneBitResult, setOneBitResult] = useState<ReturnType<typeof executeOneBitTestCase> | null>(null);

  // 8-Bit Examiner controls
  const [exByte, setExByte] = useState<string>('170');
  const [eightBitResult, setEightBitResult] = useState<{
    expected: number;
    actual: number;
    binary: string;
    passed: boolean;
  } | null>(null);

  // RAM Examiner controls
  const [exAddr, setExAddr] = useState<RamAddress>(2);
  const [exRamByte, setExRamByte] = useState<string>('78');
  const [ramResult, setRamResult] = useState<ReturnType<typeof verifyRamWriteAndIsolation> | null>(null);

  // Full Automated Suite results
  const [fullSuite, setFullSuite] = useState<{
    totalExecuted: number;
    totalPassed: number;
    details: string[];
  } | null>(null);

  const run1BitCheck = () => {
    const res = executeOneBitTestCase(exSave, exData, exInitQ);
    setOneBitResult(res);
    onOneBitTestComplete?.(res.passed);
  };

  const run8BitCheck = () => {
    const n = Number(exByte);
    const clamped = Number.isNaN(n) ? 0 : Math.max(0, Math.min(255, Math.floor(n)));
    setExByte(String(clamped));
    const res = verifyEightBitByte(clamped);
    setEightBitResult({
      ...res,
      binary: clamped.toString(2).padStart(8, '0'),
    });
    onOneBitTestComplete?.(res.passed);
  };

  const runRamCheck = () => {
    const n = Number(exRamByte);
    const clamped = Number.isNaN(n) ? 0 : Math.max(0, Math.min(255, Math.floor(n)));
    setExRamByte(String(clamped));
    const res = verifyRamWriteAndIsolation(exAddr, clamped);
    setRamResult(res);
    onOneBitTestComplete?.(res.passed);
  };

  const handleGenerateRandom = () => {
    const rData = (Math.random() > 0.5 ? 1 : 0) as Bit;
    const rSave = (Math.random() > 0.5 ? 1 : 0) as Bit;
    const rInit = (Math.random() > 0.5 ? 1 : 0) as Bit;
    const rByte = Math.floor(Math.random() * 256);
    const rAddr = Math.floor(Math.random() * 4) as RamAddress;
    const rRamVal = Math.floor(Math.random() * 256);

    setExData(rData);
    setExSave(rSave);
    setExInitQ(rInit);
    setExByte(String(rByte));
    setExAddr(rAddr);
    setExRamByte(String(rRamVal));

    const r1 = executeOneBitTestCase(rSave, rData, rInit);
    const r2 = verifyEightBitByte(rByte);
    const r3 = verifyRamWriteAndIsolation(rAddr, rRamVal);
    setOneBitResult(r1);
    setEightBitResult({ ...r2, binary: rByte.toString(2).padStart(8, '0') });
    setRamResult(r3);
    onOneBitTestComplete?.(r1.passed && r2.passed && r3.passed);
  };

  const handleRunFullAutomation = () => {
    const truthSummary = runAllEightTruthCases();
    let regPass = 0;
    const sampleBytes = [0, 1, 65, 85, 170, 255];
    sampleBytes.forEach((b) => {
      if (verifyEightBitByte(b).passed) regPass += 1;
    });

    let ramPass = 0;
    for (let addr = 0; addr < 4; addr += 1) {
      if (verifyRamWriteAndIsolation(addr as RamAddress, 50 + addr * 31).passed) {
        ramPass += 1;
      }
    }

    const totalExecuted = truthSummary.total + sampleBytes.length + 4;
    const totalPassed = truthSummary.passed + regPass + ramPass;
    setFullSuite({
      totalExecuted,
      totalPassed,
      details: [
        `1-Bit Truth Cases: ${truthSummary.passed}/${truthSummary.total} PASS`,
        `8-Bit Register Boundary & Byte Checks: ${regPass}/${sampleBytes.length} PASS`,
        `4×8 RAM Address & Isolation Checks: ${ramPass}/4 PASS`,
      ],
    });
    onOneBitTestComplete?.(totalExecuted === totalPassed);
  };

  const ramStats = computeRamStats(ramState);
  const totalExecutedMetric =
    (oneBitResult ? 1 : 0) +
    (eightBitResult ? 1 : 0) +
    (ramResult ? 1 : 0) +
    (fullSuite ? fullSuite.totalExecuted : 0);
  const totalPassedMetric =
    (oneBitResult?.passed ? 1 : 0) +
    (eightBitResult?.passed ? 1 : 0) +
    (ramResult?.passed ? 1 : 0) +
    (fullSuite ? fullSuite.totalPassed : 0);

  return (
    <div className="examiner-stack">
      <section className="panel examiner-panel" aria-label="Faculty Examiner Live Test Mode">
        <div className="panel-heading">
          <div>
            <span className="course-pill">Examiner Mode • Faculty Live Verification</span>
            <h2>Verify Any Digital Memory Combination</h2>
            <p className="panel-subtitle">
              All outputs are computed directly through the live simulation engines—zero hardcoded results.
            </p>
          </div>
          <div className="examiner-top-actions">
            <button type="button" className="btn btn-secondary" onClick={handleGenerateRandom}>
              🎲 Random Test
            </button>
            <button type="button" className="btn btn-primary" onClick={handleRunFullAutomation}>
              ▶ One-Click Full Verification
            </button>
          </div>
        </div>

        {fullSuite && (
          <div className="verification-summary-bar">
            <span>
              Automated Suite: <strong>{fullSuite.totalPassed} / {fullSuite.totalExecuted} PASSED</strong>
            </span>
            {fullSuite.details.map((d) => (
              <span key={d} className="summary-pass">
                ✓ {d}
              </span>
            ))}
          </div>
        )}

        <div className="examiner-grid-3">
          {/* 1-Bit Verification Card */}
          <article className="examiner-card">
            <h3>1. One-Bit Memory Test</h3>
            <div className="examiner-inputs">
              <button type="button" className="btn btn-sm btn-outline" onClick={() => setExInitQ(exInitQ === 1 ? 0 : 1)}>
                Initial Q: {exInitQ}
              </button>
              <button type="button" className="btn btn-sm btn-outline" onClick={() => setExSave(exSave === 1 ? 0 : 1)}>
                SAVE: {exSave}
              </button>
              <button type="button" className="btn btn-sm btn-outline" onClick={() => setExData(exData === 1 ? 0 : 1)}>
                DATA: {exData}
              </button>
            </div>
            <button type="button" className="btn btn-sm btn-primary" onClick={run1BitCheck}>
              ⚡ Trigger CLOCK &amp; Verify
            </button>
            {oneBitResult && (
              <div className={`examiner-result ${oneBitResult.passed ? 'is-pass' : 'is-fail'}`}>
                <div>Expected: <strong>{oneBitResult.expected}</strong> | Actual: <strong>{oneBitResult.actual}</strong></div>
                <code>{oneBitResult.equationText}</code>
                <span className="ex-verdict">{oneBitResult.passed ? 'PASS ✓' : 'FAIL ✗'}</span>
              </div>
            )}
          </article>

          {/* 8-Bit Register Verification Card */}
          <article className="examiner-card">
            <h3>2. 8-Bit Register Test</h3>
            <label className="form-field">
              <span>Decimal Input (0–255)</span>
              <input
                type="number"
                min={0}
                max={255}
                value={exByte}
                onChange={(e) => setExByte(e.target.value)}
              />
            </label>
            <button type="button" className="btn btn-sm btn-primary" onClick={run8BitCheck}>
              Store, Retrieve &amp; Verify
            </button>
            {eightBitResult && (
              <div className={`examiner-result ${eightBitResult.passed ? 'is-pass' : 'is-fail'}`}>
                <div>
                  Binary: <code>{eightBitResult.binary}</code>
                </div>
                <div>
                  Expected: <strong>{eightBitResult.expected}</strong> | Actual:{' '}
                  <strong>{eightBitResult.actual}</strong>
                </div>
                <span className="ex-verdict">{eightBitResult.passed ? 'PASS ✓' : 'FAIL ✗'}</span>
              </div>
            )}
          </article>

          {/* 4x8 RAM Verification Card */}
          <article className="examiner-card">
            <h3>3. 4×8 RAM Isolation Test</h3>
            <div className="examiner-inputs">
              {([0, 1, 2, 3] as RamAddress[]).map((a) => (
                <button
                  key={a}
                  type="button"
                  className={`btn btn-sm ${exAddr === a ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setExAddr(a)}
                >
                  {addressToBinary(a)}
                </button>
              ))}
            </div>
            <label className="form-field">
              <span>Byte to Write (0–255)</span>
              <input
                type="number"
                min={0}
                max={255}
                value={exRamByte}
                onChange={(e) => setExRamByte(e.target.value)}
              />
            </label>
            <button type="button" className="btn btn-sm btn-primary" onClick={runRamCheck}>
              Write, Read &amp; Check Isolation
            </button>
            {ramResult && (
              <div className={`examiner-result ${ramResult.passed ? 'is-pass' : 'is-fail'}`}>
                <div>
                  Expected: <strong>{ramResult.expected}</strong> | Read:{' '}
                  <strong>{ramResult.actualRead ?? 'DISABLED'}</strong>
                </div>
                <div>
                  Other Addresses Unchanged:{' '}
                  <strong>{ramResult.isolationPreserved ? 'YES' : 'NO'}</strong>
                </div>
                <span className="ex-verdict">{ramResult.passed ? 'PASS ✓' : 'FAIL ✗'}</span>
              </div>
            )}
          </article>
        </div>
      </section>

      {/* ==================== TECHNICAL MONITORING DASHBOARD (Section 21) ==================== */}
      <section className="panel dashboard-panel" aria-label="Technical Monitoring Dashboard">
        <div className="panel-heading">
          <div>
            <span className="course-pill">Technical Dashboard</span>
            <h2>Live Simulation Activity Metrics</h2>
            <p className="panel-subtitle">
              All values are calculated strictly from real simulation events.
            </p>
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="dash-card">
            <span>1-Bit Stored Value</span>
            <strong>{simState.storedBit}</strong>
          </div>
          <div className="dash-card">
            <span>Selected 1-Bit Op</span>
            <strong>{simState.save === 1 ? `WRITE ${simState.data}` : 'HOLD'}</strong>
          </div>
          <div className="dash-card">
            <span>Clock Frequency</span>
            <strong>{clockSpeedHz} Hz</strong>
          </div>
          <div className="dash-card">
            <span>Total Clock Pulses</span>
            <strong>{simState.clockCount + registerState.clockCount + ramState.clockCount}</strong>
          </div>
          <div className="dash-card">
            <span>Write Operations</span>
            <strong>{simState.writeCount + registerState.writeCount + ramState.writeCount}</strong>
          </div>
          <div className="dash-card">
            <span>Hold Operations</span>
            <strong>{simState.holdCount + registerState.holdCount + ramState.holdCount}</strong>
          </div>
          <div className="dash-card">
            <span>Read Operations</span>
            <strong>{simState.readCount + ramState.readCount}</strong>
          </div>
          <div className="dash-card">
            <span>Current RAM Address</span>
            <strong>{addressToBinary(ramState.selectedAddress)}</strong>
          </div>
          <div className="dash-card">
            <span>8-Bit Register Value</span>
            <code>{bitsToBinaryString(registerState.storedBits)} ({bitsToByte(registerState.storedBits)})</code>
          </div>
          <div className="dash-card">
            <span>RAM Capacity / Usage</span>
            <strong>32 bits ({ramStats.utilizationPercent}%)</strong>
          </div>
          <div className="dash-card">
            <span>Executed Test Cases</span>
            <strong>{totalExecutedMetric}</strong>
          </div>
          <div className="dash-card">
            <span>Successful Test Cases</span>
            <strong>{totalPassedMetric}</strong>
          </div>
        </div>
      </section>
    </div>
  );
};
