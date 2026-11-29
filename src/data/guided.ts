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
// The voice was generated with ElevenLabs (voice "Magda") as one continuous take,
// with directions to speak softly and slowly, then cut into one clip per step.
guidedSessions.push({
  id: 'talk',
  title: 'Rozmowa ze sobą',
  short: 'Pytanie, cisza, twoja odpowiedź.',
  icon: 'chatbubbles-outline',
  steps: [
    {
      say: 'Usiądź wygodnie… i pozwól ciału odpocząć. Przez kilka minut porozmawiasz ze sobą.',
      pause: 5,
      audio: require('../../assets/audio/talk/01.mp3'),
      audioSeconds: 6.87,
    },
    {
      say: 'Weź spokojny wdech nosem… i powoli wypuść powietrze ustami.',
      pause: 10,
      audio: require('../../assets/audio/talk/02.mp3'),
      audioSeconds: 6.19,
    },
    {
      say: 'Jeszcze raz. Wdech… i długi, miękki wydech.',
      pause: 10,
      audio: require('../../assets/audio/talk/03.mp3'),
      audioSeconds: 5.69,
    },
    {
      say: 'Za chwilę zadam ci kilka pytań. Odpowiadaj na głos… albo w myślach. Nie ma złych odpowiedzi.',
      pause: 4,
      audio: require('../../assets/audio/talk/04.mp3'),
      audioSeconds: 7.11,
    },
    {
      say: 'Pierwsze pytanie. Jak się teraz czujesz?… Opisz to kilkoma słowami.',
      pause: 40,
      answer: true,
      audio: require('../../assets/audio/talk/05.mp3'),
      audioSeconds: 5.38,
    },
    {
      say: 'Dobrze. A gdzie w ciele to czujesz?',
      pause: 30,
      answer: true,
      audio: require('../../assets/audio/talk/06.mp3'),
      audioSeconds: 3.29,
    },
    {
      say: 'Pomyśl o dzisiejszym dniu. Co było dla ciebie dobre?… Nawet coś małego.',
      pause: 45,
      answer: true,
      audio: require('../../assets/audio/talk/07.mp3'),
      audioSeconds: 5.41,
    },
    {
      say: 'A co było dziś trudne?… Powiedz to tak, jak jest.',
      pause: 45,
      answer: true,
      audio: require('../../assets/audio/talk/08.mp3'),
      audioSeconds: 4.15,
    },
    {
      say: 'Zatrzymaj się na chwilę. Czego teraz potrzebujesz?',
      pause: 45,
      answer: true,
      audio: require('../../assets/audio/talk/09.mp3'),
      audioSeconds: 3.97,
    },
    {
      say: 'I ostatnie pytanie. Jaką jedną, małą rzecz możesz dziś zrobić dla siebie?',
      pause: 40,
      answer: true,
      audio: require('../../assets/audio/talk/10.mp3'),
      audioSeconds: 5.98,
    },
    {
      say: 'Wróć teraz do oddechu. Wdech… i długi wydech.',
      pause: 12,
      audio: require('../../assets/audio/talk/11.mp3'),
      audioSeconds: 5.15,
    },
    {
      say: 'Zauważ, jak się teraz czujesz… Dziękuję ci za tę rozmowę.',
      pause: 5,
      audio: require('../../assets/audio/talk/12.mp3'),
      audioSeconds: 4.94,
    },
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
