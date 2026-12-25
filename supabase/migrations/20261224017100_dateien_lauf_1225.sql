-- =============================================================================
-- DATEIEN-LAUF (25.12.2026, K7) — die Edge Function dateien-auslagern anrufen,
-- OHNE dass jemand den Dienst-Schlüssel in die Hand nimmt.
-- =============================================================================
-- select public.kv_dateien_lauf_starten('pruefen',  '<Adresse der Funktion>');      nur lesen und vergleichen
-- select public.kv_dateien_lauf_starten('auslagern','<Adresse der Funktion>', 5);   verlangt read_from["dateien:auslagern_1225"] = 'an'
-- select public.kv_dateien_lauf_starten('zurueck',  '<Adresse der Funktion>', 50);  Rückweg, ohne Schalter
-- select erstellt_am, aktion, ergebnis from public.kv_dateien_lauf order by erstellt_am desc limit 5;
--
-- WIE : starten legt eine Zeile und ein Einmal-Ticket an (in der Basis nur seine
--  sha256, 2 Minuten gültig) und ruft die Funktion über pg_net. Die Funktion gibt
--  das Ticket zurück und bekommt dafür genau EINEN Auftrag. Kein dauerhaftes
--  Geheimnis, keine Uhr, kein Cron : ohne diesen Befehl geschieht nichts.
-- RECHTE : starten nur für den Eigentümer der Basis (SQL-Editor) ; nehmen und
--  fertig nur service_role. Das Ergebnis trägt nur Zahlen.
-- Jede Datei wird je Aktion einmal in 24 Stunden vorgenommen, so kommt jeder neue
--  Lauf weiter ; p_neu = true fängt vorne an.
-- VORAUSSETZUNG : 20261224016800. REJOUABLE. ROLLBACK : …_inverse.sql
-- Banc : src/__tests__/w4/dateien-lauf-1225-pglite.test.js
-- =============================================================================

create table if not exists public.kv_dateien_lauf (
  id           uuid primary key default gen_random_uuid(),
  aktion       text not null check (aktion in ('pruefen', 'auslagern', 'zurueck')),
  hoechstens   integer not null check (hoechstens between 1 and 100),
  neu          boolean not null default false,
  ticket_sha   text not null,
  erstellt_am  timestamptz not null default now(),
  genommen_am  timestamptz,
  fertig_am    timestamptz,
  keys         text[] not null default '{}',
  ergebnis     jsonb
);
alter table public.kv_dateien_lauf enable row level security;
revoke all on public.kv_dateien_lauf from public, anon, authenticated, service_role;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('kv_dateien_lauf', 'system', '25.12 : Läufe der Funktion dateien-auslagern (Zahlen, bearbeitete Schlüssel, Einmal-Ticket als sha256).', null)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung, geaendert_am = now();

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

create or replace function public.kv_dateien_lauf_fertig(p_id uuid, p_keys text[], p_ergebnis jsonb)
returns void language sql security definer set search_path to 'public', 'pg_temp'
as $$ update public.kv_dateien_lauf set fertig_am = now(), keys = coalesce(p_keys, '{}'), ergebnis = p_ergebnis where id = p_id and genommen_am is not null and fertig_am is null $$;

revoke all on function public.kv_dateien_lauf_nehmen(text), public.kv_dateien_lauf_fertig(uuid, text[], jsonb) from public, anon, authenticated;
grant execute on function public.kv_dateien_lauf_nehmen(text), public.kv_dateien_lauf_fertig(uuid, text[], jsonb) to service_role;
