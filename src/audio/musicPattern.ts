/**
 * The generated ambient music pattern.
 *
 * Data only (no Web Audio, no Phaser) so the "calm and flat forever" promise can
 * be checked by a test: every note is quiet, the loop is long, and nothing about
 * the pattern grows louder or denser over time.
 */

export interface MusicLayer {
  frequency: number;
  gain: number;
  type: OscillatorType;
  detune?: number;
}

export interface MusicNote {
  /** Offset inside the loop, in seconds. */
  time: number;
  frequency: number;
  duration: number;
  gain: number;
  type: OscillatorType;
}

/** Roughly 20–30 s so repetition is not obvious. */
export const MUSIC_LOOP_SECONDS = 24;

/** Continuous low drone: the bed the rest of the loop sits on. */
export const MUSIC_DRONE: readonly MusicLayer[] = [
  { frequency: 55, gain: 0.16, type: 'sine' },
  { frequency: 82.5, gain: 0.08, type: 'sine', detune: 7 }
];

const PAD_CHORDS: readonly (readonly number[])[] = [
  [110, 164.81, 220], // A minor
  [98, 146.83, 196], // G
  [87.31, 130.81, 174.61] // F
];

const ARPEGGIO: readonly number[] = [
  220, 261.63, 293.66, 329.63, 392, 329.63, 293.66, 261.63, 246.94, 220, 261.63, 293.66
];

const ARPEGGIO_STEP = 1.9;
const ARPEGGIO_OFFSET = 1;

function buildEvents(): MusicNote[] {
  const events: MusicNote[] = [];

  PAD_CHORDS.forEach((chord, index) => {
    const time = (index * MUSIC_LOOP_SECONDS) / PAD_CHORDS.length;
    for (const frequency of chord) {
      events.push({ time, frequency, duration: 9, gain: 0.1, type: 'sine' });
    }
  });

  ARPEGGIO.forEach((frequency, index) => {
    events.push({
      time: ARPEGGIO_OFFSET + index * ARPEGGIO_STEP,
      frequency,
      duration: 3.2,
      gain: 0.08,
      type: 'triangle'
    });
  });

  return events;
}

export const MUSIC_EVENTS: readonly MusicNote[] = buildEvents();

/** How far ahead the scheduler keeps notes queued. */
export const MUSIC_LOOKAHEAD_SECONDS = 1;
