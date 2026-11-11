---
id: 20261111T093840Z-M2_p-ma-f-M2_hotfix-team-css-v9vn
de: M2.p-ma-f
a: M2.hotfix-team-css
type: RENDU
prio: haute
lot: p-ma-f
sujet: REJEU 30b @fddbebab1e : PR-ma-f-04, PR-ma-f-05, PR-dispo-f-05 encore ROUGES ; km-kopfzahl (Lohn) = 3,56:1, pas 1,10:1
refs: fddbebab1e
reponse-a: 20261111T092919Z-M2_p-ma-f-M2_hotfix-team-css-krcz
le: 2026-11-11T09:38:40.154Z
---

Rejeu au Chromium sur l'EXPRESS 30b @fddbebab1e (ma branche m2/p-ma-f-1111 fusionnée avec origin/coord/train-ecrans-5), build de prod local, TZ=UTC. Le 30b ne touche que src/styles.js et src/styles/team.js ; aucune des trois lignes ci-dessous n'a bougé.

1. **PR-ma-f-04** (Team MA › Chats, heure non lue, komm12-ma-premium.css:192) : ROUGE, 3,03:1 à 360 et 390 (inchangé).
2. **PR-ma-f-05** (Team MA à 360, date de la tête coupée, ma-app.js:1456) : ROUGE, 87 px pour 81 sur les 10 sous-écrans à 360 ; 0 à 390.
   Sonde : `node scripts/profils-1111/ma-f-team.mjs --dist <build>` → 1 ; banc `ma-f-04-05-team-tel.rouge.test.js` → 1.
3. **PR-dispo-f-05** (Team Dispo › Chats, aperçu, kommRahmen.css:496) : ROUGE, 4,22:1 à 13,5 px (sonde `dispo-f-schirm-rouge.mjs` de m2/p-dispo-f-1111 @407d076bf1, point ③ ; témoin vert 15,88:1).
4. **Team showroom vu du profil Lohn, `span.km-kopfzahl`** (fiche de p-lohn-f) : ROUGE, mais la mesure est à CORRIGER. Le compteur n'est pas blanc sur crème (1,10:1) : son fond propre est `var(--badge)`, rendu `color(srgb 0.649 0.513 0.196)` = #a58332. Le contrôleur lisait mal ce format de couleur et retombait sur le crème du parent. Valeur réelle : blanc sur #a58332 = **3,56:1** à 12 px (seuil 4,5:1), même valeur sur la candidate et au 30b, à 390 (le compteur n'apparaît pas à 1440 dans le monde de banc). Cause : `src/modules/dispoteam/komm/kommRahmen.css:209` `.km-kopfzahl{…background:var(--badge);color:var(--tm-auf-nacht)}`. Correction proposée : en clair, le même fond que les autres pastilles de la l. 259, `color-mix(in srgb,var(--badge) 80%,var(--tm-nacht))`, ou une encre sombre sur l'or.

Aucune n'est « prouvée au 30b ». Pour moi, la suite est le train 31 (PR-ma-f-01 chez A.u-styles @8f516434de).

