# RESTE AVANT LA POSE N

Tenu par V2-RACCORD sur ordre de COORD (06:12Z), mis à jour toutes les 15 min.
Sources : rejeux SEULS de V2-RACCORD sur la tête de l'essai (UTC et Berlin), oublis (LIVRAISON-COMPLETE §A-oublis-*), compte2/REPONSES.md, messages de B.
Règle de lecture : « mesuré » = rejoué seul par V2-RACCORD sur la tête indiquée, en UTC ET en Berlin ; « déclaré » = repris d'une source, pas encore rejoué.

**Tête de l'essai mesurée : ca52029794** (19.12 ~06:20Z ; section A complétée ~06:40Z)

## A. Rouges et skips OUVERTS sur la tête (mesurés)

| # | banc | état sur ca52029794 | cause | propriétaire | sha attendu | heure annoncée |
|---|---|---|---|---|---|---|
| A1 | src/modules/v2/ansicht/ergebnis/__tests__/ergebnis-1218.test.jsx | ROUGE 4/5 (UTC = Berlin) | 5 bancs importent l'écran au lieu des 4 nommés : namen-releve-1219 à ajouter à la liste nommée (I150/4 refusé, REPONSES 06:08Z) | MZ | — | — |
| A2 | scripts/c2-fichen/__tests__/pruefen.test.js | ROUGE 7/8 | 4 fiches compte 2 incomplètes : concept-v2-autonomie-1216, -gedaechtnis-1216, -l0-1216, -zeit-1216 (ma-sicht-nur-ich-1219 déjà réglée) | compte 2 | — | — |
| A3 | tests/ablaeufe-1216/d5-abdeckung.test.mjs | ROUGE 4/5 | appels d'écriture absents de D5.json | C (ré-ancrage final unique) | — | fin des vagues |
| A4 | src/modules/planspiel1215/__tests__/pruefung/app-pruefung-1215.test.js | SKIP 1 (10 passed) = ROUGE | ④ Probe ; même cause en prod | ROUGES | P-60 c61f517826 (hotfix Planspiel, à rebaser sur 4827b151a4) puis P-54 76c580d24f dans l'essai | — |
| A5 | src/modules/v2/ansicht/__tests__/c2-recette-an-1219-chromium.test.jsx | ROUGE : 0 test (la suite plante au chargement) | préfixe de clé « ma: » inconnu du lecteur de recette-an (#276) | compte 2 | — | — |
| A6 | src/modules/v2/bildschirme/__tests__/echt-i149e-bildschirme-1219.test.js | ROUGE | attend l'ANCIEN datenWahl (Kopie sous echte_daten AN) ; depuis hotfix7 la copie n'est plus rendue | compte 2 (P-55) | — | — |
| A7 | src/modules/v2/recette/__tests__/registre-recette-1218.test.js | ROUGE 7/8 | concept-v2-population-1219.md a DEUX lignes « Profil » | compte 2 | — | — |
| A8 | src/__tests__/c2-aus-octet-global-1219/aus-octet-global-1219.test.js | ROUGE | référence aus-octet à refaire sur la tête (P-57 rebase) | compte 2 | nouveau sha de P-57 | — |
| A9 | src/modules/tagesbericht/__tests__/ziele-pglite.test.js ⑨ Brandmauer | ROUGE sur ca52029794 ; VERT 16/16 avec le PRÊT (UTC + Berlin) | tagesbericht/index.js importait koordination/repository.js (f172f69a52) | **V2-RACCORD** | **PRÊT reprise/raccord-ziele-porte-1219 01c42051d0** (porte tagesbericht/zieleQuelle.js posée par koordination/repository.js ; 29 bancs seuls UTC+Berlin ; build OK) | PRÊT 06:50Z |

## B. Guéris sur la tête (mesurés, pour mémoire)

pilot-173-174 17/17 · speicher-r6 10/10 (#287) · sicht-1218 17/17 · signale-alle-1218 24/24 · liste-karte-1219 9/9 et chromium 4/4 (#296) · c2-cles-2bis-1219 140/140 · planspiel-1215-sicherheit 9/9 seul (lenteur ~22 min, hors série) · et les 15 verts de 05c243159a (t12, montages-c2, c2-zugang, warum, audit-18-20, audit06, audit12, recette, eventlog, vertretung-pglite, c2-maquette-pilot, ecrans-172, mz-1218-chromium, tafel-1219, chiffres-einsatz).

## C. Ouverts DÉCLARÉS non encore rejoués

(aucun : les 6 sujets de REPONSES ont été rejoués seuls sur ca52029794 et rangés en A ou B)

## D. Lots attendus avant la pose (oublis + arbitrages COORD)

| lot | état | propriétaire | sha attendu |
|---|---|---|---|
| P-39 c2-int-banc-croise-b-tete2 | rebase (reelWelt.js) | compte 2 | nouveau sha |
| P-43 dossier-d3-chromium | rebase (mz-1218-chromium.test.js) | DOSSIER | nouveau sha |
| P-44 c2-seul-ma-nur-id-quellen | après fusion I157 → I156 | compte 2 | nouveau sha |
| P-46 c2-seul-paie-garde-graphe | VERDICT de C attendu | C | 3b9d270484 |
| P-48 planspiel2-ablauf-gesten | refusé : sous fix:planspiel_gesten_null_1219 AUS | PLANSPIEL-2 | nouveau sha |
| P-51 selbst-a23-garde | après d124 | SELBST | 79de709738 |
| P-56 signale-anker | DOSSIER applique | DOSSIER | — |
| P-57 c2-aus-octet-global-tete2 | rebase (3 fichiers) | compte 2 | nouveau sha |
| P-61 c2-seul-sicht-1218 | renvoyé : clé fix:sicht_reel_leser_1219 AUS | compte 2 | nouveau sha |
| P-59 quellen-factice-g1 | pose n après hotfix7 | QUELLEN | 51ed7787b2 |
| P-62 … P-67 | proposés 06:15Z, arbitrage COORD attendu | RECETTE, DOSSIER, P, SELBST, PLANSPIEL | voir POSE-N-LISTE |
| I157 → I156, A13 avec clé, M10 R25 | ouverts | compte 2 | — |
| WIP sans numéro | mz-namen-rallumage 47c887900e (MZ), quellen-t4-lage 148ef6673c (QUELLEN), P-27 planspiel3-cles (PLANSPIEL-3) | — | PRÊT attendu |
