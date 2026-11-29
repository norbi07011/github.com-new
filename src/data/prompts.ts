import type { PromptKind } from './exercises';

export type Depth = 'light' | 'medium' | 'deep';

export const depthNames: Record<Depth, string> = {
  light: 'Lekkie',
  medium: 'Średnie',
  deep: 'Głębokie',
};

const topics = [
  'Poranna kawa', 'Deszcz', 'Pociąg', 'Moje miasto', 'Ulubione jedzenie', 'Weekend',
  'Praca', 'Sąsiedzi', 'Telefon', 'Muzyka, której słucham', 'Wakacje', 'Zima',
  'Sport', 'Gotowanie', 'Pieniądze', 'Sen', 'Dom rodzinny', 'Przyjaźń',
  'Samochody', 'Zakupy', 'Internet', 'Las', 'Morze', 'Szkoła',
];

const words = [
  'dom', 'czas', 'droga', 'okno', 'ręka', 'ogień', 'woda', 'klucz', 'most', 'cisza',
  'światło', 'głos', 'kamień', 'wiatr', 'stół', 'zegar', 'chleb', 'noc', 'lustro', 'drzwi',
  'życie', 'siła', 'spokój', 'ruch', 'słowo', 'serce', 'góra', 'miasto', 'pamięć', 'śmiech',
];

const openers = [
  'Dziś zwróciło moją uwagę, że…', 'Najbardziej lubię, kiedy…', 'Ostatnio dużo myślę o tym, że…',
  'W dzieciństwie…', 'Gdyby trafił mi się wolny tydzień…', 'Jedna rzecz, która mnie cieszy, to…',
  'Nie rozumiem, dlaczego…', 'Chcę się nauczyć…', 'W ludziach cenię…',
  'Dobry dzień to taki, w którym…', 'Zaskoczyło mnie, że…', 'Lubię miejsca, w których…',
];

const opinions = [
  'Praca z domu czy z biura?', 'Czy telefon bardziej pomaga, czy przeszkadza?',
  'Miasto czy wieś?', 'Czy warto wstawać wcześnie?', 'Czy trzeba mówić wszystko, co się myśli?',
  'Co jest ważniejsze: talent czy praca?', 'Czy pieniądze dają spokój?',
  'Czy ludzie mogą się zmienić?', 'Czy lepiej planować, czy działać spontanicznie?',
  'Co sprawia, że rozmowa jest dobra?', 'Czy warto mówić o swoich uczuciach?',
  'Po czym poznać dobrego przyjaciela?',
];

// Questions about oneself, from easy to personal. Written so that anyone can
// answer them, whatever their gender or situation.
const self: Record<Depth, string[]> = {
  light: [
    'Co mnie dziś ucieszyło?', 'Co lubię robić w wolnym czasie?', 'Jak minął mi dzień?',
    'Co mnie ostatnio zaciekawiło?', 'Za co dziś dziękuję?', 'Co mi dobrze wychodzi?',
    'Jakie miejsce lubię i dlaczego?', 'Przy kim czuję się swobodnie?',
    'Co mnie ostatnio rozśmieszyło?', 'Jaki smak albo zapach kojarzy mi się z domem?',
  ],
  medium: [
    'Co chcę zmienić w swoim tygodniu?', 'Czego ostatnio unikam?',
    'Co jest dla mnie ważne w relacjach?', 'Jak chcę żyć za pięć lat?',
    'Co mnie ostatnio zdenerwowało i dlaczego?', 'Co uważam za swój sukces?',
    'Kiedy ostatnio było mi naprawdę dobrze?', 'Czego potrzebuję od bliskich?',
    'W jakich sytuacjach trudno mi się odezwać?', 'Co pomaga mi się uspokoić?',
  ],
  deep: [
    'Czego się boję?', 'Co mnie ostatnio boli?',
    'Co chcę powiedzieć ludziom, a dotąd się nie udawało?',
    'Czego naprawdę chcę od życia?', 'Za czym tęsknię?',
    'Co chcę sobie wybaczyć?', 'Kim chcę być dla innych?',
  ],
};

const pick = (list: string[], not?: string) => {
  const pool = list.length > 1 ? list.filter((x) => x !== not) : list;
  return pool[Math.floor(Math.random() * pool.length)];
};

/** A random prompt of the given kind, different from the previous one. */
export function nextPrompt(kind: PromptKind, depth: Depth, previous?: string): string {
  switch (kind) {
    case 'topic':
      return pick(topics, previous);
    case 'word':
      return pick(words, previous);
    case 'opener':
      return pick(openers, previous);
    case 'opinion':
      return pick(opinions, previous);
    case 'self':
      return pick(self[depth], previous);
  }
}

export const promptLabels: Record<PromptKind, { title: string; next: string }> = {
  topic: { title: 'Temat', next: 'Inny temat' },
  word: { title: 'Słowo', next: 'Nowe słowo' },
  opener: { title: 'Zacznij od', next: 'Następny początek' },
  opinion: { title: 'Co o tym myślisz?', next: 'Inne pytanie' },
  self: { title: 'Pytanie', next: 'Inne pytanie' },
};
