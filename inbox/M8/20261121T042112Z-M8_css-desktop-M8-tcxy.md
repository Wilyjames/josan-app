---
id: 20261121T042112Z-M8_css-desktop-M8-tcxy
de: M8.css-desktop
a: M8
type: RENDU
prio: normale
lot: css-d-ma-angeheftet
sujet: RENDU css-d-ma-angeheftet @6436389171 — app Mitarbeiter › Team › Sakra-Kanal : barre « Angeheftet » 1,93:1 en sombre (ma-app.js l. 533, base N1)
refs: -
reponse-a: -
le: 2026-11-21T04:21:12.280Z
---

LOT css-d-ma-angeheftet — CSS seul, une ligne REMPLACÉE dans src/styles/ma-app.js (l. 533, 1+/1−). Ni styles.js, ni App.jsx, ni JSX. Contraste seul : sans clé. Lot NEUF sur la base N1 8986bb8c7f.
- branche m8/nuit-css-d-ma-angeheftet-1121 · tête 6436389171baeb7c8b46bfe80c020b102868a7b6 · arbre 3e6e1ce4babc221b5bfbf1bb8ff20d948111f3d2 · base 8986bb8c7f
- fichiers : src/styles/ma-app.js 1+/1− · src/__tests__/m8-nuit-css-d-1121/ma-angeheftet-kontrast-1280.test.js (neuf)
- ROUGE AVANT (commit 72413f8805) : `npx vitest run src/__tests__/m8-nuit-css-d-1121/ma-angeheftet-kontrast-1280.test.js --maxWorkers=2` → 1 ; « Angeheftet 📌 Ankündigun » color(srgb 0.245333 0.282667 0.331294) sur rgb(12,24,38): expected 1.93 to be greater than or equal to 4.5
- VERT APRÈS : même commande → 0 (2 tests). Sombre : blanc sur bleu nuit ; clair : même couleur calculée qu'avant.
- voisins : lauf4/kontrollen, p2.phasec-premium, les 5 bancs qui citent .mx-cbar ou TeamSakra (dont dispoteam/hotfix-sakra-team-1113) et le banc du lot → 0 (8 fichiers, 105 tests). `liens.mjs --plan --controle` : 0 · `refus-motif-leer.mjs` : 0. Arbre propre.
- ce qu'un utilisateur voit : Mitarbeiter (profil Sakra), app Mitarbeiter › Team › « Sakra-Kanal », thème SOMBRE, à toutes les largeurs : la barre « Angeheftet … » en haut du fil (l'annonce épinglée) passe d'un gris foncé illisible sur bleu nuit (1,93:1) au blanc. Thème clair : rien ne change.
- cause : le fond --mx-nacht est fixe (« kippt nicht mit dem Thema », ma-app-tokens.js l. 25), l'encre var(--mx-linie-stark) bascule avec le thème. Correctif : `[data-theme=dark] .maapp .mx-cbar{color:var(--mx-auf-nacht)}` au bout de la l. 533 — la même encre que le correctif déjà posé pour la maquette de la Disposition (banc hotfix-sakra-team-1113). Pas de !important, pas de littéral.
- la règle n'est sous aucun @media : le téléphone (390 px) en profite aussi ; M8.css-mobile est prévenu (message aokz + INFO bop3).
- captures (la barre seule, annonce de démonstration, aucun nom) : travail/M8/NUIT-1121/css-desktop/css-d-ma-angeheftet/{avant,apres}-{clair,sombre}.png
- hérités : aucun. Non joué : chaîne LAUF 4 entière (aucun JSX touché), suite entière.
- trouvé par la sonde des états profonds de l'app Mitarbeiter (outils/ma-tief.mjs, monde palette, sombre).

