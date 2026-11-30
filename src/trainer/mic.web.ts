// Microphone for trainer sessions in the browser.
// Records the take and, on the device, measures how long the voice was heard.
// Pauses between words are not counted: only time when the level is above the
// room's own noise floor.

export type MicTick = {
  /** Seconds of actual speaking so far. */
  speech: number;
  /** Seconds since the microphone started. */
  total: number;
  /** Is a voice heard right now. */
  speaking: boolean;
  /** 0–1, for a simple level display. */
  level: number;
  /** Seconds from start to the first heard voice, or null. */
  firstVoice: number | null;
};

export type MicSession = {
  /** Stops the microphone. `audio` is 16 kHz mono WAV, ready for the helper. */
  stop: () => Promise<{ audio: Blob; tick: MicTick }>;
  cancel: () => void;
};

export const micSupported = () =>
  typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';

const FRAME_MS = 50;
// Voice must be this many dB above the noise floor, and above an absolute minimum.
const ABOVE_FLOOR_DB = 10;
const MIN_DB = -55;
// Keep counting for a short moment after the level drops: syllables have gaps.
const HANGOVER_MS = 250;

export async function startMic(onTick: (t: MicTick) => void): Promise<MicSession> {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
  });
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new Ctx();
  const source = ctx.createMediaStreamSource(stream);
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 1024;
  source.connect(analyser);
  const buf = new Float32Array(analyser.fftSize);

  const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'].find((m) =>
    MediaRecorder.isTypeSupported(m),
  );
  const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  recorder.start(1000);

  const started = performance.now();
  let last = started;
  let speechMs = 0;
  let floor = -60;
  let lastVoice = -Infinity;
  let firstVoice: number | null = null;
  let tick: MicTick = { speech: 0, total: 0, speaking: false, level: 0, firstVoice: null };

  const timer = setInterval(() => {
    const now = performance.now();
    const dt = now - last;
    last = now;
    analyser.getFloatTimeDomainData(buf);
    let sum = 0;
    for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
    const db = 10 * Math.log10(sum / buf.length + 1e-12);
    // Noise floor follows quiet moments quickly and loud ones very slowly.
    floor = db < floor ? floor + (db - floor) * 0.2 : floor + (db - floor) * 0.002;
    const voice = db > MIN_DB && db > floor + ABOVE_FLOOR_DB;
    if (voice) {
      lastVoice = now;
      if (firstVoice === null) firstVoice = (now - started) / 1000;
    }
    const speaking = now - lastVoice <= HANGOVER_MS;
    if (speaking) speechMs += dt;
    tick = {
      speech: speechMs / 1000,
      total: (now - started) / 1000,
      speaking,
      level: Math.max(0, Math.min(1, (db - floor) / 30)),
      firstVoice,
    };
    onTick(tick);
  }, FRAME_MS);

  const release = () => {
    clearInterval(timer);
    stream.getTracks().forEach((tr) => tr.stop());
    void ctx.close().catch(() => {});
  };

  return {
    stop: () =>
      new Promise((resolve, reject) => {
        recorder.onstop = () => {
          release();
          const raw = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
          toWav16k(raw).then((audio) => resolve({ audio, tick }), reject);
        };
        recorder.stop();
      }),
    cancel: () => {
      try {
        recorder.stop();
      } catch {
        // already stopped
      }
      release();
    },
  };
}

const RATE = 16000;

/** Browser recording (webm/ogg) -> 16 kHz mono 16-bit WAV. Done on the device. */
async function toWav16k(blob: Blob): Promise<Blob> {
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new Ctx();
  let decoded: AudioBuffer;
  try {
    decoded = await ctx.decodeAudioData(await blob.arrayBuffer());
  } finally {
    void ctx.close().catch(() => {});
  }
  const length = Math.max(1, Math.ceil(decoded.duration * RATE));
  const off = new OfflineAudioContext(1, length, RATE);
  const src = off.createBufferSource();
  src.buffer = decoded;
  src.connect(off.destination);
  src.start();
  const pcm = (await off.startRendering()).getChannelData(0);

  const out = new DataView(new ArrayBuffer(44 + pcm.length * 2));
  const text = (o: number, s: string) => [...s].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)));
  text(0, 'RIFF');
  out.setUint32(4, 36 + pcm.length * 2, true);
  text(8, 'WAVE');
  text(12, 'fmt ');
  out.setUint32(16, 16, true);
  out.setUint16(20, 1, true); // PCM
  out.setUint16(22, 1, true); // mono
  out.setUint32(24, RATE, true);
  out.setUint32(28, RATE * 2, true);
  out.setUint16(32, 2, true);
  out.setUint16(34, 16, true);
  text(36, 'data');
  out.setUint32(40, pcm.length * 2, true);
  for (let i = 0; i < pcm.length; i++) {
    const v = Math.max(-1, Math.min(1, pcm[i]));
    out.setInt16(44 + i * 2, v < 0 ? v * 0x8000 : v * 0x7fff, true);
  }
  return new Blob([out.buffer], { type: 'audio/wav' });
}
