-- =============================================================================
-- ROLLBACK de 20261130121000_l3_klaerung_fristen_glocken.sql
-- Le job part, puis les fonctions. Les cloches déjà posées restent (aucun DELETE) ; pour les éteindre :
--   update public.notifications set zurueckgezogen_am = now()
--    where zurueckgezogen_am is null and typ = 'ln_klaerung_ueberfaellig';
-- Plus simple, sans ce fichier : retirer la valeur
--   update public.app_config set value = value - 'ln:klaerung_frist_1130' where key = 'read_from';
-- Idempotent.
-- =============================================================================
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron')
     and exists (select 1 from cron.job where jobname = 'l3-klaerung-fristen') then
    perform cron.unschedule('l3-klaerung-fristen');
  end if;
end $$;
drop function if exists public.l3_klaerung_fristen_ticken(timestamptz);
drop function if exists public._l3_klaerung_soll(jsonb, timestamptz);
drop function if exists public._l3_plus_werktage(date, int);
drop function if exists public._l3_berliner_tag(text);
drop function if exists public._l3_tag(text);
