// Sound Manager for NeuroDrive AI
// Uses Web Audio API for procedural sound generation

class SoundManagerClass {
  private audioContext: AudioContext | null = null;
  private enabled: boolean = false;
  private volume: number = 0.3;

  constructor() {
    if (typeof window !== 'undefined') {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  enable() {
    this.enabled = true;
    if (this.audioContext?.state === 'suspended') {
      this.audioContext.resume();
    }
  }

  disable() {
    this.enabled = false;
  }

  toggle() {
    if (this.enabled) {
      this.disable();
    } else {
      this.enable();
    }
    return this.enabled;
  }

  isEnabled() {
    return this.enabled;
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
  }

  // Generate a notification beep sound
  playNotification(type: 'success' | 'warning' | 'error' | 'info' = 'info') {
    if (!this.enabled || !this.audioContext) return;

    const frequencies: Record<string, number[]> = {
      success: [523.25, 659.25, 783.99], // C5, E5, G5 - Pleasant chord
      warning: [392, 329.63], // G4, E4 - Warning interval
      error: [246.94, 220], // B3, A3 - Dissonant
      info: [440, 523.25], // A4, C5 - Simple notification
    };

    const freqs = frequencies[type] || frequencies.info;
    const now = this.audioContext.currentTime;

    freqs.forEach((freq, i) => {
      const oscillator = this.audioContext!.createOscillator();
      const gainNode = this.audioContext!.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.value = freq;

      gainNode.gain.setValueAtTime(0, now + i * 0.1);
      gainNode.gain.linearRampToValueAtTime(this.volume * 0.5, now + i * 0.1 + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.3);

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext!.destination);

      oscillator.start(now + i * 0.1);
      oscillator.stop(now + i * 0.1 + 0.3);
    });
  }

  // Play negotiation sound - futuristic data transfer
  playNegotiation() {
    if (!this.enabled || !this.audioContext) return;

    const now = this.audioContext.currentTime;
    
    // Create a series of quick ascending tones
    for (let i = 0; i < 4; i++) {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(300 + i * 100, now + i * 0.08);
      oscillator.frequency.exponentialRampToValueAtTime(600 + i * 150, now + i * 0.08 + 0.08);

      gainNode.gain.setValueAtTime(0, now + i * 0.08);
      gainNode.gain.linearRampToValueAtTime(this.volume * 0.3, now + i * 0.08 + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.1);

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      oscillator.start(now + i * 0.08);
      oscillator.stop(now + i * 0.08 + 0.12);
    }
  }

  // Play emergency alert sound
  playEmergency() {
    if (!this.enabled || !this.audioContext) return;

    const now = this.audioContext.currentTime;

    // Create alternating high-low emergency sound
    for (let i = 0; i < 3; i++) {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.type = 'square';
      oscillator.frequency.value = i % 2 === 0 ? 880 : 660;

      gainNode.gain.setValueAtTime(this.volume * 0.2, now + i * 0.15);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + i * 0.15 + 0.12);

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      oscillator.start(now + i * 0.15);
      oscillator.stop(now + i * 0.15 + 0.12);
    }
  }

  // Play hazard alert sound
  playHazard() {
    if (!this.enabled || !this.audioContext) return;

    const now = this.audioContext.currentTime;
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(200, now);
    oscillator.frequency.exponentialRampToValueAtTime(100, now + 0.3);

    gainNode.gain.setValueAtTime(this.volume * 0.25, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.start(now);
    oscillator.stop(now + 0.4);
  }

  // Play fuel warning sound
  playFuelWarning() {
    if (!this.enabled || !this.audioContext) return;

    const now = this.audioContext.currentTime;

    for (let i = 0; i < 2; i++) {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.type = 'triangle';
      oscillator.frequency.value = 330;

      gainNode.gain.setValueAtTime(0, now + i * 0.25);
      gainNode.gain.linearRampToValueAtTime(this.volume * 0.4, now + i * 0.25 + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + i * 0.25 + 0.2);

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      oscillator.start(now + i * 0.25);
      oscillator.stop(now + i * 0.25 + 0.2);
    }
  }

  // Play UI click sound
  playClick() {
    if (!this.enabled || !this.audioContext) return;

    const now = this.audioContext.currentTime;
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.value = 1000;

    gainNode.gain.setValueAtTime(this.volume * 0.2, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.start(now);
    oscillator.stop(now + 0.05);
  }

  // Play scenario start sound - cinematic whoosh
  playScenarioStart() {
    if (!this.enabled || !this.audioContext) return;

    const now = this.audioContext.currentTime;

    // Create a sweeping sound
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    const filter = this.audioContext.createBiquadFilter();

    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(100, now);
    oscillator.frequency.exponentialRampToValueAtTime(800, now + 0.5);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(200, now);
    filter.frequency.exponentialRampToValueAtTime(4000, now + 0.3);

    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(this.volume * 0.3, now + 0.1);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    oscillator.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.start(now);
    oscillator.stop(now + 0.6);
  }

  // Play learning/improvement sound
  playLearning() {
    if (!this.enabled || !this.audioContext) return;

    const now = this.audioContext.currentTime;
    const notes = [261.63, 329.63, 392, 523.25]; // C4, E4, G4, C5

    notes.forEach((freq, i) => {
      const oscillator = this.audioContext!.createOscillator();
      const gainNode = this.audioContext!.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.value = freq;

      gainNode.gain.setValueAtTime(0, now + i * 0.1);
      gainNode.gain.linearRampToValueAtTime(this.volume * 0.3, now + i * 0.1 + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.2);

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext!.destination);

      oscillator.start(now + i * 0.1);
      oscillator.stop(now + i * 0.1 + 0.3);
    });
  }
}

export const SoundManager = new SoundManagerClass();
