-- =============================================================================
-- 03.11.2026 · DISPO-TEAM — DIE PRÄSENZ DER DISPOSITION (state:dispopraesenz)
-- =============================================================================
-- Inhaber : « On doit pouvoir voir les collaborateurs qui travaillent à la
-- Disposition qui sont connectés … » — und : « ne change aucun droit d'accès ».
--
-- DER NEUE SCHLÜSSEL `state:dispopraesenz` (src/modules/dispoteam/) : ein Objekt
-- Sitzung → { email, name, drole, kontoId, seit, bis } (TTL 90 s, Schlag alle
-- 30 s nur bei sichtbarer Seite), dazu je E-Mail ein Merkzettel « zuletzt ».
-- Geschrieben NUR von Dispo-Sitzungen, durch dispoPraesenzRepository
-- (seriellesRepository + torWache("nachrichten")).
--
-- WAS DIESE MIGRATION TUT (nur für den NEUEN Schlüssel) :
--  ① Schreibmatrix : (state:dispopraesenz, nachrichten) — die Matrix folgt dem
--     Code (banc josan-v2-001 ⑥, _matrix-aus-dem-code.js). Der Bereich
--     `nachrichten` kommt damit zum ersten Mal in die Matrix : sein Standard
--     (roles.js SCHREIB_BEREICHE.nachrichten = ALLE_PROFILE) wird in
--     app_state_bereich_standard gesät. Keine andere Matrix-Zeile nennt
--     `nachrichten` : kein bestehender Schlüssel ändert sein Urteil.
--  ② MA-Lesung : der Schlüssel tritt in die Tür E16 (c15_e16_schluessel), GENAU
--     wie state:dispomsgs und state:notifv2 (20261031160100) — bei scharfem
--     Schalter liest eine MA-Sitzung ihn nicht. Die Fassung ist die von
--     20261031160100 wörtlich, um EINEN Schlüssel erweitert.
--
-- NICHT GEÄNDERT : state:dispomsgs (kein neues Recht — der Client schreibt ihn
-- weiter ohne Garde, nur jetzt in der File seines Schlüssels), keine
-- role_permissions, kein rechte_katalog, kein Schalter, keine DISPO_ALLOW.
--
-- Rejouable : on conflict do nothing, create or replace.
--
-- ROLLBACK :
--   delete from public.app_state_schreibmatrix where grundschluessel = 'state:dispopraesenz';
--   delete from public.app_state_bereich_standard where bereich = 'nachrichten'
--     and not exists (select 1 from public.app_state_schreibmatrix where bereich = 'nachrichten');
--   die Fassung von c15_e16_schluessel aus 20261031160100 wieder einspielen
--   (ohne 'state:dispopraesenz') ;
--   delete from public.app_state where key in ('state:dispopraesenz', 'demo:state:dispopraesenz');
-- =============================================================================

do $do$
begin
  if to_regclass('public.app_state_bereich_standard') is not null then
    insert into public.app_state_bereich_standard (bereich, drole) values
      ('nachrichten', 'master'), ('nachrichten', 'chefin'), ('nachrichten', 'teamleiter'),
      ('nachrichten', 'einsatzleiter'), ('nachrichten', 'statistiker'), ('nachrichten', 'kraftstoff'),
      ('nachrichten', 'fuhrpark'), ('nachrichten', 'verwaltung'), ('nachrichten', 'lohn'),
      ('nachrichten', 'material'), ('nachrichten', 'lnb'), ('nachrichten', 'projektmanager'),
      ('nachrichten', 'unterkunft'), ('nachrichten', 'fahrgemeinschaft'), ('nachrichten', 'qm')
    on conflict do nothing;
  end if;
  if to_regclass('public.app_state_schreibmatrix') is not null then
    insert into public.app_state_schreibmatrix (grundschluessel, bereich) values
      ('state:dispopraesenz', 'nachrichten')
    on conflict do nothing;
  end if;
end
$do$;

do $do$
begin
  if to_regprocedure('public.c15_e16_schluessel(text)') is null then
    raise notice 'Dispo-Team : c15_e16_schluessel fehlt in dieser Welt, Tuer unveraendert';
    return;
  end if;
  execute $fn$
create or replace function public.c15_e16_schluessel(p_key text)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select public.app_state_grundschluessel(p_key) in ('state:dispomsgs', 'state:notifv2', 'state:dispopraesenz')
      or public.app_state_grundschluessel(p_key) like 'file:dokp-%';
$$
$fn$;
  revoke all on function public.c15_e16_schluessel(text) from public, anon;
  grant execute on function public.c15_e16_schluessel(text) to authenticated, service_role;
end
$do$;
