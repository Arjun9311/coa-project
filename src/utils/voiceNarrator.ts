// Optional Web Speech API narrator ("Explain This") — disabled by default.

export interface VoiceState {
  supported: boolean;
  enabled: boolean;
  speaking: boolean;
  paused: boolean;
  rate: number;
}

class VoiceNarrator {
  public isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  public speak(text: string, rate = 1, onEnd?: () => void): void {
    if (!this.isSupported() || !text.trim()) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = Math.max(0.6, Math.min(1.8, rate));
      if (onEnd) {
        utterance.onend = onEnd;
        utterance.onerror = onEnd;
      }
      window.speechSynthesis.speak(utterance);
    } catch {
      // Gracefully ignore speech synthesis errors
    }
  }

  public pause(): void {
    if (!this.isSupported()) return;
    try {
      window.speechSynthesis.pause();
    } catch {
      // Ignore
    }
  }

  public resume(): void {
    if (!this.isSupported()) return;
    try {
      window.speechSynthesis.resume();
    } catch {
      // Ignore
    }
  }

  public stop(): void {
    if (!this.isSupported()) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

export const voiceNarrator = new VoiceNarrator();
