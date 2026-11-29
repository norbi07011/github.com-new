// Guided sessions: a voice (and the screen) gives one instruction, then leaves
// a pause to follow it. Scripts are plain data so they can later be replaced
// by recorded audio files, one per step, without changing the player.

export type GuidedStep = {
  /** Spoken and shown on screen. One instruction, at most two short sentences. */
  say: string;
  /** Seconds of quiet after the instruction. */
  pause: number;
  /** The pause is time to answer the question, aloud or silently. */
  answer?: boolean;
  /** A recorded voice clip for this step; without it the device voice reads `say`. */
  audio?: number;
  /** Length of the clip in seconds. */
  audioSeconds?: number;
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

// A longer session built around questions: the voice asks, the background
// sound carries the pause, the listener answers aloud or in thought.
// The voice clips were generated with ElevenLabs (voice "Kamil"), one per step.
guidedSessions.push({
  id: 'talk',
  title: 'Rozmowa ze sobą',
  short: 'Pytanie, cisza, twoja odpowiedź.',
  icon: 'chatbubbles-outline',
  steps: [
    { say: 'Usiądź wygodnie. Przez kilka minut porozmawiasz ze sobą.', pause: 6, audio: require('../../assets/audio/talk/01.mp3'), audioSeconds: 3.02 },
    { say: 'Wdech nosem. Długi wydech ustami.', pause: 10, audio: require('../../assets/audio/talk/02.mp3'), audioSeconds: 2.09 },
    { say: 'Jeszcze raz. Wdech. I spokojny wydech.', pause: 10, audio: require('../../assets/audio/talk/03.mp3'), audioSeconds: 2.28 },
    { say: 'Zadam kilka pytań. Odpowiadaj na głos albo w myślach. Nie ma złych odpowiedzi.', pause: 5, audio: require('../../assets/audio/talk/04.mp3'), audioSeconds: 4.37 },
    { say: 'Pierwsze pytanie. Jak się teraz czujesz? Opisz to kilkoma słowami.', pause: 40, answer: true, audio: require('../../assets/audio/talk/05.mp3'), audioSeconds: 3.62 },
    { say: 'Gdzie w ciele to czujesz?', pause: 30, answer: true, audio: require('../../assets/audio/talk/06.mp3'), audioSeconds: 1.35 },
    { say: 'Co dziś było dla ciebie dobre? Nawet coś małego.', pause: 45, answer: true, audio: require('../../assets/audio/talk/07.mp3'), audioSeconds: 2.69 },
    { say: 'Co dziś było trudne?', pause: 45, answer: true, audio: require('../../assets/audio/talk/08.mp3'), audioSeconds: 1.35 },
    { say: 'Czego teraz potrzebujesz?', pause: 45, answer: true, audio: require('../../assets/audio/talk/09.mp3'), audioSeconds: 1.44 },
    { say: 'Jedna mała rzecz, którą możesz dla siebie zrobić jeszcze dziś.', pause: 40, answer: true, audio: require('../../assets/audio/talk/10.mp3'), audioSeconds: 3.11 },
    { say: 'Wróć do oddechu. Wdech. I długi wydech.', pause: 12, audio: require('../../assets/audio/talk/11.mp3'), audioSeconds: 2.37 },
    { say: 'Zauważ, jak się teraz czujesz. Dziękuję za tę rozmowę.', pause: 6, audio: require('../../assets/audio/talk/12.mp3'), audioSeconds: 2.88 },
  ],
});

export const guidedById = (id: string) => guidedSessions.find((g) => g.id === id);

/**
 * Seconds the instruction takes to say: the clip's real length when there is
 * one, otherwise an estimate for the device voice.
 */
export const sayLength = (s: GuidedStep) =>
  s.audioSeconds
    ? Math.ceil(s.audioSeconds) + 1
    : Math.max(3, Math.round(s.say.split(/\s+/).length * 0.55));

export const stepLength = (s: GuidedStep) => sayLength(s) + s.pause;

export const sessionLength = (g: GuidedSession) => g.steps.reduce((sum, s) => sum + stepLength(s), 0);
