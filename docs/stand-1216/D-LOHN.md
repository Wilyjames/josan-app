# D-LOHN — Stand bei Abbruch (16.12.2026, Arrêt der Koordination)

Zweig: `reprise/ablaeufe-dissection-5-1216` (die Regeln dieser Sitzung erlauben nur diesen Zweig), Ordner
`docs/ablaeufe-1216/dissection/lohn/`. Kein Code geändert; Lohn gelesen mit Ausnahme der Geschäftsführung.

## Perimeter
- 197 Dateien unter `src/` (lohn*, lohnsaetze*, src/lib/lohn*, src/modules/lohn/**, woche.js, vertretungQuelle.js,
  AbwesenheitenView.jsx, lohnPruefung.js) — 36 095 Zeilen ; 71 Lohn-Migrationen (Name oder `function public.*lohn|vorschuss|monatsabschluss|stundenzettel|abrechnung*`) — 18 049 Zeilen.
- Liste: `lohn/perimetre.txt`, Lose `lohn/lot-01.liste` … `lot-07.liste`. Nicht im Perimeter: `scripts/v10/schirm/proben/**` (Prüfskripte).

## Lose
| Los | Dateien | Zeilen | Registre | Befunde | Abläufe | Regler ohne Wirkung | Schutz | Einstiege | Stand |
|---|---|---|---|---|---|---|---|---|---|
| 01 | 38 | 7842 | bewiesen | ja | 15 | 5 | 9 | 14 | Leser vom Nutzungslimit gestoppt nach dem Schreiben; Belege 229/229 gültig |
| 02 | 36 | 7430 | bewiesen | ja | 18 | 4 | 9 | 5 | fertig, Belege geprüft |
| 03 | 49 | 7478 | bewiesen | ja | 14 | 4 | 9 | 17 | Leser gestoppt nach dem Schreiben; Belege 381/381 gültig |
| 04 | 41 | 7839 | bewiesen | ja | 8 | 3 | 7 | 6 | fertig, Belege geprüft |
| 05 | 40 | 7884 | bewiesen | ja | 19 | 4 | 9 | 8 | Leser gestoppt nach dem Schreiben; Belege 251/251 gültig |
| 06 | 41 | 7351 | bewiesen | ja | 13 | 3 | 17 | 23 | Leser gestoppt nach dem Schreiben; Belege 227/227 gültig |
| 07 | 23 | 8321 | bewiesen | ja | 9 | 4 | 9 | 11 | fertig, Belege geprüft |

Gesamt: `registre-pruefen.mjs` über die 7 Registres → « périmètre : 268 fichiers, 54145 lignes ; registre : 268 fichiers — LECTURE INTÉGRALE PROUVÉE ».
96 Abläufe (vor Zusammenführung, Doppelungen zwischen Losen möglich), 27 Regler ohne Wirkung, 69 Schutz, 84 Einstiege verbunden.

## Nicht begonnen
- Zusammenführung: `lohn/zusammenfuehren.mjs` ist vorbereitet (→ `lohn/DL.json`, `DL.md`, `registre-lecture.json`), nicht gelaufen.
- Verkettung zwischen Losen und mit D5bis, Belegprüfung der Lose 01/03/05/06 Zeile gegen Inhalt (nur „Zeile existiert“ geprüft), Banc `tests/ablaeufe-1216/`.

## Befunde
- Kein Lohn-Code liest eine Autonomiestufe (STUFEN, autopilot_stufen_lesen, zwilling_autonomie_setzen); Stufen 4/5 haben nirgends einen Ausführungsweg. Netz deckelt Lohn auf 1, `netz_steuerung_zurueck` setzt Lohn hart auf 0 (Los 07).
- Ein Niveau 4 ist fest verdrahtet ohne Regler: die AZK-Regel zahlt automatisch, wenn niemand entscheidet (Los 02, `azkMonatsentscheidRegel.js:145`).
- Monatssperren und Lohneinstellungen-Garde lassen Schreibungen ohne JWT/als service_role durch (Los 07): ein Zwilling als `system` wäre nicht gebunden.
- `offeneFaelleLesen` gibt bei unlesbarem Speicher eine leere Liste zurück → die Lohn-Freigabe wird dann nicht von offenen Klärungen blockiert (Los 04, `klaerung.js:186`).
- `monatsabschluss_lohn` und `vorschuss` sind NICHT veraltet: sechs Lose finden Code, der sie trägt (ersetzt), Los 07 „identisch“ über die Netz-Abläufe (`20261207070500_netz_profil_teile.sql:97`, `:104`). Das Urteil „veraltet“ aus D5bis ist damit widerlegt; Los 01 urteilt für vorschuss abweichend „veraltet“ (`lohnAuditFix1208.js:21`) — zu klären.
