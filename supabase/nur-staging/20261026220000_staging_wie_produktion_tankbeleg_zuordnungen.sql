-- =============================================================================
-- supabase/nur-staging/20261026220000_staging_wie_produktion_tankbeleg_zuordnungen.sql
-- LE STAGING SUIT LA PRODUCTION (décision du Inhaber, 26.10.2026 : « ce qui est
-- appliqué à la prod s'applique au staging »). PROPOSITION — PAS APPLIQUÉE.
-- =============================================================================
-- Mesuré le 26.10 (scripts/db-manifest.mjs staging-abgleich, lecture seule) :
-- Staging ≠ Production sur 5 lignes du manifeste, toutes ici —
-- tankbeleg_zuordnungen porte au Staging akteur_name, baustelle_text,
-- freigegeben_von_name, zr_von, zr_bis, que la Production n'a pas et qu'aucun
-- code du dépôt ne lit sur cette table (AUDIT-SUPABASE-24-10, sonde 36).
-- 3 lignes du Staging y portent des valeurs : elles sont COPIÉES d'abord dans le schéma privé
-- nur_staging.tz_spalten_sicherung, puis les colonnes tombent.
--
-- Garde du monde : refuse tout cluster qui n'est pas le Staging (même identifiant
-- que supabase/nur-staging/20260924150000). migration-anwenden.mjs refuse déjà
-- tout fichier de nur-staging/ pour la production.
--
-- ROLLBACK :
--   alter table public.tankbeleg_zuordnungen add column if not exists akteur_name text,
--     add column if not exists baustelle_text text, add column if not exists freigegeben_von_name text,
--     add column if not exists zr_von date, add column if not exists zr_bis date;
--   update public.tankbeleg_zuordnungen t set akteur_name = s.akteur_name, baustelle_text = s.baustelle_text,
--     freigegeben_von_name = s.freigegeben_von_name, zr_von = s.zr_von, zr_bis = s.zr_bis
--     from nur_staging.tz_spalten_sicherung s where s.id = t.id;
-- =============================================================================
do $wache$
declare v_sid bigint := (select system_identifier from pg_control_system());
begin
  if v_sid is distinct from 7666007964130682852 then
    raise exception 'staging_wie_produktion : ce monde n est pas le staging (cluster %), rien n est pose', v_sid
      using errcode = '42501';
  end if;
end $wache$;

do $$
begin
  if exists (select 1 from information_schema.columns where table_schema = 'public'
               and table_name = 'tankbeleg_zuordnungen' and column_name = 'zr_von') then
    create schema if not exists nur_staging;
    revoke all on schema nur_staging from public, anon, authenticated, service_role;
    create table if not exists nur_staging.tz_spalten_sicherung as
      select id, akteur_name, baustelle_text, freigegeben_von_name, zr_von, zr_bis, now() as gesichert_am
        from public.tankbeleg_zuordnungen
       where coalesce(akteur_name, baustelle_text, freigegeben_von_name) is not null or zr_von is not null or zr_bis is not null;
    alter table public.tankbeleg_zuordnungen
      drop column if exists akteur_name, drop column if exists baustelle_text,
      drop column if exists freigegeben_von_name, drop column if exists zr_von, drop column if exists zr_bis;
  end if;
end $$;
