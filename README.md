# One-Bit Memory — How Computers Remember

**Project Title:** One-Bit Memory Using D Flip-Flop and Multiplexer  
An interactive, beginner-friendly B.Tech Computer Organization and Architecture (COA) simulator built with React, TypeScript, Vite, CSS, and custom SVG.

---

## Key Features

1. **Simple Mode (Default)**: Child-friendly Memory Box, glowing Output Light Bulb, animated travelling numbers, closed lock when `SAVE` is OFF, and plain-English live explanations.
2. **Engineering Mode**: Technical schematic with 2:1 Multiplexer, D Flip-Flop, feedback path, component hover tooltips, next-state equation `Q(next) = SAVE · DATA + SAVE' · Q(current)`, live signal readouts, and square-wave Timing Diagram.
3. **Teach Me Mode**: 9-step guided interactive tutorial with Previous, Next Step, Replay, and Exit Tutorial controls.
4. **Show Me How It Works (Auto Demo)**: Automatic 4-part demonstration (`Save 1`, `Remember 1`, `Save 0`, `Remember 0`) with Play, Pause, Restart, and Next Step controls.
5. **Imagine a School Notebook**: Live-synced notebook and pencil analogy demonstrating writing vs holding.
6. **Dynamic Truth Table & Quick Fun Quiz**: Highlights the active `(DATA, SAVE)` row in real time and lets viewers test their understanding with instant feedback.
7. **Fullscreen Presentation Mode**: Distraction-free classroom presentation mode with keyboard arrow navigation (`←` / `→`), Fullscreen toggle, Reset Demo, and Simple/Engineering view switching.

---

## How to Install and Run

```bash
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser.

To run automated tests:

```bash
npm test
```

To build for production:

```bash
npm run build
```
