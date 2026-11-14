# Bancs complets du candidat gel 39 (e4e81dda84) — 4 quarts (+ q3 A/B)

| quart | fenêtre | état | fichiers | rouges (fichiers / tests) | neufs (pas rouges en prod) |
|---|---|---|---|---|---|
| 1/4 | PERF | en cours | | | |
| 2/4 | DIAG | en cours | | | |
| 3A | DATENCENTER | en cours | | | |
| 3B | VERLAUF | en cours (≤ 11:20Z) | | | |
| 4/4 | RAPPELS | RENDU 2026-11-14T10:39Z | 2025 | 8 / 14 | 7 fichiers |

## Quart 4/4 (RAPPELS) — rouges
| # | fichier > test | rouge en prod (train-ecrans-5 @86cba9abef) ? | à corriger (M5 B) ? |
|---|---|---|---|
| 1 | css-planung-1111/planung-lesbar (plan@768, quartal@768, bilanz@1440 gf/dunkel) | OUI | non (dette prod) |
| 2 | hygiene-base/c-eventlog-stand-ohne-transition-pglite ⑤ 103≠102 déclencheurs | non | OUI |
| 3–5 | lauf4/befunde-01-auszug-monat-geschlossen ③ (680≠693, 743≠759, 847≠863) | non | OUI |
| 6 | lauf4/kontrollen ① drehbuch 2026-11-26 diffère | non | OUI |
| 7 | lauf4/kontrollen ⑦ « Beschreibung ist Pflicht. » absent unterkunft/repository.js:2455 | non | OUI |
| 8 | m2-t12/t12-etat-cible-pglite : 154 clés au lieu de 155 (garde absente d'ETAT-CIBLE.json) | non | OUI |
| 9 | t36/e1-maplan-gleicher-text (sha) | non | OUI |
| 10 | t36/e1-stammdaten-gleicher-text (sha) | non | OUI |
| 11–14 | t36/e2-stammdaten-gleiches-dom (+2090 octets ; seul : 8 rouges dans le fichier) | non | OUI |
Rejeu isolé sur le gel : les 8 fichiers restent rouges (déterministes). Logs chez RAPPELS.
