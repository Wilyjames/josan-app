# Schalter `controlling:info_standard_1223` — Controlling sagt, was zählt

23.12.2026 · A6-LEITUNG. Client `src/modules/statistik/wirtschaftLage.js`, `zahlenLage.js`, `components/InfoLage.jsx`. Keine Migration, kein Schreiben, kein Betrag anders gerechnet.

- AUS (Standard, kein Eintrag): „Rentabilität je Baustelle“ beginnt wie bisher mit der Liste „Wirtschafts-Alarme“.
- EIN: an ihrer Stelle „Was jetzt zählt“: die Lage in einem Satz, dann höchstens fünf Fälle, eine Ursache je Zeile, das Teuerste zuerst.
  Jeder Fall sagt Was, Seit wann, Warum, Folge, Was tun, Wer, Woher und öffnet seine genaue Liste (Zahl der Zeile = Liste).
  Geschätzt, nicht bestätigt und nicht gelesen stehen als drei verschiedene Wörter da.
- EIN auch in „Monat & Statistik“, „Kosten & Erlöse“ (Eingegangen je Baustelle) und „Kosten-Zuordnung“: dieselbe Form, jede Zahl mit
  ihrem Ganzen („190 von 251“), was fehlt mit seiner Liste. Die Kacheln, die dasselbe ohne Ganzes sagten, treten dafür zurück.
- Rechte: unverändert. Ein Knopf zu einer Seite erscheint nur, wenn das Profil sie öffnen darf; sonst steht da, wer dran ist.
- Glocken, Regeln, Pilotage-Tabelle und Exporte: unverändert.

Ein: `update public.app_config set value = value || '{"controlling:info_standard_1223": "an"}'::jsonb where key = 'read_from';`
Zurück: `update public.app_config set value = value - 'controlling:info_standard_1223' where key = 'read_from';`

Beweis: `npx vitest run src/modules/statistik/__tests__/a6-wirtschaft-lage-1223.test.jsx`
<<<<<<< NOUS

## Dazu: « Wirtschaft » (A6 Los 13, 23.12.2026)
Derselbe Schalter zeigt auf « Wirtschaft » oben eine Karte für die gewählte Baustelle (`src/modules/statistik/baustelleLage.js`):
ein Satz, dann ihre Fälle mit Warum, Wer, Woher und Knopf. Die Blöcke darunter bleiben. AUS: keine Karte.
||||||| BASE
=======

**Ort (Chef, 23.12, 23:05 : « ganz unten »)** : Die Karte liegt ganz unten auf der Seite, nach allem anderen, zu auf einer Zeile; ein Klick öffnet sie. „Wirtschafts-Alarme“ und die Kacheln bleiben stehen; auch die Sätze zu Kosten-Inventar und Kosten-Zuordnung liegen unten. Die übrige Seite ist die von heute (`src/modules/gemeinsam/GanzUnten.jsx`). Das ersetzt, was oben zum Ort steht.
>>>>>>> EUX
