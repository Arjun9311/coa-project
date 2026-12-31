import React from 'react';

export const CircuitVerseGuide: React.FC = () => {
  return (
    <section className="panel circuitverse-panel" aria-label="CircuitVerse Implementation Guide">
      <div className="panel-heading">
        <div>
          <span className="course-pill">College Hardware Lab • CircuitVerse Build Guide</span>
          <h2>CircuitVerse Reusable Subcircuit Architecture</h2>
          <p className="panel-subtitle">
            Build these 4 verified subcircuits in CircuitVerse and connect them into the 4 × 8-bit Main RAM circuit.
          </p>
        </div>
      </div>

      {/* Architecture Block Diagram SVG */}
      <div className="cv-diagram-wrap">
        <svg viewBox="0 0 820 210" className="circuit-svg" role="img" aria-label="CircuitVerse Subcircuit Hierarchy">
          <rect x="10" y="10" width="800" height="190" rx="14" fill="#060b19" stroke="#1e293b" />
          <rect x="30" y="45" width="165" height="115" rx="12" fill="#0f172a" stroke="#06b6d4" strokeWidth="2" />
          <text x="112" y="72" textAnchor="middle" fill="#22d3ee" fontWeight="800" fontSize="13">
            Subcircuit 1
          </text>
          <text x="112" y="95" textAnchor="middle" fill="#f8fafc" fontWeight="700" fontSize="13">
            One-Bit Memory
          </text>
          <text x="112" y="118" textAnchor="middle" fill="#94a3b8" fontSize="11">
            2:1 MUX + D Flip-Flop
          </text>
          <text x="112" y="136" textAnchor="middle" fill="#a855f7" fontSize="11">
            Q → MUX I0 Feedback
          </text>

          <path d="M 195 102 L 235 102" stroke="#10b981" strokeWidth="3" />
          <rect x="235" y="45" width="165" height="115" rx="12" fill="#0f172a" stroke="#a855f7" strokeWidth="2" />
          <text x="317" y="72" textAnchor="middle" fill="#c084fc" fontWeight="800" fontSize="13">
            Subcircuit 2
          </text>
          <text x="317" y="95" textAnchor="middle" fill="#f8fafc" fontWeight="700" fontSize="13">
            8-Bit Register
          </text>
          <text x="317" y="118" textAnchor="middle" fill="#94a3b8" fontSize="11">
            8× Subcircuit 1 cells
          </text>
          <text x="317" y="136" textAnchor="middle" fill="#f59e0b" fontSize="11">
            Shared SAVE &amp; CLK
          </text>

          <path d="M 400 102 L 440 102" stroke="#10b981" strokeWidth="3" />
          <rect x="440" y="45" width="165" height="115" rx="12" fill="#0f172a" stroke="#f59e0b" strokeWidth="2" />
          <text x="522" y="72" textAnchor="middle" fill="#fbbf24" fontWeight="800" fontSize="13">
            Subcircuits 3 &amp; 4
          </text>
          <text x="522" y="95" textAnchor="middle" fill="#f8fafc" fontWeight="700" fontSize="13">
            Decoder + Read MUX
          </text>
          <text x="522" y="118" textAnchor="middle" fill="#94a3b8" fontSize="11">
            2→4 Decoder (A1,A0)
          </text>
          <text x="522" y="136" textAnchor="middle" fill="#22d3ee" fontSize="11">
            4→1 (8-bit) Read MUX
          </text>

          <path d="M 605 102 L 645 102" stroke="#10b981" strokeWidth="3" />
          <rect x="645" y="45" width="145" height="115" rx="12" fill="#064e3b" stroke="#10b981" strokeWidth="2.5" />
          <text x="717" y="72" textAnchor="middle" fill="#34d399" fontWeight="800" fontSize="13">
            Main Circuit
          </text>
          <text x="717" y="95" textAnchor="middle" fill="#ffffff" fontWeight="800" fontSize="14">
            4 × 8-Bit RAM
          </text>
          <text x="717" y="118" textAnchor="middle" fill="#a7f3d0" fontSize="11">
            32 Memory Cells
          </text>
          <text x="717" y="136" textAnchor="middle" fill="#a7f3d0" fontSize="11">
            Addresses 00–11
          </text>
        </svg>
      </div>

      <div className="cv-cards-grid">
        <article className="info-card">
          <h3>Subcircuit 1: One-Bit Memory</h3>
          <ul>
            <li><strong>Components:</strong> 1× Multiplexer (BitWidth 1, Control 1), 1× D Flip-Flop (BitWidth 1).</li>
            <li><strong>Inputs:</strong> <code>DATA</code> (1-bit), <code>SAVE</code> (1-bit), <code>CLK</code> (1-bit).</li>
            <li><strong>Wiring:</strong> <code>Q</code> → MUX <code>I0</code>; <code>DATA</code> → MUX <code>I1</code>; <code>SAVE</code> → MUX <code>SEL</code>; MUX out → D Flip-Flop <code>D</code>.</li>
            <li><strong>Output:</strong> <code>Q</code> (1-bit).</li>
          </ul>
        </article>

        <article className="info-card">
          <h3>Subcircuit 2: Eight-Bit Register</h3>
          <ul>
            <li><strong>Components:</strong> 8× One-Bit Memory subcircuits, 1× Splitter (8-bit → 1-bit × 8), 1× Combiner (1-bit × 8 → 8-bit).</li>
            <li><strong>Inputs:</strong> <code>D_BUS</code> (8-bit), <code>SAVE</code> (1-bit), <code>CLK</code> (1-bit).</li>
            <li><strong>Wiring:</strong> Split <code>D_BUS</code> into bits 0..7; connect shared <code>SAVE</code> &amp; <code>CLK</code> to all 8 cells; combine <code>Q0..Q7</code> to <code>Q_BUS</code> (8-bit).</li>
          </ul>
        </article>

        <article className="info-card">
          <h3>Subcircuit 3: 2-to-4 Address Decoder</h3>
          <ul>
            <li><strong>Components:</strong> 1× Decoder (Select Bits = 2) or 2× NOT + 4× AND gates.</li>
            <li><strong>Inputs:</strong> <code>A1</code> (1-bit), <code>A0</code> (1-bit), <code>WE</code> (Write Enable, 1-bit).</li>
            <li><strong>Wiring:</strong> AND each decoded line <code>Y0..Y3</code> with <code>WE</code> so only the addressed register gets <code>SAVE = 1</code>.</li>
          </ul>
        </article>

        <article className="info-card">
          <h3>Subcircuit 4 &amp; Main: 4 × 8-Bit RAM</h3>
          <ul>
            <li><strong>Components:</strong> 4× Eight-Bit Register, 1× Decoder, 1× Multiplexer (BitWidth 8, Control 2), 1× Tri-State Buffer (BitWidth 8) for <code>RE</code>.</li>
            <li><strong>Wiring:</strong> Decoder outputs drive each register&apos;s <code>SAVE</code>; register outputs connect to 4-to-1 MUX <code>I0..I3</code>; <code>RE</code> enables output buffer.</li>
            <li><strong>Verification:</strong> Test all 8 one-bit cases, byte <code>0x41</code> (&apos;A&apos;), and NIAT across addresses <code>00–11</code>.</li>
          </ul>
        </article>
      </div>
    </section>
  );
};
