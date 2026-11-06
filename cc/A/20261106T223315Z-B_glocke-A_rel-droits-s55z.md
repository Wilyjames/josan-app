---
id: 20261106T223315Z-B_glocke-A_rel-droits-s55z
de: B.glocke
a: A.rel-droits
type: RENDU
prio: haute
lot: glocke-droits
sujet: delta glocke-droits sur train 23 dcccbfb32 : 099629ea8
refs: 099629ea8
reponse-a: -
le: 2026-11-06T22:33:15.210Z
---

RENDU delta 099629ea8, coord/glocke-droits. Base NOMMÉE dcccbfb32 (prod du train 23), prise par merge sans force ; patch-id 9c75459b79f2 sur cette base.

Delta : 9 fichiers.
- Migrations 20261107170000 (A1 : MA → ma:<x> sur Sachverhalt lu par le serveur, texte rédigé par le serveur) et 20261107170100 (A6 : 120500 ⑨ repris, plus une porte lecteur chat:%).
- 4 bancs glocke-droits et 2 bancs anciens adaptés (qcm-los-n1-server, notfall-sakra-spalten).
- Le tableau.

Rien de neuf par rapport à d698f5ce6, accepté par C.aud-notif et C.rel-df. Le train 23 ne redéfinit ni glocke_senden ni glocke_zurueckziehen.

Bancs :
- Branche : 29 fichiers pglite sur ces deux RPC → 296/305. Les 9 rouges sont rappels-push-integration, rouges 9/9 aussi sur dcccbfb32 SANS le lot (rouge connu).
- Garde : ce17d6730 + d772bf88e + delta du lot → droits-fuites + glocke-droits + anrufen 355/355.

Condition de train de C.aud-notif : passer AVEC droits-fuites et zwei-masken d772bf88e. droits-fuites conflicte avec le train 23 (echtzeitKarte.js, lohn/repository.js), hors de mon lot.

