// js/audio.js
export class UISoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.unlocked = false;
    this.muted = localStorage.getItem("portfolio_muted") === "true";

    const unlock = () => {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      this.unlocked = true;

      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };

    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
  }
   setMuted(muted) {
    this.muted = Boolean(muted);
    localStorage.setItem("portfolio_muted", String(this.muted));

    // Avisar a todos los Web Components (Shadow DOM) del cambio de estado
    window.dispatchEvent(
      new CustomEvent("portfolio:sound-change", {
        detail: { muted: this.muted }
      })
    );
    return this.muted;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freq = 440, duration = 0.08, type = "sine", volume = 0.04) {
    if (this.muted || !this.unlocked || !this.ctx) return;

    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  // Sonidos predefinidos que usa tu main.js
  hover() {
    this.playTone(580, 0.04, "sine", 0.02);
  }

  click() {
    this.playTone(420, 0.07, "triangle", 0.04);
  }

  section(index = 0) {
    const baseFreqs = [261.63, 293.66, 329.63, 392.0, 440.0];
    this.playTone(baseFreqs[index % baseFreqs.length], 0.14, "sine", 0.03);
  }
}
