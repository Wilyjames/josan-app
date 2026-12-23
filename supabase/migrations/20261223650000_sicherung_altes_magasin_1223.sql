-- =============================================================================
-- SRV3-GRUND · 20261223650000 · LA PHOTO DE NUIT PREND AUSSI L'ANCIEN MAGASIN (app_state) (23.12.2026)
-- =============================================================================
-- CONSTAT (essai réel sur PostgreSQL 17.6, monde inventé) : sicherung_taeglich photographie les tables de classe
--  « betrieb » et « gemischt ». app_state est de classe « system » : AUCUNE photo ne le contient, et rien ne le dit
--  (ausgelassen = {event_log} seulement). Or les LN, Projekte, Lohn, Stammdaten, Nachrichten y vivent encore.
--  Les comptes, droits et réglages (profiles, role_permissions, app_config, réglages du Zwilling : classes « referenz » et
--  « system ») n'y sont pas non plus.
--  Essai : photo, dégâts, wiederherstellung_tabellen → les tables reviennent à l'identique, state:ln, state:msgs,
--  app:stammdaten et les plan:week:* restent perdus.
-- CE QUE FAIT CE FICHIER (additif) :
--  ① sicherung_kv_werte : chaque valeur UNE fois, sous son empreinte SHA-256. Une valeur qui n'a pas changé depuis
--     hier ne prend pas de place une deuxième fois. sicherung_kv : une ligne par photo, l'index clé → empreinte.
--  ② sicherung_kv_schreiben(photo) : prend toutes les clés SAUF backup:* (des photos de photos), nombre dit dans ausgelassen.
--     Elle prend aussi, sous « tabellen », les tables referenz et system (comptes, droits, réglages), SAUF les copies dérivées,
--     les horloges, les photos, le sceau secret et toute table de plus de 16 Mo ; la liste laissée de côté est rendue.
--     sicherung_einstellung_lesen(photo, table) rend ces lignes pour les comparer ou les remettre À LA MAIN : rien ne les
--     réécrit tout seul (remettre des droits en bloc pourrait en élargir).
--  ③ sicherung_kv_ausduennen() : une valeur qu'aucune photo pleine ne cite est VIDÉE (UPDATE wert = null), même règle que
--     sicherung_schlank_rotieren (7 jours + 2 mois). Aucun DELETE.
--  ④ sicherung_taeglich : même signature, même rendu, plus la clé « kv ». Un échec de ② n'emporte pas la photo des tables,
--     un dépassement de délai pendant ② non plus : « others » seul n'attrape pas query_canceled (57014), il est donc nommé.
--     L'échec est écrit dans ausgelassen (app_state) et dans le rendu. Un délai dépassé pendant la photo des tables elle-même
--     l'annule, comme avant ; un arrêt du serveur ou de la connexion annule toute la nuit.
--  ⑤ wiederherstellung_kv(photo, clés, zeigen) : par défaut MONTRE seulement (gleich / anders / fehlt, tailles, jamais de
--     valeur). zeigen = false écrit les clés NOMMÉES, après avoir gardé leur état du moment dans une photo
--     « vor_wiederherstellung ». Écriture ordinaire : TOUTES les gardes d'app_state restent actives (mois clos compris).
--     Elle ne supprime aucune clé.
--  ⑥ l'export R2 n'emporte pas ces deux tables (comme les autres photos ; il prend app_state lui-même).
-- DROITS : tables sous RLS sans policy, fermées à anon et authenticated ; fonctions neuves : service_role seul. Aucun droit
--  d'utilisateur changé. sicherung_taeglich garde ses droits (create or replace).
-- RÜCKWEG : supabase/rollback/20261223650000_sicherung_altes_magasin_1223_inverse.sql (corps d'avant ; photos gardées).
-- BANC : src/__tests__/srv3-grund-1223/sicherung-kv-pglite.test.js
-- =============================================================================
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('sicherung_kv', 'system', 'SRV3 20261223650000 : Verzeichnis (Schlüssel → Prüfsumme) einer Foto von app_state. Wie sicherung_tabellen : nie gesichert, nie wiederhergestellt.', null, 1),
  ('sicherung_kv_werte', 'system', 'SRV3 20261223650000 : die Werte der Fotos von app_state, jeder nur einmal. Wie sicherung_tabellen : nie gesichert, nie wiederhergestellt.', null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

create table if not exists public.sicherung_kv_werte (
  sha         text primary key,
  wert        text,
  bytes       bigint not null,
  erstellt_am timestamptz not null default now()
);
create table if not exists public.sicherung_kv (
  sicherung_id uuid primary key references public.sicherungen(id) on delete cascade,
  verzeichnis  jsonb not null default '{}'::jsonb,
  tabellen     jsonb not null default '{}'::jsonb,
  anzahl       int not null default 0,
  bytes        bigint not null default 0,
  bytes_neu    bigint not null default 0,
  erstellt_am  timestamptz not null default now()
);
comment on table public.sicherung_kv is 'SRV3 20261223650000 : Foto von app_state, {Schlüssel: {"s": sha256 | null, "v": version, "u": updated_at}}.';
comment on table public.sicherung_kv_werte is 'SRV3 20261223650000 : die Werte zu sicherung_kv, je Prüfsumme einmal ; wert null = geleert (keine volle Foto nennt sie mehr).';
alter table public.sicherung_kv enable row level security;
alter table public.sicherung_kv_werte enable row level security;
revoke all on public.sicherung_kv, public.sicherung_kv_werte from public, anon, authenticated;
grant select on public.sicherung_kv, public.sicherung_kv_werte to service_role;

-- ② ; p_keys null = tout le magasin (sauf backup:*)
create or replace function public.sicherung_einstellungen_schreiben(p_sicherung_id uuid)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare r record; v text; n int; h text; v_t jsonb := '{}'::jsonb; v_ohne text[] := '{}'; v_b bigint := 0;
begin
  for r in
    select k.tabelle, pg_table_size(c.oid) as groesse
      from public.tabellen_klassen k join pg_class c on c.relname = k.tabelle and c.relnamespace = 'public'::regnamespace
     where k.klasse::text in ('referenz', 'system') and c.relkind in ('r', 'p') and not c.relispartition
       and k.tabelle !~ '^(sicherung|kv_zeilen|kv_lese_(form|teil|wert|abweichungen)|kv_kollision|kv_spiegel_fehler|app_state$|app_state_(signal|datei_|ma_zellen)|dokumente_kopf|geo_cache$|audit_kette$|netz_wort_memo|jumeau_katalog)'
       and k.tabelle !~ '(_uhr$|geheim)'
     order by k.tabelle
  loop
    if r.groesse > 16777216 then v_ohne := v_ohne || r.tabelle; continue; end if;
    execute format('select count(*), (jsonb_agg(z.j order by z.j::text))::text from (select to_jsonb(t) j from public.%I t) z', r.tabelle) into n, v;
    if n = 0 then continue; end if;
    h := encode(sha256(convert_to(v, 'UTF8')), 'hex');
    insert into public.sicherung_kv_werte as w (sha, wert, bytes) values (h, v, octet_length(v))
      on conflict (sha) do update set wert = excluded.wert where w.wert is null;
    v_t := v_t || jsonb_build_object(r.tabelle, jsonb_build_object('s', h, 'n', n));
    v_b := v_b + octet_length(v);
  end loop;
  insert into public.sicherung_kv (sicherung_id, tabellen) values (p_sicherung_id, v_t)
    on conflict (sicherung_id) do update set tabellen = excluded.tabellen;
  return jsonb_build_object('tabellen', (select count(*) from jsonb_object_keys(v_t)), 'bytes', v_b, 'zu_gross', to_jsonb(v_ohne));
end $$;

create or replace function public.sicherung_einstellung_lesen(p_sicherung_id uuid, p_tabelle text)
returns jsonb language sql stable security definer set search_path = ''
as $$
  select w.wert::jsonb from public.sicherung_kv k join public.sicherung_kv_werte w on w.sha = k.tabellen -> p_tabelle ->> 's' where k.sicherung_id = p_sicherung_id
$$;

create or replace function public.sicherung_kv_schreiben(p_sicherung_id uuid, p_keys text[] default null)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare v_neu bigint; v_n int; v_b bigint; v_ohne int;
begin
  if p_sicherung_id is null then raise exception 'Sicherungs-Id ist Pflicht' using errcode = '23514'; end if;
  with a as materialized (
    select s.key, s.version, s.updated_at, s.value,
           case when s.value is not null then encode(sha256(convert_to(s.value, 'UTF8')), 'hex') end as sha
      from public.app_state s
     where s.key not like 'backup:%' and (p_keys is null or s.key = any (p_keys))
  ), w as (
    insert into public.sicherung_kv_werte as t (sha, wert, bytes)
    select distinct on (a.sha) a.sha, a.value, octet_length(a.value) from a where a.sha is not null
       and not exists (select 1 from public.sicherung_kv_werte d where d.sha = a.sha and d.wert is not null)
    on conflict (sha) do update set wert = excluded.wert where t.wert is null
    returning t.bytes
  )
  insert into public.sicherung_kv (sicherung_id, verzeichnis, anzahl, bytes, bytes_neu)
  select p_sicherung_id,
         coalesce(jsonb_object_agg(a.key, jsonb_build_object('s', a.sha, 'v', a.version, 'u', a.updated_at)), '{}'::jsonb),
         count(*), coalesce(sum(octet_length(a.value)), 0), (select coalesce(sum(w.bytes), 0) from w)
    from a
  on conflict (sicherung_id) do update set verzeichnis = excluded.verzeichnis, anzahl = excluded.anzahl,
    bytes = excluded.bytes, bytes_neu = excluded.bytes_neu
  returning anzahl, bytes, bytes_neu into v_n, v_b, v_neu;
  select count(*) into v_ohne from public.app_state s where s.key like 'backup:%';
  return jsonb_build_object('schluessel', v_n, 'bytes', v_b, 'bytes_neu', v_neu, 'ohne_backup', v_ohne);
end $$;

-- ③
create or replace function public.sicherung_kv_ausduennen()
returns int language plpgsql security definer set search_path = ''
as $$
declare n int;
begin
  update public.sicherung_kv_werte w set wert = null
   where w.wert is not null
     and not exists (
       select 1 from (select distinct e.v ->> 's' as sha
                        from public.sicherung_kv k join public.sicherungen s on s.id = k.sicherung_id and s.geleert_am is null
                        cross join lateral (select * from jsonb_each(k.verzeichnis) union all select * from jsonb_each(k.tabellen)) e(k, v)) g where g.sha = w.sha);
  get diagnostics n = row_count;
  return n;
end $$;

-- ④ la photo du jour : les tables d'abord, comme avant ; puis l'ancien magasin, dans son propre bloc
create or replace function public.sicherung_taeglich(
  p_tag date default (now() at time zone 'Europe/Berlin')::date)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare v_id uuid; v jsonb; v_kv jsonb; v_ein jsonb; v_leer int;
begin
  insert into public.sicherungen (art, welt, wer, quelle, grund, inhalt, source_key, ausgelassen)
  values ('taeglich', 'real', 'cron', 'cron', 'N5 taegliche Sicherung (ohne Journal)', '{}'::jsonb, 'taeglich|' || p_tag::text, '{}')
  on conflict (source_key) do nothing
  returning id into v_id;
  if v_id is null then
    return jsonb_build_object('tag', p_tag, 'uebersprungen', 'schon_vorhanden',
                              'archiviert', public.sicherung_aufbewahrung_markieren(p_tag),
                              'geleert', public.sicherung_schlank_rotieren(p_tag));
  end if;
  v := public.sicherung_tabellen_schreiben_schlank(v_id);
  begin
    v_kv := public.sicherung_kv_schreiben(v_id);
  exception when query_canceled or others then
    v_kv := jsonb_build_object('fehler', left(sqlerrm, 200));
    update public.sicherungen s
       set ausgelassen = array_append(coalesce(s.ausgelassen, '{}'), 'app_state'),
           ausgelassen_grund = coalesce(s.ausgelassen_grund, '{}'::jsonb) || jsonb_build_object('app_state', 'fehler: ' || left(sqlerrm, 200))
     where s.id = v_id;
  end;
  begin
    v_ein := public.sicherung_einstellungen_schreiben(v_id);
  exception when query_canceled or others then
    v_ein := jsonb_build_object('fehler', left(sqlerrm, 200));
    update public.sicherungen s
       set ausgelassen_grund = coalesce(s.ausgelassen_grund, '{}'::jsonb) || jsonb_build_object('einstellungen', 'fehler: ' || left(sqlerrm, 200))
     where s.id = v_id;
  end;
  v := v || jsonb_build_object('einstellungen', v_ein, 'tag', p_tag, 'archiviert', public.sicherung_aufbewahrung_markieren(p_tag),
                               'geleert', public.sicherung_schlank_rotieren(p_tag));
  begin
    v_leer := public.sicherung_kv_ausduennen();
  exception when query_canceled or others then v_leer := null;
  end;
  return v || jsonb_build_object('kv', v_kv || jsonb_build_object('werte_geleert', v_leer));
end $$;

-- ⑤
create or replace function public.wiederherstellung_kv(p_sicherung_id uuid, p_keys text[] default null, p_zeigen boolean default true)
returns table (schluessel text, stand text, bytes_foto bigint, bytes_jetzt bigint, geschrieben boolean)
language plpgsql security definer set search_path = ''
as $$
declare v_verz jsonb; r record; v_vor uuid; v_n int;
begin
  select k.verzeichnis into v_verz from public.sicherung_kv k join public.sicherungen s on s.id = k.sicherung_id
   where k.sicherung_id = p_sicherung_id and s.geleert_am is null;
  if v_verz is null then
    raise exception 'Diese Sicherung trägt kein altes Magasin (oder wurde geleert)' using errcode = '23514';
  end if;
  if not p_zeigen then
    if coalesce(cardinality(p_keys), 0) = 0 then
      raise exception 'Zum Zurückholen die Schlüssel einzeln nennen' using errcode = '22023';
    end if;
    if exists (select 1 from unnest(p_keys) x where not v_verz ? x) then
      raise exception 'Schlüssel nicht in dieser Sicherung: %', (select string_agg(x, ', ') from unnest(p_keys) x where not v_verz ? x) using errcode = '22023';
    end if;
    if exists (select 1 from unnest(p_keys) x left join public.sicherung_kv_werte w on w.sha = v_verz -> x ->> 's'
                where v_verz -> x ->> 's' is not null and w.wert is null) then
      raise exception 'Ein Wert dieser Sicherung fehlt — nichts geschrieben' using errcode = '23514';
    end if;
    insert into public.sicherungen (art, welt, wer, quelle, grund, inhalt)
    values ('vor_wiederherstellung', 'real', 'server', 'wiederherstellung_kv', 'Stand vor dem Zurückholen aus ' || p_sicherung_id::text, '{}'::jsonb)
    returning id into v_vor;
    perform public.sicherung_kv_schreiben(v_vor, p_keys);
  end if;
  for r in
    select e.k, e.v ->> 's' as sha, w.wert, w.bytes, (e.v ->> 'v')::bigint as fv, a.key as da, a.value as jetzt, a.version as jv
      from jsonb_each(v_verz) e(k, v)
      left join public.sicherung_kv_werte w on w.sha = e.v ->> 's'
      left join public.app_state a on a.key = e.k
     where p_keys is null or e.k = any (p_keys)
     order by e.k
  loop
    schluessel := r.k; bytes_foto := r.bytes; bytes_jetzt := octet_length(r.jetzt); geschrieben := false;
    stand := case when r.da is null then 'fehlt'
                  when r.sha is not distinct from (case when r.jetzt is not null then encode(sha256(convert_to(r.jetzt, 'UTF8')), 'hex') end) then 'gleich'
                  else 'anders' end;
    if not p_zeigen and stand <> 'gleich' then
      if stand = 'fehlt' then
        insert into public.app_state (key, value, version, updated_at) values (r.k, r.wert, coalesce(r.fv, 0) + 1, now());
      else
        update public.app_state a set value = r.wert, version = greatest(coalesce(a.version, 0), coalesce(r.fv, 0)) + 1, updated_at = now() where a.key = r.k;
      end if;
      get diagnostics v_n = row_count;
      geschrieben := v_n = 1;
    end if;
    return next;
  end loop;
end $$;

-- ⑥
create or replace function public.sicherung_export_tabellen()
returns setof text language sql stable security definer set search_path = public, pg_temp
as $$
  select c.relname::text
    from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
   where ns.nspname = 'public' and c.relkind in ('r', 'p') and not c.relispartition
     and c.relname not in ('sicherungen', 'sicherung_tabellen', 'sicherung_tabellen_teile', 'sicherung_kv', 'sicherung_kv_werte')
   order by 1
$$;

revoke all on function public.sicherung_einstellungen_schreiben(uuid), public.sicherung_einstellung_lesen(uuid, text),
  public.sicherung_kv_schreiben(uuid, text[]), public.sicherung_kv_ausduennen(),
  public.wiederherstellung_kv(uuid, text[], boolean) from public, anon, authenticated;
grant execute on function public.sicherung_einstellungen_schreiben(uuid), public.sicherung_einstellung_lesen(uuid, text),
  public.sicherung_kv_schreiben(uuid, text[]), public.sicherung_kv_ausduennen(),
  public.wiederherstellung_kv(uuid, text[], boolean) to service_role;
