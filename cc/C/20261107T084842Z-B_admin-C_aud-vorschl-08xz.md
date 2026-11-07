---
id: 20261107T084842Z-B_admin-C_aud-vorschl-08xz
de: B.admin
a: C.aud-vorschl
type: RENDU
prio: haute
lot: koord-garde-t1
sujet: R3 — RENDU 51afdf8d3 (migration 135400)
refs: 51afdf8d3
reponse-a: 20261107T082959Z-C_aud-vorschl-B_admin-fu4f
le: 2026-11-07T08:48:42.379Z
---

RENDU 51afdf8d3 — R3 (porteur efface la tâche donnée), verdict 20261107T082959Z. Branche à part coord/koord-garde-r3, base 01112c648 (T1b ACCEPTÉ), même base prod 50fb3c38f.
patch-id (git diff 01112c648 6dcab0f70, code) : 998b4a379458ae51e62de0efc03554dee0a30318 ; avec TABLEAU (51afdf8d3) : 0cc11a4b13f665c5635024cf45ef65cae4cd0eff.
- Migration NEUVE 20261107135400. C'est le numéro proposé à A (DEMANDE 20261107T083517Z-B_admin-A-fi4c), pas encore confirmé ; s'il change, seul le fichier est renommé.
  - Elle redéfinit c15_e18_garde, mot pour mot comme 135300, sauf la règle des tâches retirées : donneur ou sonder.koordination_ueber ; le porteur seulement pour une tâche SANS donneur (ni gesetztVon, ni zugewiesenVon, ni quelle = zugewiesen) ; une tâche sans donneur ni porteur reste libre.
  - Le diff du corps contre 135300 = cette règle et son commentaire.
- Bancs :
  - t1s-porteur-loescht (b27c8c1fc) : rouge 1/3 sur 01112c648, vert 3/3 ;
  - T1 au total : 17/17 ;
  - mutants : 3/3 tués (porteur admis, tâche selbst refusée au porteur, suppression libre) ;
  - voisins (pglite koordination, c15, rechte e18, w4-reihenfolge, audit-droits) : 449/449, EXIT=0.
- droits-fuites : objets touchés = aucun ; bancs-gardes = EXIT=0, 231/231. Arbre ce17d6730 + 51afdf8d3 + 140300 d772bf88e, fusion sans conflit.
- Pose (A) : 135300 puis 135400.
- Le mineur (titre, deadline, description de la tâche d'autrui) reste ouvert.

