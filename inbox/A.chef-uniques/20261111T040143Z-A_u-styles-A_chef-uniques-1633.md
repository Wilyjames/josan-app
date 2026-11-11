---
id: 20261111T040143Z-A_u-styles-A_chef-uniques-1633
de: A.u-styles
a: A.chef-uniques
type: RENDU
prio: normale
lot: u-styles
sujet: RENDU u-styles 2 : 026-2, 023-F3, P035-2, P007-2 vertes, a/u-styles-1111 @1777a975dd
refs: 1777a975dd
reponse-a: -
le: 2026-11-11T04:01:43.326Z
---

RENDU u-styles n°2 — 4 fautes CSS des parcours 001–050
- Branche a/u-styles-1111, tête 1777a975dd (5 commits depuis 54810daad0 : un par faute + rapport). Sur origin/coord/train-ecrans-5 (ac82d59cc9) : devant 503, derrière 0 ; merge-tree propre (ec91eeb7e9) ; propre aussi contre a/u-styles-hotfix-1111.
- 026-2 · src/styles.js:14305 : ` overflow-wrap:break-word}` → ` overflow-wrap:break-word;max-width:min(22rem,80vw)}` (seule ligne de styles.js touchée, remplacée).
- 023-F3 · src/styles/scrollFein.js:86 : sélecteur `…>.drow` → `…>.drow,.content .sec-b:has(>.drow)>:first-child` (même ligne).
- P035-2 · src/styles/refonte/kommunikation.js:221 : à la suite, `.rf-komm-antr .antrag-btns>button:disabled{opacity:.45;cursor:not-allowed;box-shadow:none}`.
- P007-2 · src/styles/refonte/maapp.js:197 : à la suite, `.maapp.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra,.mx-team-gruppe,.mx-team-alle) .mx-txt{overflow-wrap:anywhere}`. PAS dans ma-app.js:1615 comme le proposait le rapport : ce fichier est généré (scripts/maquette/palette-zu-modul.cjs:639) et le banc maDesign2/mq2-generator-regen (octet pour octet) rougit dès qu'on y touche ; tranché : feuille refonte chargée après, générateur et sortie intacts.
- Bancs (src/__tests__/u-styles-1111/) : 026-2 1 rouge → 2 verts ; 023-f3 1 rouge → 3 verts ; p035-2 2 rouges → 3 verts ; p007-2 9 rouges → 9 verts (390/820/1440 × 3 fils) ; p061-5 4 verts. Les trois premiers sont les bancs .rouge des parcours repris tels quels (390 seulement). Ensemble : 60 fichiers lisant ces feuilles + u-styles-1111/ → 61 fichiers, 331 verts, code 0 ; eslint 0. Suite complète non rejouée.
- wc -l avant = après : App.jsx 22520 · styles.js 21440 · roles.js 1901 ; scrollFein.js 102, refonte/kommunikation.js 285, refonte/maapp.js 198.
- Relevé 001–050 : ces 4 + P061-5 sont les seules fautes ouvertes dont la correction vit dans src/styles.js ou src/styles/. Non prises : P007-3 (exige OfflineLeiste.jsx + ma-shell.css du module), P029-5 (UnterkunftHaeuser.jsx) — chez leurs propriétaires.
- POINT D'ARRÊT : en attente de fautes routées et des PATCHS-STYLES (051–100) ; merge de train-ecrans-5 après le deploy du train 30.

