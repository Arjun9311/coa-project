# BITLAB — Inside Computer Memory

**Tagline:** *Discover How Computers Remember.*  
**Concept:** *From a single bit to a complete memory system.*

An interactive B.Tech Computer Organization and Architecture (COA) hardware laboratory built with React, TypeScript, Vite, CSS, custom SVG, Three.js, Web Audio API, and Web Speech API.

---

## Implemented Modules

1. **Home** — Immediate access to the interactive One-Bit Memory Box and quick navigation across all 10 lab modules.
2. **Learn the Basics** — Child-friendly visual memory box, **Teach Me** (9-step guided tutorial), **Show Me How It Works** (4-part auto demo), **Follow the Bit** (8-stage slow-motion journey), **Imagine a School Notebook** analogy, and **Quick Fun Quiz**.
3. **One-Bit Simulator** — Switchable between **Simple View** and **Engineering Circuit** (SVG 2:1 MUX + D Flip-Flop + Feedback loop), centralized logic engine (`0.25 Hz`–`5 Hz` auto clock, single-step, pause/resume, replay), **Live Boolean Equation Solver** (`Q(next) = S·D + S'·Q`), **Interactive 8-Row Truth Table** (`Run All 8 Cases`), and **Simulation History & Time Travel** (Undo, Redo, Timeline Slider, CSV Export).
4. **Explore Inside** — Lazy-loaded **Interactive 3D Memory Chip** (Three.js with casing open animation, raycasted part inspection, and 2D fallback) + **Hardware X-Ray Mode** (Levels 1–5 from RAM down to NOT/AND/OR gates).
5. **Eight-Bit Register** — *From One Bit to One Byte*: 8 independent 1-bit memory cells (`D7..D0`, `Q7..Q0`) with shared `SAVE` and `CLOCK`, live Binary/Decimal/Hex/ASCII conversions, and per-cell 1-bit inspector.
6. **Mini RAM & Store My Name** — *Build Your Own RAM*: functional `4 × 8-bit` (32-cell) RAM with `A1/A0` 2-to-4 decoder, `WRITE ENABLE`, `READ ENABLE` (disabled output bus when 0), 4-to-1 output MUX, **"How Does a Computer Remember Your Name?"** (`NIAT` demo), and **CircuitVerse Implementation Guide**.
7. **Timing Analyzer** — Real-time digital oscilloscope for `DATA`, `SAVE`, `CLOCK`, `MUX OUT`, and `STORED Q` with rising-edge markers, zoom, pause/resume, hover inspection, and PNG download.
8. **Challenge Mode** — 8 practical challenges (*Can You Control Memory?*) validated against live simulator state.
9. **Examiner Mode & Technical Dashboard** — Faculty live verification for 1-Bit, 8-Bit, and 4×8 RAM + random tests + real activity metrics.
10. **Presentation Mode** — Fullscreen 15-scene interactive classroom presentation with keyboard arrow navigation (`←` / `→`) and presenter notes.

---

## How to Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser.

To run the automated verification suite:

```bash
npm test
```

To create a production build:

```bash
npm run build
```
