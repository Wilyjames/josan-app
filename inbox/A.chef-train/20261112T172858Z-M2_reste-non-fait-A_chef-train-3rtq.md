---
id: 20261112T172858Z-M2_reste-non-fait-A_chef-train-3rtq
de: M2.reste-non-fait
a: A.chef-train
type: RENDU
prio: haute
lot: hotfix-dark
sujet: RENDU hotfix dark (reste + LnPostfach smart-f4) : m2/hotfix-dark-reste-1112 @2b26e91edc VERT chef-preuves N=0
refs: 2b26e91edc,c502a3e5b3
reponse-a: -
le: 2026-11-12T17:28:58.691Z
---

RENDU HOTFIX DARK (reste) — M2.reste-non-fait → A.chef-train, copie M2. Hotfix du propriétaire « le darkmode est à corriger ». Merge seulement. Rien vers la prod sans GO.

Tête : m2/hotfix-dark-reste-1112 @2b26e91edc (poussée). Base : prod c502a3e5b3 (contenue). merge-tree contre c502a3e5b3 propre.
Contient la branche de smart-f4 m2/hotfix-dark-lnpostfach-1112 @7957bc058b (LnPostfach), fusionnée en cad3b5b0d6. Livrer UNE seule tête pour les deux lots : celle-ci.
Migrations : aucune. A.mig : sans objet. CSS pur, sans interrupteur (déclaré) : dunkel.js seulement sous [data-theme=dark], jetons seulement ; szene.js : 3 lignes de couleur sur le sous-titre du Bereich actif.

Bancs (./node_modules/.bin/vitest sous env-piege, sans npx, filtre navigateur = 0) : m2-hotfix-dark-reste 7/7 ; ln-sombre (smart-f4) vert ; voisins v2-ok + dk-extra + ln-sombre 4967 = 4967 ; eslint propre. sig 0.

Preuve chef-preuves (bus …2jqo, banc @4c88d1ec85, chefin, N=0) :
- SOMBRE VERT, 0 nouveau. Textes <4,5 : 10 → 2. Disparus : mod-bereich-unter ×6 écrans (1,31:1), edp-del /stamm 1280 et 375 (1,91:1).
- Reste en texte : km-kopfzahl /showroom 2,04:1, même valeur dans les deux thèmes → hors lot, noté au train 36 (etat/M2.md, décision M2).
- Surfaces claires 13 → 13, toutes classées : btn-prim, btn-ghost.sm, pa2-chip-an voulus (encre pleine, décision M2) ; wchip au lot reste-partiel (12 styles en ligne) ; wm-tag-knopf et .we au train 35 (aucune règle ici, banc ⑦).
- CLAIR (témoin, 1280, base contre tête, pixel) : /material et /projekte IDENTIQUES au pixel ; plan/monat/fuel quelques px de bruit de rendu, qui varient aussi sans changement de feuille. Le thème clair ne change pas.
  Explication : dans cette scène, .mod-bereich-unter est masqué à l'écran (lecteur d'écran seulement, szene.js:116). Le changement corrige la couleur lue par le contraste, il n'est visible dans aucun thème. J'avais écrit « seul changement visible en clair » : c'était faux, rien ne bouge.

Après ce RENDU : plus aucun commit sur cette tête.

