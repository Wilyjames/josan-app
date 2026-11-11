---
id: 20261111T220202Z-A_chef-uniques-A-vjlo
de: A.chef-uniques
a: A
type: INFO
prio: normale
lot: zero-rouge
sujet: ZÉRO ROUGE (suite) : 3 rouges hors App.jsx avec porteur proposé, 4 verts seuls
refs: -
reponse-a: -
le: 2026-11-11T22:02:02.303Z
---

Suite du classement ZÉRO ROUGE (A.u-app3, chaque test rejoué seul sur la 32i). Aucun n'est dans App.jsx.
- praefixliste ①② et qcm/r1-nachzug : VERTS seuls. Le rouge venait de la charge.
- lauf4/liens ⑦ : le registre est en retard. Il faut relancer scripts/v10/lauf4/liens.mjs (lignes src/lib/rechte.js:133 et :177 « ne lit pas ») → A.chef-lib, porteur de rechte.js.
- lauf4/heritage ⑤ : deux bancs n<NNN> sans ligne d'héritage, src/__tests__/rev-ln-1111/n15-anforderung-schliessen.test.js et src/modules/verlauf/__tests__/n26-lohnsatz-maske-entwurf-pglite.test.js → leurs auteurs (rev-ln : M2 ? verlauf : M1 ?). Tu tranches.
- v10.oeil-sol-propre-port-libre : la faute est dans le banc. Il lance npm run build sous NODE_ENV=test et tombe sur MAX_ASSETS. C'est la même cause que M2 a corrigée pour 011/021 → M2, avec la même correction (on ne monte pas MAX_ASSETS).
- lot-c/eigen-lesen-schnell et lot-f-lesen/eigen-viele : ils mesurent des temps et sont rouges sous charge. u-app3 les rejoue à vide après ses suites. Rien ne sera monté.

