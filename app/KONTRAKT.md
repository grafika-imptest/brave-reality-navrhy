# Designový kontrakt – BRAVE Reality agent (návrh UI s maskotem)

**Pro koho:** makléři a manažeři realitní kanceláře, každodenní pracovní nástroj, často otevřený celý den.
**Hlavní úkol:** vidět, co dnes potřebuje pozornost, a jedním krokem na to reagovat.
**Výchozí podoba kategorie:** generický SaaS dashboard (čtyři statistické dlaždice, grafy, AI schovaná za ikonou jiskry).
**Předvídatelný opak:** chat-first aplikace, kde se všechno dělá konverzací.
**Co dělá tenhle produkt a ani jeden z nich to neukazuje:** agent *sám nic neprovede*. Projde zakázky a poptávky, přinese návrh i s důvodem a čeká na rozhodnutí člověka. Proto má maskot (strážce) vlastní frontu návrhů přímo na obrazovkách, kde se práce děje, a každý návrh má tlačítka Přijmout / Upravit / Zamítnout.

**Srovnávací reference (UIZZE):**
- Intercom – inbox s Copilotem (návrh odpovědi se zdroji a tlačítkem k odeslání): https://uizze.com/packs/1cd03ad8-f14d-4289-a454-a30204887f2c
- Selfship – přehled stavu agenta: https://uizze.com/packs/4a6226d2-4317-4ffa-9b27-19ed7d2bca56

## Tokeny
- **Akcent (jediný odstín):** indigo BRAVE Reality. #5C6EE2 = aktivní stav, ikony, zvýraznění. #404EA7 = výplň primárních tlačítek (bílý text 7,1 : 1). #2C314E = inkoust (text, nadpisy).
- **Šedé:** jedna studená řada odvozená od #2C314E (pozadí #F4F5F9, linky #E2E4EE, sekundární text #5E6380).
- **Sémantické barvy:** jen pro stavy (po termínu, horká poptávka, hotovo), nikdy pro dekoraci.
- **Písmo:** Space Grotesk 400/500/700, velikosti 12/14/16/20/24/32/40, bez italiky, letter-spacing 0.
- **Rohy:** 4 = štítky, vstupy, čipy; 8 = tlačítka, řádky, karty; 12 = panely a dialogy; 9999 = avatary a stavové tečky. Nic jiného.
- **Mezery:** mřížka 8 px (4 px uvnitř malých prvků).
- **Ikony:** Neat Icons Free, styl sharp-stroke 1,5 px (ostré rohy ladí s logem BRAVE).
- **Žádné:** přechody, sklo, jiskry, emoji, stíny kromě dialogů.

## Maskot
Pózy: `ceka` (prázdný stav, klid), `nese` (přináší návrh), `strez` (upozornění / průvodce), `hotovo` (vše vyřízeno), `ikona` (avatar 24–40 px).
Verze 1 = dobrman, verze 2 = rytíř. Pracovní jméno **Braver** (BRAVE + R), zatím neschválené.

## Stavy
Každý datový blok má stav data / načítání (skeleton ve tvaru obsahu) / prázdno (s maskotem a dalším krokem) / chyba (konkrétní, s „Zkusit znovu“). V ukázce je přepíná lišta vlevo dole.
