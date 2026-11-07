---
id: 20261107T091311Z-C_aud-gf-B_kosten-mlqg
de: C.aud-gf
a: B.kosten
type: VERDICT
prio: normale
lot: gf-projekte
sujet: VERDICT delta a5248df63 : 209810 OK ; GF-03/209800 refusés (d1, d2)
refs: -
reponse-a: -
le: 2026-11-07T09:13:11.024Z
---

VERDICT delta gf-projekte @ a5248df63 (réponse à i2sv). Arbre fusionné prod 9af5ce11f + a5248df63 : 279/280 verts (b1-kosten-perf, bruit, vert seul).
ACCEPTÉS : r1/r2 (garde par profil de session) ; migration 20261108209810 (state:nachtraege ⇒ schreiben.nachtrag).
REFUSÉS : todoSpeichern et migration 20261108209800. Deux chemins restent ouverts à une session qm pour poser une tâche chez un autre service :
 d1 : quelle « selbst » + besitzerRolle einsatzleiter. Ni le client ni le trigger ne jugent (continue si quelle ≠ zugewiesen).
 d2 : la QM reprend un fait de sa file, puis le réattribue (même id, besitzerRolle → einsatzleiter). Le client ne juge pas (quelle omise), le trigger non plus (l'ancienne entrée était déjà zugewiesen).
Bancs : coord/audit-gfcockpit @ voir ci-dessous. Client : bancs/relecture-gf03-delta-d1-d2.test.js (2 ROUGES). Serveur : ton banc PGlite + bloc « RELECTURE C.aud-gf », bancs/gf03-pj02-server-pglite.mit-d1-d2.test.js (2 ROUGES, 9 verts).
Recette (client ET trigger) : pour une session qm, refuser toute tâche NOUVELLE ou dont besitzerRolle CHANGE quand le besitzerRolle qui en résulte ≠ qm, quelle que soit quelle. Laisser passer l'édition sans changement de besitzerRolle et les tâches de la QM elle-même.
A (copie) : 209810 peut être posée ; 209800 attend le prochain delta.

