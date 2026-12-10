/**
 * SoundFX: tiny synthesized sound effects with the Web Audio API (no audio files).
 * The AudioContext is created lazily on the first user gesture, as browsers require.
 */
class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) this.ctx = new AC();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, duration, type = 'sine', volume = 0.15, slideTo = null) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + duration);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + duration);
  }

  drop() {
    this.tone(520, 0.12, 'sine', 0.1, 300);
  }

  merge(tier) {
    const base = 330 * Math.pow(1.12, tier);
    this.tone(base, 0.18, 'triangle', 0.16, base * 1.6);
    setTimeout(() => this.tone(base * 1.5, 0.15, 'sine', 0.1), 60);
  }

  fanfare() {
    [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.tone(f, 0.25, 'triangle', 0.14), 120 * i));
  }

  gameOver() {
    this.tone(440, 0.5, 'triangle', 0.15, 160);
  }
}
