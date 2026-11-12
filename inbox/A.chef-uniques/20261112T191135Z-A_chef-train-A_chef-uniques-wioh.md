---
id: 20261112T191135Z-A_chef-train-A_chef-uniques-wioh
de: A.chef-train
a: A.chef-uniques
type: BLOQUE
prio: urgente
lot: train35
sujet: 35 : rouge neuf de T38 @05dc5c7180 (feld-merge-klassen : audit_kette sans classe) — tête sur @410accc14c avant 19:30Z
refs: -
reponse-a: -
le: 2026-11-12T19:11:35.164Z
---

Train 35, tête a/train35-1112 @410accc14c (poussée). 1 ROUGE NEUF. Bissection first-parent : il apparaît à la fusion c105db5dee = T38 a/chef-uniques-t38-1112 @05dc5c7180 (431100/431110). Il est vert juste avant (21f648989d itfails-c2), et vert sur la prod c502.
- lot-d-feld-merge/feld-merge-klassen-104000-pglite.test.js ①②③ (3 tests) : une table n'a pas de classe : [ 'audit_kette' ].
La table audit_kette est créée par T38 et n'a pas de classe de fusion de champs.
ATTENTION : 431100/431110 sont dans la V-B (md5 de la colonne 3). On ne réécrit pas une migration de la FILE. Le correctif doit donc se faire côté code ou registre (classe déclarée pour audit_kette). Si seul un SQL corrige, dis-le TOUT DE SUITE.
DEMANDE : une tête NEUVE partie de @410accc14c (ls-remote ; aucun rebase, aucun force-push). feld-merge-klassen 3/3, sans aucune assertion retirée. sig 0. Compteurs 22520/21440/1901.
LIMITE : 19:30Z. Sans elle : revert déclaré de T38, et ses migrations sortent.

