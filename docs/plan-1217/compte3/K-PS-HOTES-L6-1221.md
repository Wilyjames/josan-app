# K-PS-HOTES L6 Gedächtnis — 21.12.2026 (compte 3)

Accord du Chef 21.12 : l'hôte du lot est inscrit dans V2_HOSTS (`src/modules/v2/zeit/__tests__/zeit.test.js`), entrée exacte, cibles de 7ccafc453d (liste `docs/plan-1217/compte3/LISTE-BLOQUE-HOTES-1221.md`).

## Base
- prod 01fc82defa + `c3/planspiel-pilot-pult-fix-1221` (3abeb1129c) + `c3/planspiel-fiche-vertrag-fix-1221` (a4868db002), fusionnés sans conflit.
- Sans ces deux correctifs, zeit.test.js est rouge sur 01fc82defa (5 treffer : ficheVertrag1221.js ×4, PilotPult.jsx ×1).
- L'arbre de cette base est identique à celui de h59 (07b6967310, `git diff` vide).

## Ce qui change
- `src/modules/v2/zeit/__tests__/zeit.test.js` : une ligne dans V2_HOSTS, avec le commentaire « accord du Chef 21.12 » :
  `"src/modules/planspiel1215/host/gedaechtnisOrtAnsicht1221.jsx": ["ansicht/nutzen/V2Nutzen.jsx", "ansicht/nutzen/schalter.js", "ansicht/zwilling/V2Zwilling.jsx", "ansicht/zwilling/schalter.js", "ansicht/zwilling/steuerungEcht.jsx"],   // accord du Chef 21.12 — K-PS-HOTES L6 Gedächtnis (§1.3, §15.1, §15.2, §18.6), cibles de 7ccafc453d ; fix:l6_ecrans_v2_1221 AUS : aucun import() exécuté…`
- `src/modules/planspiel1215/host/gedaechtnisOrtAnsicht1221.jsx` : rebranchement derrière la NOUVELLE clé `fix:l6_ecrans_v2_1221`, livrée AUS (aucune ligne dans plan.js).
  - AUS : rendu identique à l'octet (« nicht verfügbar »). Aucun `import()` exécuté, rien de la V2 chargé ; les imports de la V2 sont tous des `import()` dynamiques.
  - AN : §1.3, §15.1, §15.2, §18.6 passent de « nicht verfügbar » à l'écran réel. Les clés et lectures propres à chaque écran restent les siennes : clé AUS → la ligne le dit, jamais un chiffre inventé.
- Banc `gedaechtnis-ort-1221.test.jsx` : bancs AUS/AN nouveaux. L'ancienne entrée « aucun import de la V2 », périmée par l'accord du Chef, est remplacée par l'entrée exacte, plus étroite : imports statiques de la V2 = 0, `import()` = exactement les cibles. Aucun test retiré, aucun .skip/.only.


## Bancs (UTC et Europe/Berlin)
- gedaechtnis-ort-1221.test.jsx + zeit.test.js + recette.test.js (R33) + pilot-173-174 : 94/94 verts, dans les deux fuseaux. zeit.test.js : 0 treffer.
- Voisins (planspiel1215, v2/zeit, v2/recette, v2/pilot, v2/ansicht : 5216 tests ; fusion locale des 10 lots K-PS-HOTES contre la base, 5181 tests) : 0 nouveau rouge, UTC et Berlin.
  - Une seule différence : `zugang-c1-planspiel-1219-chromium` « Intérieur · Baustelle » (page.focus, délai 30 s). Lancé seul, il est aussi rouge sur la base.

## Captures 390 (Europe/Berlin, données inventées, aucune requête hors 127.0.0.1)
Harnais : lot-390.mjs, vues-gedaechtnis.mjs (nachher-sprung ; après seulement : nachher-1.3-ergebnis, nachher-18.6-nutzen — leurs sélecteurs n'existent pas sous AUS). « avant » = clé du lot AN et `fix:l6_ecrans_v2_1221` AUS ; « apres » = la même vue, avec `fix:l6_ecrans_v2_1221` AN en plus.
- `docs/plan-1217/compte3/captures-ps-hotes-l6-1221/apres-nachher-1.3-ergebnis.jpg`
- `docs/plan-1217/compte3/captures-ps-hotes-l6-1221/apres-nachher-18.6-nutzen.jpg`
- `docs/plan-1217/compte3/captures-ps-hotes-l6-1221/apres-nachher-sprung.jpg`
- `docs/plan-1217/compte3/captures-ps-hotes-l6-1221/avant-nachher-sprung.jpg`
