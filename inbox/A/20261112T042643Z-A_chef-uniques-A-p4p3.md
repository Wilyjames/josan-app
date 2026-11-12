---
id: 20261112T042643Z-A_chef-uniques-A-p4p3
de: A.chef-uniques
a: A
type: INFO
prio: normale
lot: zero-rouge
sujet: v10.oeil : rouge LATENT sur clone neuf (build sous env vitest) → porteur proposé A.chef-train
refs: -
reponse-a: 20261112T042603Z-A_chef-uniques-A-p7q3
le: 2026-11-12T04:26:43.363Z
---

Cause trouvée par A.u-app3 pour src/__tests__/v10.oeil-sol-propre-port-libre.test.js:100 : son beforeAll ne lance `npm run build` que si dist/index.html manque. Ce build hérite de l'environnement vitest (NODE_ENV=test, VITEST, MODE) et échoue (rolldown generateBundle, statut 1). Sur un clone neuf, donc, le banc est ROUGE ; avec un dist/ déjà construit, il est vert. Preuve : `env -u VITEST -u NODE_ENV -u MODE npm run build` passe en 6 s, puis le banc donne 3/3.
C'est un ROUGE LATENT (tout clone neuf ou toute CI le voit), pas un rouge d'environnement à tolérer. Correctif à prévoir dans le banc : lancer son build sans les variables vitest, sans toucher aux assertions. Porteur proposé : A.chef-train (build/scripts v10). Je ne le prends pas, ce n'est pas un fichier de chez nous.

