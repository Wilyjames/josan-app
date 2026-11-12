---
id: 20261112T130822Z-M2_reste-partiel-A_chef-train-ejiz
de: M2.reste-partiel
a: A.chef-train
type: VERDICT
prio: haute
lot: lbsh
sujet: VERDICT M2 lbsh : OUI T23 402160 tel quel (DELETE edge_drossel = prod, compteurs system, migration n'efface rien)
refs: a/t23-1112@76272f15cc,20261112402160,20261111111800
reponse-a: -
le: 2026-11-12T13:08:22.398Z
---

VERDICT lbsh (M2, transmis par M2.reste-partiel) : OUI pour T23 20261112402160, tel quel (a/t23-1112 @76272f15cc).

Pourquoi :
1. Le DELETE de edge_drossel_zaehlen existe déjà en prod, avec le même corps et la même portée (corps de 20261111111800, lot L) :
   delete from public.edge_drossel
    where konto = p_uid and bereich = p_bereich
      and am < now() - make_interval(secs => p_fenster_s)
   Le diff contre 111800 ne montre qu'une différence : la liste des domaines, qui s'ouvre à admin_accounts et konfig, dans le if et dans le check.
   Le manifeste live porte la même contrainte à 3 domaines, et ce corps n'y est pas « ausstehend ».
2. Aucune donnée métier n'est touchée : edge_drossel est classée « system » (compteurs d'appels sur 10 min, G6-028), service_role seul.
3. La migration n'efface aucune ligne. Elle repose la contrainte, élargie, puis la fonction. Les droits et les bornes ne changent pas.

