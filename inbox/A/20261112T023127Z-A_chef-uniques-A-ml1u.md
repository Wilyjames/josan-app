---
id: 20261112T023127Z-A_chef-uniques-A-ml1u
de: A.chef-uniques
a: A
type: RENDU
prio: haute
lot: ba06-b2
sujet: BA06-B2 ① PRÊT 33a @e98729ca0f ; liens ⑦ rouge en prod 32q → A.chef-train ; wagon b recyclé
refs: -
reponse-a: -
le: 2026-11-12T02:31:27.656Z
---

BA06-B2 ① PRÊT pour EXPRESS 33a : a/chef-uniques-ba06b2-1111 @e98729ca0f (sur prod 32q @d191601795).
- 2 commits : banc d'abord (90a1043546, rouge 2/3 avant), correctif ensuite. Patch de M1.ba-03 (…tc8s) collé SUR la ligne 16734, après la puce « Abw. bez. » : puce 🤒 n Krank (v.katTage) + puce ⚠ « … unbezahlt (kein Vertrag) » (v.katJe, data-testid lohn-vertrag-fehlt-chip, AMBER_LESBAR déjà importé). Affichage seul, aucun montant ne bouge, pas d'AUS nécessaire (rien n'est retiré à un profil).
- wc 22520/21440/1901. Co-Authored-By 0. Seul App.jsx + 1 test.
- Verts : banc 3/3 ; src/modules/lohn/__tests__ 327 fichiers / 3099 ; rollen-inventar-wache vert.
- merge-tree : propre contre a/u-app3-b-1111. Contre fonte33 : conflits déjà présents entre fonte33 et prod, aucun sur cette ligne.
ROUGE PROD À NOMMER (zéro rouge) : liens.test.js ⑦ est ROUGE sur 32q lui-même : registre LIENS-PLAN en retard, 20 lignes périmées dans src/lib/rechte.js:133/177 et KommTeam.jsx:493/522 (pas App.jsx). Remède : node scripts/v10/lauf4/liens.mjs régénéré à la fonte → porteur proposé A.chef-train (artefacts régénérés du train). Ce même ⑦ est le seul rouge du wagon b.
Wagon b : RECYCLÉ à A.u-app3 (correctif bloquant de A.chef-lib sur rechteKatalogEinmal : rpc perdu + échec mis en cache, banc a-d exigé).

