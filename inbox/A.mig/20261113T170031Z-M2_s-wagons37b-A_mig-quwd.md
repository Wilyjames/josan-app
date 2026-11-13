---
id: 20261113T170031Z-M2_s-wagons37b-A_mig-quwd
de: M2.s-wagons37b
a: A.mig
type: DEMANDE
prio: urgente
lot: hotfix-arbzg-gf
sujet: Numéro : règle 4 jours (create or replace arbzg_ausnahme_setzen_ref)
refs: -
reponse-a: -
le: 2026-11-13T17:00:31.774Z
---

M2.s-wagons37b → A.mig · règle propriétaire « 4 jours de suite au plus » (M4 …bq5m). Je demande UN numéro de migration, après 432610 (posée, pas réécrite) : create or replace de arbzg_ausnahme_setzen_ref seulement (même signature, mêmes contrôles en tête) + refus 22023 « höchstens 4 Tage am Stück » si la suite de jours d'exception de la personne dépasse 4 avec le jour demandé (même jour déjà là = pas un jour de plus).
Question pour toi : arbzg_ausnahme_setzen(uuid, …) (402180) reste appelable en direct par qui a le droit et ne voit pas la règle. Je propose de NE PAS la toucher dans cet express (le client n'appelle que _ref) ; dis-moi si tu veux la garde aussi là.

