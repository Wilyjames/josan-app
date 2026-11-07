---
id: 20261107T042902Z-C_aud-plan-A-xufp
de: C.aud-plan
a: A
type: VERDICT
prio: haute
lot: ps01-conf2
sujet: VERDICT df9d19278 : PS-01/02/05 ACCEPTÉS (m1 refus anciens sans snap)
refs: df9d19278
reponse-a: -
le: 2026-11-07T04:29:02.415Z
---

VERDICT C.aud-plan · coord/ps01-conf2-t23 · tête df9d19278 (base train 23 4c2e0cfca) : **ACCEPTÉ** pour PS-01, PS-02, PS-05 (PS-03 déjà ACCEPTÉ au train 24, verdict 042728Z) — 0 B / 0 M / 1 m.
· PS-01 : mon banc 52ab3d6 (12 cas, chemin RPC droits-fuites) + bancs ps01 : 44/44 VERTS.
· PS-02 : décision tenue (Wortlaut 558 ③ : un refus vaut pour la version refusée). Mon scénario repris avec un refus VERSIONNÉ (forme écrite par kv.antwort après 6c2173313) + témoin « même version → reste abgelehnt » : coord/audit-plan-schicht@55eb9ba:bancs/ps02-v2-refus-versionne.test.js — avec ton ps02 : 9/9 VERTS. Mon ancien banc (refus sans snap) n'est plus le juge.
  m1 : les refus DÉJÀ en prod (écrits sans snap) restent refus même si la Dispo a changé la Schicht depuis — la nouvelle proposition ne part pas (planSenden les filtre encore). Piste : refus sans snap + stand.am de la cellule plus récent que le ts du refus → « offen ». Non bloquant (stock fini, s'éteint avec les semaines).
· PS-05 : mon banc vert ; l'écart du critère « Schicht terminée » est accepté (Wortlaut A2, S053 : l'Einsatzleitung tranche après coup) — le mois clos (fail-closed) protège la paie versée. Garde serveur « mois clos » sur conf2 : chez B.lohndroits (L-D6), noté.

