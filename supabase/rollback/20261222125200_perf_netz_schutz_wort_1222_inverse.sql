-- =============================================================================
-- INVERSE de 20261222125200_perf_netz_schutz_wort_1222 (C2-VITESSE-SERVEUR P6, 22.12.2026) : netz_motor_schutz reprend l'enveloppe de
-- 20261214121000 à l'octet ; les 4 fonctions neuves sont retirées, et leurs lignes de mémoire avec elles (la table reste, elle est à 1221).
-- Idempotent. Plus simple : laisser la migration et remettre read_from["perf:netz_schutz_wort_1222"] à « aus » (effet immédiat).
-- =============================================================================
do $g$
begin
  if coalesce((select md5(p.prosrc) from pg_proc p where p.oid = to_regprocedure('public.netz_motor_schutz(text,integer,text)')), '') = '88581ce33fd166a5273e990680de4388' then
    execute $w$create or replace function public.netz_motor_schutz(p_ablauf text, p_nr int, p_signal text)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_stempel text := statement_timestamp()::text || '|' || coalesce(current_setting('netz.echt_alles', true), '') || '|' || coalesce((
    select string_agg(coalesce(pg_catalog.pg_stat_get_xact_tuples_inserted(t) + pg_catalog.pg_stat_get_xact_tuples_updated(t) + pg_catalog.pg_stat_get_xact_tuples_deleted(t), 0)::text, ',' order by o)
      from unnest(array[to_regclass('public.tagesbericht_ablaeufe'), to_regclass('public.netz_schutz_klassen'), to_regclass('public.netz_motor_einstellungen'),
                        to_regclass('public.app_config'), to_regclass('public.netz_echt_alles'), to_regclass('public.netz_steuerung_versionen')]) with ordinality u(t, o)), '');
  v_k text := 'josan.nms_' || md5(coalesce(p_ablauf, '') || chr(1) || coalesce(p_nr::text, '') || chr(1) || coalesce(p_signal, '') || chr(1)
                                   || (p_ablauf is null)::text || (p_nr is null)::text || (p_signal is null)::text);
  v_m text := current_setting(v_k, true);
  v_r text;
begin
  if v_m is not null and split_part(v_m, chr(2), 1) = v_stempel and strpos(v_m, chr(2)) > 0 then
    return nullif(split_part(v_m, chr(2), 2), chr(3));
  end if;
  v_r := public.schutz_urteil_kern_1214(p_ablauf, p_nr, p_signal);
  perform set_config(v_k, v_stempel || chr(2) || coalesce(v_r, chr(3)), true);
  return v_r;
end;
$$;$w$;
    execute $w$revoke all on function public.netz_motor_schutz(text, integer, text) from public, anon, authenticated$w$;
    execute $w$grant execute on function public.netz_motor_schutz(text, integer, text) to service_role$w$;
  end if;
  if to_regclass('public.netz_wort_memo_1221') is not null then
    delete from public.netz_wort_memo_1221 where zweifel is null;   -- les lignes 1222 seules (celles de 1221 ont toujours zweifel)
  end if;
end
$g$;
do $job$
begin
  if to_regclass('cron.job') is not null and to_regprocedure('cron.unschedule(text)') is not null
     and exists (select 1 from cron.job where jobname = 'netz-wort-memo-fuellen-1222') then
    perform cron.unschedule('netz-wort-memo-fuellen-1222');
  end if;
end
$job$;
drop function if exists public.netz_wort_memo_fuellen_1222();
drop function if exists public.schutz_urteil_kern_1222(text, integer, text);
drop function if exists public.schutz_wort_memo_1222(text, text);
drop function if exists public.perf_netz_schutz_wort_1222_an();
