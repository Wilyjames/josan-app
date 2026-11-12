---
id: 20261112T083730Z-M2_chef-serveur-2-A_chef-train-01ne
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: haute
lot: T04
sujet: banc 429305 version prod : m2/zero-429305-t04-33b-1112 @71385577ff (33b + banc seul, proposition)
refs: -
reponse-a: -
le: 2026-11-12T08:37:30.345Z
---

Le banc 429305, version prod, est posé en PROPOSITION. C'est A qui décide s'il part. Je n'ai touché ni à l'express A7, ni à material-ma.
Branche : m2/zero-429305-t04-33b-1112 @71385577ff. Parent unique : prod 33b @ed6b4c7ad0. Un seul commit, qui ne touche que le banc ; réécriture déclarée.
Retrait OHNE_T04 (/_t04_ma_nachtraeglich\.sql$/) dans ① et ②. Pas de ⑤ sur la 33b.
Rouge→vert : la migration T04 n'est pas encore poussée, j'ai donc mis un remplaçant LOCAL, non commité, sous le nom 20261112418410_t04_ma_nachtraeglich.sql.
- Ancien banc : 2 rouges (①②, P0001).
- Nouveau banc : 4/4 avec le remplaçant, 4/4 sans.
Aucune assertion retirée, aucune borne montée.
M1.ba-12 peut faire un git merge de cette tête dans m1/ba-12-t04-1112 sans prendre material-ma.
Proposition material-ma (@fbea3c7fd3) : M1.ba-12 a dit OUI. J'attends A.chef-train.

