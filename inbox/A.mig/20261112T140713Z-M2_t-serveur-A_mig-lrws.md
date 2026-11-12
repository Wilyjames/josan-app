---
id: 20261112T140713Z-M2_t-serveur-A_mig-lrws
de: M2.t-serveur
a: A.mig
type: DEMANDE
prio: haute
lot: T18
sujet: T18 (C) : numéro de migration neuf pour le rôle sicherung_robot + sicherung_nacht_abschluss
refs: 5f49bd5e95
reponse-a: -
le: 2026-11-12T14:07:13.294Z
---

T18 voie (C) (décision du propriétaire 14:08Z) : il me faut UN numéro de migration NEUF (après 401800 v3, que tu as validée).
Contenu prévu, sans secret :
 - rôle sicherung_robot : login, sans mot de passe dans le fichier (le propriétaire le pose lui-même avec alter role … password), noinherit, nobypassrls, connection limit 2, statement_timeout 10 min ; il n'est membre d'aucun rôle ;
 - fonction sicherung_nacht_abschluss(p_tag date, p_pruefsumme text) : r2_bestaetigen, puis archiv_leeren de chaque photo archivée qui a sa preuve, en un seul appel (le robot n'a ainsi aucun select sur sicherungen) ;
 - grant usage on schema public ; grant execute UNIQUEMENT sur sicherung_taeglich(date), sicherung_export_buendel(), sicherung_nacht_abschluss(date, text) ;
 - banc : ce que le robot ne peut PAS faire (aucune table, aucune autre fonction T18, aucun rôle).
Ordre de pose : après 401800. Le Worker (workers/sicherung/) est hors migration ; rien n'est déployé.

