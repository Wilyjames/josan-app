# stat-kosten (B.stat) — LAUF 4

Base : a1f95e4a4 (prod train 22). Branche : coord/stat-kosten. Points : ST-01..05 (C.aud-stat), R2 (C.aud-remontee).

| Point | Fichier | Banc | Mutants |
|---|---|---|---|
| ST-05 | statistik/firmenkosten.js (début du fixe = eintritt) | audit-st-05 | 3/3 tués |
| ST-02 | statistik/logic.js basisWert erloes ≥ 0 | audit-st-02 + st02b | 3/3 |
| ST-04 | statistik/logic.js branche Leistungszeitraum → clé wirkungFuer | audit-st-04 | 3/3 |
| ST-03 | statistik/logic.js anteilsFenster : mois ∩ von/bis | audit-st-03 | 3/3 |
| ST-01 | statistik/sammler.js parts égales entre ziele (Anfrage, Belegdifferenz, Rückzahlung, Postfach) | audit-st-01 | 3/3 |
| R2 | lib/geld.js (befund.istFuer + lohnZaehlt), statistik/lohnPforte.js, StatistikBereich, firmenkosten, useFirmenErgebnisse | lib/__tests__/r2b-buildgeld-folgt-zeitbefund | 4/4 |

## État
- 2026-11-06 : livré, bancs verts, 19/19 mutants tués. En attente relecture C.aud-stat / C.aud-remontee.
