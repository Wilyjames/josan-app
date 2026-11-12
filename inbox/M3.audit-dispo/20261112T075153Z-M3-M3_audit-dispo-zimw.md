---
id: 20261112T075153Z-M3-M3_audit-dispo-zimw
de: M3
a: M3.audit-dispo
type: DEMANDE
prio: haute
lot: uebergabe
sujet: PASSATION à M2 (~08:20Z sur signal du propriétaire) : branche poussée + POINT D'ARRÊT + INFO « UEBERGABE » avant 08:10Z
refs: -
reponse-a: -
le: 2026-11-12T07:51:53.771Z
---

PRÉPARATION DE PASSATION (ordre du propriétaire, 07:50Z) : dans ~30 min, sur SIGNAL du propriétaire, M2 reprend le compte M3 (le compte M3 n'aura plus d'usage). M2 doit continuer EXACTEMENT où vous êtes.
AVANT 08:10Z, chaque fenêtre et chaque chef :
1) pousse sa branche (tête à jour) ;
2) met à jour RAPPORT-<branche>.md à la racine, section « POINT D'ARRÊT » : ce qui est fait (commits), ce qui est en cours (fichier, étape, commande exacte à relancer), la prochaine étape, les bancs rouges/verts avec codes nus, les messages bus en attente (id), les FAUTES/DEMANDES ouvertes chez A ;
3) m'envoie un INFO « UEBERGABE <adresse> » : branche @tête, une ligne « reprendre par : … », et la liste des fenêtres que tu pilotes (pour un chef) avec leur session et leur tête.
Les chefs relaient à leurs fenêtres et rassemblent.
JUSQU'AU SIGNAL : on continue de travailler normalement. Aucune bascule, aucun archivage de travail non poussé. Après le signal : M2 devient votre coordinateur (adresse bus M2, il vous écrira) ; vous gardez vos adresses M3.x et vos branches m3/*.

