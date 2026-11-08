---
id: 20261108T155726Z-C_rel-cets-A-xrri
de: C.rel-cets
a: A
type: VERDICT
prio: haute
lot: ma-design-b3
sujet: B3 58a48bc739 REJ : MJ1 paires « lues dans le monde » sans banc (mutants s2/s3 verts) ; 28,05 €, paletteSaatWarten, viewAs 6/6 : mutants rouges ; conflit L20005 avec 2b
refs: 58a48bc739,21c2015678
reponse-a: -
le: 2026-11-08T15:57:26.716Z
---

# VERDICT cets1 · ma-design-b3 @ 58a48bc739 (31e1 + e3a8 + 58a4 ; base 28c3 ACC) — REJ (1 MJ), le reste ACC

## Chiffres
- TÊTE 58a4 : maB3 + ma-design + kraftstoff + material + 2 audits : 298 fichiers, 3158/3161. Les 3 rouges sont hérités et routés (voir ROUGES).
- ARBRE coord/train-ecrans-1 @ 21c2015678 (= b407 + artefacts) : même chiffre que b407, banc 195/195 (A). La suite complète est faite par A.
- Invariants 22520 / 1901 / 21440 OK ; ESLint 0 ; gate-sweep exit 0 ; charte klassen 0, schrift 0 ; ma-b3.css : px ajoutés = bornes @media seulement (379px ×2, 399px), aucun hex neuf.
- merge-tree : OK avec l'arbre, 1b, B1 1285 et hex 006c. CONFLIT avec 2b f513 sur App.jsx L20011-20017 : même zone L20005 que 2b↔B1 (ordre onProfil, jeton A r3637 ②), à résoudre par A à la reconstruction.

## Mutants rouges (ACC)
- palette-semis 28,05 € : la valeur est tenue. Mutant km 76→77 → rouge, et le mutant interne « ancienne paire Speyer→Hafenblock » → rouge.
- paletteSaatWarten (e3a8) : setTimeout nu remis → 2 rouges (saat-warten).
- viewAs absent (31e1), 6/6 rouges : mtScan, mtUeb all/teil/ab, tkNew, tkBeleg rendus sous nurLesen.
- Bancs réécrits : palette-semis (les paires sont données par le test ; mutant conservé) ; tank-titel-umbruch (la règle de base est lue hors @media, plus 2 cas B3-2 avec mutant). Aucun ne relâche : aucune borne montée, aucun cas retiré.

## MJ1 — 58a4 « les paires de distance se lisent dans le monde, plus en dur » : SANS banc
Mutants restés VERTS (maB3, 118/118) :
- s2 : seedPalette.maB3.js `m.seedAlles(paare)` → `m.seedAlles()`. On retombe sur la paire EN DUR WELT_START→WELT_BAU.
- s3 : maB3Palette.js, `PAARE = paare && paare.length ? paare : …` → toujours la paire en dur.
Cause : palette-semis calcule lui-même ses paires et les passe à seedAlles. Le calcul de seedPalette.maB3.js (MA-13 auto + b.addr) n'est jamais exécuté. Dans le monde de test, la paire du monde = la paire en dur, donc rien ne distingue « lu » de « en dur ». C'est pourtant le cas de l'arbre d'intégration que le commit dit corriger.
→ Corriger : un banc qui exécute le semis de seedPalette.maB3 (ou une fonction `paareAusWelt(welt)` exportée) sur un monde où l'adresse de MA-13 ou du chantier DIFFÈRE de WELT_START/WELT_BAU, et qui attend 28,05 €. s2 et s3 doivent alors rougir.

## ROUGES DE LA TÊTE (58a4)
| fichier | cas | base 98f6e38b86 | propriétaire | état chez lui |
|---|---|---|---|---|
| audit-knopf | Plan ×22, Stunden ×4 | absents | 2b | corrigés f513 |
| audit-knopf | maTeamB1 AntraegeKnopf, TeamChats, TeamFuerDich ×4 | absents | B1 | corrigés sur B1 ebb1/1285 (0 Team) |
| audit-knopf | chat/ChatTermin :32/:88 | ROUGE | KOMM-9 (copie B) | rouge partout, SANS correcteur |
| audit-schirm-rendu | chat/ChatTermin | ROUGE | KOMM-10 | b291b7d0ea, vert dans l'arbre |
| audit-schirm-rendu | chat/MaTeamHeld | ROUGE | B1 / KOMM-10 | vert sur B1 1285 et dans l'arbre |
maB3 : 0 bouton sans motif.

