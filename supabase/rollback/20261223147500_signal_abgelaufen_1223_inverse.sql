-- Inverse de 20261223147500 : la Sammelmeldung de 147400, telle quelle ; la fonction retirée. À jouer avant l'inverse de 147400.
create or replace function public.signale_v2_digest_zustellen()
returns int language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
declare
  v_n int := 0;
  v_ein boolean := coalesce((select c.value ->> 'signale:ein_name_1223' from public.app_config c where c.key = 'read_from'), '') = 'an';
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
begin
  if not public.signale_v2_an() then return 0; end if;
  perform set_config('josan.intern', 'on', true);
  with offen as (
    select n.empfaenger_id, coalesce(x.name, 'Weitere Meldung') t, v_ein and coalesce(x.auskunft, false) wissen, count(*) k
      from public.notifications n
      left join public.signal_namen_1223() x on x.typ = n.daten ->> 'signal_typ'
     where n.daten ->> 'signal_kanal' = 'digest' and n.created_at > now() - interval '1 day'
       and case when v_ein then public.signal_offen_1223(n.typ, n.prioritaet::text, n.ziel, n.gelesen_am, n.bestaetigt_am, n.zurueckgezogen_am, v_tag) else n.gelesen_am is null end
     group by 1, 2, 3
  ), je as (
    select empfaenger_id, sum(k)::int summe, coalesce(sum(k) filter (where not wissen), 0)::int tun, coalesce(sum(k) filter (where wissen), 0)::int nur,
           string_agg(k || ' × ' || t, ', ' order by k desc, t) filter (where not wissen) liste, string_agg(k || ' × ' || t, ', ' order by k desc, t) filter (where wissen) liste_nur
      from offen group by 1
  ), neu as (
    insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id)
    select je.empfaenger_id, 'konto:' || je.empfaenger_id, 'signal_sammlung', 'info',
           'Deine Sammelmeldung: ' || case when not v_ein then je.summe || ' offen' else concat_ws(', ', case when je.tun > 0 then je.tun || ' zu tun' end, case when je.nur > 0 then je.nur || ' zur Kenntnis' end) end,
           case when not v_ein then je.liste else concat_ws('. ', 'Zu tun: ' || je.liste, 'Nur zur Kenntnis: ' || je.liste_nur) end, '{"view":"notifications"}'::jsonb,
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
drop function if exists public.signal_vorbei_name_1223(text, text, text, text, date);
