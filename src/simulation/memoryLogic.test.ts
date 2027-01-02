import { describe, expect, it } from 'vitest';
import {
  createInitialState,
  pulseClock,
  resetSimulation,
  setClock,
  setData,
  setPower,
  setSave,
} from './memoryLogic';
import {
  computePresentationStateAtStep,
  PRESENTATION_STEPS,
} from './presentationSteps';
import {
  AUTO_DEMO_STEPS,
  computeAutoDemoStateAtStep,
  computeTeachStateAtStep,
  TEACH_ME_STEPS,
} from './tutorials';

describe('One-Bit Memory Simulation Logic', () => {
  it('initializes with storedBit = 0, clock = 0, data = 0, save = 0', () => {
    const state = createInitialState();
    expect(state.storedBit).toBe(0);
    expect(state.clock).toBe(0);
    expect(state.data).toBe(0);
    expect(state.save).toBe(0);
    expect(state.muxOutput).toBe(0);
  });

  it('saves 1 on a rising clock edge when SAVE = 1 and DATA = 1', () => {
    let state = createInitialState();
    state = setData(state, 1);
    state = setSave(state, 1);
    expect(state.storedBit).toBe(0);
    expect(state.muxOutput).toBe(1);

    state = setClock(state, 1);
    expect(state.storedBit).toBe(1);
    expect(state.lastEdge).toBe('rising');
    expect(state.lastAnimation).toBe('store-1');
  });

  it('holds 1 when DATA becomes 0 in hold mode (SAVE = 0)', () => {
    let state = createInitialState();
    state = setData(state, 1);
    state = setSave(state, 1);
    state = pulseClock(state);
    expect(state.storedBit).toBe(1);

    state = setSave(state, 0);
    state = setData(state, 0);
    expect(state.muxOutput).toBe(1);

    state = pulseClock(state);
    expect(state.storedBit).toBe(1);
    expect(state.lastAnimation).toBe('blocked');
  });

  it('saves 0 on a rising clock edge when SAVE = 1 and DATA = 0', () => {
    let state = createInitialState();
    state = setData(state, 1);
    state = setSave(state, 1);
    state = pulseClock(state);
    expect(state.storedBit).toBe(1);

    state = setData(state, 0);
    state = setClock(state, 1);
    expect(state.storedBit).toBe(0);
    expect(state.lastAnimation).toBe('store-0');
  });

  it('does not change storedBit on a falling edge (1 -> 0)', () => {
    let state = createInitialState();
    state = setData(state, 1);
    state = setSave(state, 1);
    state = setClock(state, 1);
    expect(state.storedBit).toBe(1);

    // Prepare new DATA = 0 before falling edge
    state = setData(state, 0);
    expect(state.storedBit).toBe(1);

    state = setClock(state, 0);
    expect(state.storedBit).toBe(1);
    expect(state.lastEdge).toBe('falling');
  });

  it('does not change storedBit when DATA changes while CLOCK remains high', () => {
    let state = createInitialState();
    state = setData(state, 1);
    state = setSave(state, 1);
    state = setClock(state, 1);
    expect(state.storedBit).toBe(1);

    // While clock stays high (1), change DATA to 0
    state = setData(state, 0);
    expect(state.clock).toBe(1);
    expect(state.muxOutput).toBe(0);
    expect(state.storedBit).toBe(1);
  });

  it('does not change storedBit when SAVE changes without a rising edge', () => {
    let state = createInitialState();
    state = setData(state, 1);
    state = setSave(state, 1);
    expect(state.storedBit).toBe(0);

    state = setSave(state, 0);
    expect(state.storedBit).toBe(0);

    // Even if clock is already high, toggling SAVE does not trigger a rising edge
    state = setClock(state, 1); // captures 0 because SAVE=0
    expect(state.storedBit).toBe(0);
    state = setSave(state, 1);
    expect(state.muxOutput).toBe(1);
    expect(state.storedBit).toBe(0);
  });

  it('preserves storedBit across repeated clock pulses in hold mode (SAVE = 0)', () => {
    let state = createInitialState();
    state = setData(state, 1);
    state = setSave(state, 1);
    state = pulseClock(state);
    expect(state.storedBit).toBe(1);

    state = setSave(state, 0);
    state = setData(state, 0);
    for (let i = 0; i < 5; i += 1) {
      state = pulseClock(state);
      expect(state.storedBit).toBe(1);
    }

    state = resetSimulation();
    expect(state.storedBit).toBe(0);
    for (let i = 0; i < 3; i += 1) {
      state = setData(state, 1);
      state = pulseClock(state);
      expect(state.storedBit).toBe(0);
    }
  });

  it('produces the exact expected outputs across all presentation steps', () => {
    expect(PRESENTATION_STEPS).toHaveLength(6);

    const step1 = computePresentationStateAtStep(0);
    expect(step1.storedBit).toBe(0);
    expect(step1.data).toBe(0);
    expect(step1.save).toBe(0);

    const step2 = computePresentationStateAtStep(1);
    expect(step2.data).toBe(1);
    expect(step2.save).toBe(1);
    expect(step2.muxOutput).toBe(1);
    expect(step2.storedBit).toBe(0);

    const step3 = computePresentationStateAtStep(2);
    expect(step3.clock).toBe(0);
    expect(step3.storedBit).toBe(1);

    const step4 = computePresentationStateAtStep(3);
    expect(step4.save).toBe(0);
    expect(step4.data).toBe(0);
    expect(step4.clock).toBe(0);
    expect(step4.storedBit).toBe(1);

    const step5 = computePresentationStateAtStep(4);
    expect(step5.save).toBe(1);
    expect(step5.data).toBe(0);
    expect(step5.clock).toBe(0);
    expect(step5.storedBit).toBe(0);

    const step6 = computePresentationStateAtStep(5);
    expect(step6.storedBit).toBe(0);
  });

  it('executes all 9 Teach Me tutorial steps accurately', () => {
    expect(TEACH_ME_STEPS).toHaveLength(9);

    expect(computeTeachStateAtStep(0).storedBit).toBe(0);
    expect(computeTeachStateAtStep(1).data).toBe(1);
    expect(computeTeachStateAtStep(2).save).toBe(1);
    expect(computeTeachStateAtStep(2).storedBit).toBe(0);
    expect(computeTeachStateAtStep(3).storedBit).toBe(1);
    expect(computeTeachStateAtStep(4).storedBit).toBe(1);
    expect(computeTeachStateAtStep(5).save).toBe(0);
    expect(computeTeachStateAtStep(5).data).toBe(0);
    expect(computeTeachStateAtStep(6).storedBit).toBe(1);
    expect(computeTeachStateAtStep(7).save).toBe(1);
    expect(computeTeachStateAtStep(7).storedBit).toBe(0);
    expect(computeTeachStateAtStep(8).storedBit).toBe(0);
  });

  it('executes all 4 Auto Demo steps accurately', () => {
    expect(AUTO_DEMO_STEPS).toHaveLength(4);

    const d1 = computeAutoDemoStateAtStep(0);
    expect(d1.data).toBe(1);
    expect(d1.save).toBe(1);
    expect(d1.storedBit).toBe(1);

    const d2 = computeAutoDemoStateAtStep(1);
    expect(d2.data).toBe(0);
    expect(d2.save).toBe(0);
    expect(d2.storedBit).toBe(1);

    const d3 = computeAutoDemoStateAtStep(2);
    expect(d3.data).toBe(0);
    expect(d3.save).toBe(1);
    expect(d3.storedBit).toBe(0);

    const d4 = computeAutoDemoStateAtStep(3);
    expect(d4.data).toBe(1);
    expect(d4.save).toBe(0);
    expect(d4.storedBit).toBe(0);
  });

  it('clears volatile memory and blocks input controls when POWER is OFF', () => {
    let state = createInitialState();
    expect(state.powerOn).toBe(true);

    // Save 1 into memory first
    state = pulseClock(setSave(setData(state, 1), 1));
    expect(state.storedBit).toBe(1);

    // Turn POWER OFF -> clears volatile memory to 0
    state = setPower(state, false);
    expect(state.powerOn).toBe(false);
    expect(state.storedBit).toBe(0);
    expect(state.eventMessage).toBe('Power OFF — Memory cleared.');

    // Changing DATA, SAVE, or pulsing CLOCK while unpowered does nothing
    const lockedAttempt = pulseClock(setSave(setData(state, 1), 1));
    expect(lockedAttempt.data).toBe(0);
    expect(lockedAttempt.save).toBe(0);
    expect(lockedAttempt.storedBit).toBe(0);

    // Turn POWER ON -> initializes to 0 cleanly and accepts inputs again
    state = setPower(state, true);
    expect(state.powerOn).toBe(true);
    expect(state.storedBit).toBe(0);
    state = pulseClock(setSave(setData(state, 1), 1));
    expect(state.storedBit).toBe(1);
  });
});
