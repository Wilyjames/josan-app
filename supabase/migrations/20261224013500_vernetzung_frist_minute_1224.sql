-- =============================================================================
-- 20261224013500_vernetzung_frist_minute_1224 · ZWILLING-SMART-3 (24.12.2026 ; décision de COORD, 21:59 : « le passage des délais chaque minute »)
-- CONSTAT : un ordre annoncé (« einspruch_frist ») n'était rendu « faellig » que toutes les 15 min : l'écran ne pouvait pas dire l'heure exacte.
-- ICI :
--   ① vernetzung_tick() : le même effet, et la sortie immédiate quand aucun délai n'est fini (une lecture de l'index (status, einspruch_bis),
--      sans lire app_config, sans rien écrire) ;
--   ② le job « vernetzung-tick » passe de */15 à chaque minute. Sans pg_cron, ou si le job n'existe pas (retiré exprès) : rien n'est posé, un avis le dit ;
--   ③ vernetzung_naechste_frist(gestes) : la fin du prochain délai de ces gestes, pour que l'app ouverte s'éveille à l'heure. Büro seulement, une date,
--      aucun contenu d'ordre.
-- Aucun niveau, aucune clé, aucun ordre n'est changé. Rejouable.
-- INVERSE : supabase/rollback/20261224013500_vernetzung_frist_minute_1224_inverse.sql · BANC : src/__tests__/zwilling-nacht-1224/frist-minute-pglite.test.js
-- =============================================================================
create or replace function public.vernetzung_tick()
returns int language plpgsql volatile security definer set search_path = '' as $$
declare
  n int := 0;
begin
  if not exists (select 1 from public.zwilling_auftraege where status = 'einspruch_frist' and einspruch_bis <= now()) then return 0; end if;
  if not public.vernetzung_ausfuehrer_an() then return 0; end if;
  update public.zwilling_auftraege set status = 'faellig' where status = 'einspruch_frist' and einspruch_bis <= now();
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke all on function public.vernetzung_tick() from public, anon, authenticated;
grant execute on function public.vernetzung_tick() to service_role;

create or replace function public.vernetzung_naechste_frist(p_gesten text[])
returns timestamptz language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.zwilling_regler_garde();
  return (select min(a.einspruch_bis) from public.zwilling_auftraege a where a.status = 'einspruch_frist' and a.geste = any (coalesce(p_gesten, '{}')));
end;
$$;
revoke all on function public.vernetzung_naechste_frist(text[]) from public, anon;
grant execute on function public.vernetzung_naechste_frist(text[]) to authenticated, service_role;

do $$
begin
  if not exists (select 1 from pg_catalog.pg_namespace where nspname = 'cron') then
    raise notice 'pg_cron absent : job « vernetzung-tick » pas posé.';
  elsif exists (select 1 from cron.job where jobname = 'vernetzung-tick') then
    perform cron.schedule('vernetzung-tick', '* * * * *', 'select public.vernetzung_tick()');
  else
    raise notice 'Job « vernetzung-tick » absent : pas posé ici.';
  end if;
end;
$$;
