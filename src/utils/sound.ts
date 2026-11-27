class SoundController {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.12, delay = 0) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.playTone(540, 0.08, 'triangle', 0.1);
  }

  playStep() {
    this.playTone(340, 0.06, 'sine', 0.07);
  }

  playCoin() {
    this.playTone(784, 0.1, 'sine', 0.12, 0);
    this.playTone(1046, 0.16, 'sine', 0.12, 0.07);
  }

  playBark() {
    this.playTone(220, 0.1, 'sawtooth', 0.1, 0);
    this.playTone(165, 0.14, 'sawtooth', 0.1, 0.11);
  }

  playChat() {
    this.playTone(440, 0.09, 'triangle', 0.1, 0);
    this.playTone(554, 0.12, 'triangle', 0.1, 0.09);
  }

  playCorrect() {
    this.playTone(523.25, 0.12, 'triangle', 0.14, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.14, 0.09);
    this.playTone(783.99, 0.22, 'triangle', 0.14, 0.18);
  }

  playWrong() {
    this.playTone(280, 0.16, 'sawtooth', 0.08, 0);
    this.playTone(210, 0.22, 'sawtooth', 0.08, 0.14);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.22, 'triangle', 0.14, idx * 0.1);
    });
  }
}

export const soundFX = new SoundController();
