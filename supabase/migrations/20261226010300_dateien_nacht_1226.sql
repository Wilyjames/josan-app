-- =============================================================================
-- DATEIEN-NACHT (26.12.2026, K7) — neue Dateien verlassen app_state nachts von selbst.
-- SCHALTER AUS : read_from["dateien:nacht_1226"] = 'an' UND read_from["dateien:auslagern_1225"] = 'an'.
-- =============================================================================
-- CONSTAT : jede neue Datei wird weiter doppelt geschrieben (app_state und Bucket).
--  Ohne diese Uhr wächst die Basis nach der ersten Auslagerung wieder.
-- WAS :
--  ① Jede Nacht um 03:53 UTC (die Nachtrechnung läuft 0–2 Uhr UTC) höchstens EIN Lauf
--     'auslagern' mit höchstens 50 Dateien, über dieselbe Funktion und mit denselben
--     Prüfungen wie von Hand : Objekt zurücklesen, sha256 auf beiden Seiten, sonst nichts.
--  ② Nur Dateien, die seit 7 Tagen niemand geändert hat.
--  ③ Eine Datei, die ein Lauf vorgenommen und in der Basis gelassen hat (gehalten,
--     objekt_fehlt, objekt_anders, …), kommt nachts erst nach 30 Tagen wieder dran, oder
--     wenn sie seitdem neu geschrieben wurde. Sonst nähme sie den anderen den Platz.
--  ④ Die Adresse der Funktion ist die des letzten fertigen Laufs von Hand ; keiner da →
--     'url_fehlt', nichts geschieht. Läufe von Hand wählen ihre Dateien wie bisher.
-- Es wird nichts gelöscht. RÜCKWEG EINER DATEI : Schalter aus, dann 'zurueck' ; bleibt der
--  Schalter an, geht sie nach 7 Tagen wieder.
-- SEHEN : select erstellt_am, ergebnis from public.kv_dateien_lauf where nacht order by erstellt_am desc limit 10;
-- VORAUSSETZUNG : 20261224017100. REJOUABLE. ROLLBACK : …_inverse.sql
-- Banc : src/__tests__/w4/dateien-nacht-1226-pglite.test.js
-- =============================================================================
alter table public.kv_dateien_lauf add column if not exists nacht boolean not null default false;
alter table public.kv_dateien_lauf add column if not exists url text;

-- Die Wahl der Dateien, an EINER Stelle für den Lauf von Hand und die Nacht.
create or replace function public.kv_dateien_lauf_wahl(p_aktion text, p_hoechstens integer, p_neu boolean, p_nacht boolean)
returns table (key text, sha256 text, bytes integer)
language sql stable security definer set search_path to 'public', 'pg_temp'
as $$
  select s.key, s.sha256, s.bytes from public.kv_dateien_stand s
   where s.key like 'file:_%' and s.sha256 is not null
     and case p_aktion when 'zurueck' then s.ausgelagert_am is not null
                       when 'auslagern' then s.ausgelagert_am is null and s.bytes >= 4096
                       else s.ausgelagert_am is not null or s.bytes >= 4096 end
     and case when p_nacht then
           s.updated_at < now() - interval '7 days'
           and not exists (select 1 from public.kv_dateien_lauf v where v.aktion = p_aktion and v.fertig_am > now() - interval '30 days' and v.fertig_am > s.updated_at and s.key = any (v.keys))
         else
           p_neu or not exists (select 1 from public.kv_dateien_lauf v where v.aktion = p_aktion and v.fertig_am > now() - interval '24 hours' and s.key = any (v.keys))
         end
   order by s.key limit p_hoechstens
$$;
revoke all on function public.kv_dateien_lauf_wahl(text, integer, boolean, boolean) from public, anon, authenticated, service_role;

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
    from public.kv_dateien_lauf_wahl(l.aktion, l.hoechstens, l.neu, l.nacht) z;
  return jsonb_build_object('id', l.id, 'aktion', l.aktion, 'zeilen', v_zeilen);
end;
$$;
revoke all on function public.kv_dateien_lauf_nehmen(text) from public, anon, authenticated;
grant execute on function public.kv_dateien_lauf_nehmen(text) to service_role;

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
  insert into public.kv_dateien_lauf (aktion, hoechstens, neu, ticket_sha, url)
  values (p_aktion, p_hoechstens, coalesce(p_neu, false), encode(sha256(convert_to(v_ticket, 'UTF8')), 'hex'), p_url) returning id into v_id;
  execute 'select net.http_post(url := $1, body := $2, headers := $3, timeout_milliseconds := $4)'
    using p_url, '{}'::jsonb, jsonb_build_object('Content-Type', 'application/json', 'x-lauf-ticket', v_ticket), 5000;
  return v_id;
end;
$$;
revoke all on function public.kv_dateien_lauf_starten(text, text, integer, boolean) from public, anon, authenticated, service_role;

create or replace function public.kv_dateien_nacht()
returns text language plpgsql security definer set search_path to 'public', 'pg_temp'
as $$
declare
  k     jsonb := (select c.value from public.app_config c where c.key = 'read_from');
  v_url text;
  v_id  uuid;
begin
  if coalesce(k ->> 'dateien:nacht_1226', '') <> 'an' or coalesce(k ->> 'dateien:auslagern_1225', '') <> 'an' then return 'aus'; end if;
  if not pg_try_advisory_xact_lock(hashtext('kv_dateien_nacht')) then return 'laeuft'; end if;
  if exists (select 1 from public.kv_dateien_lauf where nacht and erstellt_am > now() - interval '20 hours') then return 'schon_gelaufen'; end if;
  select l.url into v_url from public.kv_dateien_lauf l where l.url is not null and l.fertig_am is not null order by l.fertig_am desc limit 1;
  if v_url is null then return 'url_fehlt'; end if;
  if not exists (select 1 from public.kv_dateien_lauf_wahl('auslagern', 1, false, true)) then return 'nichts'; end if;
  v_id := public.kv_dateien_lauf_starten('auslagern', v_url, 50);   -- pg_net ruft erst nach dem Ende dieser Transaktion : das Ticket ist dann schon als Nacht markiert
  update public.kv_dateien_lauf set nacht = true where id = v_id;
  return 'gestartet';
end;
$$;
revoke all on function public.kv_dateien_nacht() from public, anon, authenticated, service_role;

do $uhr$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is null then raise notice 'pg_cron fehlt hier : Uhr "dateien-nacht" nicht gestellt'; return; end if;
  if exists (select 1 from cron.job where jobname = 'dateien-nacht') then perform cron.unschedule('dateien-nacht'); end if;
  perform cron.schedule('dateien-nacht', '53 3 * * *', $c$ select public.kv_dateien_nacht() $c$);
end $uhr$;
