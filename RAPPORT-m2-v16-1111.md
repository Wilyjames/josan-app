# RAPPORT M2.v16 — preuves des parcours 076–080 (poste n°33–42, vérificateur)

Arbre fondu jugé : `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30). Passage du 11.11, 03:54Z–04:15Z.

## Fait
- Lu : CONSIGNE-PREUVES-1111, PROTOCOLE §3 §5 §6 §7, AGENTS-1111 §3 §4, les 5 rapports de parcours, groupe-7.md, DECISIONS-1111 (n° 31, 33).
- Liste des 27 fautes dressée (docs/PREUVES-1111/076…080.md), avec le correctif de chacune (`git log --all --grep`, puis `git merge-base --is-ancestor <hash> 2a8b95bc09`).
- Les 14 bancs `.rouge` des parcours copiés SANS changement dans `src/__tests__/preuves-1111/`, joués un par un sur l'arbre fondu, puis sur la branche de chaque correctif (worktree détaché, retiré ensuite).
- 2 bancs NEUFS écrits (voir plus bas). Aucun fichier de l'app touché.
- **Constat principal : sur 25 fautes dites corrigées, 23 ne sont PAS dans le train 30** (lot C, corr-verwaltung, rev-unterkunft, rev-projekte, rev-verlauf 17+, rev-components, rev-pflichten, lot K, corr-antraege, rev-smart : aucun n'est ancêtre de 2a8b95bc09). Sur leurs branches, tous leurs bancs sont verts. 2 sont PROUVÉES sur l'arbre fondu. **Aucune faute rouverte**, donc aucun RENDU « FAUTE … » envoyé.

## Tableau de compte (train 30 @2a8b95bc09)

| parcours | fautes | dites corrigées | PROUVÉES | ROUVERTES | PAS DANS CE TRAIN | SANS BANC (banc écrit) | ouvertes | décisions |
|---|---|---|---|---|---|---|---|---|
| 076 | 6 | 6 | 0 | 0 | 6 | 0 | 0 | 0 |
| 077 | 2 | 2 | 0 | 0 | 2 | 0 | 0 | 0 |
| 078 | 5 | 5 | 0 | 0 | 5 | 1 (F5) | 0 | 0 |
| 079 | 6 | 6 | 0 | 0 | 6 | 0 | 0 | 0 |
| 080 | 8 | 6 | 2 (P080-2, P080-3) | 0 | 4 | 1 (P080-7) | 1 (P080-6) | 1 (P080-5, n° 31) |
| **total** | **27** | **25** | **2** | **0** | **23** | **2** | **1** | **1** |

(« SANS BANC » se lit en plus : les 2 fautes concernées sont aussi comptées « PAS DANS CE TRAIN ».)
Hors compte : R076-2 (rouge déjà là, dite corrigée 40056ecd37, train 29) PROUVÉE — `src/__tests__/w2-datenschicht.test.js` → 0 ; R076-1 chez le coordinateur ; R077-1 décision (wagon 2.2).

## À rejouer au train qui les porte (delta)
- lot C (a/lot-c-sid-1111, vu @37ceba7d0e) : P076-F1, moitié de P076-F3, P077-1, P077-2 (avec rev-dispoteam), P078-F1…F5, moitiés App.jsx de P079-01/02, moitié App.jsx de P080-7.
- corr-verwaltung (@d629466273) : P076-F2, F4, F5, moitiés de F3 et F6, moitié de P079-01.
- rev-pflichten (@9d4d0de86c ; 46336c7d94 est déjà sur a/train-31-assemblage-1111) : moitié de P076-F6.
- lot K (eac53f2357, sur a/train-31-assemblage-1111) : moitié lib de P079-02.
- rev-unterkunft (@37d6294bc6) : P079-03, -04, -05. rev-projekte (ce326cedcb, sur train-31-assemblage) : P079-06.
- rev-verlauf (@b6022734b5) : P080-1. rev-components (c1b1312db7, sur train-31-assemblage) : P080-4. rev-smart (bc87344edb, sur train-31-assemblage) : moitié lib de P080-7. corr-antraege (@e4a24312d6) : P080-8.
- Fautes en DEUX moitiés sur deux branches (banc vert en entier seulement quand les deux sont fondues) : P076-F3, P076-F6, P079-01, P079-02, P080-7.

## Bancs joués (codes nus) — `TZ=Europe/Berlin npx vitest run src/__tests__/preuves-1111/<banc>`, chacun seul
| banc | arbre fondu 2a8b95bc09 | branche du correctif |
|---|---|---|
| p076-qm-dokumente-schirm.rouge.test.jsx | 1 | corr-verwaltung 1 (7 verts / 1 rouge = part pflichten) ; rev-pflichten 1 (ce cas-là vert) |
| p076-qm-lage-und-vorschau-browser.rouge.test.js | 1 | lot C 1 (4 verts / 1 rouge = part verwaltung de F3) ; corr-verwaltung 1 (ce cas-là vert) |
| p077-qm-komm-browser.rouge.test.js | 1 | lot C 0 |
| p078-qm-lohn-erloes-browser.rouge.test.js | 1 | lot C 1 (5 verts ; F5 rouge pour ses mots) |
| p078-f5-monat-nennt-ausgeschlossene.rouge.test.js (NEUF) | 1 | parent du correctif (b9b92af9f9) 1 ; lot C 0 |
| p079-pj-pdf-dateiname.rouge.test.js | 1 | rev-projekte 0 |
| p079-stamm-neuer-ma-spur.rouge.test.js | 1 | corr-verwaltung 0 |
| p079-stamm-psa-refus-text.rouge.test.js | 1 | lot K 0 |
| p079-uk-entscheidung-alte-tage.rouge.test.js | 1 | rev-unterkunft 0 |
| p079-uk-zuordnung-nur-lesen.rouge.test.jsx | 1 | rev-unterkunft 0 |
| p080-antraege-status-403.rouge.test.js | 1 | corr-antraege 0 |
| p080-konten-fehler-englisch.rouge.test.js | **0** | — (correctif d724590fe4 dans le train) |
| p080-lage-antraege-entscheiden.rouge.test.js | 1 | lot C 1 (banc inopérant : paramètre `schreibt` ≠ `handeln`) |
| p080-f7-lage-antraege-handeln.rouge.test.js (NEUF) | 1 | lot C 0 |
| p080-qm-navigateur.rouge.test.js | 1 (② **vert**) | rev-verlauf 1 (①② verts) ; rev-components 1 (③ vert) |
| p080-verlauf-richtigstellen-text.rouge.test.js | 1 | rev-verlauf 0 |
| src/__tests__/lot-c-app-1111/p079-stammdaten-nur-lesen.test.js (banc du lot C) | absent | lot C 0 |
| src/__tests__/w2-datenschicht.test.js (R076-2) | 0 | — |
`npx eslint` sur les 2 bancs neufs : 0.

## Tranché sans Wilfrid (et pourquoi)
- P078-F5 : le banc du parcours attend des mots (« nicht bestätigt… ») ; le correctif écrit « (+N noch nicht konstatiert) ». Le rapport 078 demande que « le nombre de Schichten exclues soit affiché » : c'est fait. Le Wortlaut ne fixe pas le mot. → pas rouverte ; banc neuf qui affirme le comportement ; le banc du parcours n'est pas changé.
- P080-7 : le banc du parcours appelle un paramètre que la correction n'a pas retenu. → banc neuf par le chemin réel (`handeln` + l'appel d'App.jsx) ; pas rouverte.
- P080-1, P080-8 (« ENVOYÉE » au relevé) : corrigées depuis par leurs propriétaires → comptées « dites corrigées ». P080-3 : corrigée par son doublon P070-04, dans le train → PROUVÉE.
- Fautes ouvertes / décisions : comptées, pas routées une 2e fois (consigne §3).

## Piège d'outil, à savoir pour tout rejeu (pas une faute de l'app)
Les bancs navigateur 077 et 078 GARDENT leur build dans `$BANK_TMP` (`josan-parcours-077-dist`, `-078-dist`) et ne le refont pas s'il existe. Joués sur deux arbres avec le même `$BANK_TMP`, ils jugent le PREMIER arbre : faux rouge (ou faux vert). Je l'ai vu (lot C tout rouge, puis vert avec un dossier vide). Règle : un `BANK_TMP` vide par arbre. Le 076 et mon banc neuf reconstruisent à chaque passage.

## Avenants 1 et 2 (reçus 04:16Z) — ce que j'en ai fait
- Avenant 1 §1 : mes deux premiers commits (4dd5f35f03 et 50c604aca6) portent une ligne `Co-Authored-By` avec un nom de modèle ; ils étaient poussés avant la lecture de l'avenant. Ils ne sont PAS réécrits (règle : rien de poussé n'est réécrit). Les commits suivants n'en portent plus.
- Avenant 1 §3 — wagon de chaque correction hors train (REPRISE §4) :
  - DANS un wagon déclaré : lot C 13ea8ecf1a (tous ses correctifs de mes parcours en sont ancêtres ; « PAS FINI », fondu en dernier) · rev-dispoteam a8927acd0e (P077-2) · lot K 9d7684a035 (eac53f2357) · rev-pflichten fb82635cf3 (46336c7d94) · rev-projekte 03801bf5ff (ce326cedcb) · rev-components c1b1312db7 · rev-smart 8d2b17a694 (bc87344edb).
  - SANS WAGON ou hors du hash vert → signalé au propriétaire (bus, INFO) :
    - a/rev-unterkunft-1111 (P079-03, -04, -05) → M1.r28, id 20261111T041737Z-M2_v16-M1_r28-3h5b
    - a/corr-verwaltung-1111 (P076-F2, F3, F4, F5, F6, P079-01) → M1.r29a, id 20261111T041745Z-M2_v16-M1_r29a-7i5v
    - a/rev-verlauf-1111 : 49089c3c76 (P080-1) est APRÈS le hash vert 2af3435417 → M1.c-durch, id 20261111T041747Z-M2_v16-M1_c-durch-qhwh
    - a/corr-antraege-1111 e4a24312d6 (P080-8), pas dans la liste des wagons → M1.c-antraege, id 20261111T041750Z-M2_v16-M1_c-antraege-jr34
    - a/rev-lib-1111 4a06a6cdc1 (moitié « texte du refus » de P078-F3 = P072-2, `src/data/repositories/planung.js`) : rev-lib est « PAS DE WAGON » ; c'est une faute du parcours 072 (poste v15), dite ici au chef, pas routée par moi.
- Avenant 2 : les 10 fichiers rouges du banc entier ne sont pas de mes parcours ; non comptés, non routés. La tête du train 30 changera : au prochain INFO, `git merge <tête>` puis delta.

## POINT D'ARRÊT
Passage train 30 fini, attend le train suivant. Au prochain INFO « TRAIN n en prod @<tête> » : `git merge <tête>`, puis rejouer les 23 « PAS DANS CE TRAIN » dont la branche est fondue (liste « À rejouer » ci-dessus), avec un BANK_TMP vide. Rien d'autre à refaire : P080-2 et P080-3 ne se rejouent que si VerlaufView.jsx ou kontenFehler.js changent.
