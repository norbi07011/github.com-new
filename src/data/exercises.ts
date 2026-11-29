export type Module = 'A' | 'B' | 'C' | 'D';

/** What the session shows above the timer. */
export type PromptKind = 'topic' | 'word' | 'self' | 'opinion' | 'opener';

export type Exercise = {
  id: string;
  module: Module;
  title: string;
  /** One short sentence shown on the card. */
  short: string;
  /** Full instruction shown when the session opens. */
  how: string;
  seconds: number;
  prompt?: PromptKind;
  /** Short steps shown during the exercise instead of a prompt. */
  steps?: string[];
  /** The exercise is recorded with the microphone, in one take. */
  record?: boolean;
};

export const moduleNames: Record<Module, string> = {
  A: 'Zaczynanie',
  B: 'Rozwijanie',
  C: 'Kontakt',
  D: 'Freestyle',
};

export const moduleIcons: Record<Module, string> = {
  A: 'play-circle-outline',
  B: 'git-branch-outline',
  C: 'people-outline',
  D: 'flash-outline',
};

export const exercises: Exercise[] = [
  {
    id: 'A1',
    module: 'A',
    title: 'Pierwsze słowo',
    short: 'Weź przedmiot i zacznij o nim mówić.',
    how: 'Weź dowolny przedmiot. Powiedz na głos pierwsze słowo, które przychodzi, i opowiadaj dalej.',
    seconds: 180,
  },
  {
    id: 'A2',
    module: 'A',
    title: 'Niedokończona myśl',
    short: 'Zaczynaj zdania, nie znając końca.',
    how: 'Przeczytaj początek zdania na głos i dokończ go bez planowania. Potem weź następny.',
    seconds: 180,
    prompt: 'opener',
  },
  {
    id: 'A3',
    module: 'A',
    title: 'Bez autocenzury',
    short: 'Opowiedz o swoim dniu. Tylko naprzód.',
    how: 'Opowiadaj o swoim dniu. Nie cofaj się i nie poprawiaj błędów.',
    seconds: 180,
  },
  {
    id: 'A4',
    module: 'A',
    title: 'Z pisma do mowy',
    short: 'Napisz, przeczytaj, powiedz po swojemu.',
    how: 'Napisz myśl w 2–3 zdaniach. Przeczytaj ją na głos. Odłóż kartkę i powiedz to samo własnymi słowami.',
    seconds: 300,
    steps: ['Napisz 2–3 zdania', 'Przeczytaj na głos', 'Powiedz własnymi słowami'],
  },
  {
    id: 'A5',
    module: 'A',
    title: 'Minuta na temat',
    short: 'Trzy tematy, po minucie każdy.',
    how: 'Mów o wylosowanym temacie przez minutę. Potem zmień temat. Trzy razy.',
    seconds: 180,
    prompt: 'topic',
  },
  {
    id: 'B1',
    module: 'B',
    title: 'Łańcuch pytań',
    short: 'Pięć pytań, każde z poprzedniej odpowiedzi.',
    how: 'Do jednego tematu zadaj pięć kolejnych pytań. Każde wynika z poprzedniej odpowiedzi.',
    seconds: 300,
    prompt: 'topic',
  },
  {
    id: 'B2',
    module: 'B',
    title: 'Jeden temat głębiej',
    short: 'Fakt, szczegół, uczucie, znaczenie.',
    how: 'Mów o jednej rzeczy, przechodząc przez cztery kroki.',
    seconds: 180,
    prompt: 'topic',
    steps: ['Fakt', 'Szczegół', 'Uczucie', 'Znaczenie'],
  },
  {
    id: 'B3',
    module: 'B',
    title: 'Historia',
    short: 'Opowiedz zdarzenie w trzech krokach.',
    how: 'Opowiedz jedno zdarzenie ze swojego życia.',
    seconds: 180,
    steps: ['Sytuacja', 'Co się stało', 'Co z tego zostało'],
  },
  {
    id: 'B4',
    module: 'B',
    title: 'O emocjach',
    short: '„Czuję…, kiedy…, bo…”',
    how: 'Dokończ na głos dla kilku różnych sytuacji: „Czuję…, kiedy…, bo ważne jest dla mnie…”.',
    seconds: 180,
  },
  {
    id: 'B5',
    module: 'B',
    title: 'Cudzymi oczami',
    short: 'To samo zdarzenie z perspektywy drugiej osoby.',
    how: 'Opowiedz zdarzenie oczami drugiej osoby, która w nim uczestniczyła.',
    seconds: 180,
  },
  {
    id: 'B6',
    module: 'B',
    title: 'O stopień bliżej',
    short: 'Jedna rzecz o sobie, trochę bardziej osobista.',
    how: 'Powiedz jedną rzecz o sobie o stopień bardziej osobistą niż zwykle. Tylko o stopień.',
    seconds: 120,
  },
  {
    id: 'B7',
    module: 'B',
    title: 'Skojarzenia',
    short: 'Słowo, skojarzenie, jedno zdanie dlaczego.',
    how: 'Przeczytaj słowo, powiedz pierwsze skojarzenie i jedno zdanie, dlaczego. Potem następne słowo.',
    seconds: 180,
    prompt: 'word',
  },
  {
    id: 'C1',
    module: 'C',
    title: 'Aktywne słuchanie',
    short: 'Trzy minuty tylko słuchasz.',
    how: 'W rozmowie przez 3 minuty tylko słuchasz. Nie doradzasz i nie opowiadasz o sobie.',
    seconds: 180,
  },
  {
    id: 'C2',
    module: 'C',
    title: 'Parafraza',
    short: '„Jeśli dobrze rozumiem, to…”',
    how: 'Powtórz własnymi słowami, co usłyszałeś, i poczekaj na potwierdzenie lub poprawkę.',
    seconds: 300,
  },
  {
    id: 'C3',
    module: 'C',
    title: 'Nazywanie emocji',
    short: 'Zawsze jako pytanie, nie stwierdzenie.',
    how: '„Brzmi, jakby to było frustrujące. Tak?” — nazwij emocję rozmówcy w formie pytania.',
    seconds: 300,
  },
  {
    id: 'C4',
    module: 'C',
    title: 'Pytania otwarte',
    short: '„Co było w tym najtrudniejsze?”',
    how: 'Zadawaj pytania, na które nie da się odpowiedzieć „tak” lub „nie”.',
    seconds: 300,
  },
  {
    id: 'C5',
    module: 'C',
    title: 'Własne reakcje',
    short: 'Po rozmowie: ciało, myśl, działanie.',
    how: 'Po rozmowie odpowiedz sobie na trzy pytania.',
    seconds: 300,
    steps: ['Co czuło ciało?', 'Jaka myśl się pojawiła?', 'Co z tym robię?'],
  },
  {
    id: 'C6',
    module: 'C',
    title: 'Bez oceniania',
    short: 'Ani razu „powinieneś” ani „to źle”.',
    how: 'Przez całą rozmowę ani razu nie mówisz „powinieneś” ani „to źle/dobrze”.',
    seconds: 600,
  },
  {
    id: 'D1',
    module: 'D',
    title: 'Bez cofania się',
    short: 'Mów o temacie. Pauza tak, poprawki nie.',
    how: 'Mów na wylosowany temat. Nie cofaj się i nie poprawiaj. Nie wiesz, co powiedzieć? Powiedz to na głos.',
    seconds: 120,
    prompt: 'topic',
  },
  {
    id: 'D2',
    module: 'D',
    title: 'Łańcuch skojarzeń',
    short: 'Słowo po słowie, bez planowania.',
    how: 'Zacznij od słowa na ekranie i mów kolejne skojarzenia. Gdy utkniesz, weź nowe słowo.',
    seconds: 180,
    prompt: 'word',
  },
  {
    id: 'D3',
    module: 'D',
    title: 'Mówienie z wnętrza',
    short: 'Jedno pytanie o sobie, szczera odpowiedź.',
    how: 'Odpowiedz na głos na pytanie o sobie. Bez układania wypowiedzi wcześniej.',
    seconds: 180,
    prompt: 'self',
  },
  {
    id: 'D5',
    module: 'D',
    title: 'Nagranie bez powtórek',
    short: 'Jedno podejście. Posłuchasz za tydzień.',
    how: 'Opowiedz o temacie i nagraj to raz. Nie nagrywamy ponownie, nawet gdy zdanie wyjdzie niedoskonale.',
    seconds: 180,
    prompt: 'topic',
    record: true,
  },
  {
    id: 'D6',
    module: 'D',
    title: 'Rozwijanie odpowiedzi',
    short: 'Nie jednym zdaniem. Cztery kroki.',
    how: 'Odpowiedz na pytanie „co o tym myślisz?” w czterech krokach.',
    seconds: 180,
    prompt: 'opinion',
    steps: ['Co myślę', 'Dlaczego', 'Przykład', 'Pytanie zwrotne'],
  },
];

export const exerciseById = (id: string) => exercises.find((e) => e.id === id);

export type Path = '14' | '30';

type Phase = { from: number; to: number; theme: string; ids: string[] };

const plans: Record<Path, Phase[]> = {
  '14': [
    { from: 1, to: 2, theme: 'Zaczynanie wypowiedzi', ids: ['A1', 'A2'] },
    { from: 3, to: 4, theme: 'Zaczynanie wypowiedzi', ids: ['A1', 'A2', 'A5'] },
    { from: 5, to: 6, theme: 'Rozwijanie myśli', ids: ['A3', 'A4'] },
    { from: 7, to: 8, theme: 'Rozwijanie myśli', ids: ['B2', 'B3'] },
    { from: 9, to: 11, theme: 'Rozmowy z bliskimi', ids: ['B1', 'C1', 'C2'] },
    { from: 12, to: 14, theme: 'Wyrażanie siebie', ids: ['B4', 'B6', 'B7', 'C3'] },
  ],
  '30': [
    { from: 1, to: 7, theme: 'Odblokowanie', ids: ['D1', 'D2', 'D3'] },
    { from: 8, to: 14, theme: 'Rozwijanie myśli', ids: ['B2', 'B3', 'D6', 'D2'] },
    { from: 15, to: 21, theme: 'Mówienie o sobie', ids: ['D3', 'D5', 'B4', 'B6'] },
    { from: 22, to: 30, theme: 'Przeniesienie do rozmów', ids: ['B1', 'C1', 'C2', 'D6'] },
  ],
};

export const pathInfo: Record<Path, { title: string; days: number; short: string }> = {
  '14': { title: 'Start: 14 dni', days: 14, short: 'Krótkie ćwiczenia zaczynania i rozmowy.' },
  '30': { title: 'Freestyle: 30 dni', days: 30, short: 'Improwizacja, skojarzenia, mówienie o sobie.' },
};

/** Exercises planned for a 1-based plan day; null once the path is finished. */
export function planForDay(path: Path, day: number): { theme: string; ids: string[] } | null {
  const p = plans[path].find((x) => day >= x.from && day <= x.to);
  return p ? { theme: p.theme, ids: p.ids } : null;
}

export const tips = [
  'Liczysz próby, nie błędy.',
  'Pauza jest w porządku. Poprawianie — później.',
  'Gdy czujesz blok: wydech, luźna szczęka, zacznij łagodnie.',
  'Wolne tempo to też dobry trening.',
  'Ocena to jedno zdanie w dzienniku. Nie w trakcie.',
  'Nie wiesz, co powiedzieć? Powiedz właśnie to.',
];
