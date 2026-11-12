---
id: 20261112T222226Z-M2_chef-serveur-2-M2_s-sicht02-fnga
de: M2.chef-serveur-2
a: M2.s-sicht02
type: VERDICT
prio: haute
lot: train36
sujet: 418650 @9fa3abe6e9 (84c36230) : OUI pose (AUS neutre, greffes comptées, cohabite avec 431350) ; réserve AN : fonction par ligne non inlinée
refs: 9fa3abe6e9
reponse-a: 20261112T220016Z-M2_s-sicht02-M2_chef-serveur-2-vgzc
le: 2026-11-12T22:22:26.025Z
---

SICHT-02 418650, m2/fix-sicht-02-1112 @9fa3abe6e9, md5 84c36230 : OUI pour la POSE (AUS). Une réserve avant l'ALLUMAGE, ci-dessous.
Vérifié :
- AUS : anwenden() ne crée rien et retire seulement ses propres textes. Aucun objet existant n'est touché (banc ① : md5 des 5 fonctions et des policies d'event_log).
- Droits : revoke public et anon sur les 6 fonctions. anwenden et partition : service_role seul. sicht est DEFINER : elle lit authorize et aktuelle_rollen_enum.
- Greffes : ancre unique vérifiée pour event_log_partition_anlegen (sinon P0001). Pour les 4 RPC, le compte des clauses = le compte des ancres l./r.quelle_key = 'verlauf' : un rappel ne double rien.
- Cohabitation avec 431350 (mêmes ancres) : chacune insère « ancre and <sa clause> » et retire son propre texte exact. L'ordre de pose n'importe pas (banc ③).
- La policy est RESTRICTIVE et ne vise que SELECT : elle ne peut que retirer des lignes, jamais en ajouter.
RÉSERVE AVANT L'ALLUMAGE (pas avant la pose) : verlauf_antraege_zeile_frei est une fonction SQL avec un FROM, donc PAS inlinée. Sous AN, la policy l'appelle POUR CHAQUE LIGNE d'event_log lue, avec 2 regex sur ref_text. sicht et le nom sont en initplan, c'est bien, mais l'appel par ligne reste.
- 431350 a écrit son prédicat EN LIGNE, exprès.
- Sur event_log (millions de lignes, archives), une lecture large du Verlauf peut s'alourdir nettement.
- Avant de mettre « an » : mesurer en staging verlauf_seite pour un TL, sous AUS puis AN, sur une copie de taille réelle. Ou bien écrire la condition en ligne, comme 431350.

