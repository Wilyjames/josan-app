-- =============================================================================
-- INVERSE de 20261222151000_lesejournal_1222 (C2-KONZEPT-RECHTE P2, 22.12.2026). Idempotente.
-- Retire la tâche de nuit et les fonctions. LA TABLE ET SES LIGNES RESTENT (aucun effacement automatique ; sans fonction, elle est
-- fermée à tous), de même que la durée posée. Pour tout retirer, un humain le décide : drop table public.v2_lesejournal;
-- Plus simple : remettre read_from["concept:v2_lesejournal_1222"] à « aus » (effet immédiat).
-- =============================================================================
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    if exists (select 1 from cron.job where jobname = 'v2-lesejournal-purge') then perform cron.unschedule('v2-lesejournal-purge'); end if;
  end if;
end $$;
drop function if exists public.v2_lesejournal_purgen(boolean, integer);
drop function if exists public.v2_lesejournal_aufbewahrung_setzen(integer);
drop function if exists public.v2_lesejournal_lesen(integer, uuid, integer);
drop function if exists public.v2_lesejournal_schreiben(jsonb);
drop function if exists public.v2_lesejournal_monate();
drop function if exists public.v2_lesejournal_an();
