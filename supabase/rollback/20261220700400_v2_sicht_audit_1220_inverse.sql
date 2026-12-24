-- =============================================================================
-- INVERSE de 20261220700400_v2_sicht_audit_1220 : le retour écrit avec le texte d'origine (docs/plan-1217/compte3/besoins/concept-v2-sicht-audit-1220_inverse.sql).
-- S'ARRÊTE si des données ont été saisies : rien n'est effacé. NE PAS JOUER EN PRODUCTION.
-- =============================================================================
do $wache$
declare v boolean := false;
begin
  if to_regclass('public.v2_sicht_audit') is not null then execute 'select exists (select 1 from public.v2_sicht_audit)' into v; end if;
  if v then raise exception '20261220700400 : es gibt erfasste Daten, der Rückbau hält an'; end if;
end
$wache$;
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    -- imbriqué : cron.job n'est lu (préparé) que si pg_cron est là
    if exists (select 1 from cron.job where jobname = 'v2-sicht-audit-purge') then
      perform cron.unschedule('v2-sicht-audit-purge');
    end if;
  end if;
end $$;
drop function if exists public.v2_sicht_audit_purgen(boolean, integer);
drop function if exists public.v2_sicht_audit_lesen(integer);
drop function if exists public.v2_sicht_audit_schreiben(jsonb);
drop table if exists public.v2_sicht_audit;
