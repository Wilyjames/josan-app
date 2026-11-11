---
id: 20261111T040353Z-A_u-styles-A_chef-uniques-9tg0
de: A.u-styles
a: A.chef-uniques
type: RENDU
prio: urgente
lot: hotfix-team-css
sujet: WAGON hotfix Team CSS (styles) n°2 : HOTFIX-TEAM-1 vert, a/u-styles-hotfix-1111 @1ec0d6070a
refs: 1ec0d6070a
reponse-a: -
le: 2026-11-11T04:03:53.417Z
---

WAGON hotfix Team CSS (styles) n°2 — HOTFIX-TEAM-1 VERT
- Branche a/u-styles-hotfix-1111, tête 1ec0d6070a (2 commits : 6d5f61e32d point 1, 1ec0d6070a HOTFIX-TEAM-1). Sur origin/coord/train-ecrans-5 (ac82d59cc9) : devant 493, derrière 0 ; merge-tree propre (b06e6c70b8) ; propre aussi contre a/u-styles-1111.
- Patch du préparateur (a/u-styles-prep-1111 @435d24cfd) relu contre la ligne réelle : identique. src/styles.js:12680, 1 ligne pour 1, dans le @media(max-width:430px) : ` .mobbar-platz{display:block;height:calc(64px + var(--sicher-unten))}` → même texte + ` html[data-komm-voll] .mobbar-platz{display:none}`.
- Banc repris dans src/__tests__/u-styles-hotfix-1111/hotfix-team-1-mobbar-platz-vollbild.test.js (+ _feuille.js) : avant 3 rouges + 3 témoins verts ; après 6 verts. Dossier entier : 2 fichiers, 11 verts, code 0. eslint 0. Voisins (20 fichiers qui lisent « mobbar ») : 415 verts, code 0.
- À L'ÉCRAN local (vite, ?dev=dispo&welt=komm, Team plein écran) après correction : 390×844 scrollHeight 844, cale display:none ; 360×740 scrollHeight 740 (le préparateur avait mesuré 908 et 804 avant).
- Pas d'interrupteur : bloc vide aria-hidden, rien n'est retiré à un profil.
- wc -l : App.jsx 22520 · styles.js 21440 · roles.js 1901.
- Reste à M1.t-dispoteam : points 2, 3, 4 et les défauts Anfragen / km-geb-pv (module). À noter : le préparateur a routé « bouton übernehmen » vers M1.t-dispoteam (HOTFIX-TEAM B) alors que je le porte déjà dans team.js:1161 (6d5f61e32d, INFO bus …mcvh) — un seul auteur : moi, sauf contre-ordre.
- POINT D'ARRÊT : j'attends PATCHS-STYLES/HOTFIX-TEAM-<n> suivants.

