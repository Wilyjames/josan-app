# RAPPORT m2/v02-1111 — M2.v02, vérificateur des parcours 006–010 (postes n°33–42)

Arbre fondu jugé : candidate du train 30, `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09. Joué le 11.11.2026, 03:50Z–04:15Z.

## Fait
- Sources lues en entier : CONSIGNE-PREUVES-1111, PROTOCOLE, AGENTS-1111, rapports `docs/PARCOURS-1111/006…010.md` (branches a/parcours-NNN-1111), relevés groupe-1…7, REPRISE-PAR-A-1111, train-30, DECISIONS-1111.
- 28 fautes listées. 27 dites corrigées, 1 décision (P008-3, refus du coordinateur).
- Les 20 bancs `.rouge` des cinq parcours copiés SANS changement dans `src/__tests__/preuves-1111/` (aucun n'était dans l'arbre fondu ; aucun chemin d'import à corriger). Chacun joué seul sur la candidate, puis sur la tête de la branche de son correctif (worktree détaché).
- Aucun fichier de l'app touché. Aucun banc neuf à écrire : chaque faute a son banc.
- Détail par faute : `docs/PREUVES-1111/006.md` … `010.md`.

## Constat principal
Sur 27 fautes dites « CORRIGÉE », seules 2 ont leur correctif dans le train 30 (P008-4, P008-5, venues par a/rev-ma-design-1111). Les 25 autres sont sur des branches PAS fondues : a/rev-ma-profil-1111, a/rev-lib-1111, a/rev-mateam-1111, a/rev-components-1111, a/rev-fuhrpark-1111, a/lot-c-sid-1111, a/lot-l-sicherheit-1111 (lot L : fondu puis retiré du train 30 par ca9c91d7b4). Sur leur branche, toutes ont leur banc vert, sauf P009-03 = P010-2 : livrée derrière un interrupteur AUS (DÉCISION n° 3), le banc du parcours y reste rouge ; le banc du lot (interrupteur EIN) est vert.
Aucune faute ROUVERTE : rien à router.

## Compte par parcours (train 30 @2a8b95bc09)
| parcours | fautes | dites corrigées | PROUVÉES | ROUVERTES | PAS DANS CE TRAIN | SANS BANC (banc écrit) | ouvertes | décisions |
|---|---|---|---|---|---|---|---|---|
| 006 | 6 | 6 | 0 | 0 | 6 | 0 | 0 | 0 |
| 007 | 5 | 5 | 0 | 0 | 5 | 0 | 0 | 0 |
| 008 | 5 | 4 | 2 | 0 | 2 | 0 | 0 | 1 |
| 009 | 7 | 7 | 0 | 0 | 7 | 0 | 0 | 0 |
| 010 | 5 | 5 | 0 | 0 | 5 | 0 | 0 | 0 |
| **total** | **28** | **27** | **2** | **0** | **25** | **0** | **0** | **1** |

À rejouer au train qui les porte, par branche : rev-ma-profil (P006-F2…F6, P009-01/02/04/05, P010-3) · rev-lib (P006-F1, P010-1 BLOQUANT — rev-lib n'a pas de wagon) · rev-mateam (P007-1…5) · rev-components (P009-06, P010-4, P010-5) · rev-fuhrpark (P009-07) · lot C (P008-1 part App.jsx, P008-2, parts App.jsx de P007-4 et P010-3) · lot L (P009-03 = P010-2, + bascule de l'interrupteur par A).

## Bancs joués (commande : `TZ=Europe/Berlin npx vitest run <fichier>`, chacun seul ; codes nus)
Dossier `src/__tests__/preuves-1111/`. « cand » = candidate @2a8b95bc09 ; « br » = tête de la branche du correctif.
| banc | cand | br |
|---|---|---|
| p006-profil-nachweise-dokument.rouge.test.js | 1 | 0 (rev-ma-profil @c511ee53f5) |
| p006-unterweisungen-ablage-leer.rouge.test.js | 1 | 0 (rev-lib @1af4f418fd) |
| p007-team-ma-browser.rouge.test.js (navigateur local) | 1 | 0 (rev-mateam @fb1ba0aaf5) |
| p008-plan-zaehlt-vergangene-unbestaetigte.rouge.test.js | 1 | 0 (lot C @37ceba7d0e) |
| p008-plan-memo-ohne-bestaetigungstor.rouge.test.js | 1 | 0 (lot C) |
| p008-demo-bestaetigung-schluessel.rouge.test.js | 1 | — (décision) |
| p008-nachtschicht-nach-mitternacht.rouge.test.js | **0** | — |
| p008-stunden-nachtschicht-laeuft.rouge.test.js | **0** | — |
| p009-profil-fg-unterkunft.rouge.test.jsx | 1 | 0 (rev-ma-profil) |
| p009-profil-fg-umbruch.rouge.test.js | 1 | 0 (rev-ma-profil) |
| p009-ma-stammdaten-noten-pglite.rouge.test.js | 1 | 1 (lot L @20df75e5fa, interrupteur AUS) |
| p009-frage-doppeltipp.rouge.test.js | 1 | 0 (rev-components @7ac855778d) |
| p009-protokoll-fuehrerschein-selbst.rouge.test.jsx | 1 | 0 (rev-fuhrpark @24cf919747) |
| p010-pwa-offline-start-abmeldung.rouge.test.js | 1 | 0 (rev-lib) |
| p010-stammdaten-noten-fremd-pglite.rouge.test.js | 1 | 1 (lot L, interrupteur AUS) |
| p010-profil-telefon-falsch.rouge.test.js | 1 | 0 (rev-ma-profil) ; 0 (lot C) |
| p010-offline-chunk-text.rouge.test.js | 1 | 0 (rev-components) |
| p010-suche-antrag-titel.rouge.test.js | 1 | 0 (rev-components) |

Bancs déjà dans les arbres, joués en plus : candidate `src/__tests__/mod-rev-ma-design-1111/p008-nachtschicht-nach-mitternacht.test.js` 0, `p008-plan-kopf-zaehlt.test.js` 0, `p008-stunden-nachtschicht-laeuft.test.js` 0 · lot L `src/__tests__/lot-l-sicherheit/l11-stammdaten-ma-fremde-noten-pglite.test.js` 0 · lot C `src/__tests__/lot-c-app-1111/p007-4-gesendet-ohne-netz.test.js` 0, `p008-1-plan-total-ohne-vergangene-unbestaetigte.test.js` 0, `p010-3-telefon-ungueltig.test.js` 0 · rev-ma-profil : les 4 bancs repris sans `.rouge` 0.

Non joué : la sonde navigateur `p010-pwa-offline-neuer-tab.schirm.mjs` (P010-1 ; il lui faut un build étampé de l'arbre qui porte le correctif) — à jouer au train porteur.

## Tranché sans Wilfrid (et pourquoi)
- P009-03 = P010-2 : le hash 89f85d04cb est ancêtre de la candidate, mais le lot L a été retiré (ca9c91d7b4) et sa migration n'est pas dans l'arbre → « PAS DANS CE TRAIN », pas « rouverte » : la consigne juge l'arbre, pas le hash.
- P008-1 : une part (Plan.jsx) est dans le train, l'autre (App.jsx) non ; le banc de la faute reste rouge → « PAS DANS CE TRAIN », pas « prouvée » : une faute se prouve en entier.
- P008-3 : « DÉCISION » (refus du coordinateur, REPRISE §6), ni rouverte ni routée.
- P007-3 (dite partielle) : comptée « dite corrigée » parce que son banc est vert sur a/rev-mateam-1111 ; la part pwa décrite au relevé n'est pas écrite, notée dans 007.md.

## Avenant 1 (03:57Z) — appliqué
- Chaque hash de correctif vérifié d'abord par `git merge-base --is-ancestor <hash> 2a8b95bc09` (résultats dans docs/PREUVES-1111/).
- Corrections sur une branche SANS WAGON (a/rev-lib-1111), signalées au propriétaire par le bus : P010-1 → A.l-horsligne (id 20261111T035924Z-M2_v02-A_l-horsligne-7rva) ; P006-F1 → A.l-revue-a (id 20261111T035937Z-M2_v02-A_l-revue-a-llr5).
- Les autres correctifs hors train sont DANS le hash vert de leur wagon (REPRISE §4) : rev-components c1b1312db7 (P009-06, P010-4, P010-5), lot C 13ea8ecf1a (P008-1, P008-2, parts App.jsx de P007-4 et P010-3), rev-ma-profil c511ee53f5, rev-mateam fb1ba0aaf5, rev-fuhrpark 24cf919747, lot L 99a730dd77. Rien à signaler pour eux.
- Compte envoyé au chef : id 20261111T035740Z-M2_v02-M2_chef-preuves-2qop.

## POINT D'ARRÊT
Passage train 30 fini, attend le train 30 puis le 30b (têtes données par le chef). Au prochain INFO « TRAIN n en prod @<tête> » : `git merge <tête>` (jamais rebase), `git diff --name-only 2a8b95bc09 <tête>`, puis rejouer les 16 bancs rouges de la colonne « cand » ci-dessus (tous ceux qui ne sont pas à 0, sauf la décision P008-3) et passer chaque faute à PROUVÉE ou ROUVERTE.
