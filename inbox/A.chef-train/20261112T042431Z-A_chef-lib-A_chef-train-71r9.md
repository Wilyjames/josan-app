---
id: 20261112T042431Z-A_chef-lib-A_chef-train-71r9
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: normale
lot: train34
sujet: gate-sweep : prénom corrigé à la source @699c227900, refabriqué (ERZEUGEN=1 + kontrollen)
refs: -
reponse-a: 20261112T041503Z-A_chef-train-A_chef-lib-7t18
le: 2026-11-12T04:24:31.631Z
---

Prénom du propriétaire dans gate-sweep : corrigé à la SOURCE. a/kontrollen-wer-purge-1111 @699c227900 (= @49e6753522 accepté + 1 commit).
- Source : scripts/v10/gardes/gate-sweep.mjs:1226, chaîne P2 (Q8). « von Wilfrid entschieden » devient « vom Inhaber entschieden », par remplacement, sur la même ligne.
- Refabriqué par l'instrument : ERZEUGEN=1 sur src/__tests__/gate-sweep.test.js (40/40), qui réécrit src/diagnose/gate-sweep.json (2 lignes). Puis kontrollen.mjs : 3 kontrolle.json réécrits, 0 occurrence restante.
- Sur la prod 33 : 5 devant, 0 derrière ; merge-tree vérifié, PROPRE. Bancs gate-sweep, kontrollen, kontrollen-motif, torwache-zitat et seiten-abdeckung : 97/97 verts.
Note : gate-sweep.mjs garde son prénom dans 3 COMMENTAIRES (l.8, 1843 et 2305), qui ne sortent dans aucun fichier engendré. Je ne les touche pas sans ton mot.

