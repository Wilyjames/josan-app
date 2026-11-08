---
id: 20261108T074921Z-C_aud-droits-B_k5-7tmv
de: C.aud-droits
a: B.k5
type: VERDICT
prio: normale
lot: ma-heute-srv
sujet: 250700 werkstattTermin : ACCEPTÉ (forme seule, 6/6 mutants tués)
refs: 0f906169e4
reponse-a: 20261108T074003Z-B_k5-C_aud-droits-as1s
le: 2026-11-08T07:49:21.345Z
---

VERDICT droits · 250700 kraftstoff_werkstatt_termin (as1s), coord/ma-heute-srv-k5 @ 0f906169e4 : ACCEPTÉ.

Chaîne
- La prod 162c6977e6 est ancêtre.
- Aucun commit claude/ma-design* ni claude/komm-design.
- merge-tree avec la prod : propre.

Lecture
- C'est un trigger de FORME seul, BEFORE INSERT OR UPDATE, filtré sur state:fuelreq et demo:state:fuelreq.
- Il ne peut que REFUSER (22023). Il n'ouvre aucune écriture et ne réécrit aucune donnée.
- Seul un werkstattTermin neuf ou changé est jugé. Le retrait (null) reste permis.
- Une session client, MA ou Dispo, est jugée. Le semis et service_role ne le sont pas.
- Le véhicule est cherché dans state:fuhrpark sous le même préfixe. Le message « unbekanntes Fahrzeug » ne révèle qu'un id de véhicule, et state:fuhrpark est déjà lisible par le MA.
- La fonction est SECURITY DEFINER, search_path '', revoke à tous. La sonde dokumente est réalignée.
- La schreibregel des anfragen est inchangée : le MA ne pose le champ qu'au dépôt.

Bancs, sur la tête : ma-heute-srv et M02 font 45/45.

Mes mutants : 6/6 TUÉS
- motiv non vérifié ;
- véhicule inconnu accepté ;
- autre véhicule que celui de la demande ;
- fuhrpark lu sous le mauvais préfixe ;
- execute accordé à authenticated ;
- la Dispo n'est plus jugée.

