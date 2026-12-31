// Lightweight Web Audio API synthesizer for subtle hardware lab micro-interactions.
// Sound is muted by default and requires explicit user opt-in.

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = true;

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    gainLevel = 0.06,
    endFreq?: number
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + durationSec);
      }
      gain.gain.setValueAtTime(gainLevel, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec);
    } catch {
      // Ignore audio errors when context is blocked
    }
  }

  public playToggle(): void {
    this.playTone(540, 0.045, 'triangle', 0.05, 680);
  }

  public playClockPulse(): void {
    this.playTone(440, 0.07, 'square', 0.035, 520);
  }

  public playWriteSuccess(): void {
    this.playTone(523.25, 0.09, 'sine', 0.055);
    window.setTimeout(() => this.playTone(659.25, 0.12, 'sine', 0.055), 65);
  }

  public playLockHold(): void {
    this.playTone(300, 0.09, 'triangle', 0.05, 210);
  }

  public playTestComplete(): void {
    this.playTone(523.25, 0.09, 'sine', 0.055);
    window.setTimeout(() => this.playTone(659.25, 0.09, 'sine', 0.055), 80);
    window.setTimeout(() => this.playTone(783.99, 0.16, 'sine', 0.06), 160);
  }
}

export const soundEngine = new SoundEngine();
