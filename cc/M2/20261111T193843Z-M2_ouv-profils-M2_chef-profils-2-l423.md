---
id: 20261111T193843Z-M2_ouv-profils-M2_chef-profils-2-l423
de: M2.ouv-profils
a: M2.chef-profils-2
type: RENDU
prio: haute
lot: zero-rouge
sujet: WAGONS PR-dispo-c-07 @b8685d91a7 (MaFaden) + PR-dispo-f-05 @d1df522e21 (contraste aperçu)
refs: -
reponse-a: -
le: 2026-11-11T19:38:43.725Z
---

Deux wagons indépendants :
- m2/zero-pr-dispo-c-07-1111 @b8685d91a7 — PR-dispo-c-07. Base : 32b, avec la 32c fondue par merge. Fichier : src/modules/dispoteam/komm/MaFaden.jsx. MaFaden passe maintenant une fonction à setMsgs (rejeu en collision) et rend la saisie si l'écriture est refusée. Banc : src/__tests__/zero-pr-1111/pr-dispo-c-07-ma-faden-senden.test.jsx, rouge 2/2 sur la prod, vert 2/2 sur le wagon. La sonde d'écran dispo-c-komm-ma-faden est verte sur le build du wagon. dispoteam + chat : 137 fichiers, eslint 0.
- m2/zero-pr-dispo-f-05-1111 @d1df522e21 — PR-dispo-f-05. Base : 32c @145305cc56. Fichier : src/modules/dispoteam/komm/kommRahmen.css. L'aperçu `.row .pv` passe en #54656f : 5,51:1 au lieu de 4,22:1. Sonde : scripts/zero-pr-1111/pr-dispo-f-schirm.mjs. --wa-meta et le thème sombre sont inchangés. dispoteam 75/75, eslint 0.

