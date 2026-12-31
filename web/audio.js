// Retro Web Audio API chiptune sound effects for Boris & Bundy
(function () {
  class RetroAudio {
    constructor() {
      this.ctx = null;
      this.enabled = true;
    }

    unlock() {
      if (!this.enabled) return;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    }

    setEnabled(val) {
      this.enabled = !!val;
      if (this.enabled) this.unlock();
    }

    tone(type, freqStart, freqEnd, duration, vol = 0.14, delay = 0) {
      if (!this.enabled || !this.ctx) return;
      const t0 = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, t0);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + duration);
      }
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + duration + 0.02);
    }

    jump() {
      this.tone("square", 240, 560, 0.13, 0.1);
    }

    bump() {
      this.tone("triangle", 190, 95, 0.09, 0.18);
    }

    flip() {
      this.tone("square", 340, 680, 0.07, 0.1);
      this.tone("square", 520, 820, 0.08, 0.09, 0.055);
    }

    enrage() {
      this.tone("sawtooth", 220, 140, 0.12, 0.12);
      this.tone("sawtooth", 260, 180, 0.12, 0.11, 0.08);
    }

    kick() {
      this.tone("square", 260, 880, 0.14, 0.13);
      this.tone("triangle", 520, 1040, 0.16, 0.1, 0.06);
    }

    pow() {
      this.tone("sawtooth", 140, 42, 0.34, 0.2);
      this.tone("square", 290, 70, 0.26, 0.14, 0.03);
    }

    coin() {
      this.tone("square", 988, 988, 0.07, 0.1);
      this.tone("square", 1319, 1319, 0.16, 0.11, 0.06);
    }

    hurt() {
      this.tone("sawtooth", 360, 140, 0.18, 0.14);
      this.tone("sawtooth", 220, 90, 0.22, 0.14, 0.12);
    }

    bossHit() {
      this.tone("square", 180, 620, 0.12, 0.15);
      this.tone("sawtooth", 120, 48, 0.22, 0.18, 0.06);
    }

    bossRoar() {
      this.tone("sawtooth", 135, 58, 0.35, 0.16);
      this.tone("triangle", 95, 45, 0.38, 0.14, 0.05);
    }

    stageClear() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((n, idx) => this.tone("square", n, n, 0.13, 0.11, idx * 0.095));
    }

    victory() {
      const notes = [523, 659, 784, 659, 1047, 1319];
      notes.forEach((n, idx) => this.tone("square", n, n, 0.16, 0.12, idx * 0.11));
    }

    powerup() {
      const notes = [330, 392, 523, 659, 784, 1047];
      notes.forEach((n, idx) => this.tone("square", n, n * 1.04, 0.08, 0.11, idx * 0.055));
    }

    oneup() {
      const notes = [659, 784, 1319, 1047, 1175, 1568];
      notes.forEach((n, idx) => this.tone("square", n, n, 0.085, 0.11, idx * 0.06));
    }

    shrink() {
      this.tone("sawtooth", 520, 260, 0.14, 0.13);
      this.tone("sawtooth", 390, 180, 0.16, 0.12, 0.09);
    }

    laser() {
      this.tone("square", 880, 280, 0.1, 0.1);
    }

    dash() {
      this.tone("triangle", 320, 620, 0.09, 0.12);
    }

    doubleJump() {
      this.tone("square", 440, 780, 0.11, 0.09);
    }
  }

  window.RetroAudio = new RetroAudio();
})();
