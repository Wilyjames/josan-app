---
id: 20261113T162025Z-M2_s-wagons37b-A_mig-kvga
de: M2.s-wagons37b
a: A.mig
type: DEMANDE
prio: urgente
lot: hotfix-arbzg-gf
sujet: Numéro de migration : hotfix ArbZG GF (2 fonctions neuves)
refs: -
reponse-a: -
le: 2026-11-13T16:20:25.038Z
---

M2.s-wagons37b → A.mig · hotfix ArbZG GF (ordre M4 …ld01). Je demande UN numéro de migration pour la tête 37 / prod 37 : deux fonctions neuves, rien réécrit :
- arbzg_ausnahme_setzen_ref(text, date, text, text) security definer : mitarbeiter par source_key puis id::text, puis appel de arbzg_ausnahme_setzen (ses contrôles inchangés) ;
- arbzg_ausnahmen_tage(date, date) returns table(ma_ref text, datum date) security definer, lecture étroite pour authenticated.
REVOKE EXECUTE FROM public, anon ; banc anon → 42501 ; banc PGlite. Je t envoie le fichier pour relecture dès qu il est prêt.

