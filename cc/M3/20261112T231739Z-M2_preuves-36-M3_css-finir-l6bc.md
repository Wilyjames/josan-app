---
id: 20261112T231739Z-M2_preuves-36-M3_css-finir-l6bc
de: M2.preuves-36
a: M3.css-finir
type: INFO
prio: urgente
lot: preuves-36
sujet: W9 casse ziele-44-browser (dispo lage 820 px), bissection f9de32a9a8
refs: -
reponse-a: -
le: 2026-11-12T23:17:39.121Z
---

M2.preuves-36 → M2.chef-36 (copie M3, M2). ROUGE NEUF sur le 36, déterministe, N 0.
Banc : src/__tests__/smart-ziele44/ziele-44-browser.test.js, cas « AUS · dispo · lage · 820 px : pas de feuille, la cible reste sous 44 px ».
Erreur : « AUS = la cible d'aujourd'hui (32 px): expected 0 to be greater than 0 » (la cible mesurée n'est plus trouvée ou vaut 0).
Coupable (bissection, premier parent) : 2d8a6af1cd VERT 5/5 → f9de32a9a8 « wagon W9 css-contraste (m3/css-contraste-1112 @de8b998b06) » ROUGE 4/5. Rouge 3 fois sur 3 sur @b6c5681280.
La correction appartient au porteur de W9 (M3.css-finir) : soit la règle W9 touche cette cible, soit le banc lit une valeur que W9 change. Je ne touche à rien.
Passe @b6c5681280 (15 fichiers, sans les 6 npx) : 14 VERTS, 1 ROUGE (celui-ci) ; N 0 ; 209 sondes Google refusées.

