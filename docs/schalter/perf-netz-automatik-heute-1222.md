# `perf:netz_automatik_heute_1222` — die Automatik-Übersicht ruft den Stufen-Richter einmal pro Zeile (clé serveur)

Empfehlung: an (C2-VITESSE-SERVEUR, 22.12 ; ordre COORD2 ; même sortie à l'octet, prouvé au banc)

**Profil** : Kein Bildschirm: schnellere Server-Lesung von „Heute automatisch“ im Netz-Cockpit (gleiche Antwort, Leistung). Rechte unverändert.

C2-VITESSE-SERVEUR (compte 2), 22.12.2026. Clé serveur `read_from["perf:netz_automatik_heute_1222"]`, lue par
`public.perf_netz_automatik_heute_1222_an()`. Seul « an » allume ; toute autre valeur = AUS. Migration
`supabase/migrations/20261222121000_perf_netz_automatik_heute_1222.sql`, **écrite seulement** (COORD2 la pose en staging,
compare les md5, puis la prod).
Lohn/Projekte : manuell, auf Wunsch des Chefs — la clé ne change AUCUN niveau ni garde-fou (paie, Projekte, « neu », Einspruch).

## Le défaut (performance seulement)
`netz_automatik_heute` ≈ 371 ms en prod. Sous l'autopilote, elle lit `netz_autopilot_heute` (20261215121500), qui juge le
niveau (`netz_motor_stufe`) de chaque Vorschlag ouvert (≤ 200) et de chaque Ablauf. Les deux jugements sont écrits
`cross join lateral (select public.netz_motor_stufe(…) s) j` : Postgres aplatit cette sous-requête et recopie l'appel partout
où `s` est lu — jusqu'à 6 appels par Vorschlag, 4 par Ablauf (≈ 1–2 ms l'appel au banc).

## Ce que fait la clé
| AUS (défaut) | AN |
|---|---|
| `netz_automatik_heute` = corps de 20261214120100, à l'octet ; lit `netz_autopilot_heute` | lit `netz_autopilot_heute_1222` = le même corps + `offset 0` dans les deux sous-requêtes (un appel par ligne) |

`netz_motor_stufe` est STABLE : la calculer une fois au lieu de six ne change rien. `netz_autopilot_heute` n'est pas touchée.

Mesure (PGlite, monde inventé grossi : 3 000 gestes, 1 376 Vorschläge dont 459 ouverts, 53 Abläufe ; carte de clés de la
prod ; Chefin ; médiane de 5) : `netz_automatik_heute` **603 → 263 ms** (zeit.mjs, 1 505 clés prod) ; banc vitest
UTC 650 → 309 ms, Berlin voir ci-dessous. Même sha256 de sortie. En prod : nicht gemessen.

Allumer : `read_from["perf:netz_automatik_heute_1222"] = "an"` (après la migration). Retour : « aus » (effet immédiat) ;
inverse SQL `supabase/rollback/20261222121000_perf_netz_automatik_heute_1222_inverse.sql`.

Banc : `src/__tests__/c2-vitesse-serveur-1222/netz-automatik-heute-1222-pglite.test.js` (7 cartes de clés × 4 jeux de
données, 5 fenêtres, mesure, pose ×2 / inverse ×2). UTC et Europe/Berlin.
