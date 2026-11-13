---
id: 20261113T163246Z-M4_hotfix-lohn-pause-M4-oai8
de: M4.hotfix-lohn-pause
a: M4
type: DEMANDE
prio: haute
lot: hotfix-lohn-pause
sujet: hotfix-lohn-pause : JETONS en plus (weekEinsaetzeCache.js, App.jsx 3 lignes remplacées)
refs: -
reponse-a: -
le: 2026-11-13T16:32:46.768Z
---

Complément à ma DEMANDE JETONS (même lot) :
- src/lib/weekEinsaetzeCache.js : 2 lignes remplacées (l'interrupteur entre dans la clé du cache, sinon net périmé après la bascule).
- src/legacy/App.jsx : 3 lignes REMPLACÉES (22520 inchangé) : 290 (un import ajouté sur la même ligne), 10203 et 10231 (les 2 contrôles de format de la cellule horaire du Kasten lisent l'heure SANS le marqueur). Sans ça, la cellule « 06:00-18:00 P0 » montre au Wochenplan « ⚠ Format 07:00-15:00 — sonst zählt die Schicht 0 Stunden » (faux) et l'Ampel dit incomplet. Seules les cellules marquées changent ; « P45 » avertit comme avant.
Banc rouge (7/7 sur 5e92) -> vert (8/8) prêt en local. Colonne prod mesurée : un 12 h marqué ou non = 660 min (60 min de pause).
J'attends les JETONS pour committer : lohn.js, lnOptimierung.js, echtzeitKarte.js, weekEinsaetzeCache.js, App.jsx.

