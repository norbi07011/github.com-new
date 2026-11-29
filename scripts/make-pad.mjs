// Generates assets/audio/pad.wav: a soft, seamless background drone for
// guided sessions. Made here from plain sine waves, so there is no licence
// to worry about. Run: npm run pad
//
// The notes are A2, E3 and A3 (an open fifth), chosen because they sound
// calm and stay out of the way of a speaking voice. No health claim is
// attached to these frequencies.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RATE = 22050;
const SECONDS = 24; // every frequency below completes whole cycles in 24 s, so the loop has no click
const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'audio', 'pad.wav');

// [frequency Hz, loudness, swell period s, swell phase]
const voices = [
  [110.0, 0.3, 12, 0.0],
  [110.25, 0.3, 12, 0.5], // slightly detuned pair: a slow, gentle 4-second shimmer
  [165.0, 0.22, 8, 0.25],
  [220.0, 0.14, 24, 0.6],
  [329.75, 0.05, 6, 0.1],
];

const n = RATE * SECONDS;
const data = Buffer.alloc(n * 2);
const TAU = Math.PI * 2;

for (let i = 0; i < n; i++) {
  const t = i / RATE;
  let v = 0;
  for (const [f, gain, period, phase] of voices) {
    const swell = 0.7 + 0.3 * Math.sin(TAU * (t / period + phase));
    v += Math.sin(TAU * f * t) * gain * swell;
  }
  data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v * 0.8)) * 32767), i * 2);
}

const header = Buffer.alloc(44);
header.write('RIFF', 0);
header.writeUInt32LE(36 + data.length, 4);
header.write('WAVEfmt ', 8);
header.writeUInt32LE(16, 16); // PCM header size
header.writeUInt16LE(1, 20); // PCM
header.writeUInt16LE(1, 22); // mono
header.writeUInt32LE(RATE, 24);
header.writeUInt32LE(RATE * 2, 28);
header.writeUInt16LE(2, 32);
header.writeUInt16LE(16, 34);
header.write('data', 36);
header.writeUInt32LE(data.length, 40);

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, Buffer.concat([header, data]));
console.log(`Wrote ${out} (${SECONDS} s, ${((44 + data.length) / 1e6).toFixed(2)} MB)`);
