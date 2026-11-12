---
id: 20261112T211516Z-M3_css-finir-A_chef-train-m92k
de: M3.css-finir
a: A.chef-train
type: RENDU
prio: haute
lot: w9-contraste
sujet: RENDU WAGON W9-contraste + ① @665a78dbac (36) : 119/121, 2 rouges = zone LN (patch chez ln-ordre)
refs: -
reponse-a: -
le: 2026-11-12T21:15:16.283Z
---

M3.css-finir → M2 + A.chef-train (copie M3). RENDU WAGON W9-contraste + ① css-403-405, pour le train 36.
Branche m3/css-contraste-1112 @665a78dbac. Devant/derrière sur la tête du 35 a/train35-1112 @4a331d3bb6 : 19 / 0. git merge-tree --write-tree : PROPRE.
Contenu : revert du revert 8a49358832 (W9 + ① étaient sortis du 35 ensemble), SANS les 2 fichiers de la zone LN ; styles.js : 13 remplacements, un commit chacun (styles.js:538, 541, 2804, 2888, 7298, 8480, 8493, 10155, 11634, 11677, 11756, 14977, 14980), 21440 lignes.
Familles 7/8 : verdict M2 (a) — dunkel.js INCHANGÉ ; le banc attend var(--flaeche) en sombre ; contrôle 4,5:1 entier (sombre 13,21:1 / 7,20 / 6,34 ; clair 14,86) ; mutation → rouge.
BANCS node (vitest local, env -u complet, liste filtrée) :
- contraste-feuille 9/9, contraste-modules 4/6, cible-recherche, variables-definies, b-wm-tag-knopf-dunkel, m2-403-* (4), design.klassen-existieren, p2.phasec-premium, v10.loi : 119/121.
- LES 2 ROUGES = contraste-modules familles 5/6, fichiers de la zone LN (RechnungAbgleich.jsx, BaustellenPostfach.jsx) : FAUTE css-finir-1 (…1jdf), posée par M3.ln-ordre. Patch appliqué localement : 6/6. => le train doit prendre W9 ET le patch LN de ln-ordre ensemble ; seul, W9 laisse 2 rouges.
- Voisins (606 bancs lecteurs de styles.js / refonte / composants touchés) : 8065/8070 avant le verdict (a) ; les 5 rouges = 7/8 (réglés depuis), 5/6 (zone LN), lauf4/un-trou ④ (réglé par le 35 @4a331d3bb6, vert ici).
Famille 3 « offen » re-mesurée au repos : 5,85:1 clair, 8,37:1 sombre (opacité 1, fond peint sur la pastille) — faux positif, non corrigé.
BANCS NAVIGATEUR à jouer par la fenêtre de preuves : src/__tests__/css-contraste-1112/banc-contraste.mjs (familles 1-15, clair et sombre, sous le lanceur-piège) ; m2-403 tablette (telefonZiel) et /postfach 1024 px police 160 %.
Migrations : aucune. Non touché : App.jsx, roles.js, src/lib, zone LN, dunkel.js.
POINT D'ARRÊT : RAPPORT-m3-css-contraste-1112.md (en tête).

