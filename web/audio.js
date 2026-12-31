// Retro Web Audio API chiptune SFX & procedural background music for Boris & Bundy
(function () {
  class RetroAudio {
    constructor() {
      this.ctx = null;
      this.enabled = true;      // SFX toggle
      this.musicEnabled = true; // Music toggle
      this.musicTimer = null;
      this.step = 0;
      this.track = "none";      // none | normal | boss | star
    }

    unlock() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      if (this.musicEnabled && this.track !== "none" && !this.musicTimer) {
        this.startLoop();
      }
    }

    setEnabled(val) {
      this.enabled = !!val;
      if (this.enabled) this.unlock();
    }

    setMusicEnabled(val) {
      this.musicEnabled = !!val;
      if (!this.musicEnabled) {
        this.stopLoop();
      } else {
        this.unlock();
        if (this.track !== "none") this.startLoop();
      }
    }

    setTrack(name) {
      if (this.track === name) return;
      this.track = name;
      this.step = 0;
      this.stopLoop();
      if (this.musicEnabled && this.track !== "none" && this.ctx) {
        this.startLoop();
      }
    }

    stopLoop() {
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    }

    startLoop() {
      this.stopLoop();
      const tempoMs = this.track === "star" ? 105 : this.track === "boss" ? 128 : 152;
      this.musicTimer = setInterval(() => this.playMusicStep(), tempoMs);
    }

    musicNote(type, freq, dur, vol) {
      if (!this.musicEnabled || !this.ctx || freq <= 0) return;
      if (this.ctx.state !== "running") return;
      const t0 = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(vol, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    }

    playMusicStep() {
      if (this.track === "normal") {
        // Upbeat ICT chiptune arcade loop (C major / A minor)
        const lead = [
          523, 0, 659, 784, 659, 0, 523, 392,
          440, 0, 523, 659, 587, 0, 494, 0,
          523, 0, 659, 784, 880, 0, 784, 659,
          587, 659, 523, 0, 392, 0, 0, 0,
        ];
        const bass = [
          131, 0, 131, 0, 196, 0, 196, 0,
          110, 0, 110, 0, 147, 0, 196, 0,
          131, 0, 165, 0, 175, 0, 196, 0,
          147, 0, 131, 0, 196, 0, 131, 0,
        ];
        const i = this.step % lead.length;
        this.musicNote("square", lead[i], 0.12, 0.038);
        this.musicNote("triangle", bass[i], 0.14, 0.055);
      } else if (this.track === "boss") {
        // Driving Overlord Krag-AI boss battle riff (E minor)
        const lead = [
          330, 330, 392, 0, 330, 440, 494, 0,
          330, 330, 494, 440, 392, 330, 294, 0,
          330, 330, 523, 494, 440, 392, 370, 0,
          392, 440, 494, 587, 659, 0, 330, 0,
        ];
        const bass = [
          82, 82, 82, 98, 82, 82, 110, 98,
          82, 82, 82, 123, 110, 98, 73, 0,
        ];
        const i = this.step % lead.length;
        this.musicNote("sawtooth", lead[i], 0.1, 0.032);
        this.musicNote("triangle", bass[this.step % bass.length], 0.12, 0.068);
      } else if (this.track === "star") {
        // Sparkling turbo invincible Star Shroom loop!
        const lead = [784, 988, 1175, 1568, 1175, 988, 880, 1047, 1319, 1568, 1319, 1047];
        const bass = [196, 0, 247, 0, 262, 0, 220, 0, 262, 0, 294, 0];
        const i = this.step % lead.length;
        this.musicNote("square", lead[i], 0.08, 0.042);
        this.musicNote("triangle", bass[i], 0.09, 0.055);
      }
      this.step++;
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

    click() {
      this.tone("square", 620, 740, 0.04, 0.06);
    }

    jump() {
      this.tone("square", 240, 560, 0.13, 0.1);
    }

    land() {
      this.tone("triangle", 110, 62, 0.05, 0.07);
    }

    bump() {
      this.tone("triangle", 190, 95, 0.09, 0.18);
    }

    qblock() {
      this.tone("square", 523, 784, 0.08, 0.1);
      this.tone("square", 784, 1047, 0.11, 0.11, 0.06);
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

    gameOver() {
      const notes = [392, 349, 330, 262, 196];
      notes.forEach((n, idx) => this.tone("sawtooth", n, n * 0.94, 0.18, 0.11, idx * 0.13));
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
