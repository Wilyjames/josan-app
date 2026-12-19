# RESTE AVANT LA POSE N

Tenu par V2-RACCORD sur ordre de COORD (06:12Z), mis à jour toutes les 15 min.
Sources : rejeux SEULS de V2-RACCORD sur la tête de l'essai (UTC et Berlin), oublis (LIVRAISON-COMPLETE §A-oublis-*), compte2/REPONSES.md, messages de B.
Règle de lecture : « mesuré » = rejoué seul par V2-RACCORD sur la tête indiquée, en UTC ET en Berlin ; « déclaré » = repris d'une source, pas encore rejoué.

**Tête de l'essai : 50d9ecb7db** (19.12 ~06:55Z) — rouges mesurés sur ca52029794, mis à jour par les messages de B et de COORD

## A. Rouges et skips OUVERTS sur la tête (mesurés)

| # | banc | état sur ca52029794 | cause | propriétaire | sha attendu | heure annoncée |
|---|---|---|---|---|---|---|
| A1 | ergebnis-1218 | RÉGLÉ (COORD 06:28Z) | 5e importeur = kopie-stand-null-1219 (TERRAIN), nommé | MZ | 84d141ed6d | fait |
| A2 | scripts/c2-fichen pruefen 7/8 | ROUGE (B) | 4 fiches -1216 + ma-sicht-nur-ich | compte 2 | I163 83688946a1 (envoyé à B par COORD) | — |
| A3 | tests/ablaeufe-1216/d5-abdeckung.test.mjs | ROUGE 4/5 | appels d'écriture absents de D5.json | C (ré-ancrage final unique) | — | fin des vagues |
| A4 | src/modules/planspiel1215/__tests__/pruefung/app-pruefung-1215.test.js | SKIP 1 (10 passed) = ROUGE | ④ Probe ; même cause en prod | ROUGES | P-60 c61f517826 (hotfix Planspiel, à rebaser sur 4827b151a4) puis P-54 76c580d24f dans l'essai | — |
| A5 | c2-recette-an-1219-chromium (0 test) | ROUGE (B) | préfixe ma: | compte 2 | I157c c289c74294 (envoyé à B) | — |
| A6 | echt-i149e-bildschirme-1219 | ROUGE (B) | ancien datenWahl | compte 2 | eeb9ef0d40 (tri (a), à poser par B) | — |
| A7 | registre-recette-1218 | ROUGE | 2 lignes Profil (population) | compte 2 | 68a2765af1 (tri (a), à poser par B) | — |
| A8 | aus-octet-global-1219 | ROUGE | référence à refaire | compte 2 | 4be5efdd35 (tri (a), à poser par B) | — |
| A9 | ziele-pglite ⑨ | ROUGE jusqu’à la pose | import koordination dans tagesbericht | V2-RACCORD | PRÊT 01c42051d0 accepté (COORD 06:32Z) : B le pose, SELBST relit | posé par B |
| A10 | anschluss-lesen-1217 | ROUGE (B) | porte Vertretung dans sicht.js | QUELLEN | — | — |
| A11 | fiche docs/schalter de fix:planspiel_innen_form_1219 absente | ROUGE (B) | P-53 sans fiche | PLANSPIEL-3 | — | — |
| A12 | d5bis | ROUGE (B) | ré-ancrage | C | — | fin des vagues |

## B. Guéris sur la tête (mesurés, pour mémoire)

pilot-173-174 17/17 · paie-garde-graphe 9/9 (P-46, B) · a23 9/9 (M2 bis) · praefixliste, referenzen20, factice, ohne-kopie-hotfix7, mska 0 skip (B) · speicher-r6 10/10 (#287) · sicht-1218 17/17 · signale-alle-1218 24/24 · liste-karte-1219 9/9 et chromium 4/4 (#296) · c2-cles-2bis-1219 140/140 · planspiel-1215-sicherheit 9/9 seul (lenteur ~22 min, hors série) · et les 15 verts de 05c243159a (t12, montages-c2, c2-zugang, warum, audit-18-20, audit06, audit12, recette, eventlog, vertretung-pglite, c2-maquette-pilot, ecrans-172, mz-1218-chromium, tafel-1219, chiffres-einsatz).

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
