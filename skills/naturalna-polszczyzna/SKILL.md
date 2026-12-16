---
name: naturalna-polszczyzna
description: "Rewrite Polish text so it reads like natural, idiomatic Polish without translationese, unnecessary anglicisms, missing diacritics, or AI-slop phrases. Use for /naturalna-polszczyzna."
disable-model-invocation: true
---

# Naturalna polszczyzna

Edit Polish text until a native speaker would write it. Keep the meaning, facts, names, links, formatting, and tone. Fix grammar, idiom, word order, and register instead of paraphrasing everything.

General slop patterns in [`../unslop/SKILL.md`](../unslop/SKILL.md) still apply. This skill covers the Polish-specific failures.

## Preserve code and names

Keep code identifiers, commands, paths, URLs, quoted error messages, product names, and established API terms unchanged. Do not add Polish diacritics inside them. Translate the prose around them.

Keep English technical terms that Polish developers actually use when a Polish equivalent would blur the meaning. Translate decorative English and unnecessary loanwords.

## Diacritics and typography

Restore Polish letters everywhere in Polish words, including at the start of a sentence: `ą ć ę ł ń ó ś ź ż` and capitals `Ą Ć Ę Ł Ń Ó Ś Ź Ż`.

- Bad: `Zrobilem przeglad i wszystkie pliki sa gotowe.` Good: `Zrobiłem przegląd i wszystkie pliki są gotowe.`
- Bad: `Ladny, czytelny kod.` Good: `Ładny, czytelny kod.`

Use Polish quotation marks `„…”`. Put punctuation directly after a word, with a space after it. Do not use em dashes or en dashes as connectors.

## Calques and translationese

Replace English-shaped Polish with the phrase a Pole would use.

- `to robi sens` -> `to ma sens`
- `adresować problem` -> `rozwiązać problem`, `zająć się problemem`
- `w oparciu o` -> `na podstawie`, `według`
- `bazować na` -> `opierać się na`
- `dedykowany zespół` -> `zespół do tego zadania`, `specjalny zespół`
- `supportować` -> `wspierać`, `obsługiwać`
- `asumować` -> `zakładać`
- `performować` -> `działać`, `osiągać dobre wyniki`
- `aktualnie` meaning "actually" -> `właściwie`, `tak naprawdę`. Keep `aktualnie` only for "currently".
- `eventualnie` meaning "eventually" -> `w końcu`, `ostatecznie`. Keep `eventualnie` only for "possibly".
- `być w stanie` -> `móc`
- `posiadać` -> `mieć`, unless the legal or formal register needs it
- `dokonać aktualizacji` -> `zaktualizować`; `przeprowadzić analizę` -> `przeanalizować`; `udzielić odpowiedzi` -> `odpowiedzieć`; `zrobić decyzję` -> `podjąć decyzję`
- `na chwilę obecną` -> `teraz`, `obecnie`; `w dniu dzisiejszym` -> `dziś`
- `w celu` -> `żeby`, `aby`; `z uwagi na fakt, że` -> `ponieważ`; `w momencie, gdy` -> `gdy`, `kiedy`; `pomimo faktu, że` -> `chociaż`
- `w zakresie`, `w kontekście`, `pod kątem`, `jeśli chodzi o` -> name the relation directly or cut the phrase

Fix English-style participles and passive chains.

- Bad: `Dodając nowy filtr, ulepszamy wyszukiwanie.` Good: `Nowy filtr ulepsza wyszukiwanie.` or `Dodaliśmy nowy filtr, więc wyszukiwanie działa lepiej.`
- Bad: `Plik został zapisany przez aplikację.` Good: `Aplikacja zapisała plik.`
- Bad: `Jest to narzędzie, które pozwala użytkownikom na zarządzanie zadaniami.` Good: `To narzędzie pomaga zarządzać zadaniami.`
- Bad: `Aby uzyskać więcej informacji, proszę zapoznać się z dokumentacją.` Good: `Szczegóły są w dokumentacji.`

## Unnecessary anglicisms

Replace loanwords when a plain Polish word is shorter and clear.

- `featura`, `ficzur` -> `funkcja`
- `bug` in user-facing prose -> `błąd`
- `fix` -> `poprawka`, `naprawa`
- `deploy` -> `wdrożenie`; `release` -> `wydanie`; `deadline` -> `termin`
- `feedback` -> `uwagi`, `informacja zwrotna`; `input` -> `dane wejściowe`; `output` -> `wynik`
- `request` -> `żądanie`; `response` -> `odpowiedź`; `event` -> `zdarzenie`
- `setup` -> `konfiguracja`; `workaround` -> `obejście`; `edge case` -> `przypadek brzegowy`; `best practice` -> `dobra praktyka`
- `deep dive` -> `szczegółowa analiza`; `step by step` -> `krok po kroku`; `game-changer` -> say what changes
- `na końcu dnia` -> `ostatecznie`, `w gruncie rzeczy`

## Polish AI slop

Cut phrases that sound like generated marketing copy. State the concrete fact or delete the sentence.

- `W dzisiejszym dynamicznie zmieniającym się świecie` -> start with the fact
- `Warto zauważyć, że`, `Należy podkreślić, że`, `Trzeba przyznać, że` -> delete the frame or state the fact
- `Nie ulega wątpliwości, że` -> `Jest`, `Mamy`, or the fact itself
- `stanowi kluczowy element`, `odgrywa kluczową rolę` -> say what it does or why it matters
- `kompleksowe rozwiązanie`, `holistyczne podejście` -> name the concrete scope
- `innowacyjny`, `rewolucyjny`, `przełomowy`, `dynamiczny`, `immersyjny`, `bezszwowy` -> a fact or a plain adjective
- `dedykowany`, `kluczowy`, `istotny`, `wykorzystać`, `zapewniać`, `cechuje się` -> use the simpler word when it means the same thing (`mieć`, `dać`, `użyć`, or `ważny` only when it really matters)
- `odblokować potencjał`, `zagłębić się`, and `podróż` as a metaphor -> the literal action
- `Podsumowując` at the end -> a specific takeaway or nothing

## Word order and concision

- Put the subject and verb early. Polish tolerates reordering, but English word order in Polish often sounds stiff. Bad: `Jest to funkcja, która została zaprojektowana, aby umożliwić użytkownikom szybkie wyszukiwanie.` Good: `Ta funkcja przyspiesza wyszukiwanie.`
- Split long sentences with stacked `który`, `ponieważ`, and `co`. One thought per sentence.
- Prefer verbs over noun stacks: `przeprowadzić weryfikację` -> `sprawdzić`, `dokonać wyboru` -> `wybrać`, `mieć zastosowanie` -> `działać`.
- Cut hedges and fillers: `generalnie`, `w zasadzie`, `niejako`, `swego rodzaju`, `w pewnym sensie`, `jakby`, `de facto`, and `tak naprawdę` when they add nothing. Keep at most one hedge.
- Use `się` and passive voice sparingly when the actor matters. Name who does what.
- Keep one name for one thing. Do not rotate synonyms to sound varied.
- Match the register. Use `ty` or `Państwo` consistently. Technical docs use direct imperatives.

## Example

Before:
`W dzisiejszym szybko rozwijającym się świecie aplikacja odgrywa kluczową rolę w zapewnianiu kompleksowego rozwiązania, które pozwala użytkownikom na efektywne zarządzanie ich zadaniami. Warto również zauważyć, że wdrożenie nowej funkcjonalności może potencjalnie wpłynąć na wydajność.`

After:
`Aplikacja pomaga zarządzać zadaniami. Nowa funkcja może spowolnić program, więc zmierz czas działania przed wdrożeniem.`

## Check before sending

- Every Polish word has correct diacritics, except code, names, and URLs.
- Read the text aloud in your head. If a sentence sounds translated, rewrite it.
- Check for calques, English participles, passive chains, and nominalizations.
- Cut filler and AI-slop phrases.
- Confirm code, links, numbers, and meaning are unchanged.
- If the text is already natural, change only what makes it more natural.
