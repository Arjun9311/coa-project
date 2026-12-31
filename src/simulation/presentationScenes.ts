export type PresentationVisualKind =
  | 'intro-hero'
  | 'binary-bulb'
  | 'one-bit-simple'
  | 'one-bit-circuit'
  | 'save-demo'
  | 'hold-demo'
  | 'clock-edge'
  | 'oscilloscope'
  | 'eight-bit-register'
  | 'ascii-storage'
  | 'mini-ram'
  | 'name-niat'
  | 'verification'
  | 'applications'
  | 'conclusion';

export interface PresentationScene {
  sceneNumber: number;
  title: string;
  subtitle: string;
  explanation: string;
  presenterNotes: string;
  visualKind: PresentationVisualKind;
}

export const PRESENTATION_SCENES: PresentationScene[] = [
  {
    sceneNumber: 1,
    title: 'Scene 1 — Introduction',
    subtitle: 'How does a computer remember information?',
    explanation:
      'Every digital image, letter, and instruction inside a computer is built from tiny switches that store 0 or 1.',
    presenterNotes:
      'Welcome faculty and classmates. Today we show how one single memory bit scales into a working 4×8-bit RAM.',
    visualKind: 'intro-hero',
  },
  {
    sceneNumber: 2,
    title: 'Scene 2 — Understanding Binary',
    subtitle: '0 and 1 represented by an electrical switch and bulb',
    explanation:
      'In digital electronics, 0 means OFF (low voltage) and 1 means ON (high voltage). Click the switch below to test!',
    presenterNotes:
      'Demonstrate toggling 0 and 1 live so everyone in the back row immediately sees the binary light bulb.',
    visualKind: 'binary-bulb',
  },
  {
    sceneNumber: 3,
    title: 'Scene 3 — One-Bit Memory',
    subtitle: 'The smallest storage unit in computer architecture',
    explanation:
      'One-bit memory remembers a single 0 or 1 even after the input changes. Try switching DATA and pulsing CLOCK.',
    presenterNotes:
      'Point out the three controls: DATA (what to store), SAVE (permission), and CLOCK (when to store).',
    visualKind: 'one-bit-simple',
  },
  {
    sceneNumber: 4,
    title: 'Scene 4 — Internal Architecture',
    subtitle: '2:1 Multiplexer + D Flip-Flop + Feedback Path',
    explanation:
      'A 2:1 MUX chooses either new DATA (I1) or the previous output Q (I0). The D Flip-Flop stores that choice on the rising clock edge.',
    presenterNotes:
      'Explain Q(next) = SAVE · DATA + SAVE′ · Q(current) using the live SVG wires.',
    visualKind: 'one-bit-circuit',
  },
  {
    sceneNumber: 5,
    title: 'Scene 5 — Save Operation',
    subtitle: 'Storing 1 into memory (SAVE = 1, DATA = 1)',
    explanation:
      'When SAVE = 1, the MUX opens the path from DATA to D. On the next rising clock edge, Q becomes 1.',
    presenterNotes:
      'Click "Pulse CLOCK" live to watch the cyan path and green stored output update.',
    visualKind: 'save-demo',
  },
  {
    sceneNumber: 6,
    title: 'Scene 6 — Hold Operation',
    subtitle: 'Retaining stored memory when SAVE = 0',
    explanation:
      'When SAVE = 0, the lock closes. Even if DATA changes to 0, the purple feedback path feeds Q back into D so memory stays 1.',
    presenterNotes:
      'Emphasize that changing DATA alone never corrupts stored memory while SAVE = 0.',
    visualKind: 'hold-demo',
  },
  {
    sceneNumber: 7,
    title: 'Scene 7 — Clock Signal',
    subtitle: 'Synchronous rising-edge triggering (0 → 1)',
    explanation:
      'Memory updates strictly on the 0 → 1 rising edge of CLOCK—never continuously while CLOCK is high or during a falling edge.',
    presenterNotes:
      'Show manual clock toggling vs automatic clock pulses.',
    visualKind: 'clock-edge',
  },
  {
    sceneNumber: 8,
    title: 'Scene 8 — Timing Diagram',
    subtitle: 'Real-time digital oscilloscope waveforms',
    explanation:
      'The live waveform proves that Q transitions only at rising clock markers (WRITE 1 / WRITE 0) and holds steady during HOLD events.',
    presenterNotes:
      'Point out the vertical amber rising-edge markers on the oscilloscope.',
    visualKind: 'oscilloscope',
  },
  {
    sceneNumber: 9,
    title: 'Scene 9 — Eight-Bit Register',
    subtitle: 'Combining 8 one-bit cells into 1 byte (D7..D0 → Q7..Q0)',
    explanation:
      'Eight identical one-bit memory cells share SAVE and CLOCK lines to store numbers from 0 to 255 simultaneously.',
    presenterNotes:
      'Toggle a few bits or enter a decimal number and pulse CLOCK to show parallel storage.',
    visualKind: 'eight-bit-register',
  },
  {
    sceneNumber: 10,
    title: 'Scene 10 — ASCII Storage',
    subtitle: 'How computers store letters as binary bytes',
    explanation:
      'Every character has an ASCII code. For example, letter "A" is decimal 65, hexadecimal 0x41, and binary 01000001.',
    presenterNotes:
      'Type any character live to store its 8-bit ASCII pattern into the register.',
    visualKind: 'ascii-storage',
  },
  {
    sceneNumber: 11,
    title: 'Scene 11 — Mini RAM',
    subtitle: '4 × 8-bit RAM with 2-to-4 Address Decoder & 4-to-1 Output MUX',
    explanation:
      'Address lines A1 and A0 select exactly one register (00–11). Only the addressed register writes when WRITE ENABLE = 1.',
    presenterNotes:
      'Highlight register isolation: unselected registers preserve their data.',
    visualKind: 'mini-ram',
  },
  {
    sceneNumber: 12,
    title: 'Scene 12 — Live Name Storage',
    subtitle: 'Storing and reading "NIAT" across 4 RAM addresses',
    explanation:
      'Each letter of a 4-character name becomes one byte stored at addresses 00, 01, 10, and 11 (32 bits total, 100% RAM utilization).',
    presenterNotes:
      'Click Store Name and Read My Name live for a memorable classroom finale.',
    visualKind: 'name-niat',
  },
  {
    sceneNumber: 13,
    title: 'Scene 13 — Automated Verification',
    subtitle: 'Testing all 8 truth-table cases through the simulation engine',
    explanation:
      'Every combination of SAVE, DATA, and Q(current) is executed through the real digital engine and verified for 100% PASS accuracy.',
    presenterNotes:
      'Click "Run All 8 Cases" right here to prove correctness to the examiner.',
    visualKind: 'verification',
  },
  {
    sceneNumber: 14,
    title: 'Scene 14 — Applications',
    subtitle: 'CPU registers, cache lines, and main memory systems',
    explanation:
      'Modern processors use billions of these same D flip-flop registers and addressed memory arrays to run programs and store data.',
    presenterNotes:
      'Connect our 32-bit Mini RAM directly to CPU registers and SRAM.',
    visualKind: 'applications',
  },
  {
    sceneNumber: 15,
    title: 'Scene 15 — Conclusion',
    subtitle: 'From one bit to a complete computer memory system',
    explanation:
      'Starting from 1 bit (MUX + D Flip-Flop), scaling to 8 bits (1 Byte Register), and adding an Address Decoder produces real RAM.',
    presenterNotes:
      'Thank the faculty and open the floor for viva questions or Examiner Mode testing.',
    visualKind: 'conclusion',
  },
];
