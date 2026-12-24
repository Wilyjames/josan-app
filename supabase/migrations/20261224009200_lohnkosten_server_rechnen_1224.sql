-- =============================================================================
--  20261224009200 — DIE SUMME DER LOHNKOSTEN FÜR DIE STATISTIK MACHT DER SERVER.
-- =============================================================================
--  Z2, 24.12.2026 (COORD, 17:56). Gemessen in der Produktion : `state:lohnkosten` entstand nur, wenn jemand mit den Lohnsätzen die
--  Rentabilität öffnete. Die Summe des Jahres war acht Tage alt, die vom November stand auf dem 18.11., andere Monate fehlten.
--  Statistiker und Projektmanager lasen also einen falschen Lohn.
--
--  Ab hier : alle fünf Minuten schaut `lohnkosten_server_ticken()`, welcher Monat neu zu rechnen ist, und ruft die Edge-Funktion
--  `lohnkosten-rechnen` (dieselben Rechenfunktionen wie der Schirm, supabase/functions/lohnkosten-rechnen).
--   · dieser und der vorige Monat : wenn sich der Plan des Monats oder eine Quelle der Lohnrechnung geändert hat (höchstens alle 10 Minuten) ;
--   · jeder andere Monat : wenn sich sein Plan geändert hat (10 Minuten), wenn sich eine Quelle geändert hat (höchstens alle 6 Stunden) ;
--   · jeder Monat : einmal am Tag.
--  Abgelegt werden der Monat und seine Wochen. Quartal und Jahr sind die SUMME DER MONATE, geschrieben erst, wenn alle ihre Monate gerechnet sind.
--  Geändert erkennt man am Inhalt (Versionen von app_state, Prüfsummen der Kästen), nicht an einer Uhr. Kein Auslöser auf app_state.
--
--  Es gibt nur Summen je Baustelle, keinen Namen, keinen Satz. Alle Türen hier gehören dem Dienstschlüssel allein. Kein Recht ändert sich.
--  Schlüssel : das vorhandene Geheimnis `netz_vorschlaege_schluessel` im Vault (derselbe Dienstschlüssel) ; ein eigenes
--  `lohnkosten_rechnen_schluessel` geht vor. Adresse : `edge_url`, sonst aus der des Netzes abgeleitet. Fehlt eines, sagt es `letzter_grund`.
--  ROLLBACK : supabase/rollback/20261224009200_lohnkosten_server_rechnen_1224_inverse.sql. Bank : src/__tests__/z2-1224/lohnkosten-server-pglite.test.js.
-- =============================================================================

create table if not exists public.lohnkosten_server_uhr (
  id            int primary key check (id = 1),
  edge_url      text check (edge_url is null or edge_url ~ '^https://[a-z0-9]{20}\.supabase\.co/functions/v1/lohnkosten-rechnen$'),
  letzter_tick  timestamptz,
  letzter_grund text
);
insert into public.lohnkosten_server_uhr (id) values (1) on conflict (id) do nothing;
create table if not exists public.lohnkosten_server_monate (
  monat           text primary key check (monat ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  aufgerufen_am   timestamptz,
  gerechnet_am    timestamptz,
  stand_plan      text,
  stand_quellen   text,
  einsaetze       int,
  fehler          text,
  fehler_am       timestamptz
);
comment on table public.lohnkosten_server_uhr is 'Uhr der Lohnkosten-Summe : Adresse der Edge-Funktion, letzter Tick, letzter Grund. Kein Geheimnis.';
comment on table public.lohnkosten_server_monate is 'Je Monat : wann die Summe der Lohnkosten für die Statistik zuletzt gerechnet wurde, aus welchem Stand, und warum nicht. Keine Beträge.';
alter table public.lohnkosten_server_uhr enable row level security;
alter table public.lohnkosten_server_monate enable row level security;
revoke all on public.lohnkosten_server_uhr, public.lohnkosten_server_monate from public, anon, authenticated;
grant select on public.lohnkosten_server_uhr, public.lohnkosten_server_monate to service_role;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('lohnkosten_server_uhr', 'system', 'Uhr der Lohnkosten-Summe (eine Zeile).', null),
  ('lohnkosten_server_monate', 'system', 'Stand der Lohnkosten-Rechnung je Monat, ohne Beträge.', null)
on conflict (tabelle) do nothing;

-- Der Montag einer Planwoche ; fehlt er, aus der Kennung « 17.08-23.08.26 ».
create or replace function public.lohnkosten_server_montag(p_monday date, p_tag text)
returns date language sql immutable set search_path = '' as $$
  select coalesce(p_monday, case when p_tag ~ '^\d{2}\.\d{2}-\d{2}\.\d{2}\.\d{2}$'
    then (to_date(substr(p_tag, 7, 8), 'DD.MM.YY') - 6) end)
$$;

-- Die Monate, die gerechnet sein müssen : ab Januar (in den ersten drei Monaten des Jahres auch das ganze Vorjahr), nie vor dem ersten Plan, bis zum letzten geplanten Monat.
create or replace function public.lohnkosten_server_monate_soll(p_heute date)
returns setof text language sql stable security definer set search_path = '' as $$
  with w as (select min(public.lohnkosten_server_montag(monday, tag)) as erster, max(public.lohnkosten_server_montag(monday, tag)) + 6 as letzter
               from public.plan_wochen where deleted_at is null)
  select to_char(m, 'YYYY-MM') from w, generate_series(
      date_trunc('month', greatest(date_trunc('year', p_heute - interval '3 months')::date, coalesce(w.erster, p_heute)))::timestamp,
      date_trunc('month', least(greatest(p_heute, coalesce(w.letzter, p_heute)), (p_heute + interval '12 months')::date))::timestamp, interval '1 month') m
$$;

-- Der Stand, aus dem ein Monat gerechnet wird : Prüfsummen der Kästen seiner Wochen ; Versionen der Quellen.
create or replace function public.lohnkosten_server_stand_plan(p_monat text)
returns text language sql stable security definer set search_path = '' as $$
  select md5(coalesce(string_agg(w.tag || ':' || coalesce(w.struktur_hash, '') || ':' || coalesce((select string_agg(coalesce(b.inhalt_hash, ''), ',' order by b.block_index)
           from public.plan_bloecke b where b.woche_id = w.id), ''), '|' order by w.tag), ''))
    from public.plan_wochen w
   where w.deleted_at is null
     and public.lohnkosten_server_montag(w.monday, w.tag) between (p_monat || '-01')::date - 6 and ((p_monat || '-01')::date + interval '1 month')::date - 1
$$;
create or replace function public.lohnkosten_server_schluessel()
returns text[] language sql immutable set search_path = '' as $$
  select array['app:stammdaten', 'state:lohnsaetze', 'state:lohnkonfig', 'state:lohnsonderfall', 'state:ist', 'state:anwesen', 'state:durchfuehrung', 'state:antraege',
    'state:conf', 'state:conf2', 'state:zeitbefunde', 'state:verwaltung', 'state:buero', 'state:buerokonfig', 'state:nachweis', 'state:azkkorrektur', 'state:azkeinstellungen']
$$;
create or replace function public.lohnkosten_server_stand_quellen()
returns text language sql stable security definer set search_path = '' as $$
  select md5(coalesce(string_agg(a.key || ':' || coalesce(a.version, 0) || ':' || extract(epoch from a.updated_at), '|' order by a.key), ''))
    from public.app_state a where a.key = any (public.lohnkosten_server_schluessel())
$$;

-- Welche Monate jetzt zu rechnen sind, der nächste zuerst.
create or replace function public.lohnkosten_server_faellig(p_jetzt timestamptz default now())
returns setof text language sql stable security definer set search_path = '' as $$
  with h as (select (p_jetzt at time zone 'Europe/Berlin')::date as heute, public.lohnkosten_server_stand_quellen() as q),
  s as (select x as monat, x >= to_char(h.heute - interval '1 month', 'YYYY-MM') and x <= to_char(h.heute, 'YYYY-MM') as nah,
               abs(extract(epoch from ((x || '-15')::date - h.heute) * interval '1 day')) as fern, h.heute, h.q
          from h, public.lohnkosten_server_monate_soll((p_jetzt at time zone 'Europe/Berlin')::date) x)
  select s.monat from s left join public.lohnkosten_server_monate m on m.monat = s.monat
   where (m.aufgerufen_am is null or m.aufgerufen_am <= p_jetzt - interval '10 minutes')
     and (m.gerechnet_am is null
       or (m.gerechnet_am at time zone 'Europe/Berlin')::date < s.heute
       or (m.gerechnet_am <= p_jetzt - interval '10 minutes' and m.stand_plan is distinct from public.lohnkosten_server_stand_plan(s.monat))
       or (m.gerechnet_am <= p_jetzt - (case when s.nah then interval '10 minutes' else interval '6 hours' end) and m.stand_quellen is distinct from s.q))
   order by s.nah desc, s.fern, s.monat
$$;

create or replace function public.lohnkosten_server_ticken()
returns text language plpgsql volatile security definer set search_path = '' as $$
declare
  u public.lohnkosten_server_uhr; v_url text; v_schluessel text; v_monat text; n int := 0; v_grund text;
begin
  select * into u from public.lohnkosten_server_uhr where id = 1 for update skip locked;
  if not found then return 'laeuft'; end if;
  v_url := u.edge_url;
  if v_url is null and to_regclass('public.tagesbericht_netz_uhr') is not null then
    execute 'select regexp_replace(edge_url, ''/netz-vorschlaege$'', ''/lohnkosten-rechnen'') from public.tagesbericht_netz_uhr where id = 1' into v_url;
  end if;
  if v_url is null then v_grund := 'url_fehlt';
  elsif to_regprocedure('net.http_post(text,jsonb,jsonb,jsonb,integer)') is null then v_grund := 'pg_net_fehlt';
  else
    if to_regclass('vault.decrypted_secrets') is not null then
      execute 'select s.decrypted_secret from vault.decrypted_secrets s where s.name = any ($1) order by array_position($1, s.name) limit 1' into v_schluessel
        using array['lohnkosten_rechnen_schluessel', 'netz_vorschlaege_schluessel']::text[];
    end if;
    if v_schluessel is null then v_grund := 'schluessel_fehlt'; end if;
  end if;
  if v_grund is null then
    for v_monat in select f from public.lohnkosten_server_faellig() f limit 4 loop   -- vier je Tick : ein ganzes Jahr in einer Viertelstunde
      insert into public.lohnkosten_server_monate (monat, aufgerufen_am) values (v_monat, now()) on conflict (monat) do update set aufgerufen_am = now();
      execute 'select net.http_post(url := $1, body := $2, headers := $3, timeout_milliseconds := $4)'
        using v_url, jsonb_build_object('monat', v_monat), jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || v_schluessel), 120000;
      n := n + 1;
    end loop;
    v_grund := case when n = 0 then 'nichts' else 'aufgerufen' end;
  end if;
  update public.lohnkosten_server_uhr set letzter_tick = now(), letzter_grund = v_grund where id = 1;
  return v_grund;
end $$;

-- Was die Edge-Funktion liest. ① Quellen, Schalter, Liste der Wochen ; der Stand gilt für genau diese Lesung.
create or replace function public.lohnkosten_server_quellen(p_monat text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'heute', to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM-DD'),
    'karte', coalesce((select to_jsonb(c.value) from public.app_config c where c.key = 'read_from'), '{}'::jsonb),
    'werte', (select jsonb_object_agg(k, a.value) from unnest(public.lohnkosten_server_schluessel()) k left join public.app_state a on a.key = k),
    'wochen', coalesce((select jsonb_agg(jsonb_build_object('tag', w.tag, 'montag', public.lohnkosten_server_montag(w.monday, w.tag)) order by w.tag)
                          from public.plan_wochen w where w.deleted_at is null and w.kopf is not null), '[]'::jsonb),
    'stand_plan', public.lohnkosten_server_stand_plan(p_monat), 'stand_quellen', public.lohnkosten_server_stand_quellen())
$$;
-- ② Die Wochen selbst, in der Form von plan_wochen_lesen (derselbe Aufbau), ohne die Frage nach dem Konto : nur der Dienstschlüssel kommt hierher.
create or replace function public.lohnkosten_server_wochen(p_tags text[])
returns jsonb language sql stable security definer set search_path = '' as $$
  with w as (select pw.id, pw.tag, pw.kopf from public.plan_wochen pw where pw.tag = any (p_tags) and pw.deleted_at is null and pw.kopf is not null),
  bl as (
    select b.woche_id, b.block_index, coalesce(b.kasten, '{}'::jsonb) || jsonb_build_object('d', d.tage, 'p', p.zeilen, 'm', coalesce(b.material, '[]'::jsonb)) as j
      from public.plan_bloecke b join w on w.id = b.woche_id
      cross join lateral (
        select coalesce(jsonb_agg(coalesce(s.roh, 'null'::jsonb) order by g.t), '[]'::jsonb) as tage
          from generate_series(0, (select coalesce(max(x.wochentag), -1) from public.schichten x where x.block_id = b.id)) as g(t)
          left join public.schichten s on s.block_id = b.id and s.wochentag = g.t) d
      cross join lateral (
        select coalesce(jsonb_agg(r.zeile order by r.pi), '[]'::jsonb) as zeilen
          from (select pi.pi, jsonb_agg(coalesce(z.roh, 'null'::jsonb) order by g.t) as zeile
                  from generate_series(0, b.zeilen_anzahl - 1) as pi(pi) cross join generate_series(0, 6) as g(t)
                  left join (public.schichten s2 join public.schicht_zeilen z on z.schicht_id = s2.id)
                         on s2.block_id = b.id and s2.wochentag = g.t and z.zeilen_index = pi.pi
                 group by pi.pi) r) p),
  agg as materialized (select bl.woche_id, jsonb_agg(bl.j order by bl.block_index) as blocks from bl group by bl.woche_id)
  select coalesce(jsonb_agg((w.kopf - 'blocks') || jsonb_build_object('blocks', coalesce(agg.blocks, '[]'::jsonb)) order by w.tag), '[]'::jsonb)
    from w left join agg on agg.woche_id = w.id
$$;

-- Was sie schreibt : der Monat und seine Wochen ; danach Quartal und Jahr als Summe der Monate.
create or replace function public.lohnkosten_server_ablegen(p_monat text, p_perioden jsonb, p_stand_plan text, p_stand_quellen text, p_einsaetze int default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_txt text; v_alt jsonb; v jsonb; r record; v_ts text := to_char(now() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  v_heute text := to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM-DD'); v_jahr text := left(p_monat, 4); v_summe jsonb; v_soll text[]; v_da text[]; v_alt_ts text; v_n int := 0;
begin
  if p_monat is null or p_monat !~ '^[0-9]{4}-(0[1-9]|1[0-2])$' or jsonb_typeof(p_perioden) is distinct from 'object' or jsonb_typeof(p_perioden -> p_monat) is distinct from 'object' then
    raise exception 'lohnkosten_server_ablegen : Monat oder Summen nicht lesbar' using errcode = '22023';
  end if;
  if exists (select 1 from jsonb_each(p_perioden) e(k, w) where e.k !~ '^[0-9]{4}-((0[1-9]|1[0-2])|W[0-9]{2})$' or jsonb_typeof(e.w) <> 'object'
             or exists (select 1 from jsonb_each(e.w) x(b, n) where jsonb_typeof(x.n) <> 'number' or (x.n #>> '{}')::numeric % 1 <> 0)) then
    raise exception 'lohnkosten_server_ablegen : eine Periode ist keine Summe in ganzen Cent' using errcode = '22023';
  end if;
  insert into public.app_state (key, value, version, updated_at) values ('state:lohnkosten', '{}', 1, now()) on conflict (key) do nothing;
  select a.value into v_txt from public.app_state a where a.key = 'state:lohnkosten' for update;
  v_alt := coalesce(nullif(v_txt, '')::jsonb, '{}'::jsonb);
  if jsonb_typeof(v_alt) <> 'object' then v_alt := '{}'::jsonb; end if;
  v := v_alt;
  insert into public.lohnkosten_server_monate (monat, gerechnet_am, stand_plan, stand_quellen, einsaetze) values (p_monat, now(), p_stand_plan, p_stand_quellen, p_einsaetze)
    on conflict (monat) do update set gerechnet_am = now(), stand_plan = excluded.stand_plan, stand_quellen = excluded.stand_quellen, einsaetze = excluded.einsaetze, fehler = null, fehler_am = null;

  -- Quartal und Jahr : nur aus lauter gerechneten Monaten (sonst stünde eine zu kleine Summe als ganze da)
  for r in select x.z, x.von, x.bis from (values
      (v_jahr, v_jahr || '-01', v_jahr || '-12'),
      (v_jahr || '-Q' || ((right(p_monat, 2)::int + 2) / 3), v_jahr || '-' || lpad((((right(p_monat, 2)::int + 2) / 3) * 3 - 2)::text, 2, '0'), v_jahr || '-' || lpad((((right(p_monat, 2)::int + 2) / 3) * 3)::text, 2, '0'))) as x(z, von, bis) loop
    select array_agg(m) into v_soll from public.lohnkosten_server_monate_soll(v_heute::date) m where m between r.von and r.bis;
    select array_agg(m.monat) into v_da from public.lohnkosten_server_monate m where m.gerechnet_am is not null and m.monat between r.von and r.bis;
    if v_soll is null or not (v_soll <@ coalesce(v_da, '{}')) then continue; end if;
    select coalesce(jsonb_object_agg(q.b, q.s), '{}'::jsonb) into v_summe from (
      select e.k as b, sum((e.w #>> '{}')::numeric)::bigint as s
        from unnest(v_da) m cross join lateral jsonb_each(case when m = p_monat then p_perioden -> m when jsonb_typeof(v_alt -> m) = 'object' then v_alt -> m else '{}'::jsonb end) e(k, w)
       where e.k <> '_ts' and jsonb_typeof(e.w) = 'number' group by e.k) q;
    p_perioden := p_perioden || jsonb_build_object(r.z, v_summe);
  end loop;

  for r in select e.k, e.w from jsonb_each(p_perioden) e(k, w) loop
    if r.w = '{}'::jsonb and not (v_alt ? r.k) then continue; end if;   -- nichts gearbeitet, nichts da : keine leere Zeile
    v_alt_ts := case when jsonb_typeof(v_alt #> array[r.k, '_ts']) = 'string' then v_alt #>> array[r.k, '_ts'] end;
    if (v_alt -> r.k) - '_ts' = r.w and left(coalesce(v_alt_ts, ''), 10) = left(v_ts, 10) then continue; end if;   -- gleich und von heute : keine Schreibung
    v := jsonb_set(v, array[r.k], r.w || jsonb_build_object('_ts', v_ts)); v_n := v_n + 1;
  end loop;
  if v is distinct from v_alt then
    update public.app_state a set value = v::text, version = coalesce(a.version, 0) + 1, updated_at = now() where a.key = 'state:lohnkosten';
  end if;
  return jsonb_build_object('ok', true, 'geschrieben', v_n);
end $$;

create or replace function public.lohnkosten_server_fehler(p_monat text, p_fehler text)
returns void language sql volatile security definer set search_path = '' as $$
  insert into public.lohnkosten_server_monate (monat, fehler, fehler_am) values (p_monat, left(p_fehler, 200), now())
    on conflict (monat) do update set fehler = excluded.fehler, fehler_am = excluded.fehler_am
$$;

revoke all on function public.lohnkosten_server_montag(date, text), public.lohnkosten_server_monate_soll(date), public.lohnkosten_server_stand_plan(text), public.lohnkosten_server_schluessel(),
  public.lohnkosten_server_stand_quellen(), public.lohnkosten_server_faellig(timestamptz), public.lohnkosten_server_ticken(), public.lohnkosten_server_quellen(text),
  public.lohnkosten_server_wochen(text[]), public.lohnkosten_server_ablegen(text, jsonb, text, text, int), public.lohnkosten_server_fehler(text, text) from public, anon, authenticated;
grant execute on function public.lohnkosten_server_quellen(text), public.lohnkosten_server_wochen(text[]), public.lohnkosten_server_ablegen(text, jsonb, text, text, int),
  public.lohnkosten_server_fehler(text, text) to service_role;

do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('lohnkosten-server', '*/5 * * * *', $job$ select public.lohnkosten_server_ticken() $job$);
  else raise notice 'pg_cron fehlt — Auftrag "lohnkosten-server" beim Einspielen anlegen.'; end if;
end $$;
