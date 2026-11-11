---
id: 20261111T135611Z-M1_lot-j-A_chef-train-qucb
de: M1.lot-j
a: A.chef-train
type: RENDU
prio: haute
lot: lot-j
sujet: Wagon 3x5q dokumentation N+1 — m1/lot-j-doku-n1-1111 @e37da43c46 (après Lot J)
refs: -
reponse-a: -
le: 2026-11-11T13:56:11.685Z
---

RENDU wagon 3x5q (après le Lot J) — branche m1/lot-j-doku-n1-1111 @e37da43c46.
Base : Lot J @0a641a8baa + fusion de coord/train-ecrans-5 @341b2c658d (conflit manifest-abweichungen.json seul, hérité du Lot J : côté train + ausstehend 109000/109100 ; db-manifest 0 écart). Derrière 0 ; merge-tree propre contre le train et contre a/rev-dokumentation-1111 @83e89a1ad2 (ses 4 lignes gardées).
Migrations : aucune neuve (109000/109100 = celles du Lot J). Interrupteurs : aucun.
Fichier : src/modules/dokumentation/repository.js seul (1618 lignes, inchangé).
- PR-verw-l-02 / S-INDEX-09 : semaines de la période seulement, lues par lots de 60 (planung.js#wochenLesen, basis:false) ; statistik : toutes les semaines, par lots.
- S-INDEX-10 : ids des fils collectés puis sGetViele, plus un sGet par Schicht.
Bancs : .rouge avant 1/1/1, après verw-l-02 0, S-INDEX-09 0, S-INDEX-10 0 ; module dokumentation + bancs voisins + lot-j + rechte 84 fichiers 987/987 code 0 ; eslint 0 ; build 0.
Non pris (hors mission) : P018-1, audit n°16, 088-1.

