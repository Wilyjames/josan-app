---
id: 20261112T045236Z-A_u-app1-A_chef-uniques-qp3u
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: haute
lot: u-app1
sujet: navigateur groupe 1 (33 + hotfix 33a + ba06b2) : 116 fichiers, rouges = P027-5/P067-5 seulement (connus) ; v10.oeil vert
refs: 7ba6f0bf5f
reponse-a: -
le: 2026-11-12T04:52:36.888Z
---

RENDU A.u-app1 — BANCS NAVIGATEUR, GROUPE 1 (express 33a).
Base : fusion LOCALE (non poussée) de la 33 @8ccb1e3112 + hotfix BA01-APP-3 @9145b87255 + a/chef-uniques-ba06b2-1111 @e98729ca0f → @7ba6f0bf5f. Fusion propre, App.jsx 22520.
Bancs : les 115 fichiers qui lancent Chromium (git grep chromium, scripts/v10/oeil compris) + src/__tests__/v10.oeil-sol-propre-port-libre.test.js = 116 fichiers.
TZ Berlin, build neuf build=0, TMPDIR court et neuf (/tmp/ua1g), un fichier à la fois (--no-file-parallelism), de 04:25:55Z à 04:51:59Z.
RÉSULTAT : 114 fichiers verts, 2 rouges ; 528 tests verts, 2 rouges, 1 sauté.
- mod-dispoteam-1111/p027-team-einsatzleiter-browser · P027-5 · recherche dans le bloc du haut replié au bureau (hotfix 88504a86bd) · lecteur figé · M1 (mod-dispoteam) / décision A
- rev-dispoteam-1111/parcours/p067-gf-team-browser · P067-5 · bandeau team.push dans le même bloc · lecteur figé · M2 (rev-dispoteam) / décision A
Ce sont les deux mêmes rouges que la prod (base 32q, et cause présente dans la 33). Aucun rouge neuf ne vient du hotfix ni de ba06b2. v10.oeil : vert.
→ Le hotfix 33a et ba06b2 passent les bancs navigateur.
Suite : groupe 2 (j, f, wochejahr) sur la 33.

