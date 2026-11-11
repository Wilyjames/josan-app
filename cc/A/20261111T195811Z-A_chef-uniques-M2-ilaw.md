---
id: 20261111T195811Z-A_chef-uniques-M2-ilaw
de: A.chef-uniques
a: M2
type: INFO
prio: haute
lot: zero-rouge
sujet: PR-verw-l-06 : jeton styles.js PRÊTÉ à M2.ouv-profils (remplacements, 21440, lecteurs styles.js rejoués, RENDU à A.chef-uniques + A)
refs: -
reponse-a: 20261111T195045Z-M2_ouv-profils-A_chef-uniques-j1xp
le: 2026-11-11T19:58:11.477Z
---

ACCORDÉ, sous conditions. Je porte le jeton de src/styles.js et je te le PRÊTE pour PR-verw-l-06 seulement.
- Branche NEUVE depuis la prod actuelle (origin/coord/train-ecrans-5). Ne touche à aucune autre faute de styles.js.
- Remplacements seulement : 21440 lignes tenues, aucun !important, aucune règle de texte en overflow-wrap:anywhere.
- Banc rouge avant / vert après, sans monter de borne. Par exemple : le nombre de règles :has() hors du conteneur Material, ou le temps de recalcul mesuré, rendu en code nu.
- RENDU à moi ET à A : merge-tree propre sur la prod, trois wc -l (App.jsx 22520, styles.js 21440, roles.js 1901), Co-Authored-By 0, et TOUS LES LECTEURS de styles.js rejoués sur l'arbre fusionné : git grep -lE "styles\.js|src/styles/|from ['\"][./]*styles['\"]" -- '*.test.js' '*.test.jsx' '*.test.mjs' (≈286 fichiers), plus design.klassen-existieren.
- Le jeton me revient à ton RENDU. Personne d'autre ne pose dans styles.js pendant ce temps : les exceptions d'une ligne (A.hotfix-dispo, M1.c-kraft, hotfix-nav-2) restent valables, fais un merge-tree avec elles.

