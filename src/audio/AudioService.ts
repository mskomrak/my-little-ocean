import type { LanguageCode } from '../localization';
import {
  MUSIC_DRONE,
  MUSIC_EVENTS,
  MUSIC_LOOKAHEAD_SECONDS,
  MUSIC_LOOP_SECONDS
} from './musicPattern';

export type SoundEffect = 'button' | 'pop' | 'interact' | 'discover' | 'success' | 'soft';

export interface AudioSettings {
  effectsVolume: number;
  voiceVolume: number;
  musicVolume: number;
  muted: boolean;
}

interface ToneStep {
  frequency: number;
  /** Seconds. */
  duration: number;
  type?: OscillatorType;
  /** Relative level within the effect. */
  gain?: number;
  /** Gap before this step starts, in seconds. */
  delay?: number;
}

const EFFECTS: Record<SoundEffect, readonly ToneStep[]> = {
  button: [{ frequency: 700, duration: 0.07, gain: 0.5 }],
  pop: [
    { frequency: 520, duration: 0.06, type: 'triangle', gain: 0.9 },
    { frequency: 980, duration: 0.09, gain: 0.4, delay: 0.05 }
  ],
  interact: [
    { frequency: 480, duration: 0.09, gain: 0.7 },
    { frequency: 720, duration: 0.11, gain: 0.5, delay: 0.08 }
  ],
  discover: [
    { frequency: 523.25, duration: 0.12, gain: 0.6 },
    { frequency: 659.25, duration: 0.12, gain: 0.6, delay: 0.11 },
    { frequency: 783.99, duration: 0.14, gain: 0.6, delay: 0.22 },
    { frequency: 1046.5, duration: 0.22, gain: 0.5, delay: 0.34 }
  ],
  success: [
    { frequency: 659.25, duration: 0.11, gain: 0.6 },
    { frequency: 783.99, duration: 0.11, gain: 0.6, delay: 0.1 },
    { frequency: 987.77, duration: 0.2, gain: 0.5, delay: 0.2 }
  ],
  soft: [
    { frequency: 340, duration: 0.12, gain: 0.4 },
    { frequency: 300, duration: 0.16, gain: 0.3, delay: 0.1 }
  ]
};

const MAX_ACTIVE_VOICES = 12;

/** Music drops to this fraction while speech plays, then returns. */
const MUSIC_DUCK_LEVEL = 0.3;

/**
 * Fallback for speech engines that never report `end`, so the music can never
 * stay ducked forever.
 */
const SPEECH_DUCK_TIMEOUT_MS = 6000;

/** How much later the suspend actually stops the context, to let the fade run. */
const SUSPEND_FADE_MS = 320;

/**
 * Tiny Web Audio helper.
 *
 * Audio is generated (no asset downloads) and every entry point is guarded:
 * unsupported browsers, blocked autoplay and audio interruptions must never
 * break gameplay or throw. Ambient music lives here as well rather than in a
 * second audio system, so mute and the volume sliders control everything.
 */
export class AudioService {
  private context: AudioContext | null = null;

  private master: GainNode | null = null;

  private musicGain: GainNode | null = null;

  private settings: AudioSettings = {
    effectsVolume: 0.8,
    voiceVolume: 0.9,
    musicVolume: 0.5,
    muted: false
  };

  private unlocked = false;

  private activeVoices = 0;

  private lifecycleBound = false;

  private musicVoices: OscillatorNode[] = [];

  private musicTimer: ReturnType<typeof setInterval> | null = null;

  private musicScheduledLoop = 0;

  private musicScheduledUntil = 0;

  private musicLoopStart = 0;

  private musicDucked = false;

  private musicSuspended = false;

  private duckTimeout: ReturnType<typeof setTimeout> | null = null;

  private suspendTimer: ReturnType<typeof setTimeout> | null = null;

  applySettings(settings: AudioSettings): void {
    this.settings = { ...settings };
    this.syncMusic();
  }

  get isMuted(): boolean {
    return this.settings.muted;
  }

  get isUnlocked(): boolean {
    return this.unlocked;
  }

  /** Must be called from a user gesture the first time (iOS/Safari rules). */
  unlock(): void {
    const context = this.ensureContext();
    if (!context) {
      return;
    }

    this.unlocked = true;
    if (context.state === 'suspended') {
      void context.resume().catch(() => undefined);
    }
    this.syncMusic();
  }

  play(effect: SoundEffect): void {
    if (this.settings.muted || this.settings.effectsVolume <= 0) {
      return;
    }
    const context = this.context;
    const master = this.master;
    if (
      !context ||
      !master ||
      context.state !== 'running' ||
      this.activeVoices >= MAX_ACTIVE_VOICES
    ) {
      return;
    }

    const steps = EFFECTS[effect];
    let offset = 0;

    for (const step of steps) {
      offset += step.delay ?? 0;
      this.scheduleTone(context, master, step, offset);
      offset += step.duration;
    }
  }

  /**
   * Speaks a short word (animal name, encouragement). Speech is a bonus: it is
   * skipped when unavailable, muted or already speaking.
   */
  speak(text: string, language: LanguageCode): void {
    if (this.settings.muted || this.settings.voiceVolume <= 0 || text.length === 0) {
      return;
    }
    if (typeof window === 'undefined' || typeof window.speechSynthesis === 'undefined') {
      return;
    }

    try {
      const synth = window.speechSynthesis;
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'hr' ? 'hr-HR' : 'en-US';
      utterance.rate = 0.9;
      utterance.pitch = 1.15;
      utterance.volume = Math.min(Math.max(this.settings.voiceVolume, 0), 1);

      this.duckMusic();
      const restore = (): void => this.restoreMusic();
      utterance.addEventListener('end', restore);
      utterance.addEventListener('error', restore);
      synth.speak(utterance);
    } catch {
      this.restoreMusic();
    }
  }

  stopSpeech(): void {
    this.restoreMusic();
    if (typeof window === 'undefined' || typeof window.speechSynthesis === 'undefined') {
      return;
    }
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore.
    }
  }

  suspend(): void {
    this.stopSpeech();
    this.musicSuspended = true;
    this.updateMusicGain(0.3);

    const context = this.context;
    if (!context) {
      return;
    }
    if (this.suspendTimer) {
      clearTimeout(this.suspendTimer);
    }
    this.suspendTimer = setTimeout(() => {
      this.suspendTimer = null;
      if (context.state === 'running') {
        void context.suspend().catch(() => undefined);
      }
    }, SUSPEND_FADE_MS);
  }

  resume(): void {
    if (this.suspendTimer) {
      clearTimeout(this.suspendTimer);
      this.suspendTimer = null;
    }
    this.musicSuspended = false;

    const context = this.context;
    if (context && this.unlocked && context.state === 'suspended') {
      void context.resume().catch(() => undefined);
    }
    // Coming back gently rather than snapping the music on.
    this.updateMusicGain(1.5);
  }

  /**
   * Keeps audio correct across backgrounding, locking and interruptions
   * without ever punishing the child for being away.
   */
  bindLifecycle(): void {
    if (this.lifecycleBound || typeof document === 'undefined') {
      return;
    }
    this.lifecycleBound = true;

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        this.suspend();
      } else {
        this.resume();
      }
    });
    window.addEventListener('pagehide', () => this.suspend());
    window.addEventListener('pageshow', () => this.resume());
  }

  private duckMusic(): void {
    this.musicDucked = true;
    this.updateMusicGain(0.25);
    if (this.duckTimeout) {
      clearTimeout(this.duckTimeout);
    }
    this.duckTimeout = setTimeout(() => {
      this.duckTimeout = null;
      this.restoreMusic();
    }, SPEECH_DUCK_TIMEOUT_MS);
  }

  private restoreMusic(): void {
    if (this.duckTimeout) {
      clearTimeout(this.duckTimeout);
      this.duckTimeout = null;
    }
    if (!this.musicDucked) {
      return;
    }
    this.musicDucked = false;
    this.updateMusicGain(0.5);
  }

  /** Start the loop when allowed, and always re-apply the live volume. */
  private syncMusic(): void {
    if (!this.unlocked) {
      return;
    }
    const shouldPlay = !this.settings.muted && this.settings.musicVolume > 0.001;
    if (shouldPlay && this.musicVoices.length === 0) {
      this.startMusic();
    }
    this.updateMusicGain();
  }

  private startMusic(): void {
    const context = this.context;
    const musicGain = this.musicGain;
    if (!context || !musicGain || this.musicVoices.length > 0) {
      return;
    }

    const now = context.currentTime;
    for (const layer of MUSIC_DRONE) {
      this.startMusicVoice(context, {
        time: now,
        frequency: layer.frequency,
        duration: Number.POSITIVE_INFINITY,
        gain: layer.gain,
        type: layer.type
      });
      if (layer.detune) {
        const last = this.musicVoices.at(-1);
        last?.detune.setValueAtTime(layer.detune, now);
      }
    }

    this.musicLoopStart = now + 0.2;
    this.musicScheduledLoop = 0;
    this.musicScheduledUntil = this.musicLoopStart;
    this.musicTimer = setInterval(() => this.scheduleMusic(), 500);
    this.scheduleMusic();
    this.updateMusicGain(1.6);
  }

  private scheduleMusic(): void {
    const context = this.context;
    if (!context || !this.musicTimer || this.musicVoices.length === 0) {
      return;
    }

    const horizon = context.currentTime + MUSIC_LOOKAHEAD_SECONDS;
    while (this.musicScheduledUntil < horizon) {
      const loopStart = this.musicLoopStart + this.musicScheduledLoop * MUSIC_LOOP_SECONDS;
      for (const note of MUSIC_EVENTS) {
        this.startMusicVoice(context, { ...note, time: loopStart + note.time });
      }
      this.musicScheduledUntil = loopStart + MUSIC_LOOP_SECONDS;
      this.musicScheduledLoop += 1;
    }
  }

  private startMusicVoice(
    context: AudioContext,
    note: { time: number; frequency: number; duration: number; gain: number; type: OscillatorType }
  ): void {
    const musicGain = this.musicGain;
    if (!musicGain) {
      return;
    }

    try {
      const startTime = Math.max(note.time, context.currentTime + 0.02);
      const oscillator = context.createOscillator();
      oscillator.type = note.type;
      oscillator.frequency.setValueAtTime(note.frequency, startTime);

      const envelope = context.createGain();
      const sustaining = !Number.isFinite(note.duration);
      const duration = sustaining ? 0 : note.duration;
      const attack = sustaining ? 4 : duration * 0.35;

      envelope.gain.setValueAtTime(0.0001, startTime);
      envelope.gain.exponentialRampToValueAtTime(note.gain, startTime + attack);
      if (!sustaining) {
        envelope.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      }

      oscillator.connect(envelope);
      envelope.connect(musicGain);
      oscillator.start(startTime);
      if (!sustaining) {
        oscillator.stop(startTime + duration + 0.05);
      }

      this.musicVoices.push(oscillator);
      oscillator.addEventListener('ended', () => {
        this.musicVoices = this.musicVoices.filter((voice) => voice !== oscillator);
        envelope.disconnect();
      });
    } catch {
      // Music is ambience: a failed note is never worth interrupting play for.
    }
  }

  private updateMusicGain(fadeSeconds = 0.4): void {
    const context = this.context;
    const musicGain = this.musicGain;
    if (!context || !musicGain) {
      return;
    }

    const audible = !this.settings.muted && this.settings.musicVolume > 0.001;
    const target = audible
      ? this.settings.musicVolume *
        (this.musicDucked ? MUSIC_DUCK_LEVEL : 1) *
        (this.musicSuspended ? 0 : 1)
      : 0;

    try {
      const now = context.currentTime;
      musicGain.gain.cancelScheduledValues(now);
      musicGain.gain.setValueAtTime(musicGain.gain.value, now);
      musicGain.gain.linearRampToValueAtTime(target, now + fadeSeconds);
    } catch {
      // Ignore.
    }
  }

  private scheduleTone(
    context: AudioContext,
    destination: GainNode,
    step: ToneStep,
    startOffset: number
  ): void {
    try {
      const startTime = context.currentTime + startOffset;
      const endTime = startTime + step.duration;

      const oscillator = context.createOscillator();
      oscillator.type = step.type ?? 'sine';
      oscillator.frequency.setValueAtTime(step.frequency, startTime);
      if (step.frequency > 400) {
        oscillator.frequency.exponentialRampToValueAtTime(step.frequency * 0.92, endTime);
      }

      const envelope = context.createGain();
      const peak = Math.min((step.gain ?? 0.6) * this.settings.effectsVolume, 1);
      envelope.gain.setValueAtTime(0.0001, startTime);
      envelope.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), startTime + 0.012);
      envelope.gain.exponentialRampToValueAtTime(0.0001, endTime);

      oscillator.connect(envelope);
      envelope.connect(destination);
      oscillator.start(startTime);
      oscillator.stop(endTime + 0.02);

      this.activeVoices += 1;
      oscillator.addEventListener('ended', () => {
        this.activeVoices = Math.max(0, this.activeVoices - 1);
        envelope.disconnect();
      });
    } catch {
      // A failed beep is never worth interrupting play for.
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.context) {
      return this.context;
    }
    if (typeof window === 'undefined') {
      return null;
    }

    const Ctor = getAudioContextConstructor();
    if (!Ctor) {
      return null;
    }

    try {
      const context = new Ctor();
      const master = context.createGain();
      master.gain.value = 1;
      master.connect(context.destination);

      const musicGain = context.createGain();
      musicGain.gain.value = 0;
      musicGain.connect(master);

      this.context = context;
      this.master = master;
      this.musicGain = musicGain;
      return context;
    } catch {
      return null;
    }
  }
}

type AudioContextConstructor = new () => AudioContext;

function getAudioContextConstructor(): AudioContextConstructor | null {
  const scope = window as unknown as {
    AudioContext?: AudioContextConstructor;
    webkitAudioContext?: AudioContextConstructor;
  };
  return scope.AudioContext ?? scope.webkitAudioContext ?? null;
}
