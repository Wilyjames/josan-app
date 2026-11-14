-- ============================================================
--  L5 · lohn:abrechnung_nur_lohn — DÉTAIL PRIVÉ (noms). NE JAMAIS COLLER SUR LE BUS NI DANS UN DÉPÔT.
--  Les comptes actifs qui écrivent state:zeitbefunde sans le droit sonder.zeit_abrechnen. Transaction READ ONLY.
-- ============================================================
begin transaction isolation level repeatable read read only;
with bereiche as (select m.bereich from public.app_state_schreibmatrix m where m.grundschluessel = 'state:zeitbefunde')
select p.id, p.drole, p.role
  from public.profiles p
 where p.aktiv
   and exists (select 1 from bereiche b where public.hat_recht_fuer(p.id, 'schreiben.' || b.bereich))
   and not public.hat_recht_fuer(p.id, 'sonder.zeit_abrechnen')
 order by p.drole, p.id;
rollback;
