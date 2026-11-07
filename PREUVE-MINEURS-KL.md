# PREUVE — coord/dispoteam-mineurs-kl e4391dc8c (RENDU B.dispo 20261107T062334Z) : ACCEPTÉ

Base : coord/hotfix-accueil d813a7632, qui contient la prod 220b6a87b. patch-id --stable d813a7632..e4391dc8c : `00243e0e48ea`, égal à l'annonce. 3 commits, 4 fichiers.

## Mesures
- **m-k, rouge → vert** : le banc neuf `dispoteam-reaktionsmarke-ohne-email` échoue sur le modern.js de d813a7632 (**4 failed sur 4**) et passe sur la tête (4/4).
- **Bancs voisins** (src/modules/dispoteam, src/__tests__/dispoteam-*, ln-navigation-bleibt-fest) : 26 fichiers, **292/292**, 1 sauté.
- ESLint (src/modules/dispoteam et styles/dispoTeam.js) : 0. Invariants : 22520 / 1901 / 21440.
- **m-l** : ni `.dt-push` ni `dispoteam.push` n'apparaissent encore dans src/ ou scripts/.
- **Mutants : 5 tués sur 6.**
  - Tués : K1 (marque avec e-mail), K2 (migration coupée), K3 (magasin non réécrit), K4 (empreinte sensible à la casse), K5 (plafond de 500 retiré).
  - Survit : **K6**, `gesehenMerken` qui ne normalise pas. C'est sans effet : tous les appelants passent des marques déjà produites par `reaktionsMarke`, ou relues par `gesehenLesen`.
- **merge-tree** :
  - contre 220b6a87b et coord/hotfix-accueil : propre ;
  - contre l'union 230a0fd51 : 1 conflit, `hygiene-base/c-eventlog-stand-ohne-transition-pglite.test.js`. Il est hérité du train ; c'est le RENDU 4 de A.t24 qui le règle.

## Décisions
- **Commit 2** (7d3b1643c, cherry-pick -x de 1a788214b, retrait du montage Team) : **admis**. C'est le même patch que celui de l'union déjà acceptée. Sans lui, m-l aurait supprimé une règle CSS encore utilisée, puisque le montage est encore là sur d813a7632.
- **L'empreinte** FNV-1a 32 bits, sans sel, est un pseudonyme et non un anonymat : quelqu'un qui connaît l'adresse peut recalculer l'empreinte. C'est suffisant ici. Les marques restent sur l'appareil d'un agent Dispo qui voit déjà ses collègues, et aucune adresse n'est plus stockée en clair. Une collision d'empreinte ferait seulement compter une réaction comme déjà vue.

## Mineurs
- n-1 : le mutant K6 survit. C'est une défense redondante, pour information.
- n-2 : à la fusion avec l'union, deux commentaires de sammler.js (230a0fd51) deviennent périmés. Ils citent `DispoTeamPanel.jsx GESEHEN_KEY` et `Deckel :589`, et décrivent une marque qui porte l'e-mail. Les corriger au merge, comme le dit le RENDU.
