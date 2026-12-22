# `perf:autopilot_heute_1221` — der Autopilot des Tages rechnet jede Stufe einmal (clé serveur)

Empfehlung: an (C2-VITESSE P6, 22.12 ; même résultat à l'octet, prouvé au banc sur 8 cartes de clés)

**Profil** : Kein Bildschirm: schnellere Server-Lesung „Was der Netz heute allein getan hat“ (Cockpit, Geschäftsführung). Rechte unverändert.

C2-VITESSE (compte 2), 22.12.2026. Clé serveur `read_from["perf:autopilot_heute_1221"]`, lue par `public.perf_autopilot_heute_1221_an()`.
Seul « an » allume ; toute autre valeur = AUS. Migration `supabase/migrations/20261222120000_perf_autopilot_heute_1221.sql`,
**écrite seulement** (COORD2 la pose en staging, compare les md5, puis la prod).
Lohn/Projekte : manuell, auf Wunsch des Chefs — la clé ne change AUCUN niveau ni aucun motif (« lohn », « projekte » compris).

## Le défaut (performance seulement)
`netz_automatik_heute` ≈ 371 ms en prod. Au banc (PGlite, catalogue tiré du code, 459 propositions ouvertes, clés de prod) :
≈ 330 ms, dont ≈ 315 dans `netz_autopilot_heute`. Ses deux listes (« mensch » : les propositions qui attendent un humain ;
« menschlich » : les Abläufe dont les gestes restent humains) appellent `netz_motor_stufe(…)` dans
`cross join lateral (select netz_motor_stufe(…) s) j`. Postgres APLATIT cette sous-requête : l'appel est recopié à chaque
emploi de `s` (5 dans la 1re liste, 4 dans la 2e), et le même niveau est recalculé jusqu'à 5 fois par ligne.

## Pourquoi c'est sûr
Le correctif ajoute `offset 0` dans ces deux sous-requêtes latérales (barrière d'optimisation : la sous-requête est calculée
une fois par ligne, puis lue). Même requête, mêmes lignes, même ordre. `netz_motor_stufe` est STABLE : dans une même
instruction, l'appeler une fois au lieu de cinq rend la même valeur. Rien d'autre ne change dans la fonction.

## Ce que fait la clé
| AUS (défaut) | AN |
|---|---|
| le corps de 20261215121500, à l'octet (branche else) | le même corps, avec `offset 0` aux deux endroits ; même résultat, à l'octet |

Mesure (PGlite, monde inventé grossi, clés de prod AN, Chefin, médiane de 7) : `netz_automatik_heute` **329 → 174 ms**
(même empreinte du résultat). En prod : nicht gemessen.

Allumer : `read_from["perf:autopilot_heute_1221"] = "an"` (après la migration). Retour : « aus » (effet immédiat) ; inverse SQL
`supabase/rollback/20261222120000_perf_autopilot_heute_1221_inverse.sql` (corps de 20261215121500, garde retirée).

**Rückweg** : clé « aus » : app identique (le corps d'hier à l'octet). Ce qui reste en base : la fonction de garde, jusqu'à l'inverse ; aucune donnée, aucune table.
Valeurs par défaut : aucune valeur à poser (seule la valeur « an » compte, source : la migration).

Banc : `src/__tests__/c2-vitesse-1221/autopilot-heute-1221-pglite.test.js` (8 cartes de clés, propositions « starten » et
« schliessen », netz_automatik_heute et netz_autopilot_heute, temps, inverse). UTC et Europe/Berlin.
