# RAPPORT M2.v08 — preuves des parcours 036 à 040 (poste n°33–42, chef M2.chef-preuves)

Branche `m2/v08-1111`, depuis `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30).
**Arbre fondu jugé : train 30 @2a8b95bc09.** Joué le 11.11 de 03:53Z à 03:58Z (hors 23:00Z–00:00Z). Aucun fichier de l'app touché.

## Fait
- Lu : CONSIGNE-PREUVES-1111, PROTOCOLE (§3, 5, 6, 7), AGENTS-1111 (§3, 4), les 5 rapports de parcours, groupe-1 à 7, REPRISE §4 et §6, DECISIONS-1111.
- Liste des 27 fautes dressée (docs/PREUVES-1111/036.md … 040.md).
- « Dites CORRIGÉES » : 3 seulement, toutes du parcours 036 (0a1af25558, 8886bbb4b0, 496dff4d85). Aucun des trois hash n'est ancêtre de 2a8b95bc09 (`git merge-base --is-ancestor` → 1) : **PAS DANS CE TRAIN**.
- Essai d'avance sur `origin/a/train-31-assemblage-1111` @bb5dde618c (worktree détaché, qui porte les trois) : F2 et F3 vertes (banc et écran) ; **F1 verte au banc mais ROUGE à l'écran** (voir « À savoir »).
- Parcours 037, 038, 039, 040 : aucune faute dite corrigée (non réparties, REPRISE §6) → comptées ouvertes, sans verdict ; leurs bancs joués une fois pour noter l'état de départ.
- Aucune faute ROUVERTE, donc aucun RENDU « FAUTE … » envoyé.

## Compte par parcours (train 30)
| parcours | fautes | dites corrigées | PROUVÉES | ROUVERTES | PAS DANS CE TRAIN | SANS BANC (banc écrit) | ouvertes | décisions |
|---|---|---|---|---|---|---|---|---|
| 036 | 3 | 3 | 0 | 0 | 3 | 0 | 0 | 0 |
| 037 | 6 | 0 | 0 | 0 | 0 | 0 | 6 | 0 |
| 038 | 5 | 0 | 0 | 0 | 0 | 0 | 5 | 0 |
| 039 | 7 | 0 | 0 | 0 | 0 | 0 | 7 | 0 |
| 040 | 6 | 0 | 0 | 0 | 0 | 0 | 6 | 0 |
| **total** | **27** | **3** | **0** | **0** | **3** | **0** | **24** | **0** |

## À savoir (pour le chef)
1. **P036-F1** : 0a1af25558 ne corrige que `logic.js` ; son titre dit que `src/legacy/App.jsx:10992` reste au lot C. Cette ligne rend toujours `{tt(pt.text)}` sur `a/lot-c-sid-1111` @37ceba7d0e, `a/u-app1-1111` @6fd4ad3817 et l'assemblage 31. À l'écran (schirm-036 ③, assemblage 31) le panneau dit encore « Testschein Pflicht » seul. Si le train 31 part ainsi, F1 sera jugée : banc vert, écran rouge → ROUVERTE pour la partie App.jsx (propriétaire A.u-app1 / A.u-app2). Pas routée aujourd'hui : le correctif n'est pas dans l'arbre fondu, et la ligne a déjà été envoyée au Lot C (groupe-6.md l.90).
2. **P039-1** (pas dite corrigée) : son banc est vert sur l'assemblage 31 (rev-fuhrpark fondue) ; la l.782 n'est pas faite. À rejuger par son routeur.
3. Doublons probables corrigés sous un autre numéro (pistes, non jugées) : P040-06 ↔ P030-4 (7761429599) ; P038-5 part Dokumentation ↔ P028-2 (0582a5b07d) ; P038-3 ↔ 108ccd7360 ; P039-4 l.485 ↔ P049-F3 (89cb0db356).

## Bancs joués (codes nus)
Commande : `TZ=Europe/Berlin npx vitest run <fichier>`, un fichier à la fois. T30 = train 30 @2a8b95bc09 ; A31 = assemblage 31 @bb5dde618c.
| banc | T30 | A31 |
|---|---|---|
| src/__tests__/preuves-1111/p036-befund-sperre-motiv.rouge.test.js (= parcours-036-1111/befund-sperre-motiv) | 1 | 0 |
| src/__tests__/preuves-1111/p036-namensliste-nach-oben.rouge.test.js (= parcours-036-1111/namensliste-nach-oben) | 1 | 0 |
| src/__tests__/rev-einsatzsteuerung-1111/p036-befund-sperre-motiv.test.js (banc du correcteur) | absent | 0 |
| src/__tests__/rev-einsatzsteuerung-1111/p036-namensliste-nach-oben.test.js (banc du correcteur) | absent | 0 |
| parcours-037-1111/dispo-team-kopf-ohne-profil.rouge.test.js | 1 | 1 |
| parcours-038-1111/p038-1-lohn-gesperrt-ohne-vorlaeufig.rouge.test.js | 1 | 1 |
| parcours-038-1111/p038-2-wirtschaft-ignoriert-unbestaetigt.rouge.test.js | 1 | 1 |
| parcours-039-1111/plausibel-frage-ohne-muelleimer.rouge.test.jsx | 1 | 0 |
| parcours-039-1111/projekt-preis-negativ.rouge.test.js | 1 | 1 |
| parcours-039-1111/uk-bedarf-kastenadresse-ohne-plz.rouge.test.js | 1 | 1 |
| parcours-039-1111/uk-zahlung-datum-iso.rouge.test.jsx | 1 | 1 |
| parcours-039-1111/versicherung-zeitraum-verkehrt.rouge.test.js | 1 | 1 |
| parcours-040-1111/p040-01-favoriten-des-anderen-profils.rouge.test.js | 1 | 1 |
| parcours-040-1111/p040-02-lupe-zeigt-rechnungen-ohne-recht.rouge.test.js | 1 | 1 |
| parcours-040-1111/p040-05-kein-profil-text.rouge.test.js | 1 | 1 |

Écran (local, build de prod, monde PGlite, Playwright, réseau coupé hors 127.0.0.1) : `TZ=UTC node src/__tests__/parcours-036-1111/schirm-036.rouge.mjs --dist <build>`
- T30 : code 1 — ① ROUGE (nom 0 px), ② ROUGE (222 px), ③ ROUGE.
- A31 : code 1 — ① VERT (232 px), ② VERT (4 px), ③ ROUGE.
Non joués : schirm-037 (dit cassé par son auteur), schirm-039, p040-parcours.schirm (aucune faute dite corrigée ne dépend d'eux).

Bancs copiés sur cette branche (sans changement, même profondeur de dossier, imports inchangés) : les deux `p036-*.rouge.test.js`. Les bancs des parcours 037–040 sont restés sur leurs branches `a/parcours-NNN-1111` (joués depuis une copie non commitée).

## AVENANT 1 (lu à 04:00Z, tête f5446ef47) — appliqué
- Wagons des trois correctifs (REPRISE §4) : P036-F2 8886bbb4b0 = wagon `a/fix-styles-1111` (coordinateur, en tête du train 31) ; P036-F1 0a1af25558 et P036-F3 496dff4d85 = wagon `a/rev-einsatzsteuerung-1111` @496dff4d85 « TÊTE ». Aucun n'est sur une branche SANS WAGON ni dans une tête WIP « +n » : rien à signaler à un propriétaire.
- Partie écran de P036-F1 (`src/legacy/App.jsx:10992`) : elle est dans la file du porteur d'App.jsx (A.u-app1, `a/u-app1-1111` : `RAPPORT-a-lot-c-sid-1111.md` l.13 la nomme parmi le reste). Sur demande du chef (04:08Z), envoyée quand même à A.u-app2 : RENDU « FAUTE P036-F1 part App.jsx:10992 », id `20261111T040916Z-M2_v08-A_u-app2-v2my`.
- Le premier commit de cette branche (47a1960a2e) porte une ligne `Co-Authored-By` avec un nom de modèle ; il est poussé, il n'est pas réécrit. Les commits suivants n'en portent plus.

## POINT D'ARRÊT
Passage train 30 fini, attend le train suivant. À l'INFO « TRAIN n en prod @<tête> » : `git merge <tête>` (jamais rebase), puis rejouer P036-F1, F2, F3 (les deux bancs `preuves-1111/p036-*` + schirm-036 ①②③ sur un build de la nouvelle tête), et les fautes dont les fichiers ont changé (`git diff --name-only 2a8b95bc09 <tête>`). Relire d'abord si de nouveaux commits `P037-`, `P038-`, `P039-`, `P040-` existent (`git log --all --grep`).
