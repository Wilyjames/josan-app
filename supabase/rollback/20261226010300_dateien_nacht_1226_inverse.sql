-- Rückweg zu 20261226010300 : die Uhr geht weg, starten und nehmen sind wieder die von 20261224017100.
-- Keine Datei ändert sich : was nachts ausgelagert wurde, bleibt im Bucket und lesbar.
-- Die Spalten nacht und url bleiben (leer und ohne Wirkung).
do $uhr$
begin
  if to_regclass('cron.job') is not null and exists (select 1 from cron.job where jobname = 'dateien-nacht') then perform cron.unschedule('dateien-nacht'); end if;
end $uhr$;
drop function if exists public.kv_dateien_nacht();
create or replace function public.kv_dateien_lauf_starten(p_aktion text, p_url text, p_hoechstens integer default 20, p_neu boolean default false)
returns uuid language plpgsql security definer set search_path to 'public', 'pg_temp'
as $$
declare
  v_ticket text := encode(extensions.gen_random_bytes(32), 'hex');
  v_id uuid;
begin
  if coalesce(p_url, '') !~ '^https://[a-z0-9]{20}\.supabase\.co/functions/v1/dateien-auslagern$' then raise exception 'Adresse der Funktion ungültig'; end if;
  if to_regprocedure('net.http_post(text,jsonb,jsonb,jsonb,integer)') is null then raise exception 'pg_net fehlt'; end if;
  if p_aktion = 'auslagern' and coalesce((select c.value ->> 'dateien:auslagern_1225' from public.app_config c where c.key = 'read_from'), '') <> 'an' then
    raise exception 'dateien:auslagern_1225 ist aus' using errcode = '55000';
  end if;
  insert into public.kv_dateien_lauf (aktion, hoechstens, neu, ticket_sha)
  values (p_aktion, p_hoechstens, coalesce(p_neu, false), encode(sha256(convert_to(v_ticket, 'UTF8')), 'hex')) returning id into v_id;
  execute 'select net.http_post(url := $1, body := $2, headers := $3, timeout_milliseconds := $4)'
    using p_url, '{}'::jsonb, jsonb_build_object('Content-Type', 'application/json', 'x-lauf-ticket', v_ticket), 5000;
  return v_id;
end;
$$;
revoke all on function public.kv_dateien_lauf_starten(text, text, integer, boolean) from public, anon, authenticated, service_role;

create or replace function public.kv_dateien_lauf_nehmen(p_ticket text)
returns jsonb language plpgsql security definer set search_path to 'public', 'pg_temp'
as $$
declare
  l public.kv_dateien_lauf;
  v_zeilen jsonb;
begin
  update public.kv_dateien_lauf x set genommen_am = now()
   where x.ticket_sha = encode(sha256(convert_to(coalesce(p_ticket, ''), 'UTF8')), 'hex') and x.genommen_am is null and x.erstellt_am > now() - interval '2 minutes'
  returning x.* into l;
  if l.id is null then return null; end if;
  select coalesce(jsonb_agg(jsonb_build_object('key', z.key, 'sha256', z.sha256, 'bytes', z.bytes) order by z.key), '[]'::jsonb) into v_zeilen
    from (select s.key, s.sha256, s.bytes from public.kv_dateien_stand s
           where s.key like 'file:_%' and s.sha256 is not null
             and case l.aktion when 'zurueck' then s.ausgelagert_am is not null
                               when 'auslagern' then s.ausgelagert_am is null and s.bytes >= 4096
                               else s.ausgelagert_am is not null or s.bytes >= 4096 end
             and (l.neu or not exists (select 1 from public.kv_dateien_lauf v where v.aktion = l.aktion and v.fertig_am > now() - interval '24 hours' and s.key = any (v.keys)))
           order by s.key limit l.hoechstens) z;
  return jsonb_build_object('id', l.id, 'aktion', l.aktion, 'zeilen', v_zeilen);
end;
$$;
revoke all on function public.kv_dateien_lauf_nehmen(text) from public, anon, authenticated;
grant execute on function public.kv_dateien_lauf_nehmen(text) to service_role;
drop function if exists public.kv_dateien_lauf_wahl(text, integer, boolean, boolean);
