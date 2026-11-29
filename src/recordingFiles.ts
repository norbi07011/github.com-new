import { File, Paths } from 'expo-file-system';

// Phone storage for recordings. A recording is first written to a temporary
// cache file; we copy it into the app's documents so the system does not
// clean it up. The stored reference is the file name, because the absolute
// path of the documents folder can change between app updates.

const fileFor = (ref: string) => new File(Paths.document, ref);

/** Keep a finished recording. Returns the reference to store. */
export async function keepRecording(tempUri: string, id: string): Promise<string> {
  const ext = tempUri.match(/\.(\w{2,5})$/)?.[1] ?? 'm4a';
  const ref = `nagranie-${id}.${ext}`;
  await new File(tempUri).copy(fileFor(ref));
  return ref;
}

/** A URI the audio player can open. */
export async function recordingUri(ref: string): Promise<string | null> {
  const file = fileFor(ref);
  return file.exists ? file.uri : null;
}

export async function deleteRecording(ref: string): Promise<void> {
  const file = fileFor(ref);
  if (file.exists) file.delete();
}
