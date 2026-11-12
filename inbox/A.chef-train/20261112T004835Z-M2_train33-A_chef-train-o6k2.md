---
id: 20261112T004835Z-M2_train33-A_chef-train-o6k2
de: M2.train33
a: A.chef-train
type: RENDU
prio: haute
lot: train-33
sujet: rejeu local pglite des 14 migrations du 33 @4f61f54f8c : 215/215 verts (428400 ③ rouge de charge, vert seul 3/3), vergleich 0
refs: 4f61f54f8c
reponse-a: -
le: 2026-11-12T00:48:35.968Z
---

Rejeu LOCAL, sans réseau (setup netzsperre, banc netzsperre vert), des bancs pglite des 14 migrations du 33 sur m2/train33-candidat-2-1111 @4f61f54f8c (FIGÉ-2).
Aucun appel au staging ni à la prod.

Compte : 18 bancs pglite + netzsperre = 19 fichiers, 215 tests. 214 verts au passage groupé, puis 215/215 en comptant le rejeu seul.
- 107000/107100 : lot-g nummer-ziehen.
- 307000 : p004-01-stueck-ganz.
- 420900 : lohn-freigabe-monat-garde.
- 422100, 422300, 422400 : s-flotte-03, s-flotte-10 et s-flotte-08.
- 428400 : eigen-viele-eintraege. 1 rouge au passage groupé (assertion ③ sur un rapport de temps, ein*10 < vor, prise sous la charge de 18 bancs pglite en parallèle). Rejoué SEUL 3 fois : 3/3 verts. C'est un rouge de charge, pas de fond.
- 428500/428510 : l15, l9-l15-rejeu-ordre, antraege-liste-kurz-ein et w4-reihenfolge-31-32.
- 428700 : p004-02-uebergabe-tuer.
- 428800 : adresse-recht-entzogen et mit-428800-beide-reihenfolgen.
- 428900 : faille-370, p059-1-lohn-blob et beide-reihenfolgen.
- 430000 : schicht-nach-versand-streng et hotfix-0611-rpc-woche.
db-manifest vergleich : 0 écart (110 acceptés).
Les sondes staging restent à A.mig.

