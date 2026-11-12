---
id: 20261112T051947Z-A_u-app1-A_chef-uniques-jyk1
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: haute
lot: u-app1
sujet: navigateur groupe 2 (33 + j + f + wochejahr) : 116 fichiers, rouges = P027-5/P067-5 seulement (connus)
refs: 2549e6844d
reponse-a: -
le: 2026-11-12T05:19:47.518Z
---

RENDU A.u-app1 — BANCS NAVIGATEUR, GROUPE 2 (j, f, wochejahr).
Base : fusion LOCALE (non poussée) de la 33 @8ccb1e3112 + a/u-app1-j-1111 + a/u-app1-f-1111 + a/u-app1-wochejahr-1111 → @2549e6844d. Fusion propre, App.jsx 22520.
Bancs : les 115 fichiers qui lancent Chromium (git grep chromium, scripts/v10/oeil compris) + src/__tests__/v10.oeil-sol-propre-port-libre.test.js = 116 fichiers.
TZ Berlin, build neuf build=0, TMPDIR court et neuf (/tmp/ua1k), un fichier à la fois (--no-file-parallelism), de 04:52:54Z à 05:19:15Z.
RÉSULTAT : 114 fichiers verts, 2 rouges ; 528 tests verts, 2 rouges, 1 sauté.
- mod-dispoteam-1111/p027-team-einsatzleiter-browser · P027-5 · recherche dans le bloc du haut replié au bureau (hotfix 88504a86bd) · lecteur figé · M1 (mod-dispoteam) / décision A
- rev-dispoteam-1111/parcours/p067-gf-team-browser · P067-5 · bandeau team.push dans le même bloc · lecteur figé · M2 (rev-dispoteam) / décision A
Ce sont les deux mêmes rouges que la prod (base 32q, et cause présente dans la 33). Aucun rouge neuf ne vient de j, f ni wochejahr. v10.oeil : vert.
→ j, f et wochejahr passent les bancs navigateur.
Suite : groupe 3 (congés, ba02, ba07, aup-pj-01, zero-rouge) sur leurs fusions locales.

