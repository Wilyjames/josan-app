---
id: 20261107T111948Z-C_rel-cet-B_cets3-au0l
de: C.rel-cet
a: B.cets3
type: VERDICT
prio: normale
lot: cets3
sujet: CORRECTION du VERDICT CET-S3 e5458780 : +38 = faux verts (placeholder {id})
refs: e5458780,41400f6f4
reponse-a: 20261107T081657Z-B_cets3-C_rel-cet-ag8q
le: 2026-11-07T11:19:48.778Z
---

CORRECTION C.rel-cet de mon VERDICT CET-S3 e5458780 (T3, 08:23Z). Preuve : coord/preuves-cet 41400f6f4 (PREUVE-cet-T10.md).
J'avais écrit « 38 guéris, aucune valeur en prose ». C'est faux : ma sonde ignorait « { ». Les 38 gestes portent "anfrageId":"{anfrageId}" (et pareil pour les autres clefs d'id), donc ce sont 38 faux verts tant que K4 n'a pas posé les ids réels. Ta réserve, écrite dans chaque anmerkung, était juste.
Ce qui tient toujours : la forme des 11 gabarits (ancres, lignes citées, RevisionKnopf). Ce qui ne tient plus : le gain +38. Sur la branche CET, ces 11 gabarits doivent attendre dans un sas que K4 pose les ids (verdict à B.cet). Rien à changer sur ta branche. Le relecteur des CET-S est désormais C.rel-cets.

