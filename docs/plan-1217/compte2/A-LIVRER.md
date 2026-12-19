# A-LIVRER — branches c2 à livrer (C2-CLASSER-BRANCHES, lot I116, 19.12.2026)

Source : verdicts « LIVRER » de `docs/plan-1217/LIVRAISON-COMPLETE.md` §A (colonne « par » = C2 I116). Tête n de référence :
`reprise/pose-1218-n-essai` @436faa2846 (contient l'essai f07082ce10). Prod : cff1236f3d.
Méthode : commits propres = `rev-list <branche> ^f07082ce10 ^cff1236f3d ^n` moins ceux des autres branches c2 non descendantes ;
état = `git apply --cached --check` du net de ces commits (fichiers src/supabase hors bancs) sur un index jetable de n.
Paie : aucun fichier de paie dans ces commits (vérifié par chemin, sans les ouvrir).

## 1. Le préalable : `reprise/c2-integration-1219` @16d58517dd

- À fusionner en premier (dn-00 de POSE-N-DELTA-C2 ; conflits résolus comme ce document). Le code de ~45 lots c2 manque à n
  (`zwilling/graph.js`, `inverse/reelWelt.js`, `kanal/zweiTabs.js`, `auditreste/reste.js`, `pilot/branche.js`, `ziel/abwaegungRang.js`,
  `personal/suchenSchnell.js`, `szenario/kreuzRichter.js`… : absents de n).
- Branches contenues (ancêtres d'integration, verdict « LIVRER via c2-integration ») : c2-signalplan-cles-1219, c2-paie-jsx-1219, c2-bancs-paie-coupe-1219, c2-reprise-profil-double-1219, c2-einmal-pur-1219, c2-garde-hotes-1219, c2-preuves-lignes-1219, c2-solveur-reprise-1219, c2-mutation-bancs-1219, c2-maquette-1219, c2-ecran-choix-1219, c2-rouges-base-1219, c2-audit-revue-1219, c2-banc-croise-1219, c2-relecture-sql-c2-1219, c2-zyklus-pur-1219, c2-403-c2-1219, c2-relecture-c2-ecrans-1219, c2-relecture-c2-ecrans-ba1-1219, c2-audit-10-4-1219, c2-sicht-ma-c2-1219, c2-relecture-c2-moteurs-1219, c2-fristen-fragil-1219, c2-zwei-tabs-c2-1219, c2-montages-1219, c2-abwaegung-rang-1219, c2-bestaetigung-verantwortlich-1219, c2-ziel-haus-1219, c2-pilot-branche-1219, c2-zwilling-graphe-1219, c2-inverse-reel-1219, c2-audit-reste-1219, c2-paie-garde-1219, c2-langue-1219, c2-zwilling-reel-1219, c2-solveur-schnell-1219, c2-solveur-1219, c2-perf-1219.
- Commits propres d'integration (3) : 16d58517dd 99b794fd2d dfdbaf8962 — outil `scripts/c2-integration/final.mjs` et INTEGRATION-FINAL.md.
- À joindre : `c2-relecture-sql-c2-1219` c7795625ac (rollback 20261219503600, 3 lignes, s'applique sur n).
- `c2-perf-1219` b233e7a9f3 est un WIP (« non livré ») : son code passe par c2-solveur / c2-solveur-schnell, dans integration.

## 2. Correctifs seuls (s'appliquent sur n sans integration)

| branche | commits à prendre | fichiers src/supabase | état sur n | dépendances |
|---|---|---|---|---|
| c2-zugang-cle-n-1219 | c269a4e2a3 | `src/__tests__/c2-langsam-1219/langsam-daumen-1219-chromium.test.js` `src/modules/v2/ansicht/Teile.jsx` `src/modules/v2/ansicht/__tests__/c2-zugang-1219-chromium.test.jsx` `src/modules/v2/ansicht/__tests__/zugang-1219.test.jsx` `src/modules/v2/ansicht/lage/V2LageVoll.jsx` `src/modules/v2/ansicht/lage/stil.js` `src/modules/v2/ansicht/stil.js` `src/modules/v2/ansicht/zugang.js` `src/modules/v2/pilot/plan.js` `src/modules/zwillingRegler/leitstand/fichenIndex.json` `src/modules/zwillingRegler/messung/schalterManifest.json`  | conflit (sur la tête du jour : à rebaser ; base de la branche = n) | remplace c2-stil-cle 7a572aadc0 |
| c2-rouges-poses-pures-1219 | 2d4293adfa (+ 9f81ae4244 : liste des compléments d'App.jsx, docs) | `src/hooks/useC2Quellen.js`  | s'applique | patchs rpp-01…04 de l'INDEX |
| c2-rouges-essai-2-1219 | e13d190143 seul | `src/modules/v2/__tests__/_reinheitJsx.js` `src/modules/v2/ansicht/__tests__/c2-recette-an-1219-chromium.test.jsx` `src/modules/v2/architektur/__tests__/architektur-16-1-2.test.js` `src/modules/v2/kanal/__tests__/einmal-1219.test.js` `src/modules/v2/ziel/__tests__/voreinstellung-suche-1219.test.js` `src/modules/v2/ziel/voreinstellung.js`  | s'applique | aucune |
| c2-appelants-a-1219 | 9534a7b60c | `src/modules/v2/dossier/__tests__/rahmen-leser-a5-1219.test.js` `src/modules/v2/gedaechtnis/rahmenLeser.js`  | s'applique (fichier neuf) | patch aa-01 (anschluss/assistent.js, compte 1) |
| c2-403-relance-n2-1219 | 258c99bea4 seul | `src/modules/v2/gedaechtnis/__tests__/lektion-libelle-1219.test.js` `src/modules/v2/gedaechtnis/__tests__/voreinstellung-1219.test.js` `src/modules/v2/gedaechtnis/voreinstellung.js`  | s'applique | aucune |
| c2-rouges-pose-n-1219 | dddd250cef (+ bancs 882827996b, 85864e4dd9) | `src/modules/v2/ressourcen/__tests__/rueckkehr-1219.test.js` `src/modules/v2/ressourcen/rueckkehr.js`  | s'applique | rc-21 de l'INDEX = doublon |
| c2-sens-essai-n-1219 | 8af77792f2 | `src/modules/v2/pilot/plan.js`  | conflit : à rebaser | patchs de-1…de-4 de l'INDEX |

## 3. Correctifs qui DÉPENDENT de c2-integration (fichiers absents de n)

| branche | commits | fichiers src | état sur n | dépendances |
|---|---|---|---|---|
| c2-corrige-delta-n-1219 | 7db8f52805, a463b2d3c3 | `src/modules/v2/ansicht/zwilling/Kontinuitaet.jsx` `src/modules/v2/ansicht/zwilling/ReelModi.jsx` `src/modules/v2/ansicht/zwilling/__tests__/_graph-alt-2e03e0c140.js` `src/modules/v2/ansicht/zwilling/__tests__/kontinuitaet-experte-1219.test.jsx` `src/modules/v2/ansicht/zwilling/__tests__/relecture-delta-n-1219.test.jsx` `src/modules/v2/ansicht/zwilling/__tests__/zwilling-reel-1219.test.jsx` `src/modules/v2/ansicht/zwilling/graph.js` `src/modules/v2/ansicht/zwilling/kontinuitaet.js` `src/modules/v2/ansicht/zwilling/reel.js` `src/modules/v2/pilot/plan.js` `src/modules/v2/propagation/__tests__/alarm-vorrang-1219.test.js` `src/modules/v2/propagation/audit12.js` `src/modules/zwillingRegler/leitstand/fichenIndex.json` `src/modules/zwillingRegler/messung/schalterManifest.json`  | conflit (5/9 fichiers absents de n) | après integration ; rf-02 (alarm-vorrang) NE PAS POSER (= I94, n°114) |
| c2-pilot-p3-1219 | cc7e048099 (0f8d32e736 = WIP vide) | `src/modules/v2/ansicht/pilotbranche/PilotBranche.jsx` `src/modules/v2/pilot/__tests__/pilot-p3-1219.test.jsx` `src/modules/v2/pilot/branche.js` `src/modules/v2/pilot/p3Messung.js` `src/modules/zwillingRegler/leitstand/fichenIndex.json`  | conflit (3/4 absents de n) | après integration |
| c2-kontinuitaet-experte-1219 | f4e5968ca5 | `src/modules/v2/ansicht/zwilling/BueroEcht.jsx` `src/modules/v2/ansicht/zwilling/Kontinuitaet.jsx` `src/modules/v2/ansicht/zwilling/V2Zwilling.jsx` `src/modules/v2/ansicht/zwilling/__tests__/kontinuitaet-experte-1219-chromium.test.js` `src/modules/v2/ansicht/zwilling/__tests__/kontinuitaet-experte-1219.test.jsx` `src/modules/v2/ansicht/zwilling/kontinuitaet.js` `src/modules/zwillingRegler/leitstand/fichenIndex.json`  | conflit (2/5 absents de n) | après integration |
| c2-zugang-c1-1219 | c6ed9a0a3b, b663d4fc7a, 3f90aad9e1 | `src/modules/v2/ansicht/Teile.jsx` `src/modules/v2/ansicht/V2Dossier.jsx` `src/modules/v2/ansicht/lage/V2LageVoll.jsx` `src/modules/v2/ansicht/zugangc1/ZugangC1Stil.jsx` `src/modules/v2/ansicht/zugangc1/__tests__/zugang-c1-1219-chromium.test.js` `src/modules/v2/ansicht/zugangc1/__tests__/zugang-c1-aus-1219.json` `src/modules/v2/ansicht/zugangc1/__tests__/zugang-c1-aus-1219.test.jsx`  | conflit (ZugangC1Stil.jsx absent de n) | résolution `besoins/stil-cle/fusion-zugang-c1-resolution.diff` (sc-0) ; avec zugang-cle-n |

## 4. Non livrées (pour mémoire)

- DÉJÀ DEDANS : c2-audit12-gf (ancêtre de n). Pour c2-recette-an, le code est déjà dans n (3/3 fichiers identiques) ; ses 6 bancs partent avec integration.
- REMPLACÉE : c2-stil-cle → c2-zugang-cle-n c269a4e2a3 ; c2-reprise-mutation-bancs → c2-integration.
- ABANDONNÉE : c2-essai-n-plus, c2-essai-n-plus-2, c2-recette-n-plus, c2-relecture-delta-n (essais arrêtés).
- DOCS/BANC SEUL : 46 branches (patchs pour C1, rapports, outils scripts/c2-*). Leurs patchs sont dans INDEX-BESOINS-C1, avec l'ordre de pose sur n.

## C2-B (I116b) — commits à ajouter (hors c2-integration, absents de §2) — détail : compte2/C2-B-CONTRE-VERIF.md

| branche | commits (ordre) | fichiers | dépendances | conflits prévus sur n 5b7489ad20 |
|---|---|---|---|---|
| c2-zugang-c1-1219 | 2d20470384 df2bd606d5 puis 3f90aad9e1 b663d4fc7a c6ed9a0a3b | ansicht/zugangc1/** (ZugangC1Stil.jsx, schalter.js), V2Dossier.jsx, lage/V2LageVoll.jsx, Teile.jsx | après c2-zugang-cle-n c269a4e2a3 | V2LageVoll.jsx, V2Dossier.jsx, fichenIndex/schalterManifest (régénérer) ; résolution : c2-stil-cle 3c916207e1 fusion-zugang-c1-resolution.diff |
| c2-rouges-pose-n-1219 | 293dc7cde2 1b0bcb74f4 8642a057a3 73c87d6e8e 1e0ce3c49a (+ dddd250cef 882827996b 85864e4dd9 déjà en §2) | v2/pilot/plan.js, bancs pilot-173-174, warum-fahrten-1218, maxalter-band ; docs t12 | après c2-integration (plan.js : clés c2) | pilot/plan.js avec c2-rouges-base ef0ec17eb0 et c2-zugang-cle-n ; ne PAS prendre 267d11c030/49f4fda782 |
| c2-sens-essai-n-1219 | 5bfcb903e3 97cf805a8b (+ 8af77792f2 déjà en §2) | v2/neubewertung/neuBewertung168.js, v2/pilot/p3Messung.js, bancs neuberechnen, doublon-strategie | après c2-pilot-p3 cc7e048099 et c2-integration | architektur-16-1-2, pilot-p3-1219 (bancs), p3Messung.js |
