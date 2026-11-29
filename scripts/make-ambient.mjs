// Generates three seamless, stereo background loops for guided sessions:
//   assets/audio/ambient-warm.wav   evolving warm pad (slow chord drift)
//   assets/audio/ambient-waves.wav  soft ocean-like noise over a quiet drone
//   assets/audio/ambient-bells.wav  the pad, quieter, with sparse soft chimes
// Everything is synthesised here from sine waves and seeded noise, so there
// is no licence to worry about. Pure Node, no dependencies. Run: npm run ambient
// If ffmpeg is installed, a compact .m4a (AAC) copy is written next to each WAV.
//
// The notes sit around A2-B3 (open fifths and sus chords on A, D and E) and
// the chimes use the pentatonic A B D E F#. They were chosen only because
// they sound calm together and leave room for a speaking voice: most of the
// energy is below ~500 Hz and the highs are soft and sparse.
//
// How the loops stay click-free:
//   - LOOP is 48 s and every oscillator frequency is rounded to a multiple
//     of 1/48 Hz, so each one completes whole cycles;
//   - every swell / chord / wave period divides 48 s;
//   - noise is a fixed 48 s buffer filtered "around the corner" (the filters
//     are warmed up on the end of the buffer before the start is written);
//   - chime tails that run past the end are wrapped onto the beginning.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RATE = 22050;
const LOOP = 48; // seconds
const N = RATE * LOOP;
const TAU = Math.PI * 2;
const PEAK = 0.5; // about -6 dBFS
const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'audio');

// Small seeded random generator, so every run writes identical files.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const whole = (f) => Math.round(f * LOOP) / LOOP; // nearest frequency with whole cycles per loop
const stereo = () => [new Float64Array(N), new Float64Array(N)];

// Adds a sine that is exactly periodic over the loop. `gain(t)` may be a
// number or a function of time (which must itself repeat every LOOP seconds).
function addSine(buf, freq, phase, gain) {
  const w = (TAU * whole(freq)) / RATE;
  const g = typeof gain === 'function' ? gain : null;
  for (let i = 0; i < N; i++) buf[i] += Math.sin(w * i + phase) * (g ? g(i / RATE) : gain);
}

// ---------------------------------------------------------------- warm pad
// Three related chords, 16 s apart, each fading in and out over 32 s so that
// two are always blending and the total level stays even.
const CHORDS = [
  // [frequency Hz, loudness]
  [[110.0, 1.0], [164.81, 0.8], [220.0, 0.55], [246.94, 0.4]], // A  E  A  B   (Asus2)
  [[110.0, 0.9], [146.83, 0.85], [220.0, 0.5], [185.0, 0.4]], //  A  D  A  F#  (D over A)
  [[82.41, 0.9], [123.47, 0.8], [164.81, 0.7], [220.0, 0.45]], // E  B  E  A   (Esus4)
];
const PARTIALS = [[1, 1.0], [2, 0.16], [3, 0.05]]; // a little overtone for warmth
const SWELLS = [12, 16, 24, 8]; // seconds; all divide LOOP

function chordWeight(index) {
  const centre = 8 + index * (LOOP / CHORDS.length);
  const half = LOOP / CHORDS.length; // 16 s each side
  return (t) => {
    let d = (((t - centre) % LOOP) + LOOP) % LOOP;
    if (d > LOOP / 2) d -= LOOP;
    return Math.abs(d) < half ? 0.5 + 0.5 * Math.cos((Math.PI * d) / half) : 0;
  };
}

function makePad() {
  const [L, R] = stereo();
  const rand = rng(11);
  CHORDS.forEach((notes, c) => {
    const weight = chordWeight(c);
    notes.forEach(([freq, loud], k) => {
      const period = SWELLS[(c + k) % SWELLS.length];
      const swellPhase = rand();
      const gainL = (t) => weight(t) * loud * (0.75 + 0.25 * Math.sin(TAU * (t / period + swellPhase)));
      const gainR = (t) => weight(t) * loud * (0.75 + 0.25 * Math.sin(TAU * (t / period + swellPhase + 0.12)));
      const detune = (1 + ((c + k) % 3)) / LOOP; // 1/48 .. 3/48 Hz: a very slow drift between the ears
      for (const [h, amp] of PARTIALS) {
        const f = whole(freq) * h;
        const p = rand() * TAU;
        // centre voice in both ears, plus a slightly flat one left and sharp one right
        addSine(L, f, p, (t) => gainL(t) * amp);
        addSine(R, f, p, (t) => gainR(t) * amp);
        if (h < 3) {
          addSine(L, f - detune * h, rand() * TAU, (t) => gainL(t) * amp * 0.35);
          addSine(R, f + detune * h, rand() * TAU, (t) => gainR(t) * amp * 0.35);
        }
      }
    });
  });
  // Soft, sparse highs: two faint tones that only bloom now and then.
  const bloom = (period, phase) => (t) => 0.02 * (0.5 - 0.5 * Math.cos(TAU * (t / period + phase))) ** 3;
  addSine(L, 880.0, 0.3, bloom(16, 0.0));
  addSine(R, 880.0 + 2 / LOOP, 1.1, bloom(16, 0.08));
  addSine(L, 1318.5, 2.0, bloom(24, 0.4));
  addSine(R, 1318.5 - 2 / LOOP, 0.7, bloom(24, 0.5));
  // One slow overall breath.
  for (let i = 0; i < N; i++) {
    const g = 0.86 + 0.14 * Math.sin(TAU * ((i / RATE) / 24 + 0.3));
    L[i] *= g;
    R[i] *= g;
  }
  return [L, R];
}

// ------------------------------------------------------------------- waves
// One wave: quick rise, long fall. Continuous at the wrap (0 at both ends).
const waveShape = (p) => 0.5 - 0.5 * Math.cos(TAU * p ** 0.6);
// Two overlapping wave trains (12 s and 16 s) so the waves are not identical.
function swell(t) {
  const a = waveShape((((t / 12) % 1) + 1) % 1);
  const b = waveShape(((((t + 5) / 16) % 1) + 1) % 1);
  return 0.7 * a + 0.3 * b;
}

function makeWaves() {
  const rand = rng(29);
  const WARM = RATE * 3; // filter warm-up taken from the end of the loop
  const chans = [0.3, -0.3].map((offset) => {
    const noise = new Float64Array(N);
    for (let i = 0; i < N; i++) noise[i] = rand() * 2 - 1;
    const out = new Float64Array(N);
    let lp1 = 0, lp2 = 0, hpState = 0, foamLo = 0, foamHi = 0;
    const hpA = 1 - Math.exp((-TAU * 70) / RATE); // remove rumble a phone cannot play anyway
    const foamLoA = 1 - Math.exp((-TAU * 2200) / RATE);
    const foamHiA = 1 - Math.exp((-TAU * 4500) / RATE);
    for (let j = -WARM; j < N; j++) {
      const i = (j + N) % N;
      const env = swell(i / RATE + offset);
      const x = noise[i];
      // body of the wave: low-passed noise that opens up a little as the wave rises
      const a = 1 - Math.exp((-TAU * (150 + 380 * env)) / RATE);
      lp1 += a * (x - lp1);
      lp2 += a * (lp1 - lp2);
      hpState += hpA * (lp2 - hpState);
      const body = (lp2 - hpState) * (0.1 + 0.9 * env ** 1.5);
      // foam: a faint hiss only at the crest
      foamHi += foamHiA * (x - foamHi);
      foamLo += foamLoA * (foamHi - foamLo);
      const foam = (foamHi - foamLo) * 0.02 * env ** 3;
      if (j >= 0) out[i] = body + foam;
    }
    return out;
  });
  // Bleed a little of each side into the other so it is wide but not split.
  const [L, R] = stereo();
  let sum = 0;
  for (let i = 0; i < N; i++) {
    L[i] = chans[0][i] + 0.3 * chans[1][i];
    R[i] = chans[1][i] + 0.3 * chans[0][i];
    sum += L[i] * L[i] + R[i] * R[i];
  }
  const scale = 0.1 / Math.sqrt(sum / (2 * N)); // bring the noise to a known level before adding the drone
  for (let i = 0; i < N; i++) {
    L[i] *= scale;
    R[i] *= scale;
  }
  // Very quiet low drone underneath (A and E).
  const drone = (level, period, phase) => (t) => level * (0.7 + 0.3 * Math.sin(TAU * (t / period + phase)));
  addSine(L, 110.0, 0.4, drone(0.022, 24, 0.0));
  addSine(R, 110.0 + 1 / LOOP, 1.9, drone(0.022, 24, 0.1));
  addSine(L, 164.81, 2.6, drone(0.014, 16, 0.5));
  addSine(R, 164.81 - 1 / LOOP, 0.2, drone(0.014, 16, 0.6));
  addSine(L, 220.0, 1.3, drone(0.007, 12, 0.3));
  addSine(R, 220.0, 1.3, drone(0.007, 12, 0.3));
  return [L, R];
}

// ------------------------------------------------------------------- bells
const A4 = 440.0, B4 = 493.88, D5 = 587.33, E5 = 659.26, FS5 = 739.99, A5 = 880.0;
// [start s, note Hz, pan -1 (left) .. 1 (right), loudness]
const BELLS = [
  [1.5, A4, -0.4, 1.0],
  [7.8, E5, 0.5, 0.8],
  [13.0, D5, -0.2, 0.9],
  [19.6, FS5, 0.6, 0.7],
  [24.2, B4, -0.6, 0.9],
  [30.5, A5, 0.3, 0.6],
  [35.3, E5, -0.5, 0.8],
  [41.0, D5, 0.2, 0.9],
  [45.2, A4, 0.6, 0.9], // its tail wraps round onto the start of the loop
];

function addBell(L, R, start, freq, pan, loud) {
  const LEN = Math.floor(RATE * 12);
  const ATTACK = 0.02;
  const angle = ((pan + 1) * Math.PI) / 4; // equal-power pan
  const gl = Math.cos(angle) * loud, gr = Math.sin(angle) * loud;
  const first = Math.round(start * RATE);
  for (let n = 0; n < LEN; n++) {
    const t = n / RATE;
    const attack = t < ATTACK ? 0.5 - 0.5 * Math.cos((Math.PI * t) / ATTACK) : 1;
    const end = 0.5 + 0.5 * Math.cos((Math.PI * n) / LEN); // makes sure the tail reaches exactly zero
    const v =
      attack * end *
      (Math.sin(TAU * freq * t) * Math.exp(-t / 2.2) +
        0.22 * Math.sin(TAU * 2 * freq * t) * Math.exp(-t / 1.0) +
        0.05 * Math.sin(TAU * 2.76 * freq * t) * Math.exp(-t / 0.35));
    const i = (first + n) % N; // wrap past the loop end
    L[i] += v * gl;
    R[i] += v * gr;
  }
}

function makeBells(pad) {
  const [L, R] = stereo();
  for (const [start, freq, pan, loud] of BELLS) {
    addBell(L, R, start, freq, pan, loud);
    // two soft echoes on the other side for a sense of space
    addBell(L, R, start + 0.37, freq, -pan * 0.8, loud * 0.28);
    addBell(L, R, start + 0.74, freq, pan * 0.5, loud * 0.11);
  }
  const padPeak = peakOf(pad);
  for (let i = 0; i < N; i++) {
    L[i] = L[i] * 0.2 + (pad[0][i] / padPeak) * 0.5; // pad quieter than in ambient-warm
    R[i] = R[i] * 0.2 + (pad[1][i] / padPeak) * 0.5;
  }
  return [L, R];
}

// ----------------------------------------------------------------- output
function peakOf([L, R]) {
  let peak = 0;
  for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  return peak;
}

function writeWav(name, [L, R]) {
  const scale = PEAK / peakOf([L, R]);
  const data = Buffer.alloc(N * 4);
  for (let i = 0; i < N; i++) {
    data.writeInt16LE(Math.round(L[i] * scale * 32767), i * 4);
    data.writeInt16LE(Math.round(R[i] * scale * 32767), i * 4 + 2);
  }
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16); // PCM header size
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(2, 22); // stereo
  header.writeUInt32LE(RATE, 24);
  header.writeUInt32LE(RATE * 4, 28); // bytes per second
  header.writeUInt16LE(4, 32); // bytes per frame
  header.writeUInt16LE(16, 34); // bits per sample
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  const file = join(outDir, name);
  writeFileSync(file, Buffer.concat([header, data]));
  return file;
}

// Reads a file back from disk and measures it, so the numbers describe what
// was actually written. "seam" is the jump from the last sample to the first;
// it should look like any other sample-to-sample step.
function report(file) {
  const b = readFileSync(file);
  const channels = b.readUInt16LE(22), rate = b.readUInt32LE(24), bits = b.readUInt16LE(34);
  const frames = b.readUInt32LE(40) / (channels * (bits / 8));
  const db = (v) => (20 * Math.log10(v / 32768)).toFixed(2);
  let peak = 0, sumSq = 0, sumStep = 0, maxStep = 0, clipped = 0, seam = 0;
  for (let c = 0; c < channels; c++) {
    const at = (i) => b.readInt16LE(44 + (i * channels + c) * 2);
    let prev = at(0);
    for (let i = 0; i < frames; i++) {
      const v = at(i);
      peak = Math.max(peak, Math.abs(v));
      if (Math.abs(v) >= 32767) clipped++;
      sumSq += v * v;
      const step = Math.abs(v - prev);
      sumStep += step;
      maxStep = Math.max(maxStep, step);
      prev = v;
    }
    seam = Math.max(seam, Math.abs(at(0) - at(frames - 1)));
  }
  console.log(
    `${file.split(/[\\/]/).pop()}: ${(frames / rate).toFixed(2)} s, ${rate} Hz, ${channels} ch, ${bits}-bit, ` +
      `${(statSync(file).size / 1e6).toFixed(2)} MB, peak ${db(peak)} dBFS, RMS ${db(Math.sqrt(sumSq / (frames * channels)))} dBFS, ` +
      `seam step ${seam} (mean step ${(sumStep / (frames * channels)).toFixed(1)}, max step ${maxStep}), clipped samples ${clipped}`,
  );
}

mkdirSync(outDir, { recursive: true });
const pad = makePad();
const files = [
  writeWav('ambient-warm.wav', pad),
  writeWav('ambient-waves.wav', makeWaves()),
  writeWav('ambient-bells.wav', makeBells(pad)),
];
files.forEach(report);

// Optional compact copies. Note: AAC adds a few milliseconds of padding, so
// the WAV is the one that loops sample-exactly.
if (spawnSync('ffmpeg', ['-version']).status === 0) {
  for (const wav of files) {
    const m4a = wav.replace(/\.wav$/, '.m4a');
    const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-c:a', 'aac', '-b:a', '96k', m4a]);
    if (r.status === 0) console.log(`${m4a.split(/[\\/]/).pop()}: ${(statSync(m4a).size / 1e6).toFixed(2)} MB (AAC 96 kbps)`);
    else console.log(`ffmpeg failed for ${wav}: ${String(r.stderr).trim()}`);
  }
} else {
  console.log('ffmpeg not found: WAV files only.');
}
