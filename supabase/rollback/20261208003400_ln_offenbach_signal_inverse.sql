-- =============================================================================
-- INVERSE de 20261208003400_ln_offenbach_signal.sql — JAMAIS JOUÉ D'OFFICE.
-- Refuse 55000 tant que read_from["ln:offenbach_signal_1208"] = "an" (éteindre d'abord, sans rien toucher).
-- Retire le job pg_cron « ln-offenbach-ln-fehlt » (s'il existe), les deux déclencheurs et les sept fonctions ; aucune
-- donnée touchée (les cloches déjà émises restent, aucun DELETE). Après : ln_mail_eingang se comporte comme la base.
-- Rejouable.
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'ln:offenbach_signal_1208' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    raise exception 'ln:offenbach_signal_1208 est « an » : éteindre la clé avant l''inverse' using errcode = '55000';
  end if;
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    execute $q$select cron.unschedule(jobid) from cron.job where jobname = 'ln-offenbach-ln-fehlt'$q$;
  end if;
end
$inv$;

drop trigger if exists trg_ln_mail_eingang_signal_ins on public.ln_mail_eingang;
drop trigger if exists trg_ln_mail_eingang_signal_upd on public.ln_mail_eingang;
drop function if exists public.ln_mail_eingang_signal_trg();
drop function if exists public.ln_offenbach_ln_fehlt_ticken();
drop function if exists public.ln_offenbach_ln_fehlt_pruefen(date);
drop function if exists public.ln_offenbach_ln_fehlt_kaesten(date, jsonb, jsonb);
drop function if exists public.ln_offenbach_js_clean(jsonb);
drop function if exists public.ln_offenbach_signal_glocke(text, text, text, text, text, text, jsonb);
drop function if exists public.ln_offenbach_signal_an();
