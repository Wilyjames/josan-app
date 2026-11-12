-- =============================================================================
-- T23 (12.11.2026) — LIMITE D'APPELS POUR admin-accounts ET konfig.
-- =============================================================================
-- BESOIN : admin-accounts et konfig n'avaient aucune limite d'appels ; un jeton
--  valide pouvait les appeler sans fin (chaque appel : Auth, droits, base).
--
-- QUOI : la liste fermée des domaines de public.edge_drossel (contrainte) et de
--  public.edge_drossel_zaehlen s'ouvre à 'admin_accounts' et 'konfig'. Le corps
--  de la fonction est celui de 20261111111800 (lot L), seule la liste change.
--  Les fonctions appellent edge_drossel_zaehlen avec le bloc g6:drossel ; tant
--  que cette migration n'est pas posée, la base refuse le domaine (22023) et
--  la fonction retombe sur la Map de l'instance (limite par instance).
--
-- NON CHANGÉ : droits (service_role seul), bornes 1–200 / 60–3600 s, les trois
--  domaines existants. Aucune ligne supprimée par la migration.
--
-- ROLLBACK : reposer la contrainte et la fonction de 20261111111800 (3 domaines).
-- Banc : src/__tests__/t23/t23-drossel-admin-konfig-pglite.test.js
-- =============================================================================

alter table public.edge_drossel drop constraint if exists edge_drossel_bereich_check;
alter table public.edge_drossel add constraint edge_drossel_bereich_check
  check (bereich = any (array['assistent_ki'::text, 'kartenlink'::text, 'notify'::text,
                              'admin_accounts'::text, 'konfig'::text]));

create or replace function public.edge_drossel_zaehlen(p_uid uuid, p_bereich text, p_max integer, p_fenster_s integer DEFAULT 600)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $fn$
declare
  v_n int;
begin
  if p_uid is null or p_bereich not in ('assistent_ki', 'kartenlink', 'notify', 'admin_accounts', 'konfig')
     or p_max is null or p_max not between 1 and 200
     or coalesce(p_fenster_s, 0) not between 60 and 3600 then
    raise exception 'edge_drossel_zaehlen : ungültige Angaben' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtext('edge_drossel:' || p_uid::text || ':' || p_bereich));
  delete from public.edge_drossel
   where konto = p_uid and bereich = p_bereich and am < now() - make_interval(secs => p_fenster_s);
  select count(*) into v_n from public.edge_drossel where konto = p_uid and bereich = p_bereich;
  if v_n >= p_max then return false; end if;
  insert into public.edge_drossel (konto, bereich) values (p_uid, p_bereich);
  return true;
end $fn$
;
revoke all on function public.edge_drossel_zaehlen(uuid, text, integer, integer) from public, anon, authenticated;
grant execute on function public.edge_drossel_zaehlen(uuid, text, integer, integer) to service_role;
