-- =============================================================================
-- 20261224011300 · VERLORENES MATERIAL : MATERIAL SCHLÄGT DEN LOHNABZUG VOR, DER LOHN ENTSCHEIDET (A4, 24.12.2026 ; Auftrag COORD 19:20).
-- =============================================================================
-- Wie das Bußgeld des Fuhrparks (fuhrpark:bussgeld_abzug) : ein Vorschlag hält nichts ein. Nur die Bestätigung des Lohns, die wie bisher
-- in state:lohnabzug_fuhrpark steht (Recht des Lohns), zieht ab.
--  ① Der Vorschlag trägt eine Person und einen Betrag. Er steht deshalb nicht in state:material, das viele Profile lesen, sondern in einer
--     eigenen Tabelle ohne direkten Zugriff ; gelesen wird sie nur von Materialwirtschaft, Geschäftsführung,
--     Administrator und vom Lohn (lohn.select). Einsatzleitung, Teamleitung, Fuhrpark und Verwaltung schreiben zwar state:material, sehen hier aber nichts.
--  ② material_lohnabzug_vorschlagen / _zurueckziehen : nur das Material. Der Verlust muss gebucht sein ; ein Vorschlag je Verlust ; nach einem
--     Nein des Lohns darf neu vorgeschlagen werden ; nicht mehr als der Wert des Materials (wie « nicht höher als das Bußgeld »).
--  ③ material_lohnabzug_liste : die Vorschläge und, was der Lohn entschieden hat (Stand, Monat, Grund des Neins), sonst nichts aus dem Lohn.
--  ④ material_abzuege_bestaetigt : für die Statistik Verlust, Betrag, Tag ; nie die Person. Dasselbe Recht wie fuhrpark_abzuege_bestaetigt.
-- Kein bestehendes Recht ändert sich, keine bestehende Zeile wird angefasst. Schlüssel : material:verlust_lohnabzug_1224.
-- Wiederholbar. Inverse : supabase/rollback/20261224011300_material_lohnabzug_1224_inverse.sql.
-- =============================================================================
create table if not exists public.material_lohnabzuege (
  id text primary key check (length(id) between 5 and 80),
  verlust_id text not null,
  artikel text not null,
  menge numeric not null,
  baustelle text,
  ma_id text not null,
  ma_name text,
  betrag numeric(12, 2) not null check (betrag > 0),
  grund text not null,
  monat text not null check (monat ~ '^\d{4}-\d{2}$'),
  datei_id text,
  status text not null default 'vorgeschlagen' check (status in ('vorgeschlagen', 'zurueckgezogen', 'abgelehnt')),
  vorgeschlagen_von text,
  vorgeschlagen_am timestamptz not null default now(),
  zurueck_grund text,
  zurueckgezogen_von text,
  zurueckgezogen_am timestamptz,
  konto uuid default auth.uid()
);
create unique index if not exists material_lohnabzuege_ein_offener on public.material_lohnabzuege (verlust_id) where status = 'vorgeschlagen';
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('material_lohnabzuege', 'betrieb', 'A4 (24.12.) : Vorschläge des Materials an den Lohn, verlorenes Material abzuziehen.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;
alter table public.material_lohnabzuege enable row level security;
revoke all on table public.material_lohnabzuege from public, anon, authenticated;

create or replace function public.material_lohnabzug_material()
returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and not public.app_state_ma_sitzung() and coalesce(public.app_state_schreibbar('state:material'), false)
     and coalesce(public.aktuelle_rollen(), '{}'::text[]) && array['materialwirtschaft', 'geschaeftsfuehrung', 'administrator']
$$;

-- Der gebuchte Verlust : aus einer Ausgabe (bewegungen, Typ verlust) oder nachträglich festgestellt. Storniert oder gelöscht : null.
create or replace function public.material_lohnabzug_verlust(p_id text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v jsonb; r jsonb; a jsonb; preis numeric;
begin
  select nullif(x.value, '')::jsonb into v from public.app_state x where x.key = 'state:material';
  if v is null then return null; end if;
  select e into r from (
    select b as e from jsonb_array_elements(case when jsonb_typeof(v -> 'bewegungen') = 'array' then v -> 'bewegungen' else '[]'::jsonb end) b
     where b ->> 'id' = p_id and b ->> 'typ' = 'verlust'
    union all
    select n from jsonb_array_elements(case when jsonb_typeof(v -> 'verlusteNachtraeglich') = 'array' then v -> 'verlusteNachtraeglich' else '[]'::jsonb end) n
     where n ->> 'id' = p_id and coalesce(n ->> 'storniert', '') in ('', 'false')) z limit 1;
  if r is null then return null; end if;
  select i into a from jsonb_array_elements(case when jsonb_typeof(v -> 'inventar') = 'array' then v -> 'inventar' else '[]'::jsonb end) i where i ->> 'id' = r ->> 'artikelId' limit 1;
  begin preis := coalesce(nullif(nullif(replace(r ->> 'preis', ',', '.'), '')::numeric, 0), nullif(replace(a ->> 'preis', ',', '.'), '')::numeric); exception when others then preis := null; end;
  return jsonb_build_object('artikel', coalesce(a ->> 'name', r ->> 'artikel', 'Material'), 'menge', (replace(r ->> 'menge', ',', '.'))::numeric, 'baustelle', r ->> 'baustelle',
    'fotoId', r ->> 'fotoId', 'wert', round(preis * (replace(r ->> 'menge', ',', '.'))::numeric, 2));
end $$;

create or replace function public.material_lohnabzug_entscheid(p_id text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_strip_nulls(jsonb_build_object('status', d ->> 'status', 'monat', d ->> 'monat', 'grund', case when d ->> 'status' = 'abgelehnt' then d ->> 'abgelehntGrund' end))
    from public.app_state s, jsonb_array_elements(case when jsonb_typeof(nullif(s.value, '')::jsonb -> 'entscheidungen') = 'array' then s.value::jsonb -> 'entscheidungen' else '[]'::jsonb end) d
   where s.key = 'state:lohnabzug_fuhrpark' and d ->> 'id' = p_id and d ->> 'quelle' = 'material' and d ->> 'status' in ('bestaetigt', 'abgelehnt') limit 1
$$;

create or replace function public.material_lohnabzug_zeile(z public.material_lohnabzuege)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', z.id, 'verlustId', z.verlust_id, 'artikel', z.artikel, 'menge', z.menge, 'baustelle', z.baustelle, 'maId', z.ma_id, 'maName', z.ma_name,
    'betrag', z.betrag, 'grund', z.grund, 'monat', z.monat, 'dateiId', z.datei_id, 'status', z.status, 'vorgeschlagenVon', z.vorgeschlagen_von, 'vorgeschlagenAm', z.vorgeschlagen_am,
    'zurueckGrund', z.zurueck_grund, 'verlustDa', public.material_lohnabzug_verlust(z.verlust_id) is not null, 'entscheid', public.material_lohnabzug_entscheid(z.id))
$$;

create or replace function public.material_lohnabzug_liste()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if public.app_state_ma_sitzung() or not (public.material_lohnabzug_material() or coalesce(public.authorize('lohn.select'), false)) then
    raise exception 'Kein Recht auf die Lohnabzüge des Materials' using errcode = '42501';
  end if;
  return coalesce((select jsonb_agg(public.material_lohnabzug_zeile(z) order by z.vorgeschlagen_am desc, z.id) from public.material_lohnabzuege z), '[]'::jsonb);
end $$;

create or replace function public.material_lohnabzug_vorschlagen(p jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare z public.material_lohnabzuege; w jsonb; v_id text := btrim(coalesce(p ->> 'id', '')); v_verlust text := btrim(coalesce(p ->> 'verlustId', '')); v_betrag numeric; e jsonb;
begin
  if not public.material_lohnabzug_material() then raise exception 'Nur die Materialverwaltung darf einen Lohnabzug vorschlagen' using errcode = '42501'; end if;
  if (select c.value ->> 'material:verlust_lohnabzug_1224' from public.app_config c where c.key = 'read_from') is distinct from 'an' then
    raise exception 'Der Lohnabzug für verlorenes Material ist ausgeschaltet' using errcode = '55000'; end if;
  if v_id !~ '^mla-[A-Za-z0-9-]{8,70}$' then raise exception 'Vorschlag ohne Kennung' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtextextended('material_lohnabzug:' || v_verlust, 0));
  select * into z from public.material_lohnabzuege x where x.id = v_id;
  if found then return public.material_lohnabzug_zeile(z); end if;   -- die Antwort ging verloren, dieselbe Meldung kommt noch einmal
  w := public.material_lohnabzug_verlust(v_verlust);
  if w is null then raise exception 'Dieser Verlust ist nicht gebucht oder wurde storniert' using errcode = '22023'; end if;
  if btrim(coalesce(p ->> 'maId', '')) = '' then raise exception 'Mitarbeiter wählen' using errcode = '22023'; end if;
  if btrim(coalesce(p ->> 'grund', '')) = '' then raise exception 'Grund ist Pflicht' using errcode = '22023'; end if;
  if length(p::text) > 8192 then raise exception 'Text zu lang' using errcode = '22023'; end if;
  begin v_betrag := round((p ->> 'betrag')::numeric, 2); exception when others then v_betrag := null; end;
  if v_betrag is null or v_betrag = 'NaN'::numeric or v_betrag <= 0 then raise exception 'Betrag ist Pflicht' using errcode = '22023'; end if;
  if (w ->> 'wert')::numeric > 0 and v_betrag > (w ->> 'wert')::numeric then raise exception 'Abzug kann nicht höher sein als der Wert des Materials' using errcode = '22023'; end if;
  for z in select * from public.material_lohnabzuege x where x.verlust_id = v_verlust and x.status = 'vorgeschlagen' loop
    e := public.material_lohnabzug_entscheid(z.id);
    if e ->> 'status' = 'abgelehnt' then update public.material_lohnabzuege x set status = 'abgelehnt' where x.id = z.id;
    elsif e ->> 'status' = 'bestaetigt' then raise exception 'Lohnabzug bereits von der Lohnbuchhaltung bestätigt' using errcode = '55000';
    else raise exception 'Lohnabzug bereits vorgeschlagen' using errcode = '55000'; end if;
  end loop;
  insert into public.material_lohnabzuege (id, verlust_id, artikel, menge, baustelle, ma_id, ma_name, betrag, grund, monat, datei_id, vorgeschlagen_von)
  values (v_id, v_verlust, w ->> 'artikel', (w ->> 'menge')::numeric, w ->> 'baustelle', btrim(p ->> 'maId'), nullif(btrim(coalesce(p ->> 'maName', '')), ''), v_betrag, btrim(p ->> 'grund'),
    coalesce(nullif(p ->> 'monat', ''), to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM')), w ->> 'fotoId', nullif(btrim(coalesce(p ->> 'wer', '')), ''))
  returning * into z;
  return public.material_lohnabzug_zeile(z);
end $$;

create or replace function public.material_lohnabzug_zurueckziehen(p_id text, p_grund text, p_wer text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare z public.material_lohnabzuege; e jsonb;
begin
  if not public.material_lohnabzug_material() then raise exception 'Nur die Materialverwaltung zieht ihren Vorschlag zurück' using errcode = '42501'; end if;
  if btrim(coalesce(p_grund, '')) = '' then raise exception 'Grund ist Pflicht' using errcode = '22023'; end if;
  select * into z from public.material_lohnabzuege x where x.id = p_id for update;
  if not found then raise exception 'Vorschlag nicht gefunden' using errcode = 'P0002'; end if;
  if z.status <> 'vorgeschlagen' then return public.material_lohnabzug_zeile(z); end if;
  e := public.material_lohnabzug_entscheid(z.id);
  if e is not null then raise exception '%', case when e ->> 'status' = 'bestaetigt' then 'Die Lohnbuchhaltung hat den Abzug bereits bestätigt' else 'Die Lohnbuchhaltung hat den Abzug bereits abgelehnt' end using errcode = '55000'; end if;
  update public.material_lohnabzuege x set status = 'zurueckgezogen', zurueck_grund = left(btrim(p_grund), 2000), zurueckgezogen_von = nullif(btrim(coalesce(p_wer, '')), ''), zurueckgezogen_am = now()
   where x.id = p_id returning * into z;
  return public.material_lohnabzug_zeile(z);
end $$;

create or replace function public.material_abzuege_bestaetigt()
returns table (verlust_id text, betrag numeric, tag text) language plpgsql stable security definer set search_path = '' as $$
declare v jsonb;
begin
  if not (public.authorize('personalkosten.select') or public.authorize('lohn.select')) then
    raise exception 'material_abzuege_bestaetigt : dieses Konto liest keine Lohnkosten' using errcode = '42501';
  end if;
  select nullif(a.value, '')::jsonb into v from public.app_state a where a.key = 'state:lohnabzug_fuhrpark';
  if v is null or jsonb_typeof(v -> 'entscheidungen') is distinct from 'array' then return; end if;
  return query select d ->> 'ereignisId', (d ->> 'betrag')::numeric, to_char((d ->> 'entschiedenAm')::timestamptz at time zone 'Europe/Berlin', 'YYYY-MM-DD')
    from jsonb_array_elements(v -> 'entscheidungen') d
   where d ->> 'status' = 'bestaetigt' and d ->> 'art' = 'material_verlust' and d ->> 'ereignisId' is not null and d ->> 'betrag' ~ '^[0-9]+([.][0-9]+)?$';
end $$;

revoke all on function public.material_lohnabzug_material(), public.material_lohnabzug_verlust(text), public.material_lohnabzug_entscheid(text), public.material_lohnabzug_zeile(public.material_lohnabzuege) from public, anon, authenticated;
revoke all on function public.material_lohnabzug_liste(), public.material_lohnabzug_vorschlagen(jsonb), public.material_lohnabzug_zurueckziehen(text, text, text), public.material_abzuege_bestaetigt() from public, anon;
grant execute on function public.material_lohnabzug_liste(), public.material_lohnabzug_vorschlagen(jsonb), public.material_lohnabzug_zurueckziehen(text, text, text), public.material_abzuege_bestaetigt() to authenticated, service_role;
