// Guided sessions: a voice (and the screen) gives one instruction, then leaves
// a pause to follow it. Scripts are plain data so they can later be replaced
// by recorded audio files, one per step, without changing the player.

export type GuidedStep = {
  /** Spoken and shown on screen. One instruction, at most two short sentences. */
  say: string;
  /** Seconds of quiet after the instruction. */
  pause: number;
};

export type GuidedSession = {
  id: string;
  title: string;
  short: string;
  icon: string;
  steps: GuidedStep[];
};

export const guidedSessions: GuidedSession[] = [
  {
    id: 'warmup',
    title: 'Rozgrzewka',
    short: 'Minuta przed mówieniem.',
    icon: 'sunny-outline',
    steps: [
      { say: 'Usiądź wygodnie. Opuść ramiona.', pause: 6 },
      { say: 'Rozluźnij szczękę. Zęby się nie stykają.', pause: 6 },
      { say: 'Wdech nosem. Długi, spokojny wydech ustami.', pause: 10 },
      { say: 'Jeszcze raz. Wdech. I długi wydech.', pause: 10 },
      { say: 'Na wydechu zamrucz cicho: mmm.', pause: 8 },
      { say: 'Jeszcze raz mruczenie, trochę dłużej.', pause: 8 },
      { say: 'Dobrze. Możesz zaczynać.', pause: 2 },
    ],
  },
  {
    id: 'breath',
    title: 'Spokojny oddech',
    short: 'Trzy minuty na uspokojenie.',
    icon: 'leaf-outline',
    steps: [
      { say: 'Usiądź wygodnie. Możesz zamknąć oczy albo patrzeć w jeden punkt.', pause: 8 },
      { say: 'Zauważ, jak oddychasz. Niczego nie zmieniaj.', pause: 15 },
      { say: 'Teraz wdech przez cztery sekundy. Wydech przez sześć.', pause: 25 },
      { say: 'Oddychaj dalej tym rytmem. Wydech jest dłuższy niż wdech.', pause: 30 },
      { say: 'Jeśli pojawiają się myśli, to w porządku. Wróć do wydechu.', pause: 30 },
      { say: 'Rozluźnij ramiona i szczękę. Oddychaj dalej.', pause: 30 },
      { say: 'Wróć do zwykłego oddechu. Zauważ, jak się teraz czujesz.', pause: 12 },
      { say: 'Koniec sesji. Dobra robota.', pause: 2 },
    ],
  },
  {
    id: 'mindful',
    title: 'Trzy minuty uważności',
    short: 'Zauważ myśli. Nie oceniaj.',
    icon: 'eye-outline',
    steps: [
      { say: 'Zatrzymaj się na chwilę. Usiądź wygodnie.', pause: 6 },
      { say: 'Minuta pierwsza. Co jest teraz w twoich myślach? Tylko zauważ.', pause: 25 },
      { say: 'Co czujesz? Nazwij to jednym słowem.', pause: 20 },
      { say: 'Minuta druga. Przenieś uwagę na oddech.', pause: 30 },
      { say: 'Gdy uwaga odpłynie, zauważ dokąd i wróć do oddechu.', pause: 25 },
      { say: 'Minuta trzecia. Poczuj całe ciało. Stopy, plecy, ramiona.', pause: 25 },
      { say: 'Usłysz dźwięki wokół siebie.', pause: 20 },
      { say: 'Jeśli coś było niewygodne, otwórz oczy i rozejrzyj się po pokoju.', pause: 6 },
      { say: 'Koniec sesji.', pause: 2 },
    ],
  },
];

export const guidedById = (id: string) => guidedSessions.find((g) => g.id === id);

/** Rough speaking time so steps have a predictable length with or without voice. */
export const sayLength = (text: string) => Math.max(3, Math.round(text.split(/\s+/).length * 0.55));

export const stepLength = (s: GuidedStep) => sayLength(s.say) + s.pause;

export const sessionLength = (g: GuidedSession) => g.steps.reduce((sum, s) => sum + stepLength(s), 0);
