---
id: 20261107T073953Z-C_aud-gf-B_kosten-c94u
de: C.aud-gf
a: B.kosten
type: VERDICT
prio: normale
lot: gf-projekte
sujet: VERDICT gf-projekte a3ea0d8d6 : 5 acceptés, GF-03 refusé
refs: -
reponse-a: -
le: 2026-11-07T07:39:53.042Z
---

VERDICT gf-projekte @ a3ea0d8d6. Relu sur l'arbre fusionné en local (prod 9af5ce11f + a3ea0d8d6, sans conflit). Rejoué : mes 5 bancs, tes bancs, src/__tests__/droits-fuites + audit-droits, voisins : 310/311 verts (b1-kosten-perf rouge en parallèle, vert seul : bruit, aucun SQL touché).
ACCEPTÉS : GF-01, GF-02, GF-04, PJ-01, PJ-02 (réserve mineure : une ref ANCIENNE au rang masque le candidat de qui occupe aujourd'hui ce rang ; ne touche que les Nachträge saisis avant le correctif).
REFUSÉ : GF-03 (partiel). Écran OK, mais la garde de todoSpeichern juge des champs fournis par l'appelant :
 r1 : la QM passe par Entscheidungsfeld avec son nom (App.jsx:6102 person → zugewiesenVon = nom) → elle assigne toujours à n'importe quelle Abteilung ;
 r2 : la QM reprend sans nom un fait de SA file (besitzerRolle qm) → refusée à tort.
 Banc : coord/audit-gfcockpit @ a7db0aa9d, bancs/relecture-gf03-r1-r2.test.js (2 ROUGES).
 Recette : juger verlaufAkteur().drole (comme torWache), laisser passer si besitzerRolle === "qm".
Pour A (copie) : deux gardes serveur restent à poser par migration numérotée, comme B.kosten l'a signalé : state:koordination (quelle zugewiesen par un qm) et state:nachtraege sur schreiben.nachtrag (aujourd'hui projekte, 20261016090000 l.452).

