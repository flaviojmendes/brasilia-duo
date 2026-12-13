// Gentle Brazilian-marimba & playful foley Web Audio synthesizer

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _tone(freq, type, dur, vol = 0.12, slideTo = null, delay = 0) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  _noise(dur, vol = 0.06, filterFreq = 900) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
  }

  playJump(pitch = 1.0) {
    this._tone(310 * pitch, 'sine', 0.14, 0.11, 560 * pitch);
    this._tone(620 * pitch, 'triangle', 0.08, 0.04, 820 * pitch, 0.02);
  }

  playLand(strength = 0.5) {
    this._tone(135, 'sine', 0.07, 0.08 * strength, 72);
    this._noise(0.045, 0.03 * strength, 420);
  }

  playBounce() {
    this._tone(240, 'sine', 0.22, 0.14, 680);
    this._tone(480, 'triangle', 0.18, 0.08, 920, 0.03);
  }

  playDash() {
    this._tone(420, 'triangle', 0.12, 0.1, 760);
    this._noise(0.14, 0.06, 1500);
  }

  playSwitch(on = true) {
    this._tone(on ? 440 : 330, 'triangle', 0.1, 0.1);
    this._tone(on ? 659.25 : 261.63, 'sine', 0.15, 0.1, null, 0.05);
  }

  playGateOpen() {
    this._tone(293.66, 'triangle', 0.14, 0.09, null, 0);
    this._tone(369.99, 'triangle', 0.14, 0.09, null, 0.07);
    this._tone(440, 'triangle', 0.22, 0.1, null, 0.14);
  }

  playCollectBlossom(combo = 0) {
    // Warm major-7th bossa-nova pentatonic chime
    const notes = [523.25, 587.33, 659.25, 783.99, 987.77, 1046.5];
    const base = notes[combo % notes.length];
    this._tone(base, 'sine', 0.22, 0.12);
    this._tone(base * 1.5, 'triangle', 0.14, 0.05, null, 0.03);
  }

  playCollectSnack() {
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((f, i) => {
      this._tone(f, 'triangle', 0.24, 0.1, null, i * 0.055);
    });
  }

  playSwapCharacter(toGirl) {
    if (toGirl) {
      this._tone(523.25, 'sine', 0.12, 0.1, null, 0);
      this._tone(659.25, 'sine', 0.16, 0.11, null, 0.06);
    } else {
      this._tone(493.88, 'sine', 0.12, 0.1, null, 0);
      this._tone(392.0, 'sine', 0.16, 0.11, null, 0.06);
    }
  }

  playSplash(intensity = 0.8) {
    this._noise(0.18, 0.09 * intensity, 1200);
    this._tone(280, 'sine', 0.14, 0.07 * intensity, 150);
  }

  playFountain() {
    this._noise(0.16, 0.05, 1900);
    this._tone(380, 'sine', 0.18, 0.07, 640);
  }

  playStageClear() {
    // Joyful Brazilian maj9 celebratory arpeggio
    const melody = [523.25, 659.25, 783.99, 987.77, 1174.66, 1046.5];
    melody.forEach((f, i) => {
      this._tone(f, 'triangle', 0.34, 0.12, null, i * 0.085);
      this._tone(f * 0.5, 'sine', 0.34, 0.06, null, i * 0.085);
    });
  }

  playHit() {
    this._tone(210, 'sawtooth', 0.16, 0.1, 92);
    this._noise(0.11, 0.08, 650);
  }

  playStomp() {
    this._tone(340, 'triangle', 0.12, 0.13, 620);
    this._tone(580, 'sine', 0.14, 0.09, 880, 0.04);
  }

  playCheckpoint() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((f, i) => {
      this._tone(f, 'sine', 0.22, 0.1, null, i * 0.06);
    });
  }

  playRespawn() {
    this._tone(280, 'sine', 0.18, 0.09, 170);
    this._tone(360, 'triangle', 0.18, 0.09, 520, 0.16);
  }

  playAxolotlSummon() {
    // Bubbly playful 4-note rising pop arpeggio for the Axolotl Squad!
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((f, i) => {
      this._tone(f, 'sine', 0.13, 0.1, f * 1.18, i * 0.045);
      this._tone(f * 1.5, 'triangle', 0.08, 0.04, null, i * 0.045);
    });
  }
}
