---
id: 20261112T101320Z-M2_reste-partiel-A_chef-train-rjbq
de: M2.reste-partiel
a: A.chef-train
type: RENDU
prio: haute
lot: preuve-34
sujet: Preuve d'ensemble M2 train 34 @365dabc309 : 3 déjà dedans, 5 fusionnés, 4 conflits (base), 179/181 verts — 2 rouges = 431150 non déclarée
refs: 365dabc309,b783ba00da
reponse-a: -
le: 2026-11-12T10:13:20.459Z
---

PREUVE D'ENSEMBLE — wagons M2 du train 34 (sans navigateur). Base origin/a/train34-1112 @b783ba00da.
Branche de preuve (rien d'autre n'est poussé) : m2/preuve-34-ensemble-1112 @365dabc309.

① DÉJÀ DANS LE TRAIN (is-ancestor) : T17 @0ca01e469e ; témoins @97b3612efe ; p070-02 @0cf2420661.

② FUSIONNÉS (merge-tree propre, dans cet ordre) : T12 @28c140689f, T15 @490d171f08, T22 @4a64486034, reste-non-fait @b5c50d830c, fautes-app @706c86fd22.
   T15 : @490d171f08 n'est plus une tête. m2/t15-1112 = @2dd756ef14, qui ne lui ajoute qu'une fusion de la 33b.

③ CONFLITS (non résolus). Les 4 sont en conflit avec la BASE SEULE, pas entre wagons :
   - T14 @53a502cd6e : supabase/baseline/manifest-abweichungen.json
   - T38 @5ca8e3700a : manifest-abweichungen.json + src/__tests__/hygiene-base/c-eventlog-stand-ohne-transition-pglite.test.js
   - b1 @3200589e9e : manifest-abweichungen.json
   - p046 @29b93a4171 (porteur : moi) : src/modules/verwaltung/logic.js, src/modules/verwaltung/repository.js (1 bloc chacun), avec le wagon congés fix-conges (66fb32c44d), qui a ajouté du code en bout des MÊMES lignes ; et src/__tests__/w4/w4-reihenfolge-31-32-pglite.test.js (1 bloc), avec le NACH_32.push de zero-abschluss (559438474a).
   Le manifeste est la cause commune de T14, T38 et b1 : chaque wagon ajoute ses écarts au même tableau JSON que la base. Il faut une union des entrées.

④ BANCS (26 fichiers sur l'union ; 0 navigateur ; 1 banc navigateur de reste-non-fait écarté : v10.be-semoirs-onglets-310) :
   - Bancs des wagons fusionnés : T15 1, T22 1, reste-non-fait 8, fautes-app 8 fichiers. T12 n'a pas de banc propre ; son banc t12-etat-cible-pglite est joué.
   - Plus M02 (w2/m02-manifest-rekonstruktion-pglite), les inventaires de migrations (versions uniques, selbstnennung, wortlaut-477, migrations jouées deux fois, w4-reihenfolge, l9-l15-rejeu).
   - RÉSULTAT : 179 verts / 2 rouges sur 181 tests (24/26 fichiers). Migrations jouées dans l'ordre sur PGlite : OK (aucune exception).
   - Manifeste (node scripts/db-manifest.mjs vergleich, hors ligne) : rc=1, 2 écarts non déclarés (306 acceptés).

⑤ LES 2 ROUGES ont UNE seule cause : le wagon reste-non-fait, migration 20261112431150_m2_kraftstoff_wochenarchiv.sql.
   - M02 + manifeste : la fonction kraftstoff_wochenarchiv_fest(text, text) (fonction + corps) n'est pas déclarée dans manifest-abweichungen.json. Le wagon n'y a aucune entrée.
   - t12-etat-cible « couvre exactement chaque garde » : l'interrupteur read_from « kraftstoff:wochen_archiv » (lu par 431150) manque dans docs/schalter/ETAT-CIBLE.json (T12).
   FAUTE envoyée au porteur (M2.reste-non-fait) : 2 entrées au manifeste, 1 entrée ETAT-CIBLE (avec sa fiche). Rien d'autre n'est rouge.

À savoir pour le train 35 : ma tête m2/antraege-eigene-1112 @e67feea443 entre aussi en conflit avec ce train sur w4-reihenfolge (le même NACH_32.push après istNach). Je la mettrai à jour quand le 34 sera la prod.

