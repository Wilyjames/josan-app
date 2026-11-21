RENDU TÊTE DE POSE n°10 vw17 (2026-11-21T08:54Z) — LOT SEUL, touche les appelants Lohn de maPlanbar (OUI M3 de pose : cupy). Aucun changement de code : fusion SANS conflit.
- branche m8/nuit-pose-vw17-1121 · tête 2f73e4667a20dc264456a3e665522c9bcb7c1964 · arbre dec72a90ca9bef3e02c3510750ea733186bf75fb · commit de fusion (auteur M8 <m8@bus>), parents 0d7d3389d3 (HN5 réparé, m6/hn5-fix-1121) et 8d0067923d (m8/nuit-vw17-lesefehler-inert-1121).
- git merge-tree --write-tree 0d7d3389d3 8d0067923d → 0 (arbre dec72a90ca, = l'arbre de la tête).
- git diff --stat 0d7d3389d3 HEAD → 4 fichiers, 154+/6−, AUCUNE suppression de fichier, aucun fichier > 25 lignes retirées (l'ancienne base a4b02be053 ne retire rien de N2) :
  docs/schalter/verwaltung-lesefehler-nicht-planbar.md +17 ; src/__tests__/nuit-1121-personal/vw17-lesung-gefallen-erreicht-den-hook-nicht.test.js +114 ; src/modules/verwaltung/leseFehlerUrteil.js 21+/4− ; src/modules/verwaltung/repository.js 2+/2− (fusion automatique « Auto-merging », sans conflit). Aucun fichier lohn touché. Aucun fichier unique.
- build : 0.
- CHAÎNE LAUF 4 entière, codes nus : kontrollen.mjs 0 (point fixe dès le 1er passage, *.kontrolle.json inchangés) ; liens 0 ; liens --plan 0 ; --tabellen 0 ; --ancres 0 ; profil-tage 0 ; joubar 0 ; ecran/leseplan 0 ; leser-anker --tabelle 0 ; --lots v3 --tabelle 0 ; --lots kontrolle --tabelle 0 ; leser-anker-poser 0. Elle a réécrit 13 artefacts, horodatage seul (14+/14−) ; bancs src/__tests__/lauf4 joués DESSUS → 0 (244 fichiers, 2369 verts, 5 sautés) ; puis artefacts REMIS (git checkout -- docs) : AUCUN ARTEFACT POSÉ.
- bancs du lot : vw17-lesung-gefallen-erreicht-den-hook-nicht + verwaltung/__tests__/vw17-lesefehler-nicht-planbar ; + audit-schirm-rendu.test.js ; + TOUS les bancs *palette* et mq2-generator-regen (palette origin/coord/uebergabe @33333e3848 récupérée : ① joué, pas sauté) → 0 (28 fichiers, 600 verts).
- modules ENTIERS : src/modules/verwaltung → 0 (134 fichiers, 1599 verts) ; src/modules/lohn → 0 (390 fichiers, 3539 verts).
- voisins : lauf4/kontrollen + droits-fuites* + m2-audit-verwaltung* → 0 (18 joués, 12 sautés par leurs propres gardes, 223 verts).
- non joué : suite entière (la tienne / M6).
- effet visible : aucun sous AUS (clé verwaltung:lesefehler_nicht_planbar, AUS en prod) ; sous « an », la règle du miroir décrite dans le RENDU ig69.
