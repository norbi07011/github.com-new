# Aplikacja AI — osobisty trener rozwoju i komunikacji

Specyfikacja wstępna. Kod jeszcze nie istnieje.

## Cel

Aplikacja prowadzi użytkownika przez program z kompendium: podaje ćwiczenie na dziś, pozwala je wykonać (także głosem), zapisuje wynik i pokazuje postęp w czasie.

## Zasady bezpieczeństwa

Obowiązują we wszystkich modułach i mają pierwszeństwo przed funkcjami.

1. Aplikacja nie diagnozuje użytkownika ani osób, o których opowiada.
2. Nie przypisuje zaburzeń na podstawie opisanych zachowań i nie twierdzi, że zna czyjeś myśli.
3. Nie przedstawia się jako terapeuta i nie obiecuje leczenia.
4. Przy sygnałach kryzysu (myśli samobójcze, samouszkodzenia, przemoc) przerywa ćwiczenie, odpowiada spokojnie i podaje kontakty pomocowe właściwe dla kraju użytkownika.
5. Przy każdej metodzie pokazuje źródło, siłę dowodów i ograniczenia.
6. Nie uczy technik manipulacji; wpływ społeczny omawia od strony rozpoznawania i obrony.
7. Zapisy z dziennika są danymi szczególnie wrażliwymi: przechowywane lokalnie lub szyfrowane, z możliwością usunięcia w każdej chwili, bez wykorzystywania do innych celów.

## Moduły

| Moduł | Co robi | Źródło treści | Wersja |
| --- | --- | --- | --- |
| Profil rozwoju | Użytkownik wybiera obszary pracy i dzienny czas | — | 1 |
| Trener komunikacji | Ćwiczenia A–C: losuje temat, mierzy czas, przyjmuje ocenę napięcia przed i po | Kompendium 01 | 1 |
| Dziennik postępów | Wpis dzienny, przegląd tygodniowy, wykres napięcia i liczby prób | Program / dziennik | 1 |
| Biblioteka wiedzy | Rozdziały kompendium i lista źródeł z notatkami | Kompendium, biblioteka | 1 |
| Laboratorium emocji | Nazywanie emocji z listy o rosnącej precyzji; oddzielanie emocji od interpretacji | Kompendium 02 | 2 |
| Trener samoświadomości | Dziennik ABC, zapis myśli, wyszukiwanie powtarzających się wzorców | Kompendium 02, 04 | 2 |
| Ścieżki nauki | Plan 14 i 90 dni z kryteriami zaliczenia faz | Program | 2 |
| Trener empatii | Krótkie scenki: użytkownik zapisuje obserwację, hipotezy i pytanie sprawdzające | Kompendium 03 | 3 |
| Symulator rozmów | Rozmowa z postacią w zadanej sytuacji; po rozmowie informacja zwrotna o słuchaniu, parafrazie i pytaniach | Kompendium 01, 05 | 3 |
| Moduł naukowy | Do każdego ćwiczenia: skąd pochodzi, jak mocne są dowody, czego nie wiadomo | Całe kompendium | 3 |

## Zakres pierwszej wersji

Cztery moduły oznaczone „1”: profil, trener komunikacji, dziennik i biblioteka. To wystarcza, by przejść plan 14 dni wyłącznie w aplikacji.

Kryterium ukończenia wersji 1: użytkownik może przez 14 kolejnych dni otrzymać ćwiczenie, wykonać je, zapisać napięcie przed i po, a na końcu zobaczyć zestawienie, które ćwiczenia obniżały napięcie.

## Symulator rozmów — uwagi projektowe

- Postaci opisujemy przez sytuację i nastrój („współpracownik po trudnym dniu”), a nie przez etykiety kliniczne.
- Informacja zwrotna dotyczy zachowań użytkownika (czy zapytał, czy sparafrazował), a nie oceny jego osoby.
- Symulacja jest próbą, a nie zamiennikiem rozmów z ludźmi; aplikacja zachęca do przeniesienia ćwiczenia do prawdziwej rozmowy.

## Decyzje do podjęcia przed rozpoczęciem kodu

| Decyzja | Opcje | Co od niej zależy |
| --- | --- | --- |
| Platforma | Aplikacja webowa / mobilna / lokalna na komputerze | Sposób nagrywania głosu i przechowywania danych |
| Model AI | Model w chmurze przez API / model uruchamiany lokalnie | Prywatność dziennika, koszt, jakość rozmów |
| Przechowywanie danych | Tylko na urządzeniu / konto z synchronizacją | Wymogi RODO, kopie zapasowe |
| Język | Polski / polski i angielski / dodatkowo niderlandzki | Zakres tłumaczeń treści kompendium |
| Odbiorca | Tylko autor / mała grupa testowa / publicznie | Poziom zabezpieczeń i moderacji |

Nazwa repozytorium (`ai-assistant-local`) sugeruje wariant lokalny, który jest najprostszy pod względem prywatności. Wymaga to potwierdzenia.
