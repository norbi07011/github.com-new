// Browser storage for recordings. The recorder hands us a temporary blob URL
// that dies with the page, so the audio itself is kept in IndexedDB.

const DB = 'hi-recordings';
const STORE = 'audio';

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const req = fn(db.transaction(STORE, mode).objectStore(STORE));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

/** Keep a finished recording. Returns the reference to store. */
export async function keepRecording(tempUri: string, id: string): Promise<string> {
  const blob = await (await fetch(tempUri)).blob();
  const ref = `nagranie-${id}`;
  await run('readwrite', (s) => s.put(blob, ref));
  return ref;
}

/** A URI the audio player can open. */
export async function recordingUri(ref: string): Promise<string | null> {
  const blob = await run<Blob | undefined>('readonly', (s) => s.get(ref));
  return blob ? URL.createObjectURL(blob) : null;
}

export async function deleteRecording(ref: string): Promise<void> {
  await run('readwrite', (s) => s.delete(ref));
}
