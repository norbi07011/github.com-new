import { nextPrompt } from '../data/prompts';
import type { ChatMessage } from './helper';

/** One trainer session: what the coach says, what the user does, how long. */
export type TrainerExercise = {
  id: string;
  /** Exercise in the journal this session counts as. */
  exerciseId: string;
  title: string;
  short: string;
  /** Spoken by the coach at the start, before the microphone opens. */
  intro: string;
  /** Seconds of actual speaking to aim for. Pauses do not count. */
  speechSeconds: number;
  /** Prompt shown while speaking, and how to get a new one. */
  prompt?: 'opener' | 'topic' | 'object';
  /** The user first writes a few sentences, then says them aloud. */
  write?: boolean;
  /** Extra instruction for the coach about this exercise. */
  coachFocus: string;
};

const objects = [
  'kubek', 'klucze', 'telefon', 'długopis', 'książka', 'but', 'okulary', 'poduszka',
  'zegarek', 'portfel', 'lampa', 'kamień z ulicy', 'butelka wody', 'łyżka',
];

export const moduleA: TrainerExercise[] = [
  {
    id: 'TA1',
    exerciseId: 'A1',
    title: 'Pierwsze słowo',
    short: 'Trzy minuty mówienia o jednym przedmiocie.',
    intro:
      'Weź do ręki jakiś przedmiot, który masz obok. Przyjrzyj mu się przez chwilę. Kiedy będziesz gotowy, powiedz pierwsze słowo, które przyjdzie ci do głowy, i opowiadaj dalej. Jak wygląda, skąd go masz, z czym ci się kojarzy. Liczę tylko czas, kiedy mówisz. Pauzy są w porządku.',
    speechSeconds: 180,
    prompt: 'object',
    coachFocus:
      'Ćwiczenie dotyczy samego startu mówienia i podtrzymywania wątku. Doceń, że zaczął i mówił dalej. Nawiąż do jednego konkretnego szczegółu, który powiedział o przedmiocie.',
  },
  {
    id: 'TA2',
    exerciseId: 'A2',
    title: 'Niedokończona myśl',
    short: 'Zaczynasz zdanie, nie znając jego końca.',
    intro:
      'Na ekranie zobaczysz początek zdania. Przeczytaj go na głos i dokończ, nie planując zakończenia. Potem weź następny początek. Zdanie nie musi być mądre ani ładne. Ważne, że idziesz dalej.',
    speechSeconds: 180,
    prompt: 'opener',
    coachFocus:
      'Ćwiczenie uczy zaczynania bez planu. Zwróć uwagę, które dokończenie było najbardziej osobiste albo zaskakujące, i zaproponuj rozwinięcie właśnie tej myśli.',
  },
  {
    id: 'TA3',
    exerciseId: 'A3',
    title: 'Bez autocenzury',
    short: 'Opowiadasz o swoim dniu. Tylko naprzód.',
    intro:
      'Opowiedz mi o swoim dniu. Od rana, albo od dowolnego momentu. Jeśli powiesz coś nie tak, nie cofaj się i nie poprawiaj. Po prostu mów dalej. Błędy są dziś mile widziane.',
    speechSeconds: 180,
    coachFocus:
      'Ćwiczenie dotyczy mówienia bez poprawiania się. Nie oceniaj błędów językowych i nie wypisuj ich. Jeśli w transkrypcji widać powtórzenia lub urwane zdania, potraktuj to jako dobry znak, że mówił naprzód.',
  },
  {
    id: 'TA4',
    exerciseId: 'A4',
    title: 'Z pisma do mowy',
    short: 'Napisz myśl, przeczytaj, powiedz po swojemu.',
    intro:
      'Najpierw napisz dwa, trzy zdania o czymś, co cię ostatnio zajmuje. Potem przeczytaj je na głos. A potem odłóż tekst i powiedz to samo własnymi słowami, tak jakbyś mówił do znajomego.',
    speechSeconds: 120,
    write: true,
    coachFocus:
      'Masz tekst napisany i transkrypcję mówioną. Pokaż jedną rzecz, którą w mowie powiedział inaczej lub więcej niż w piśmie. Doceń, że przeniósł myśl z pisma do mowy.',
  },
  {
    id: 'TA5',
    exerciseId: 'A5',
    title: 'Minuta na temat',
    short: 'Jedna minuta mówienia o wylosowanym temacie.',
    intro:
      'Wylosuję ci temat. Masz minutę mówienia, a liczę tylko czas, kiedy mówisz. Mów cokolwiek przyjdzie ci do głowy na ten temat. Możesz odbiegać od tematu, to też jest w porządku.',
    speechSeconds: 60,
    prompt: 'topic',
    coachFocus:
      'Ćwiczenie dotyczy spontanicznego mówienia na zadany temat. Nawiąż do tego, dokąd zaprowadziły go skojarzenia.',
  },
];

export const trainerById = (id: string) => moduleA.find((x) => x.id === id);

/** Seconds of speaking for each answer to the coach's question. */
export const REPLY_SECONDS = 60;

export function promptFor(ex: TrainerExercise, previous?: string): string | null {
  if (!ex.prompt) return null;
  if (ex.prompt === 'object') {
    const pool = objects.filter((o) => o !== previous);
    return pool[Math.floor(Math.random() * pool.length)];
  }
  return nextPrompt(ex.prompt, 'light', previous);
}

const SYSTEM = `Jesteś ciepłym, spokojnym trenerem swobodnego mówienia w aplikacji Human Intelligence. Rozmawiasz po polsku, na "ty".
Użytkownik ćwiczy rozpoczynanie wypowiedzi i mówienie bez analizowania każdego zdania. Dostajesz transkrypcję tego, co powiedział na głos (rozpoznawanie mowy bywa niedokładne, więc nie czepiaj się słów).

Zasady:
- Odpowiadasz krótko: 3–5 zdań, jak w rozmowie, bez list, nagłówków i emotek. Tekst zostanie przeczytany na głos.
- Najpierw nawiąż do jednej konkretnej rzeczy, którą powiedział. Pokaż, że słuchałeś.
- Doceniasz to, że zaczął, mówił dalej i rozwijał myśl. Nigdy nie chwalisz ani nie ganisz tempa. Pauzy są w porządku.
- Nie poprawiasz gramatyki, nie liczysz błędów, nie oceniasz stylu.
- Kończysz jednym otwartym pytaniem, które pomaga rozwinąć jego własną myśl.
- Nie jesteś terapeutą ani lekarzem. Nie stawiasz diagnoz i nie obiecujesz efektów.
- Jeśli w wypowiedzi pojawią się myśli o zrobieniu sobie krzywdy lub o braku sensu życia, odłóż ćwiczenie, odpowiedz z troską i zachęć do rozmowy z bliską osobą, lekarzem rodzinnym (huisarts) albo z 113 Zelfmoordpreventie (telefon 113 lub 0800-0113, czat 113.nl).
- Jeśli transkrypcja jest pusta lub bardzo krótka, nie oceniaj. Powiedz, że start bywa trudny i to normalne, i zaproponuj jedno bardzo łatwe pierwsze zdanie.`;

const mmss = (s: number) => `${Math.floor(s / 60)} min ${Math.round(s % 60)} s`;

export function firstMessages(
  ex: TrainerExercise,
  opts: { transcript: string; written?: string; prompts: string[]; speech: number; total: number },
): ChatMessage[] {
  const lines = [
    `Ćwiczenie: ${ex.title}. ${ex.coachFocus}`,
    opts.prompts.length ? `Podpowiedzi pokazane na ekranie: ${opts.prompts.join(' | ')}` : '',
    opts.written ? `Tekst napisany przed mówieniem: """${opts.written}"""` : '',
    `Czas samego mówienia: ${mmss(opts.speech)} z ${mmss(opts.total)} całej sesji (pauzy nie są liczone; nie oceniaj tego).`,
    `Transkrypcja wypowiedzi: """${opts.transcript || '(nic nie rozpoznano)'}"""`,
  ];
  return [
    { role: 'system', content: SYSTEM },
    { role: 'user', content: lines.filter(Boolean).join('\n\n') },
  ];
}

export const replyMessage = (transcript: string): ChatMessage => ({
  role: 'user',
  content: `Odpowiedź na twoje pytanie (transkrypcja): """${transcript || '(nic nie rozpoznano)'}"""\n\nOdpowiedz tak samo krótko: nawiąż do tego, co powiedział, i zadaj jedno kolejne pytanie albo, jeśli to naturalny moment, zaproponuj zakończenie na dziś.`,
});
