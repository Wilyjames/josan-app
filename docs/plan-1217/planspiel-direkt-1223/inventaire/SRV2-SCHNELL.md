# SRV2-SCHNELL : tableau des lenteurs

Branche `c4/app-srv-schnell-1223`. Mesures sur PostgreSQL 17.6 local, monde inventé. « FAIT » = corrigé et égal au banc, à poser par COORD2.

| # | Lenteur | Correction | Preuve (ms) | État |
|---|---|---|---|---|
| 1 | La carte des clés est décompressée à chaque clé lue | Migration 620000 | 500 lectures : 79 → 4,5 | FAIT |
| 2 | La décision de lecture refait son plan à chaque ligne | 621000 | `app_state` 20 clés : 24 → 6 | FAIT |
| 3 | `kv_zeilen_lesen` lit tout deux fois | 622000 | 20 clés : 44 à 55 → 19 | FAIT |
| 4 | `zwilling_fakten_melden` écrit fait par fait | 623000 | 150 faits : 264 → 30 | FAIT |
| 5 | Journal et profils du Zwilling refont leur plan | 624000 | Journal, 1 000 lignes : 120 → 14 | FAIT |
| 6 | `plan_wochen_lesen` | Rien à gagner dans le calcul (7 à 25 ms) ; l'attente baisse avec 1 à 5 | sous charge, 95 % : 514 → 280 | FAIT |
| 7 | `netz_zwilling_verlauf` : environ 3 200 verdicts de protection par appel | Le verdict touche la paie : sa logique ne change pas, à accélérer autour. D'abord les vraies tailles | environ 1 150 | MANQUE |
| 8 | `netz_automatik_heute` | | 163 → 145 | MANQUE |
| 9 | `kv_zeilen_lesen` pour les documents | Part de 622000 faite | 202 → 119 | MANQUE |
| 10 | `zwilling_autonomie_lesen` | | 75 → 73 | MANQUE |
| 11 | `kv_tabellen_lesen` pour un Mitarbeiter | | environ 75 | MANQUE |
| 12 | `netz_eskalation_lesen`, `zwilling_regler_lesen` | Part de 1 et 2 faite | 81 → 62 et 62 → 43 | MANQUE |
| 13 | 95 % sous 300 ms pour tous les appels sous charge | | 2 188 → 551 | MANQUE |

**À vérifier, pas encore prouvé :** au banc, un Mitarbeiter semble recevoir `state:dokumente` en entier. Je regarde si c'est le monde inventé ou un vrai droit, puis je le passe à SRV1-FEHLER.
