-- Inverse de 20261223147400 : la Sammelmeldung de 147300, telle quelle ; les fonctions et le cron retirés. À jouer avant l'inverse de 147300.
-- Les Meldungen déjà retirées le restent (leur affaire est réglée) ; pour les remettre : update public.notifications set zurueckgezogen_am = null
-- where daten ? 'zurueck_weil' (à décider, jamais fait ici).
do $job$
begin
  if to_regclass('cron.job') is not null and exists (select 1 from cron.job where jobname = 'signale-faelle-zu') then perform cron.unschedule('signale-faelle-zu'); end if;
end
$job$;
create or replace function public.signale_v2_digest_zustellen()
returns int language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
declare v_n int := 0;
begin
  if not public.signale_v2_an() then return 0; end if;
  perform set_config('josan.intern', 'on', true);
  with offen as (
    select n.empfaenger_id, coalesce(x.name, 'Weitere Meldung') t, count(*) k
      from public.notifications n
      left join public.signal_namen_1223() x on x.typ = n.daten ->> 'signal_typ'
     where n.daten ->> 'signal_kanal' = 'digest' and n.gelesen_am is null and n.created_at > now() - interval '1 day'
     group by 1, 2
  ), je as (
    select empfaenger_id, sum(k)::int summe, string_agg(k || ' × ' || t, ', ' order by k desc, t) liste from offen group by 1
  ), neu as (
    insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id)
    select je.empfaenger_id, 'konto:' || je.empfaenger_id, 'signal_sammlung', 'info',
           'Deine Sammelmeldung: ' || je.summe || ' offen', je.liste, '{"view":"notifications"}'::jsonb,
           jsonb_build_object('signal_kanal', 'sofort', 'signal_typ', 'signal_sammlung'),
           'sv2-digest:' || je.empfaenger_id || ':' || (now() at time zone 'Europe/Berlin')::date
      from je
    on conflict do nothing
    returning 1
  )
  select count(*) into v_n from neu;
  return v_n;
end;
$$;
revoke all on function public.signale_v2_digest_zustellen() from public, anon, authenticated;
drop function if exists public.signale_faelle_zu_1223(timestamptz);
drop function if exists public.signal_offen_1223(text, text, jsonb, timestamptz, timestamptz, timestamptz, date);
drop function if exists public.signal_ohne_schluss_typen();
drop function if exists public.signal_schicht_vorbei_typen();
drop function if exists public.signal_einsatz_tag(jsonb);
