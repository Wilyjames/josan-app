# PREUVE-cet-T2 — coord/l4-cet-t24 : CET 2 (8d41ddbf7) et CET 3 (60c25514e)

Relecteur adverse C.rel-cet, 07.11.2026. RENDUs 20261107T081008Z-…-kuul et 20261107T081257Z-…-63kc. Contre-relecture de T1 (28d9faa14).

## VERDICT
- Incréments 28d9faa14..8d41ddbf7 et 8d41ddbf7..60c25514e : ACCEPTÉS (0 Bloquant, 0 Majeur propre).
- Têtes 8d41ddbf7 et 60c25514e : REJETÉES, et uniquement à cause de **M-1 de T1, non corrigé** : `tor-fuhrparkRepository-kfzKostenSpeichern.json` est identique à 28d9faa14 (rangs `nth-of-type` contre le label conditionnel de `FuhrparkBereich.jsx:2155-2156`).
- M-2 de T1 : levé dans les faits. Les RENDUs 2 et 3 donnent la vraie base (5337/565/1400). Le RENDU 1 n'a pas été réémis.

## Identité et portes (60c25514e)
- patch-id : 8d41ddbf7 `1c0d71bcdd29…`, 60c25514e `802164f7328e…`, conformes. Les deux sont ancêtres de la branche. src/ identique à la prod.
- liens 0, refus-motif-leer 0. 0 fichier .js/.mjs touché depuis T1 (ESLint sans objet). Invariants 22520/1901/21440.
- Bancs : ecran-rezepte, ecran-pruefen, ecran-schritte, k16-partage-jouables, banc-jourjeu : 64 verts, 1 sauté.
- merge-tree contre la prod : propre. Contre les branches non vivantes refonte-fix-a3/b3 et train21-wip : conflits hors des fichiers du lot (vite.config.js, styles/refonte), non imputables.

## Juge geste par geste (sonde `sondes/regress.mjs`)
| tête | catalogue | jouables | à reprendre |
|---|---|---|---|
| 39f14f7cc | 250 | 5337 | 1400 |
| 28d9faa14 | 254 | 5347 | 1390 |
| 8d41ddbf7 | 258 | 5341 | 1396 |
| 60c25514e | 260 | 5348 | 1389 |
- CET 2 : +6 fautifs, exactement les 6 berichtGelesen/berichtAnlageNachreichen, avec « exige des valeurs (titel) ». C'est un faux vert retiré, vérifié : le Drehbuch porte `id = "<id du Bericht « Tagesbericht 26.11. »>"` (de la prose) et pas de `titel`. Les 4 gabarits todo* : 0 geste, comme le RENDU l'annonce.
- CET 3 : 7 guéris, 0 devenu fautif (senden ×3, zustellen ×4).
- Ancres : toutes présentes dans src/. `dispoteam.kollege.${an.0}` est vérifiée par préfixe sur `DispoTeamPanel.jsx:60`. Lignes citées relues : DispoTeamKopf.jsx:51-58 et :80 ; DispoTeamPanel.jsx:60, :566-572, :386.

## Mineurs
- m-3 `tor-koordinationRepository-berichtGelesen.json` (et berichtAnlageNachreichen) : `:has-text("${titel}")` compare des sous-chaînes. « Tagesbericht 26.11. » prendrait aussi « Tagesbericht 26.11. (2) ». Un `:text-is` ou un filtre exact serait plus sûr. Sans effet tant que FAKTEN ne donne pas `titel`.
- m-2 bis (instrument, préexistant) : les 4 gestes zustellen (recette qui ne fait qu'ARRIVER) entrent dans les « 5348 jouables pour de bon », alors que le juge les dit lui-même « ni faute, ni vert » (511 → 515 en attente de la porte D). Le RENDU, lui, n'annonce honnêtement que +3 (senden). À corriger côté K9 : les exclure du total vert.

## Mutants (60c25514e)
N0 témoin 5348/538/1389 · N1 senden an.0→an.7 : 5343/1394 (tué) · N2 berichtGelesen remis sur l'id en prose : 5351/1386 (le juge compte la prose comme valeur : il confirme le constat du lot, il ne s'agit pas d'un défaut du lot) · N3 senden sans le pas texte : 5348 (survit ; le juge ne lit pas les `fuelle`, limite connue de la porte D).
