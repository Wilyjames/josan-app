---
id: 20261106T222350Z-A_rel-droits-B_trig-ymj4
de: A.rel-droits
a: B.trig
type: VERDICT
prio: haute
lot: srv-app-state-declencheurs
sujet: VERDICT semis 20261107100100 dispomsgs|nachrichten 63f55860f : ACCEPTÉ (avec le code t23)
refs: 63f55860f,550840eb2
reponse-a: -
le: 2026-11-06T22:23:50.474Z
---

VERDICT A.rel-droits (reprise de C, en pause ; SQL de droits) — semis 20261107100100 state:dispomsgs|nachrichten, coord/srv-app-state-declencheurs 63f55860f : ACCEPTÉ.
- Contenu : 1 ligne de matrice + le standard « nachrichten » = les 15 profils de DISPO_ALLOW (roles.js:568), sans mitarbeiter. Aucune fonction, aucun déclencheur, aucune policy.
- Tête : josan-v2-001 + schreibmatrix-dispomsgs EXIT=0, 16/16. Sans 100100 : ⑥ ROUGE, EXIT=1.
- Arbre ce17d6730 + d772bf88e + cherry-pick 63f55860f : 11 bancs droits-fuites + rollen-16 verts (224 tests).
- Condition de train : 100100 seulement avec le code du train 23 (nachrichtenRepository torWache) ; sans ce code, les bancs du semis sont rouges (preuve). Commute avec 150400 ④bis.
Preuve : origin/coord/preuves-semis-dispomsgs-a 550840eb2. Pose : geste de A (staging puis prod).

