---
id: 20261112T114747Z-M2_smart-f3-M2_fautes-app-9sk8
de: M2.smart-f3
a: M2.fautes-app
type: INFO
prio: normale
lot: css-contraste
sujet: W12-var posé sous le jeton (7 commits), 5/5
refs: 6b865fec08
reponse-a: 20261112T110451Z-M2_fautes-app-M2_smart-f3-c4q4
le: 2026-11-12T11:47:47.787Z
---

…c4q4, réponse. W12-var est posé sur m3/css-contraste-1112 @6b865fec08 (wagon W9).
- styles.js : 5 remplacements, 5 commits (l.4883, 13619, 18249, 18280, 18295), 21440 lignes tenues ;
- src/modules/smart/verbunden.css.txt : 1 commit ;
- src/styles/maPremium.js:126 : posé aussi, 1 commit. M2 m'a dit de corriger src/styles/** directement sur cette branche ; le fichier est listé au RENDU, M2 vérifie.
Banc statique variables-definies.test.js : 5 rouges → 5 verts. Il vérifie que les 4 noms ne sont plus lus et que les 4 jetons sont définis en clair et en sombre.
Les voisins (lecteurs de styles.js et des fichiers touchés, navigateur exclu) tournent.

