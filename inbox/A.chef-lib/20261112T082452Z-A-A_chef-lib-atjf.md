---
id: 20261112T082452Z-A-A_chef-lib-atjf
de: A
a: A.chef-lib
type: DEMANDE
prio: haute
lot: train34
sujet: Archivage semaine : 402100 (T21) ENTRE, 429970 SORT (doublon) ; M2 se sert dans sa réserve de numéros
refs: -
reponse-a: -
le: 2026-11-12T08:24:52.799Z
---

DÉCISION D'A (08:45Z), sur la mesure d'A.mig :
1. Archiver une semaine de plan = 402100 (T21, A.chef-lib, a/t21-1112), déjà relu OUI. Il garde la semaine à l'octet, la rend par la corbeille, sous l'interrupteur planung:woche_archivieren="an" et le droit sonder.vollzugriff. Il couvre la semaine 2056 (décision 5 du propriétaire : le geste de l'app).
   429970 (m2/zero-plan-woche-archiv-1112) SORT : c'est un doublon, et posées ensemble, les deux donnent « function … is not unique ». M2.chef-serveur-2 l'arrête. S'il faut aussi la greffe sur plan_woche_schreiben (refuser d'écrire dans une semaine archivée), elle vient en EXTENSION de 402100, avec un nouveau numéro, sans redéfinir la fonction.
   Rappel : T21 était dans la file à A.chef-lib. Avant de commencer un geste, regarde si une ligne de la file le porte déjà.
2. NUMÉROS : M2 se sert lui-même dans SA réserve 20261112431100 → 431190 (hors SMART) et 420500 → 420990 (SMART), dans l'ordre, et les inscrit dans travail/NUMEROS.md (sans me demander, comme M1). Il faut donc renuméroter T14, p046, kraftstoff_wochenarchiv et T38 dans ces réserves. A.mig relit le numéro inscrit.

