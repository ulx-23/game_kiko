import { SaveManager } from './SaveManager.js';

// Melodic patterns (MIDI note numbers, 0 = rest) for Menu and 5 Worlds
const MUSIC_THEMES = {
  menu: {
    tempo: 138,
    wave: 'triangle',
    bassWave: 'sine',
    lead: [60, 64, 67, 72, 69, 67, 64, 67, 65, 69, 72, 74, 72, 67, 64, 60],
    bass: [48, 0, 55, 0, 57, 0, 52, 0, 53, 0, 57, 0, 48, 0, 55, 0]
  },
  world1: {
    // Hutan Ceria: Cheerful bouncy C-major marimba melody
    tempo: 144,
    wave: 'triangle',
    bassWave: 'sine',
    lead: [64, 67, 72, 67, 69, 72, 74, 72, 76, 74, 72, 67, 69, 67, 64, 62],
    bass: [48, 55, 48, 55, 53, 60, 53, 60, 48, 55, 52, 55, 50, 55, 48, 0]
  },
  world2: {
    // Pegunungan Ajaib: Enchanted Lydian/Major crystal arpeggio
    tempo: 126,
    wave: 'sine',
    bassWave: 'triangle',
    lead: [67, 71, 74, 78, 79, 74, 71, 74, 76, 72, 69, 72, 74, 71, 67, 69],
    bass: [43, 50, 55, 50, 45, 52, 57, 52, 48, 55, 60, 55, 50, 57, 54, 50]
  },
  world3: {
    // Negeri Es: Sparkling winter celesta bell melody
    tempo: 132,
    wave: 'sine',
    bassWave: 'sine',
    lead: [72, 79, 76, 72, 74, 81, 77, 74, 76, 84, 79, 76, 74, 77, 71, 72],
    bass: [60, 0, 55, 0, 53, 0, 57, 0, 60, 0, 52, 0, 55, 0, 48, 0]
  },
  world4: {
    // Gurun Misterius: Playful exotic desert adventure scale
    tempo: 136,
    wave: 'triangle',
    bassWave: 'triangle',
    lead: [64, 65, 69, 71, 72, 71, 69, 65, 64, 69, 65, 64, 62, 65, 64, 0],
    bass: [45, 45, 52, 45, 45, 45, 53, 52, 45, 45, 52, 45, 43, 45, 45, 0]
  },
  world5: {
    // Gunung Berapi: Heroic upbeat adventure theme
    tempo: 156,
    wave: 'square',
    bassWave: 'triangle',
    lead: [62, 62, 69, 69, 70, 69, 65, 62, 67, 67, 65, 64, 62, 65, 69, 74],
    bass: [38, 50, 38, 50, 46, 58, 45, 57, 43, 55, 41, 53, 38, 50, 45, 38]
  }
};

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class AudioManagerClass {
  constructor() {
    this.ctx = null;
    this.currentThemeKey = null;
    this.stepIndex = 0;
    this.musicTimer = null;
    const s = SaveManager.getSettings();
    this.muted = s.muted;
    this.musicVolume = s.musicVolume;
    this.sfxVolume = s.sfxVolume;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  syncFromSettings() {
    const s = SaveManager.getSettings();
    this.muted = s.muted;
    this.musicVolume = s.musicVolume;
    this.sfxVolume = s.sfxVolume;
  }

  toggleMute() {
    this.muted = !this.muted;
    SaveManager.updateSettings({ muted: this.muted });
    return this.muted;
  }

  setMusicVolume(v) {
    this.musicVolume = Math.max(0, Math.min(1, v));
    SaveManager.updateSettings({ musicVolume: this.musicVolume });
  }

  setSfxVolume(v) {
    this.sfxVolume = Math.max(0, Math.min(1, v));
    SaveManager.updateSettings({ sfxVolume: this.sfxVolume });
  }

  playTone({ freq, endFreq = null, duration = 0.14, type = 'sine', volume = 0.25, delay = 0, isMusic = false }) {
    this.init();
    if (!this.ctx || this.muted) return;

    const channelVol = isMusic ? this.musicVolume * 0.35 : this.sfxVolume;
    if (channelVol <= 0.001) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), now + duration);
    }

    const peak = Math.max(0.0001, volume * channelVol);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playMusic(themeKey) {
    if (this.currentThemeKey === themeKey && this.musicTimer) return;
    this.stopMusic();
    const theme = MUSIC_THEMES[themeKey] || MUSIC_THEMES.menu;
    this.currentThemeKey = themeKey;
    this.stepIndex = 0;

    const stepMs = (60 / theme.tempo / 2) * 1000;
    this.musicTimer = window.setInterval(() => {
      if (this.muted || this.musicVolume <= 0.01) return;
      if (!this.ctx || this.ctx.state !== 'running') return;

      const idx = this.stepIndex % theme.lead.length;
      const leadMidi = theme.lead[idx];
      const bassMidi = theme.bass[idx % theme.bass.length];

      if (leadMidi > 0) {
        const leadVol = theme.wave === 'square' ? 0.12 : 0.24;
        this.playTone({
          freq: midiToFreq(leadMidi),
          duration: (stepMs / 1000) * 0.85,
          type: theme.wave,
          volume: leadVol,
          isMusic: true
        });
      }
      if (bassMidi > 0) {
        this.playTone({
          freq: midiToFreq(bassMidi),
          duration: (stepMs / 1000) * 0.95,
          type: theme.bassWave,
          volume: 0.22,
          isMusic: true
        });
      }
      this.stepIndex++;
    }, stepMs);
  }

  stopMusic() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.currentThemeKey = null;
  }

  // ---- Sound Effects ----
  playClick() {
    this.playTone({ freq: 620, endFreq: 860, duration: 0.07, type: 'triangle', volume: 0.28 });
  }

  playJump() {
    this.playTone({ freq: 290, endFreq: 680, duration: 0.16, type: 'sine', volume: 0.34 });
  }

  playLand() {
    this.playTone({ freq: 165, endFreq: 95, duration: 0.07, type: 'triangle', volume: 0.18 });
  }

  playSpring() {
    this.playTone({ freq: 260, endFreq: 920, duration: 0.26, type: 'sine', volume: 0.38 });
    this.playTone({ freq: 520, endFreq: 1120, duration: 0.18, type: 'triangle', volume: 0.24, delay: 0.06 });
  }

  playCoin() {
    this.playTone({ freq: 987.77, duration: 0.08, type: 'sine', volume: 0.32 });
    this.playTone({ freq: 1318.51, duration: 0.16, type: 'sine', volume: 0.32, delay: 0.065 });
  }

  playStar() {
    const notes = [783.99, 987.77, 1174.66, 1567.98];
    notes.forEach((f, i) => {
      this.playTone({ freq: f, duration: 0.16, type: 'triangle', volume: 0.34, delay: i * 0.06 });
    });
  }

  playChest() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((f, i) => {
      this.playTone({ freq: f, duration: 0.18, type: 'triangle', volume: 0.36, delay: i * 0.065 });
    });
  }

  playStomp() {
    this.playTone({ freq: 220, endFreq: 540, duration: 0.14, type: 'triangle', volume: 0.36 });
    this.playTone({ freq: 660, endFreq: 880, duration: 0.1, type: 'sine', volume: 0.25, delay: 0.05 });
  }

  playHurt() {
    this.playTone({ freq: 340, endFreq: 130, duration: 0.24, type: 'sawtooth', volume: 0.26 });
    this.playTone({ freq: 240, endFreq: 105, duration: 0.22, type: 'triangle', volume: 0.25, delay: 0.06 });
  }

  playHeal() {
    this.playTone({ freq: 587.33, duration: 0.1, type: 'sine', volume: 0.3 });
    this.playTone({ freq: 880, duration: 0.2, type: 'sine', volume: 0.32, delay: 0.08 });
  }

  playCheckpoint() {
    const notes = [659.25, 880, 1318.51];
    notes.forEach((f, i) => {
      this.playTone({ freq: f, duration: 0.16, type: 'triangle', volume: 0.32, delay: i * 0.07 });
    });
  }

  playBuy() {
    const notes = [659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      this.playTone({ freq: f, duration: 0.14, type: 'sine', volume: 0.34, delay: i * 0.06 });
    });
  }

  playError() {
    this.playTone({ freq: 210, endFreq: 160, duration: 0.16, type: 'sawtooth', volume: 0.2 });
  }

  playWin() {
    const fanfare = [
      { f: 523.25, d: 0.13, t: 0 },
      { f: 659.25, d: 0.13, t: 0.12 },
      { f: 783.99, d: 0.13, t: 0.24 },
      { f: 1046.5, d: 0.22, t: 0.36 },
      { f: 880.0, d: 0.13, t: 0.58 },
      { f: 1046.5, d: 0.42, t: 0.71 }
    ];
    fanfare.forEach((n) => {
      this.playTone({ freq: n.f, duration: n.d, type: 'triangle', volume: 0.38, delay: n.t });
    });
  }

  playGameOver() {
    const notes = [440, 392, 349.23, 293.66];
    notes.forEach((f, i) => {
      this.playTone({ freq: f, duration: 0.22, type: 'triangle', volume: 0.3, delay: i * 0.16 });
    });
  }
}

export const AudioManager = new AudioManagerClass();
