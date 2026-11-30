// Talks to the local helper (pomocnik/server.py) on this computer only.
// The helper runs Whisper and the Ollama models; nothing leaves the computer.

export const HELPER_URL = 'http://127.0.0.1:8787';

export type HelperStatus = {
  ok: boolean;
  ollama: boolean;
  models: string[];
  whisper: boolean;
  whisperState: 'not_loaded' | 'loading' | 'ready';
  device: 'gpu' | 'cpu' | null;
};

export type Transcript = {
  text: string;
  words: number;
  speechSeconds: number;
  audioSeconds: number;
};

export type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string };

async function call<T>(path: string, init?: RequestInit, timeoutMs = 120_000): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(HELPER_URL + path, { ...init, signal: ctrl.signal });
    const body = (await res.json()) as T & { error?: string };
    if (!res.ok) throw new Error(body.error ?? `Błąd pomocnika (${res.status})`);
    return body;
  } finally {
    clearTimeout(timer);
  }
}

export async function helperStatus(): Promise<HelperStatus | null> {
  try {
    return await call<HelperStatus>('/health', undefined, 3000);
  } catch {
    return null;
  }
}

// The first transcription loads the Whisper model, so it can take a while.
export const transcribe = (audio: Blob) =>
  call<Transcript>('/transcribe', { method: 'POST', body: audio }, 300_000);

export const chat = (model: string, messages: ChatMessage[]) =>
  call<{ reply: string }>(
    '/chat',
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model, messages }) },
    300_000,
  ).then((r) => r.reply);

/** Best default from what is installed: a mid-size model answers fast and well. */
export function pickModel(available: string[], wanted?: string | null): string {
  if (wanted && available.includes(wanted)) return wanted;
  const order = ['qwen3:14b', 'qwen2.5:14b', 'qwen3:8b', 'qwen3:30b'];
  return order.find((m) => available.includes(m)) ?? available[0] ?? 'qwen3:14b';
}
