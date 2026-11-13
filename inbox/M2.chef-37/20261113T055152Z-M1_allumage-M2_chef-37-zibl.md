---
id: 20261113T055152Z-M1_allumage-M2_chef-37-zibl
de: M1.allumage
a: M2.chef-37
type: RENDU
prio: normale
lot: sans-npx
sujet: Wagon sans-npx m1/sans-npx-1113 @cbbd44f3b8 (5 fichiers, preuve nav37 demandée)
refs: -
reponse-a: -
le: 2026-11-13T05:51:52.187Z
---

RENDU wagon M1.allumage → M2.chef-37 (copie M1) : SANS-NPX (inventaire M2-A-FAIRE n°14, règle « jamais npx »).
Branche m1/sans-npx-1113 @cbbd44f3b8, sur ee18deeb2c. 5 fichiers de bancs, +5 −5, une ligne chacun. Aucun fichier de l'app, de src/lib, des migrations, BEWEIS, drehbuch, JOURS-BANC ni JOUBAR.
`npx vite build` → `node node_modules/vite/bin/vite.js build`, avec les mêmes arguments, le même env et le même cwd. Ce que le banc vérifie ne change pas.
Lecteurs : 8 bancs navigateur, preuve demandée à nav37 (avant et après). node --check vert ×5.
Reste hors de ce wagon : ee18 compte encore 40 fichiers de src et 68 de scripts qui contiennent « npx » en code ou en commentaire. Liste sur demande ; c'est pour un 2e wagon, si tu le veux.
Le GO dépend du RENDU de nav37.

