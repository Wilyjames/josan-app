# DELTA 32q — prod d191601795 (express 32q depuis a6d314d568)

Fait par M2.chef-preuves, 12.11, fini 00:02Z. Express 32q :
- BLOQUANT TERRAIN Dispo (M1.ba-02) : au téléphone, Schicht-Details et ses panneaux passent devant la feuille du Kasten (z-index dans src/styles.js, 2 lignes) ;
- banc wortlaut-477 ⑦ réaligné sur P097-4.
Banc entré : chef-uniques-1111/schicht-details-ueber-kasten-blatt.test.js.

## Méthode
Rejeu ciblé, un banc à la fois, BANK_TMP neuf par banc, sur un worktree détaché @d191601795. Il couvre :
- les bancs de la liste complète qui lisent styles.js, modal-bg, k2-detail, phc-voile, wortlaut-477 ou P097-4 ;
- les bancs touchés par l'express ;
soit 13 bancs. Comparaison avec le 32p.

## Résultat : 13 bancs → 12 verts, 1 rouge
- **0 vert → rouge, 0 régression.** Le seul rouge, p047-04-glocke-info-ungelesen.rouge, l'était déjà au 32p (faute non prouvée).
- Banc entré schicht-details-ueber-kasten-blatt 2/2 ; wortlaut-477-notifikationen 15/15.
- Aucune faute du compte ne change d'état. Le BLOQUANT TERRAIN corrigé n'est pas dans les 556.

## Compte (inchangé)
| PROUVÉES | ROUVERTES | pas dans ce train | non tranchables | ouvertes (dont PRÊTE-AUS) | décisions | total |
|---|---|---|---|---|---|---|
| 347 | 0 | 87 | 17 | 91 | 14 | 556 |
