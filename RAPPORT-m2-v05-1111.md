# RAPPORT M2.v05 — preuves des parcours 021–025 (postes n°33–42, chef M2.chef-preuves)

Branche `m2/v05-1111`, partie de `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30). Aucun fichier de l'app touché.

## Fait (passage train 30, 11.11 03:54Z–04:05Z)
- Liste des fautes des 5 parcours dressée d'après `docs/PARCOURS-1111/NNN.md` (branches `a/parcours-NNN-1111`), les relevés des chefs et les messages de M1.r15a sur le bus.
- Pour chaque faute dite « CORRIGÉE » : banc `.rouge` copié sans changement dans `src/__tests__/preuves-1111/`, joué seul sur l'arbre fondu, puis sur la branche du correctif (worktree détaché) quand le correctif n'est pas dans le train.
- Détail par faute : `docs/PREUVES-1111/021.md` … `025.md`.

## Compte par parcours (arbre fondu @2a8b95bc09)
| parcours | fautes | dites corrigées | PROUVÉES | ROUVERTES | PAS DANS CE TRAIN | SANS BANC (banc écrit) | ouvertes | décisions |
|---|---|---|---|---|---|---|---|---|
| 021 | 7 | 3 | 1 (F1) | 0 | 2 (F2, F5) | 0 | 4 | 0 |
| 022 | 3 | 1 | 0 | 0 | 1 (P022-3) | 0 | 2 | 0 |
| 023 | 4 | 2 | 0 | 0 | 2 (F1, F3) | 0 | 2 | 0 |
| 024 | 8 | 0 | 0 | 0 | 0 | 0 | 8 | 0 |
| 025 | 7 | 5 | 1 (F5) | 0 | 4 (F2, F3, F6, F7) | 0 | 2 | 0 |
| **total** | **29** | **11** | **2** | **0** | **9** | **0** | **18** | **0** |

Ce qu'il faut retenir :
- Seules 2 fautes sur 11 « corrigées » sont vraiment dans le train 30 : 021-F1 (b4dc0e306f) et 025-F5 (dedd096b74).
- Les 9 autres correctifs sont sur des branches pas encore fondues : Lot C (`a/lot-c-sid-1111` @37ceba7d0e), `a/rev-zeitbefund-1111` @87a72c5384, `a/rev-abwesenheit-1111` @a9e0905ca9, `a/rev-components-1111` @7ac855778d, `a/rev-smart-1111` @3c27200dc3, `a/u-styles-1111` @a93265faef.
- **021-F5** : le correctif nommé (b58cf86fc7, Lot C) ne touche qu'App.jsx ; le banc reste ROUGE sur la branche (part lib `schichtVollstaendig.js:67`). M1.r15a l'a déjà routée à A.l-revue-a : pas routée une 2e fois. Si le Lot C est fondu sans la part lib, elle devient ROUVERTE.
- **025-F7** et **025-F2** : les bancs ne prouvent que la part module / lib. La part App.jsx de F7 (13409) n'a aucun correctif (ouverte chez A.u-app2).
- 024 : aucune faute dite corrigée (routées à 03:48Z par M1.r15a).
- Aucun message « FAUTE » envoyé : aucune faute ROUVERTE sur ce train.

## Bancs joués (codes nus) — `TZ=Europe/Berlin npx vitest run src/__tests__/preuves-1111/<banc>`
| banc | faute | arbre fondu @2a8b95bc09 | branche du correctif | assemblage train 31 @bb5dde618c (lecture d'avance) |
|---|---|---|---|---|
| p021-plan-fusion-kastenfelder.rouge.test.js | 021-F1 | 0 | — | 0 |
| p021-cockpit-zahlen.rouge.test.js | 021-F2 (+F3, F4) | 1 (cas F2 rouge) | Lot C : 1 (cas F2 vert ; F3, F4 rouges) | 1 (cas F2 rouge) |
| p021-uhrzeit-unmoeglich.rouge.test.js | 021-F5 | 1 | Lot C : 1 | 1 |
| p022-3-nach-plan-zukunft.rouge.test.js | 022-3 | 1 | rev-zeitbefund : 0 · Lot C : 0 | 1 |
| p023-f1-kraftstoff-kasten-jede-woche.rouge.test.js | 023-F1 | 1 | Lot C : 0 | 0 |
| p023-f3-kraftstoff-kasten-schnapp-telefon.rouge.test.js | 023-F3 | 1 | u-styles : 0 | 1 |
| p025-band-sagt-nichts-zu-entscheiden.rouge.test.js | 025-F2 | 1 | rev-smart : 0 · Lot C : 0 | 0 |
| p025-zusage-mit-papierkorb.rouge.test.jsx | 025-F3 | 1 | rev-components : 0 | 0 |
| p025-ein-tage.rouge.test.jsx | 025-F5 | 0 | — | 0 |
| p025-ablehnen-iso-datum.rouge.test.js | 025-F6 | 1 | Lot C : 0 | 1 |
| p025-zweites-geraet-ueberschreibt-entscheidung.rouge.test.js | 025-F7 | 1 | rev-abwesenheit : 0 · Lot C : 1 | 1 |

Fichier d'aide copié avec les bancs (sans changement) : `src/__tests__/preuves-1111/p021-_bank021.mjs`, le harnais du banc d'écran du Cockpit (sans lui le banc ne se joue pas).
Banc d'écran du Cockpit : faire d'abord le build hors vitest, un dossier par arbre — `BANK_TMP=<dossier> TZ=UTC node src/__tests__/preuves-1111/p021-_bank021.mjs cockpit` (code 0) — puis `BANK_TMP=<dossier> TZ=Europe/Berlin npx vitest run src/__tests__/preuves-1111/p021-cockpit-zahlen.rouge.test.js`. Lancé par vitest sans build prêt, le build casse (« assets/ hat 273 Dateien > MAX_ASSETS 140 ») : c'est l'environnement de vitest, pas l'app ; aucune borne montée.

## Ce que j'ai tranché seul (Wilfrid absent)
- « Dite corrigée » = un commit ou un message de routeur nomme la faute (ou son doublon déclaré dans le rapport du parcours) comme corrigée. Les commits qui corrigent la même famille sous un autre numéro sans être déclarés doublons (P094-02/03/05 pour la virgule du Material) ne font PAS de 024 une faute « dite corrigée » : notés dans 024.md, sans verdict. Raison : consigne §3, rien d'inventé.
- 021-F5 reste « PAS DANS CE TRAIN » et non « ROUVERTE » : la consigne §4 réserve ROUVERTE au correctif déjà dans l'arbre fondu.
- Le harnais `p021-_bank021.mjs` est copié à côté du banc : sans lui la preuve d'écran ne peut pas être rejouée aux trains suivants.

## AVENANT 1 (reçu 04:05Z) — quel wagon porte chaque « PAS DANS CE TRAIN »
Vérifié par `git merge-base --is-ancestor` et par les RENDU du bus. Aucune correction n'est sur une branche sans wagon : aucun signal à envoyer.
| faute | correctif | wagon qui la porte |
|---|---|---|
| 021-F2 | d335c6b8e4 | Lot C (`a/lot-c-sid-1111`, repris par `a/u-app1-1111`) — train 32, fondu en dernier |
| 021-F5 | b58cf86fc7 (part App seulement) | Lot C ; part lib sans correctif, chez A.l-revue-a |
| 022-3 | c4492d487d | hors du hash fondu au train 31 (rev-zeitbefund f18b5f769e, « +2 ») ; porté par le wagon 1 de M1.c-zeit, `a/rev-zeitbefund-1111` @87a72c5384 (RENDU 03:47Z), et par le Lot C |
| 023-F1 | 7b7b05a9c | `a/corr-g3-divers-1111` @17aab2113b, déjà dans l'assemblage du train 31 (banc vert là) |
| 023-F3 | 03c9acece6 | `a/u-styles-1111` @1777a975dd, RENDU u-styles n°2 (04:01Z) |
| 025-F2 | d7e0e21db5 (lib) · 9ac12b3fd2 (App) | lib : rev-smart 8d2b17a694, déjà dans l'assemblage du train 31 · App : Lot C |
| 025-F3 | 757f2e2552 | rev-components c1b1312db7, déjà dans l'assemblage du train 31 |
| 025-F6 | d53555c3dc | Lot C |
| 025-F7 | 2ac103a6e6 (module) | wagon 1 de M1.c-zeit, `a/rev-abwesenheit-1111` @a9e0905ca9 (RENDU 03:50Z) ; part App sans correctif |

Un train 30b (hotfix Team CSS : `src/styles/team.js`, `src/styles.js:12680`) suit le train 30 : il ne touche aucun fichier de mes fautes ; je le fusionne et je vérifie par `git diff --name-only` dès que le chef donne la tête.

## POINT D'ARRÊT
Passage train 30 fini (tête jugée 2a8b95bc09). Attend le train suivant.
Au prochain INFO « TRAIN n en prod @<tête> » : `git merge <tête>` (jamais rebase), `git diff --name-only 2a8b95bc09 <tête>`, puis rejouer les 9 « PAS DANS CE TRAIN » (021-F2, 021-F5, 022-3, 023-F1, 023-F3, 025-F2, 025-F3, 025-F6, 025-F7) et toute faute dont les fichiers ont changé. Pour 025-F2 et 025-F7, relire aussi la part App.jsx (5218 `hierOffen`, 13409 `vorher`). Pour 024, jouer `material-komma.rouge.test.js` de `a/parcours-024-1111` si un correctif nommé arrive.

## Envoyé
- Bus, INFO « COMPTE v05 train 30 » à M2.chef-preuves : id 20261111T040308Z-M2_v05-M2_chef-preuves-qdwa (tête annoncée d900cf7950).

## Note
- Le commit d900cf7950 porte par erreur un pied « Co-Authored-By » avec un nom de modèle. Non réécrit (pas de force-push). Les commits suivants n'en portent plus.

## AVENANT 2 (reçu 04:13Z)
- Les 10 bancs rouges que A corrige avant le deploy ne sont aucun des miens : rien à changer dans mes verdicts, rien compté rouvert, rien routé.
- La tête du train 30 ne sera plus 2a8b95bc09. À l'INFO « TRAIN 30 en prod @<tête> » : `git merge <tête>`, `git diff --name-only 2a8b95bc09 <tête>`, rejeu du delta seulement (et des 9 « PAS DANS CE TRAIN » si leur wagon y est).
