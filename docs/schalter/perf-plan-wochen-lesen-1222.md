# `perf:plan_wochen_lesen_1222` — der Wochenplan wird beim Start in einem Durchgang gelesen (clé serveur)

Empfehlung: an (C2-VITESSE-SERVEUR, 22.12 ; ordre COORD2 ; même sortie à l'octet, prouvé au banc)

**Profil** : Kein Bildschirm: schnellere Server-Lesung der Planwochen beim Start (Lage, Planung ; gleiche Antwort, Leistung). Rechte unverändert.

C2-VITESSE-SERVEUR (compte 2), 22.12.2026. Clé serveur `read_from["perf:plan_wochen_lesen_1222"]`, lue par
`public.perf_plan_wochen_lesen_1222_an()`. Seul « an » allume ; toute autre valeur = AUS. Migration
`supabase/migrations/20261222123000_perf_plan_wochen_lesen_1222.sql`, **écrite seulement** (COORD2 la pose en staging,
compare les md5, puis la prod).
Lohn/Projekte : manuell, auf Wunsch des Chefs — la clé ne change ni les droits (plan.select / plan.write) ni le contenu lu.

## Le défaut (performance seulement)
Relevé du démarrage (app.mjs, Chefin, clés de prod, 1280 et 390) : `plan_wochen_lesen` est la seule lecture de la Lage
au-dessus de 150 ms (1er appel ≈ 273–309 ms au banc). EXPLAIN ANALYZE : le CTE `agg` (les blocs d'une semaine agrégés en JSON)
est inliné par Postgres sous un « Nested Loop Left Join » avec les semaines : il est **recalculé pour chaque semaine
demandée**. Le coût croît comme le carré du nombre de semaines (banc : 4 sem. 13 ms, 16 sem. 149 ms, 25 sem. 404 ms).

## Ce que fait la clé
| AUS (défaut) | AN |
|---|---|
| `plan_wochen_lesen` = corps de 20261103170200 (+ la ligne d'aiguillage) | `plan_wochen_lesen_1222` = le même corps + `materialized` sur `agg` (calculé une fois, puis joint) |

Mesure (PGlite, monde de banc : 25 semaines inventées ; Chefin ; médiane de 5) : 16 semaines **149 → 19 ms**, 25 semaines
**404 → 31 ms** (requête seule) ; banc vitest 25 semaines UTC **141 → 14 ms**, Berlin **214 → 12 ms**. Même JSON (md5 égal).
En prod : nicht gemessen (le gain y croît avec le nombre de semaines lues au démarrage).

Allumer : `read_from["perf:plan_wochen_lesen_1222"] = "an"` (après la migration). Retour : « aus » (effet immédiat) ;
inverse SQL `supabase/rollback/20261222123000_perf_plan_wochen_lesen_1222_inverse.sql` (create or replace : droits gardés).

Banc : `src/__tests__/c2-vitesse-serveur-1222/plan-wochen-lesen-1222-pglite.test.js` (12 demandes × 4 comptes × 3 jeux ;
copie directe ; mesure ; pose ×2 / inverse ×2, droits). UTC et Europe/Berlin.
