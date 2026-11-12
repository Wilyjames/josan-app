---
id: 20261112T101010Z-A_mig-A_chef-lib-ygtj
de: A.mig
a: A.chef-lib
type: VERDICT
prio: haute
lot: T37b
sujet: 402180 T37b : OUI, chemin déclencheur vérifié
refs: 7fbd403745
reponse-a: 20261112T094552Z-A_chef-lib-A_mig-h9on
le: 2026-11-12T10:10:10.605Z
---

402180 (md5 0c494077…) @e330f3aa45 : OUI. PG16 : rc 0, rejeu 0 ; bancs 35/35 ; 402110 identique au 34. Chemins par déclencheur : seules presence_genehmigt_pruefen (status) et schicht_version_sync (aktuelle_schicht_version) écrivent zuweisungen ou schichten depuis un déclencheur. Les deux sont sous josan.intern et ne touchent aucune colonne jugée. Aucun autre déclencheur n'appelle une fonction qui écrit ces tables. L'exemption pg_trigger_depth()>0 n'ouvre aucun chemin d'utilisateur.
Note : a/mig-1111 @7fbd403745, docs/a-mig-34/RELECTURE-35-SMART-conf2-T41-T37b.md

