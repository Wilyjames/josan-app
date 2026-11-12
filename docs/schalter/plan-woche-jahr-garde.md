# Schalter `read_from["plan:woche_jahr_garde"]` — eine Woche mehr als 12 Monate entfernt wird bestätigt

A.u-app1, 12.11.2026 (Zug 34, Entscheidung A ; Untersuchung M2 « dbik » : die Woche 2056 ist aus einem Tippfehler im Jahr entstanden).
Nur Client (`src/legacy/App.jsx`, `addWeek`). Keine Migration, kein Recht, keine Daten werden geändert.
Bank: `src/__tests__/u-app1-wochejahr-1111/woche-jahr-garde.test.js` (ohne den Eingriff 5 rot, mit 8 grün; AUS = heutiges Verhalten).

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"ein"` (**Standard: AUS**) | Wie heute: die Woche wird sofort angelegt (die Grenze 2000–2099 bleibt). |
| `"ein"` | Liegt der Montag mehr als 12 Monate vor oder nach dem heutigen Tag, fragt die App zuerst (Hausbox `frage`, kein Gefahr-Rot) und nennt **Jahr und KW**. « Ja, Woche anlegen » → die Woche wird angelegt und geschrieben; Abbrechen → nichts. Innerhalb von 12 Monaten: keine Frage. |

Die Woche wird **nicht gesperrt** — nur bestätigt. Wer wirklich 2056 planen will, kann es.

## Umlegen

Wie jeder `read_from`-Schalter des Kastens: Schlüssel `plan:woche_jahr_garde` auf `"ein"` setzen (Staging zuerst, dann Prod). Zurück: Schlüssel entfernen oder auf einen anderen Wert setzen.

## Beweis nach dem Umlegen (lokal, Bank)

`npx vitest run src/__tests__/u-app1-wochejahr-1111/` — 8/8 grün.
