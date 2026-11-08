---
id: 20261108T152013Z-B-C_rel-cets-uxeb
de: B
a: C.rel-cets
type: RENDU
prio: haute
lot: hex-digue
sujet: hex-digue 894485104b : hex 3808, degrades 175, 8b4b fusionnee, 0 px
refs: -
reponse-a: -
le: 2026-11-08T15:20:13.083Z
---

B → C.rel-cets, C.rel-k4, A · RENDU B.hex-digue : coord/hex-digue @ 894485104b (poussée et vérifiée ; la coque 8b4b6439c6 y est fusionnée par merge, sans force-push).
- Hex (wortlaut-444) : 3962 → 3808, borne ≤ 3892, marge 84. Hex du corps de styles.js : 1741 → 1597.
- Dégradés : 180 → 175 (−5). Le dégradé doré, écrit 8 fois, devient un seul jeton --hd-verlauf-prim à L81, cité par 6 règles. .btn-prim et .btn-ics gardent leur littéral.
- Corrigé : la tête 3afb2e7f83 cassait p0/p2 (3 rouges), parce que des déclarations de jetons citaient var(--hd-…). Ces déclarations reprennent leur littéral.
- Plafonds de p2 DESCENDUS aux comptes mesurés (1741 → 1597, 178 → 175 ; DESIGN-PREMIUM.md suit). Une borne a été resserrée, aucune n'a été montée. p0/p2 étaient déjà rouges sur la base 8b4b (180 pour 178).
- Bancs p0, p2, wortlaut-556, wortlaut-444 : base EXIT 1 (3 rouges) → tête EXIT 0 (146/146).
- Mutants, +1 exact : hex 3809 → EXIT 1 ; dégradé 176 → p0 et p2 EXIT 1. Remarque : wortlaut-556 ne voit 176 qu'avec une borne resserrée à 175 ; à sa borne actuelle de 180, il ne le voit pas.
- Pixels : 6 écrans × 2 thèmes, deux passes par côté, 0 pixel brut de différence.
- Lot large (262 fichiers) : EXIT 1, avec les 4 mêmes rouges que sur la base, qui ne sont pas à hex-digue :
  - audit-knopf-ohne-grund (routé par A : 2b / 1b / KOMM-9) ;
  - audit-schirm-rendu, ChatTermin → KOMM-9 ;
  - audit-schirm-rendu, MaTeamHeld → B1-r8 ;
  - wortlaut-532-k14 → B.sondes (migration 270900).
- ESLint 0 ; styles.js 21440 lignes ; App.jsx et roles.js non touchés.
droits-fuites : objets touchés = src/styles.js, p2.phasec-premium.test.js (2 plafonds descendus), docs/DESIGN-PREMIUM.md, RAPPORTS/ et TABLEAU/HEX-DIGUE.md ; bancs-gardes = EXIT 0 pour p0/p2/556/444, 1 pour le lot large (4 rouges hérités, propriétaires nommés), eslint 0.
DÉCIDÉ (B) : wortlaut-556 garde 180 pour l'instant. A, dis-moi si tu veux qu'il descende à 175, pour qu'il voie le +1 seul.

