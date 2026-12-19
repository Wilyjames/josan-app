-- =============================================================================
-- INVERSE de 20261219691900_v2_ueberwachung_server (compte 3, K-R8, 19.12.2026) : retire le job pg_cron, la lecture, le gardien, la
-- table des périodes non surveillées et le lecteur de clé. Aucune porte existante n'avait été redéfinie : rien d'autre à remettre.
-- Les faits (zwilling_fakten) et le pouls (zwilling_melde_puls, posé par 20261218200000) restent intacts ; seules les périodes
-- « nicht überwacht » disparaissent.
-- =============================================================================
do $job$
begin
  if to_regclass('cron.job') is not null and to_regprocedure('cron.unschedule(text)') is not null
     and exists (select 1 from cron.job where jobname = 'v2-ueberwachung-waechter') then
    perform cron.unschedule('v2-ueberwachung-waechter');
  end if;
end
$job$;

drop function if exists public.zwilling_ueberwachung_luecken_lesen();
drop function if exists public.zwilling_ueberwachung_waechter(timestamptz);
drop table if exists public.zwilling_ueberwachung_luecke;
drop function if exists public.v2_ueberwachung_server_an();
