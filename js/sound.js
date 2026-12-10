// Cheerful Web Audio API sound synthesizer (no external audio files needed)
class SoundManager {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  _ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _playTone(freq, duration, type = 'sine', volume = 0.14, delay = 0, slideTo = null) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  jump() {
    this._playTone(320, 0.16, 'triangle', 0.14, 0, 580);
  }

  bounce() {
    this._playTone(260, 0.22, 'sine', 0.16, 0, 740);
  }

  acorn() {
    this._playTone(660, 0.08, 'sine', 0.13, 0);
    this._playTone(880, 0.12, 'sine', 0.13, 0.06);
  }

  blockBump() {
    this._playTone(240, 0.1, 'square', 0.08, 0, 360);
  }

  bumpHazard() {
    this._playTone(260, 0.18, 'triangle', 0.12, 0, 150);
  }

  correct() {
    this._playTone(523.25, 0.1, 'triangle', 0.15, 0);
    this._playTone(659.25, 0.1, 'triangle', 0.15, 0.08);
    this._playTone(783.99, 0.18, 'triangle', 0.16, 0.16);
  }

  wrong() {
    this._playTone(280, 0.14, 'sine', 0.11, 0, 220);
  }

  victory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this._playTone(n, 0.2, 'triangle', 0.15, idx * 0.11);
    });
  }
}

export const sound = new SoundManager();
