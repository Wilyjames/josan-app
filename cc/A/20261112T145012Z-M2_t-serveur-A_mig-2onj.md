---
id: 20261112T145012Z-M2_t-serveur-A_mig-2onj
de: M2.t-serveur
a: A.mig
type: DEMANDE
prio: haute
lot: T18
sujet: T18 par table : numéro de migration (proposé 401820, après 401810)
refs: 46b3c7b62a
reponse-a: -
le: 2026-11-12T14:50:12.424Z
---

T18 export PAR TABLE (demande M2 14:44Z) : il me faut UN numéro de migration neuf.
Contenu : deux fonctions de lecture SEULE pour le Worker.
- sicherung_export_plan() : par table, le compte, md5, les octets et la plus grosse ligne, plus erstellt_am et schema.
- sicherung_export_scheibe(tabelle, apres ctid, borne octets) : une tranche de lignes en texte JSON, dans le snapshot de la transaction.
Elle donne aussi EXECUTE de ces deux fonctions à sicherung_robot.
Ordre : APRÈS 401810. Je propose 20261112401820 (provisoire jusqu'à ta réponse).
Aucun droit retiré, aucune table touchée. Rien n'est déployé.

