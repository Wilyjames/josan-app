# `perf:schluessel_einmal_1222` — zwei Schalter werden einmal je Abfrage gelesen, nicht in jeder Schleife (clé serveur)

Empfehlung: an (C2-VITESSE-SERVEUR, 22.12 ; même réponse à l'octet, prouvé au banc)

**Profil** : Kein Bildschirm: schnellere Server-Lesung der Eskalationsketten und des Netz-Verlaufs (gleiche Antwort, Leistung). Rechte unverändert.

C2-VITESSE-SERVEUR (compte 2), 22.12.2026. Clé serveur `read_from["perf:schluessel_einmal_1222"]`, lue par
`public.perf_schluessel_einmal_1222_an()`. Seul « an » allume ; toute autre valeur = AUS. Migration
`supabase/migrations/20261222125500_perf_schluessel_einmal_1222.sql`, **écrite seulement** (COORD2 la pose en staging, compare les
md5, puis la prod). Dépend de 20261217200400 et de 20261222110000.
Lohn/Projekte : manuell, auf Wunsch des Chefs — la clé ne change AUCUN verdict, AUCUN droit.

## Le défaut (performance seulement)
`read_from` est une carte de plus de 1 500 clés ; lire une seule clé décompresse toute la carte. Deux clés étaient relues dans une boucle :
`perf:netz_wort_memo_1221` (une fois par pas jugé dans `netz_eskalation_lesen`, 252 au banc) et `fix:eine_abwesenheit_1217` (≈ 800 fois
dans `netz_zwilling_verlauf`).

## Ce que fait la clé
| AUS (défaut) | AN |
|---|---|
| l'expression d'hier, à chaque appel | la valeur rangée à la première lecture de l'instruction ; relue dès que la transaction écrit `app_config` |

Mesure (PGlite, monde inventé, clés de prod et P6–P8 AN, Chefin, 16 paires alternées, médianes, journal du moteur réduit) :
| | UTC | Berlin |
|---|---|---|
| `netz_eskalation_lesen` | 208 → 152 ms | 180 → 143 ms |
| `netz_zwilling_verlauf(28)` | 1007 → 905 ms | 768 → 643 ms |

**À la forme de la prod** (relevé COORD2, 22.12 : journal presque vide, 53 Abläufe, 17 fonctions, `read_from` 29,7 Ko), P6 à P9 ensemble,
tout AUS → tout AN, Berlin, médianes de 7 : `netz_zwilling_verlauf(28)` **1 574 → 415 ms** ; `netz_eskalation_lesen` 220 → 147 ms ;
`zwilling_selbststaendigkeit_lesen` 89 → 36 ms ; `zwilling_autonomie_einheitlich` 138 → 60 ms. Mêmes sorties.

En prod : nicht gemessen.

Allumer : `read_from["perf:schluessel_einmal_1222"] = "an"` (après la migration). Retour : « aus » (effet immédiat) ; inverse SQL
`supabase/rollback/20261222125500_perf_schluessel_einmal_1222_inverse.sql` (avant celui de 20261222110000).

Banc : `src/__tests__/c2-vitesse-serveur-1222/schluessel-einmal-1222-pglite.test.js` (100 couples de valeurs, écriture dans la même
instruction, lecture seule, inverse). UTC et Europe/Berlin.
