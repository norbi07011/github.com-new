// Phone builds: trainer sessions need the computer with the local helper for now.
import type { MicSession, MicTick } from './mic.web';

export type { MicSession, MicTick };

export const micSupported = () => false;

export async function startMic(_onTick: (t: MicTick) => void): Promise<MicSession> {
  throw new Error('Sesje z trenerem działają na razie w przeglądarce na komputerze.');
}
