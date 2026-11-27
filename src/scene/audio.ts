// Procedural Web Audio API:
// 1. Korean Traditional Gugak Background Music (가야금 + 대금 + 거문고 + 장구)
// 2. Animal Crossing-style Dialogue Voice Chirps & Cozy Sound Effects

const PENTATONIC_FREQS = [
  261.63, // C4 (궁)
  293.66, // D4 (상)
  329.63, // E4 (각)
  392.0,  // G4 (치)
  440.0,  // A4 (우)
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
];

// Named pitch table for lyrical Korean Gugak phrases (Pyeongjo pentatonic)
const NOTE = {
  G2: 98.0,
  A2: 110.0,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  G3: 196.0,
  A3: 220.0,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  G4: 392.0,
  A4: 440.0,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  G5: 783.99,
} as const;

interface GugakStep {
  gayageum?: number;      // Hz
  gayageumDur?: number;   // seconds
  nonghyeon?: boolean;    // traditional string vibrato bend
  geomungo?: number;      // deep bass pluck Hz
  daegeum?: number;       // airy bamboo flute Hz
  daegeumDur?: number;    // seconds
  janggu?: 'kung' | 'deok' | 'deong';
}

// 32-step Korean Court & Folk Gugak Cycle (~17.3s loop at 540ms/step)
// Warm middle-register Pyeongjo pentatonic phrasing for a calm, soothing palace garden mood
const GUGAK_SEQUENCE: GugakStep[] = [
  // Phrase A (steps 0..15)
  { gayageum: NOTE.G4, gayageumDur: 1.8, nonghyeon: true, geomungo: NOTE.C3, daegeum: NOTE.C5, daegeumDur: 2.6, janggu: 'deong' },
  { gayageum: NOTE.A4, gayageumDur: 1.1 },
  { gayageum: NOTE.C5, gayageumDur: 1.7, nonghyeon: true, janggu: 'deok' },
  { gayageum: NOTE.D5, gayageumDur: 1.1 },
  { gayageum: NOTE.C5, gayageumDur: 2.0, nonghyeon: true, geomungo: NOTE.G2, janggu: 'kung' },
  { gayageum: NOTE.A4, gayageumDur: 1.0 },
  { gayageum: NOTE.G4, gayageumDur: 1.8, nonghyeon: true, daegeum: NOTE.A4, daegeumDur: 2.3, janggu: 'deok' },
  {},
  { gayageum: NOTE.A4, gayageumDur: 1.6, geomungo: NOTE.A2, janggu: 'kung' },
  { gayageum: NOTE.G4, gayageumDur: 1.1 },
  { gayageum: NOTE.E4, gayageumDur: 1.7, nonghyeon: true, janggu: 'deok' },
  { gayageum: NOTE.G4, gayageumDur: 1.0 },
  { gayageum: NOTE.A4, gayageumDur: 1.9, nonghyeon: true, geomungo: NOTE.D3, daegeum: NOTE.G4, daegeumDur: 2.5, janggu: 'deong' },
  { gayageum: NOTE.G4, gayageumDur: 1.1 },
  { gayageum: NOTE.E4, gayageumDur: 1.8, janggu: 'deok' },
  { gayageum: NOTE.D4, gayageumDur: 1.3 },

  // Phrase B (steps 16..31)
  { gayageum: NOTE.C4, gayageumDur: 1.9, nonghyeon: true, geomungo: NOTE.C3, daegeum: NOTE.E4, daegeumDur: 2.6, janggu: 'deong' },
  { gayageum: NOTE.D4, gayageumDur: 1.05 },
  { gayageum: NOTE.E4, gayageumDur: 1.7, janggu: 'deok' },
  { gayageum: NOTE.G4, gayageumDur: 1.1 },
  { gayageum: NOTE.A4, gayageumDur: 2.0, nonghyeon: true, geomungo: NOTE.A2, janggu: 'kung' },
  { gayageum: NOTE.C5, gayageumDur: 1.1 },
  { gayageum: NOTE.D5, gayageumDur: 1.8, nonghyeon: true, daegeum: NOTE.C5, daegeumDur: 2.3, janggu: 'deok' },
  { gayageum: NOTE.C5, gayageumDur: 1.2 },
  { gayageum: NOTE.A4, gayageumDur: 1.9, nonghyeon: true, geomungo: NOTE.G2, janggu: 'kung' },
  { gayageum: NOTE.G4, gayageumDur: 1.1 },
  { gayageum: NOTE.E4, gayageumDur: 1.7, nonghyeon: true, janggu: 'deok' },
  { gayageum: NOTE.G4, gayageumDur: 1.1 },
  { gayageum: NOTE.A4, gayageumDur: 1.7, geomungo: NOTE.C3, daegeum: NOTE.G4, daegeumDur: 2.7, janggu: 'deong' },
  { gayageum: NOTE.E4, gayageumDur: 1.1 },
  { gayageum: NOTE.G4, gayageumDur: 2.2, nonghyeon: true, janggu: 'deok' },
  {},
];

export class GyubangAudioEngine {
  private ctx: AudioContext | null = null;
  private bgmGain: GainNode | null = null;
  private bgmWarmFilter: BiquadFilterNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private ambientEnabled = false;
  private voiceEnabled = true;
  private stepTimer: number | null = null;
  private currentStep = 0;

  public isAmbientEnabled(): boolean {
    return this.ambientEnabled;
  }

  public isVoiceEnabled(): boolean {
    return this.voiceEnabled;
  }

  public toggleAmbient(): boolean {
    this.ambientEnabled = !this.ambientEnabled;
    if (this.ambientEnabled) {
      this.ensureContext();
      this.startGugakBgm();
    } else {
      this.stopGugakBgm();
    }
    return this.ambientEnabled;
  }

  public toggleVoice(): boolean {
    this.voiceEnabled = !this.voiceEnabled;
    if (this.voiceEnabled) {
      this.ensureContext();
      this.playVoiceChirp('princess');
    }
    return this.voiceEnabled;
  }

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (!this.bgmGain && this.ctx) {
      this.bgmWarmFilter = this.ctx.createBiquadFilter();
      this.bgmWarmFilter.type = 'lowpass';
      this.bgmWarmFilter.frequency.setValueAtTime(1320, this.ctx.currentTime);
      this.bgmWarmFilter.Q.setValueAtTime(0.42, this.ctx.currentTime);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.setValueAtTime(this.ambientEnabled ? 0.78 : 0.0, this.ctx.currentTime);

      this.bgmWarmFilter.connect(this.bgmGain);
      this.bgmGain.connect(this.ctx.destination);
    }
    if (!this.noiseBuffer && this.ctx) {
      const length = this.ctx.sampleRate * 1.5;
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
  }

  private startGugakBgm() {
    this.stopStepTimer();
    if (!this.ctx || !this.bgmGain) return;

    const now = this.ctx.currentTime;
    this.bgmGain.gain.cancelScheduledValues(now);
    this.bgmGain.gain.setValueAtTime(Math.max(0.001, this.bgmGain.gain.value), now);
    this.bgmGain.gain.linearRampToValueAtTime(0.78, now + 0.42);

    this.currentStep = 0;
    this.playGugakStep(GUGAK_SEQUENCE[0]);
    this.currentStep = 1;

    this.stepTimer = window.setInterval(() => {
      if (!this.ambientEnabled) return;
      const step = GUGAK_SEQUENCE[this.currentStep % GUGAK_SEQUENCE.length];
      this.playGugakStep(step);
      this.currentStep = (this.currentStep + 1) % GUGAK_SEQUENCE.length;
    }, 540);
  }

  private stopGugakBgm() {
    this.stopStepTimer();
    if (this.ctx && this.bgmGain) {
      const now = this.ctx.currentTime;
      this.bgmGain.gain.cancelScheduledValues(now);
      this.bgmGain.gain.setValueAtTime(this.bgmGain.gain.value, now);
      this.bgmGain.gain.linearRampToValueAtTime(0.0001, now + 0.25);
    }
  }

  private stopStepTimer() {
    if (this.stepTimer !== null) {
      clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
  }

  private playGugakStep(step: GugakStep) {
    if (!this.ambientEnabled || !this.ctx || !this.bgmWarmFilter) return;
    if (step.gayageum) {
      this.triggerGayageum(step.gayageum, step.gayageumDur ?? 1.5, 0.072, !!step.nonghyeon);
    }
    if (step.geomungo) {
      this.triggerGeomungo(step.geomungo, 1.6, 0.068);
    }
    if (step.daegeum) {
      this.triggerDaegeum(step.daegeum, step.daegeumDur ?? 2.3, 0.038);
    }
    if (step.janggu) {
      this.triggerJanggu(step.janggu);
    }
  }

  private triggerGayageum(freq: number, duration: number, volume: number, nonghyeon: boolean) {
    const dest = this.bgmWarmFilter ?? this.bgmGain;
    if (!this.ctx || !dest) return;
    const now = this.ctx.currentTime;

    const oscFundamental = this.ctx.createOscillator();
    const oscBody = this.ctx.createOscillator();
    const bodyGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    // Soft silk-string warmth: pure sine fundamental + gentle damped triangle body
    oscFundamental.type = 'sine';
    oscFundamental.frequency.setValueAtTime(freq * 1.003, now);
    oscFundamental.frequency.exponentialRampToValueAtTime(freq, now + 0.09);

    oscBody.type = 'triangle';
    oscBody.frequency.setValueAtTime(freq, now);
    bodyGain.gain.setValueAtTime(0.24, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.04, now + duration * 0.65);

    // Gentle Nonghyeon silk-string vibrato on sustained notes
    if (nonghyeon) {
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(3.9, now);
      lfoGain.gain.setValueAtTime(0, now);
      lfoGain.gain.linearRampToValueAtTime(freq * 0.0055, now + 0.35);
      lfoGain.gain.linearRampToValueAtTime(0, now + duration);
      lfo.connect(lfoGain);
      lfoGain.connect(oscFundamental.frequency);
      lfoGain.connect(oscBody.frequency);
      lfo.start(now);
      lfo.stop(now + duration + 0.06);
    }

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1120, now);
    filter.frequency.exponentialRampToValueAtTime(340, now + duration);
    filter.Q.setValueAtTime(0.5, now);

    // Rounded plucked-silk attack (no sharp click)
    gain.gain.setValueAtTime(0.0006, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.042);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + duration);

    oscFundamental.connect(filter);
    oscBody.connect(bodyGain);
    bodyGain.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    oscFundamental.start(now);
    oscBody.start(now);
    oscFundamental.stop(now + duration + 0.06);
    oscBody.stop(now + duration + 0.06);
  }

  private triggerGeomungo(freq: number, duration: number, volume: number) {
    const dest = this.bgmWarmFilter ?? this.bgmGain;
    if (!this.ctx || !dest) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const body = this.ctx.createOscillator();
    const bodyMix = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 1.008, now);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.12);

    body.type = 'triangle';
    body.frequency.setValueAtTime(freq, now);
    bodyMix.gain.setValueAtTime(0.28, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(480, now);
    filter.frequency.exponentialRampToValueAtTime(160, now + duration);
    filter.Q.setValueAtTime(0.5, now);

    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + duration);

    osc.connect(filter);
    body.connect(bodyMix);
    bodyMix.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(now);
    body.start(now);
    osc.stop(now + duration + 0.06);
    body.stop(now + duration + 0.06);
  }

  private triggerDaegeum(freq: number, duration: number, volume: number) {
    const dest = this.bgmWarmFilter ?? this.bgmGain;
    if (!this.ctx || !dest) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    const vib = this.ctx.createOscillator();
    const vibGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 0.99, now);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.24);

    vib.type = 'sine';
    vib.frequency.setValueAtTime(3.6, now);
    vibGain.gain.setValueAtTime(0, now);
    vibGain.gain.linearRampToValueAtTime(freq * 0.0055, now + 0.55);
    vib.connect(vibGain);
    vibGain.connect(osc.frequency);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1050, now);
    filter.Q.setValueAtTime(0.4, now);

    gain.gain.setValueAtTime(0.0004, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.34);
    gain.gain.setValueAtTime(volume * 0.86, now + duration * 0.65);
    gain.gain.exponentialRampToValueAtTime(0.0004, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    // Ultra-soft warm bamboo air without high hiss
    if (this.noiseBuffer) {
      const breath = this.ctx.createBufferSource();
      breath.buffer = this.noiseBuffer;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(620, now);
      const bGain = this.ctx.createGain();
      bGain.gain.setValueAtTime(0.0001, now);
      bGain.gain.linearRampToValueAtTime(volume * 0.08, now + 0.32);
      bGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      breath.connect(lp);
      lp.connect(bGain);
      bGain.connect(dest);
      breath.start(now);
      breath.stop(now + duration + 0.06);
    }

    vib.start(now);
    osc.start(now);
    vib.stop(now + duration + 0.06);
    osc.stop(now + duration + 0.06);
  }

  private triggerJanggu(hit: 'kung' | 'deok' | 'deong') {
    const dest = this.bgmWarmFilter ?? this.bgmGain;
    if (!this.ctx || !dest) return;
    const now = this.ctx.currentTime;

    if (hit === 'kung' || hit === 'deong') {
      const drum = this.ctx.createOscillator();
      const drumGain = this.ctx.createGain();
      drum.type = 'sine';
      drum.frequency.setValueAtTime(96, now);
      drum.frequency.exponentialRampToValueAtTime(52, now + 0.16);
      drumGain.gain.setValueAtTime(0.0008, now);
      drumGain.gain.linearRampToValueAtTime(hit === 'deong' ? 0.038 : 0.03, now + 0.022);
      drumGain.gain.exponentialRampToValueAtTime(0.0004, now + 0.25);
      drum.connect(drumGain);
      drumGain.connect(dest);
      drum.start(now);
      drum.stop(now + 0.27);
    }

    if ((hit === 'deok' || hit === 'deong') && this.noiseBuffer) {
      const stick = this.ctx.createBufferSource();
      stick.buffer = this.noiseBuffer;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(620, now);
      lp.Q.setValueAtTime(0.9, now);
      const sGain = this.ctx.createGain();
      sGain.gain.setValueAtTime(0.0006, now);
      sGain.gain.linearRampToValueAtTime(hit === 'deong' ? 0.011 : 0.0085, now + 0.012);
      sGain.gain.exponentialRampToValueAtTime(0.0003, now + 0.085);
      stick.connect(lp);
      lp.connect(sGain);
      sGain.connect(dest);
      stick.start(now);
      stick.stop(now + 0.1);
    }
  }

  public playPluck(noteIdx = 0, volume = 0.12) {
    if (!this.ambientEnabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    const freq = PENTATONIC_FREQS[noteIdx % PENTATONIC_FREQS.length];
    this.triggerGayageum(freq, 1.35, volume, false);
  }

  public playActivityMotif(index: number) {
    if (!this.ambientEnabled) return;
    const base = index % 4;
    this.playPluck(base, 0.1);
    setTimeout(() => this.ambientEnabled && this.playPluck(base + 2, 0.08), 120);
  }

  // Nintendo Animal Crossing-style bubbly Animalese syllable chirps (active by default on dialogue!)
  public playVoiceChirp(speaker: 'sejong' | 'soheon' | 'princess' | 'jangyeongsil') {
    if (!this.voiceEnabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const profile = {
      sejong: { base: 235, span: 65, wave: 'triangle' as OscillatorType, filterFreq: 950, vol: 0.085 },
      soheon: { base: 430, span: 110, wave: 'sine' as OscillatorType, filterFreq: 1650, vol: 0.075 },
      princess: { base: 590, span: 150, wave: 'sine' as OscillatorType, filterFreq: 2100, vol: 0.07 },
      jangyeongsil: { base: 315, span: 90, wave: 'triangle' as OscillatorType, filterFreq: 1250, vol: 0.08 },
    }[speaker];

    const startFreq = profile.base + (Math.random() - 0.35) * profile.span;
    const endFreq = startFreq * (Math.random() > 0.4 ? 1.18 : 0.92);

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = profile.wave;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.055);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(profile.filterFreq, now);
    filter.Q.setValueAtTime(1.8, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(profile.vol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.072);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.078);
  }

  public playNetSwing() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.14);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playSplash() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.22);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playBiteAlert() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [880, 1174.66].forEach((freq, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      gain.gain.setValueAtTime(0.001, now + i * 0.06);
      gain.gain.linearRampToValueAtTime(0.11, now + i * 0.06 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.16);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.17);
    });
  }

  public playCatchFanfare() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      if (!this.ctx) return;
      const t = now + i * 0.075;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = i === 3 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(i === 3 ? 0.13 : 0.095, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + (i === 3 ? 0.45 : 0.18));
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  public playCoinChime() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [987.77, 1318.51].forEach((freq, i) => {
      if (!this.ctx) return;
      const t = now + i * 0.065;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.09, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  public playWaterPour() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [440, 523.25, 587.33].forEach((freq, i) => {
      if (!this.ctx) return;
      const t = now + i * 0.08;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.15, t + 0.09);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.065, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.16);
    });
  }

  public dispose() {
    this.stopStepTimer();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.bgmGain = null;
    this.bgmWarmFilter = null;
    this.noiseBuffer = null;
  }
}
