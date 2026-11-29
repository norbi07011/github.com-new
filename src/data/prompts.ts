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
  'Dziś zauważyłem, że…', 'Najbardziej lubię, kiedy…', 'Ostatnio dużo myślę o tym, że…',
  'Kiedy byłem mały…', 'Gdybym miał wolny tydzień…', 'Jedna rzecz, która mnie cieszy, to…',
  'Nie rozumiem, dlaczego…', 'Chciałbym się nauczyć…', 'W ludziach cenię…', 'Dobry dzień to taki, w którym…',
];

const opinions = [
  'Praca z domu czy z biura?', 'Czy telefon bardziej pomaga, czy przeszkadza?',
  'Miasto czy wieś?', 'Czy warto wstawać wcześnie?', 'Czy trzeba mówić wszystko, co się myśli?',
  'Co jest ważniejsze: talent czy praca?', 'Czy pieniądze dają spokój?',
  'Czy ludzie mogą się zmienić?', 'Czy lepiej planować, czy działać spontanicznie?',
  'Co sprawia, że rozmowa jest dobra?',
];

const self: Record<Depth, string[]> = {
  light: [
    'Co mnie dziś ucieszyło?', 'Co lubię robić w wolnym czasie?', 'Jaki był mój dzień?',
    'Co mnie ostatnio zaciekawiło?', 'Za co jestem dziś wdzięczny?', 'Co mi dobrze wychodzi?',
  ],
  medium: [
    'Co chciałbym zmienić w swoim tygodniu?', 'Czego ostatnio unikam?',
    'Co jest dla mnie ważne w relacjach?', 'Jak chciałbym żyć za pięć lat?',
    'Co mnie ostatnio zdenerwowało i dlaczego?', 'Z czego jestem dumny?',
  ],
  deep: [
    'Czego się boję?', 'Co mnie ostatnio boli?',
    'Co chciałbym powiedzieć ludziom, a dotąd nie potrafiłem?',
    'Czego naprawdę chcę od życia?', 'Za czym tęsknię?',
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
