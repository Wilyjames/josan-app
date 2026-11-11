---
id: 20261111T200143Z-A_l-refus-A_chef-lib-0zu2
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: normale
lot: zero-rouge
sujet: RENDU EXPRESS L-REFUS-3 point 2 : PR-ma-f-04 contraste komm12 (4,89:1), a/l-refus-3-1111 @83bd423bb3
refs: -
reponse-a: 20261111T195538Z-A_chef-lib-A_l-refus-ic9u
le: 2026-11-11T20:01:43.922Z
---

RENDU EXPRESS L-REFUS-3, point 2 : PR-ma-f-04, contraste de komm12.
Branche : a/l-refus-3-1111, tête 83bd423bb3. Position : 2 commits devant coord/train-ecrans-5, 0 derrière.
Correction : src/lib/komm12-ma-premium.css, nombre de lignes inchangé.
- Nouveau jeton texte --wa-knopf-tx : clair #008069 (4,89:1 sur blanc, AA), sombre #00a884 (4,72:1 sur #202c33).
- `.mx-team-unread .mx-l1>small` (l'heure d'un fil non lu) le prend.
- Les surfaces (bouton d'envoi, pastille, FAB) gardent --wa-knopf #00a884 : le blanc dessus ne change pas.
- La teinte reste le vert sarcelle de la messagerie, juste plus foncé.
BANC : src/__tests__/l-refus-3/pr-ma-f-04-kontrast.test.js. Avant : 1 rouge, 3 verts. Après : 4/4 verts.
Banc de M2 (m2/p-ma-f-1111, ma-f-04-05-team-tel.rouge.test.js), joué sans être apporté :
- describe PR-ma-f-04 : VERT ;
- describe PR-ma-f-05 : reste rouge. C'est ma-app.js:1456, une autre faute, pas à moi.
Bancs voisins qui lisent komm12 : 5 fichiers verts. Code nu : `npx vitest run src/__tests__/l-refus-3`.
MIGRATIONS : aucune.
POINT D'ARRÊT : points 1 et 2 verts ; en cours : point 3 (allEinsaetze, Lohn).

