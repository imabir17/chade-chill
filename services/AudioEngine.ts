/**
 * AudioEngine
 * 
 * Handles procedural sound generation to ensure the app works without external assets.
 * Uses Web Audio API for routing, filtering, and synthesis.
 */

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private fogFilter: BiquadFilterNode | null = null;

  // Channel Nodes
  private channels: Record<string, {
    gain: GainNode;
    source?: AudioScheduledSourceNode;
    filter?: BiquadFilterNode; // For DJ specific filter
    lfo?: OscillatorNode; // For Siren
  }> = {};

  private bufferCache: Record<string, AudioBuffer> = {};


  private auntyTimer: number | null = null;

  constructor() {
    // Lazy initialization in init()
  }

  init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();

    // Master Chain: Master Gain -> Fog Filter -> Destination
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.8;

    this.fogFilter = this.ctx.createBiquadFilter();
    this.fogFilter.type = 'lowpass';
    this.fogFilter.frequency.value = 20000; // Open by default
    this.fogFilter.Q.value = 1;

    this.masterGain.connect(this.fogFilter);
    this.fogFilter.connect(this.ctx.destination);

    this.setupChannels();
    this.startAuntyLoop();
  }

  private setupChannels() {
    if (!this.ctx || !this.masterGain) return;

    // 1. DJ Polash (Needs specific Low Pass)
    const djGain = this.ctx.createGain();
    const djFilter = this.ctx.createBiquadFilter();
    djFilter.type = 'lowpass';
    djFilter.frequency.value = 800; // "Blown out speaker 3 buildings away"
    djFilter.Q.value = 5; // Resonant peak for that "box" sound

    djFilter.connect(djGain);
    djGain.connect(this.masterGain); // Connect to master chain (which has Fog)

    this.channels['dj'] = { gain: djGain, filter: djFilter };

    // 2. Fannush (Lanterns) - Low freq rumble
    const fannushGain = this.ctx.createGain();
    fannushGain.connect(this.masterGain);
    this.channels['fannush'] = { gain: fannushGain };

    // 3. DMP Patrol
    const policeGain = this.ctx.createGain();
    policeGain.connect(this.masterGain);
    this.channels['police'] = { gain: policeGain };

    // 4. Track 1
    const track1Gain = this.ctx.createGain();
    track1Gain.connect(this.masterGain);
    this.channels['track1'] = { gain: track1Gain };

    // 5. Track 2
    const track2Gain = this.ctx.createGain();
    track2Gain.connect(this.masterGain);
    this.channels['track2'] = { gain: track2Gain };


    // 6. Aunty & 7. Potka (One shots, handled dynamically)
    // We just create gain nodes for them to control their volume if needed, 
    // but usually one-shots are fire-and-forget. 
    // For consistency, we'll route them through master.
  }

  public async loadSample(id: string, url: string): Promise<void> {
    if (!this.ctx) this.init();
    if (!this.ctx) return;

    try {
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await this.ctx.decodeAudioData(arrayBuffer);
      this.bufferCache[id] = audioBuffer;
    } catch (error) {
      console.error(`Failed to load sample ${id}:`, error);
    }
  }


  // --- Procedural Sound Synthesis ---

  public startLoop(id: 'dj' | 'fannush' | 'police' | 'track1' | 'track2') {
    if (!this.ctx) this.init();
    if (!this.ctx) return;

    // stop existing if any
    this.stopLoop(id);

    const now = this.ctx.currentTime;

    if (id === 'dj') {
      // Simulate generic thumping EDM: A low kick + high hat pattern
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now); // Low A

      // Amplitude modulation for beat
      const amp = this.ctx.createGain();
      const lfo = this.ctx.createOscillator();
      lfo.type = 'square';
      lfo.frequency.value = 2.5; // 150 BPM-ish half time

      lfo.connect(amp.gain);
      osc.connect(amp);

      // Connect to channel strip
      if (this.channels['dj']?.filter) {
        amp.connect(this.channels['dj'].filter);
      }

      osc.start(now);
      lfo.start(now);

      this.channels['dj'].source = osc;
      // Storing LFO in a hacky way to stop it later
      (this.channels['dj'] as any).beatLfo = lfo;
    }

    if (id === 'fannush') {
      // Pink/Brown noise simulation using buffer
      const bufferSize = 2 * this.ctx.sampleRate;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = output[i];
        output[i] *= 3.5;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      noise.connect(this.channels['fannush'].gain);
      noise.start(now);
      this.channels['fannush'].source = noise;
    }

    if (id === 'police') {
      // Siren: Oscillator frequency sweep
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';

      const lfo = this.ctx.createOscillator();
      lfo.type = 'sawtooth';
      lfo.frequency.value = 0.5; // Slow sweep

      const lfoGain = this.ctx.createGain();
      lfoGain.gain.value = 500; // Sweep range

      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      osc.frequency.value = 800; // Base freq

      osc.connect(this.channels['police'].gain);
      osc.start(now);
      lfo.start(now);

      this.channels['police'].source = osc;
      this.channels['police'].source = osc;
      (this.channels['police'] as any).sirenLfo = lfo;
    }

    if (id === 'track1' || id === 'track2') {
      if (this.bufferCache[id]) {
        const source = this.ctx.createBufferSource();
        source.buffer = this.bufferCache[id];
        source.loop = true;
        source.connect(this.channels[id].gain);
        source.start(now);
        this.channels[id].source = source;
      }
    }

  }

  public stopLoop(id: string) {
    const ch = this.channels[id];
    if (ch && ch.source) {
      try {
        ch.source.stop();
        if ((ch as any).beatLfo) (ch as any).beatLfo.stop();
        if ((ch as any).sirenLfo) (ch as any).sirenLfo.stop();
      } catch (e) { /* ignore already stopped */ }
      ch.source = undefined;
    }
  }

  public setChannelVolume(id: string, value: number) {
    // Value 0-1
    if (this.channels[id]) {
      // Smooth transition
      this.channels[id].gain.gain.setTargetAtTime(value, this.ctx?.currentTime || 0, 0.1);
    }
  }

  public setFogDensity(density: number) {
    if (!this.fogFilter || !this.ctx) return;
    // Density 0-100. 
    // 0 = Clear (20kHz). 100 = Thick (200Hz).
    // Logarithmic scale mapping
    const minFreq = 200;
    const maxFreq = 20000;
    // Inverse: High density = low freq
    const freq = maxFreq * Math.pow(minFreq / maxFreq, density / 100);

    this.fogFilter.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.2);
  }

  // --- One Shots ---

  public triggerFirework(type: 'chocolate' | 'rocket' | 'aerial') {
    if (!this.ctx || !this.masterGain) return;

    // 10% dud chance
    const isDud = Math.random() < 0.1;

    if (isDud) {
      this.playNoiseBurst(0.1, 0.05); // Short fizz
      return 'fizz';
    }

    switch (type) {
      case 'chocolate':
        this.playChocolateBomb();
        break;
      case 'rocket':
        this.playRocket();
        break;
      case 'aerial':
        this.playAerialShell();
        break;
    }
    return 'bang';
  }

  private playChocolateBomb() {
    // Very loud, sharp decay
    this.playNoiseBurst(0.4, 1.0); // Max volume
    this.playToneBurst(100, 0.01, 0.3, 0.8); // Punchy low-mid kick
  }

  private playRocket() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    // Whistle
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(1500, now + 0.6); // Whistle up

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.linearRampToValueAtTime(0.3, now + 0.5);
    gain.gain.linearRampToValueAtTime(0, now + 0.6);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.7);

    // Pop at the end
    setTimeout(() => {
      this.playNoiseBurst(0.2, 0.5);
    }, 600);
  }

  private playAerialShell() {
    // Deep boom with reverb-ish tail
    this.playNoiseBurst(1.5, 0.8); // Long decay noise
    this.playToneBurst(60, 0.01, 1.0, 0.6); // Deep sub kick
  }

  private playToneBurst(freq: number, endFreq: number, duration: number, volume: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(endFreq, this.ctx.currentTime + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }


  private playNoiseBurst(duration: number, volume: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'square';
    // Frequency drop for "boom"
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  // --- The Aunty Logic ---

  private startAuntyLoop() {
    const loop = () => {
      const delay = (Math.random() * (45000 - 15000) + 15000); // 15s to 45s
      this.auntyTimer = window.setTimeout(() => {
        this.speakAunty();
        loop();
      }, delay);
    };
    loop();
  }

  private speakAunty() {
    // Using SpeechSynthesis as a funny fallback/implementation
    const phrases = [
      "O Allah! Fire!",
      "Ei chele! Get down from the roof!",
      "Is that a bomb?!",
      "Rabbi, come inside, police is coming!",
      "Amar cloth-e fannush porlo!",
      "Stop that noise!"
    ];
    const phrase = phrases[Math.floor(Math.random() * phrases.length)];

    const utterance = new SpeechSynthesisUtterance(phrase);
    utterance.pitch = 1.5; // High pitch aunty voice
    utterance.rate = 1.2; // Fast frantic speaking
    window.speechSynthesis.speak(utterance);
  }

  public stopAll() {
    if (this.ctx) {
      this.ctx.suspend();
    }
    if (this.auntyTimer) clearTimeout(this.auntyTimer);
  }

  public resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }
}

export const audioEngine = new AudioEngine();