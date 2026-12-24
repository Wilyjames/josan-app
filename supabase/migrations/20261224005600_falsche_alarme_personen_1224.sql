-- =============================================================================
-- 20261224005600 · KEINE FALSCHEN ALARME, Seite Personen, am Server (Z4, 24.12.2026, Auftrag des Chefs : « Korrigiere alle Fehler »).
-- NUR GESCHRIEBEN : COORD setzt sie.
--
-- VIER FEHLER, VIER KORREKTUREN :
--   ① « Ausfall » (eine Schicht verliert eine Person) schloss sich NIE von selbst : Tag vorbei, Schicht storniert, Abwesenheit zurückgezogen, Person ersetzt.
--      Neu : zwilling_ausfall_abgleichen(Uhr), alle 30 Minuten. Schließt mit ende = 'nicht_mehr_gemeldet' und dem Grund in daten.abschluss ; öffnet wieder,
--      was sie selbst geschlossen hat, sobald wieder jemand fehlt. Ein von einer Person geschlossener Fall (ende leer) bleibt zu.
--      Ob noch jemand fehlt, urteilt sie nur für Fälle des Servers (« Ausfall · fehlt … ») ; Fälle aus dem Büro (auch « nicht verfügbar ») schließen nur am Tag danach
--      oder bei einer stornierten Schicht. Anträge nicht lesbar : dieses Urteil entfällt.
--   ② planungsfall_offen_erinnern : klingelte jeden Tag weiter, auch wenn der Tag der Schicht vorbei ist, die Schicht storniert ist oder die Person nicht mehr darauf steht.
--      Der Fall selbst bleibt in der Liste ; nur die Glocke schweigt und wird zurückgezogen.
--   ③ dokumente_ablauf_pruefen : « Dokument läuft ab », obwohl ein neueres, geprüftes Dokument derselben Art liegt, oder die Person ausgetreten ist.
--      (Dieselbe Regel wie dok_ablauf_ma_soll und laeuftAbListe in der App.)
--   ④ _au_fehlt_soll : suchte die Person nur über den Namen ; bei zwei gleichen Namen ging die Mahnung an die falsche. Jetzt wie in der App (auMahnungen, 23.12.) :
--      zuerst die Nummer des Antrags, ein doppelter Name bezeichnet niemanden. Liegt die AU schon an einer anderen Krankmeldung,
--      die dieselben Tage ganz deckt, wird nicht mehr gemahnt.
--
-- Signaturen, Rechte und Schlüssel der drei bestehenden Funktionen bleiben ; ihr Körper ist der geltende, nur die Zeilen mit « 24.12 Z4 » sind neu. Kein DELETE, keine Tabelle.
-- Inverse : supabase/rollback/20261224005600_falsche_alarme_personen_1224_inverse.sql · Bank : scripts/alarm-wahr-1224/personen.pglite.mjs (node, erfundene Daten)
-- =============================================================================

-- Schutz : steht in der Produktion ein anderer Körper als der, von dem diese Datei ausgeht, hält sie an und überschreibt nichts.
do $schutz$
declare r record; v text;
begin
  for r in select * from (values ('planungsfall_offen_erinnern', '97d811a806ced3ef6dd569da017927ea'), ('dokumente_ablauf_pruefen', 'e483e91a0bd702f95bfff72bfe04d703'), ('_au_fehlt_soll', '8ef1fd3659c2cee79b6ac5dbdb65549f')) x(name, alt) loop
    select replace(p.prosrc, E'\r', '') into v from pg_catalog.pg_proc p where p.proname = r.name and p.pronamespace = 'public'::regnamespace;
    if v is null or (md5(v) <> r.alt and position('24.12 Z4' in v) = 0) then
      raise exception '% : anderer Körper als erwartet (%), nichts geändert', r.name, coalesce(md5(v), 'fehlt');
    end if;
  end loop;
end
$schutz$;

-- Der Plan, wie der Server ihn schon für den Ausfall liest (n3_abwesenheit_ausfall : app_state « plan:week:* ») : eine Zeile je Kasten und Tag.
-- faellt_aus : storniert, Ausfallschicht oder keine Baustelle mehr. Eine nicht lesbare Woche liefert nichts, also auch kein Urteil.
create or replace function public.plan_schichten_1224(p_von date, p_bis date, p_tag text default null)
returns table (tag text, bi int, d int, datum date, faellt_aus boolean, ids text[], namen text[])
language plpgsql stable security definer set search_path = '' as $$
declare
  w record;
  v_mon date;
  v_w jsonb;
begin
  for w in select substr(s.key, 11) as t, s.value from public.app_state s
            where s.key like 'plan:week:%' and length(s.key) between 11 and 120 and (p_tag is null or s.key = 'plan:week:' || p_tag) loop
    begin
      v_mon := public._uk_js_berlin_tag(substring(w.value from '"monday"\s*:\s*"([^"]*)"'));
      continue when v_mon is null or v_mon > p_bis or v_mon + 6 < p_von;
      v_w := w.value::jsonb;
    exception when others then continue;
    end;
    continue when jsonb_typeof(v_w) <> 'object' or jsonb_typeof(v_w -> 'blocks') <> 'array';
    return query
      select w.t, (o.n - 1)::int, g.d, v_mon + g.d,
             jsonb_typeof(o.b -> 't') is distinct from 'array' or coalesce(btrim(o.b -> 't' ->> g.d), '') = ''
               or (jsonb_typeof(o.b -> 'd' -> g.d) = 'array' and (btrim(coalesce(o.b -> 'd' -> g.d ->> 6, '')) = 'Storniert' or btrim(coalesce(o.b -> 'd' -> g.d ->> 6, '')) ~* '^Ausfallschicht')),
             coalesce((select array_agg(distinct i.x) from jsonb_array_elements(z.p) r, lateral unnest(array[btrim(r -> g.d ->> 4), btrim(r -> g.d ->> 5)]) i(x)
                        where jsonb_typeof(r) = 'array' and jsonb_typeof(r -> g.d) = 'array' and i.x <> ''), '{}'::text[]),
             coalesce((select array_agg(distinct lower(regexp_replace(btrim(i.x), '\s+', ' ', 'g'))) from jsonb_array_elements(z.p) r, lateral unnest(array[r -> g.d ->> 1, r -> g.d ->> 2]) i(x)
                        where jsonb_typeof(r) = 'array' and jsonb_typeof(r -> g.d) = 'array' and btrim(i.x) <> ''), '{}'::text[])
        from jsonb_array_elements(v_w -> 'blocks') with ordinality o(b, n)
       cross join generate_series(0, 6) g(d)
       cross join lateral (select case when jsonb_typeof(o.b -> 'p') = 'array' then o.b -> 'p' else '[]'::jsonb end as p) z
       where jsonb_typeof(o.b) = 'object' and v_mon + g.d between p_von and p_bis;
  end loop;
end;
$$;
revoke all on function public.plan_schichten_1224(date, date, text) from public, anon, authenticated;
grant execute on function public.plan_schichten_1224(date, date, text) to service_role;

-- ① Ausfall ----------------------------------------------------------------------------------------------------------------------
create or replace function public.zwilling_ausfall_abgleichen(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_heute date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_antr jsonb;
  v_zu jsonb;
  n_auf int := 0;
begin
  if not exists (select 1 from public.zwilling_fakten z where z.regel = 'ausfall' and z.quelle = 'ereignis' and (z.offen or z.ende = 'nicht_mehr_gemeldet') and (z.offen or z.frist >= v_heute)) then
    return jsonb_build_object('geschlossen', '{}'::jsonb, 'geoeffnet', 0);
  end if;
  begin
    select nullif(regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g'), '')::jsonb into v_antr from public.app_state a where a.key = 'state:antraege';
    if jsonb_typeof(v_antr) is distinct from 'array' then v_antr := null; end if;
  exception when others then v_antr := null;
  end;
  with f as (
    select z.id, z.objekt_ref, z.frist, z.daten ->> 'ursache' like 'Ausfall · fehlt%' as vom_server
      from public.zwilling_fakten z
     where z.regel = 'ausfall' and z.quelle = 'ereignis' and z.frist is not null and (z.offen or (z.ende = 'nicht_mehr_gemeldet' and z.frist >= v_heute))
  ), abw as (   -- dieselbe Lesart wie n3_abwesenheit_ausfall : Krankmeldung ab dem Eingang, Urlaub und « abwesend » ab der Genehmigung
    select nullif(btrim(coalesce(nullif(btrim(e ->> 'maId'), ''), e ->> 'mitarbeiterId', '')), '') as mk,
           lower(regexp_replace(btrim(coalesce(e ->> 'name', '')), '\s+', ' ', 'g')) as nk,
           public.zwilling_datum_sicher(left(e ->> 'von', 10)) as von,
           public.zwilling_datum_sicher(left(coalesce(nullif(e ->> 'bis', ''), e ->> 'von'), 10)) as bis
      from jsonb_array_elements(coalesce(v_antr, '[]'::jsonb)) e
     where jsonb_typeof(e) = 'object' and coalesce(e ->> 'deletedAt', '') = ''
       and ((e ->> 'typ' = 'krank' and e ->> 'status' in ('eingereicht', 'beantragt', 'in_pruefung', 'pruefung', 'rueckfrage', 'genehmigt'))
            or (e ->> 'typ' in ('urlaub', 'abwesend') and e ->> 'status' = 'genehmigt'))
  ), s as materialized (
    select f.id, p.datum, p.faellt_aus, p.ids, p.namen
      from public.plan_schichten_1224(v_heute, (select max(f.frist) from f)) p
      join f on f.frist = p.datum and f.objekt_ref = public.n3_kurz_hash('schicht:' || p.tag || '|' || p.bi || '|' || p.d)
  ), urteil as (
  select f.id, case
      when f.frist < v_heute then 'Der Tag ist vorbei'
      when exists (select 1 from s where s.id = f.id) and not exists (select 1 from s where s.id = f.id and not s.faellt_aus) then 'Die Schicht findet nicht statt'
      when f.vom_server and v_antr is not null and exists (select 1 from s where s.id = f.id)
           and not exists (select 1 from s join abw a on s.datum between a.von and a.bis
                            where s.id = f.id and not s.faellt_aus and (a.mk = any (s.ids) or (a.mk is null and a.nk <> '' and a.nk = any (s.namen))))
        then 'Es fehlt niemand mehr' end as grund,
      exists (select 1 from s where s.id = f.id) and (v_antr is not null or not coalesce(f.vom_server, false)) as sicher   -- Plan oder Anträge nicht lesbar : nichts wieder öffnen
    from f
  ), zu as (
    update public.zwilling_fakten z set offen = false, geschlossen_am = p_jetzt, ende = 'nicht_mehr_gemeldet', daten = coalesce(z.daten, '{}'::jsonb) || jsonb_build_object('abschluss', x.grund)
      from urteil x where x.id = z.id and x.grund is not null and z.offen
    returning x.grund
  ), auf as (
    update public.zwilling_fakten z set offen = true, geschlossen_am = null, ende = null, daten = z.daten - 'abschluss'
      from urteil x where x.id = z.id and x.grund is null and x.sicher and not z.offen
    returning z.id
  )
  select coalesce((select jsonb_object_agg(g.grund, g.n) from (select zu.grund, count(*)::int n from zu group by zu.grund) g), '{}'::jsonb), (select count(*)::int from auf) into v_zu, n_auf;
  return jsonb_build_object('geschlossen', v_zu, 'geoeffnet', n_auf);
end;
$$;
revoke all on function public.zwilling_ausfall_abgleichen(timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_ausfall_abgleichen(timestamptz) to service_role;

do $job$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    perform cron.schedule('zwilling-ausfall-abgleich', '11,41 * * * *', $c$ select public.zwilling_ausfall_abgleichen(now()) $c$);
  else
    raise notice 'pg_cron fehlt : « zwilling-ausfall-abgleich » ist noch einzuplanen.';
  end if;
end
$job$;

-- ② Planungs-Fall ----------------------------------------------------------------------------------------------------------------
-- Hinfällig nur, wenn es sicher ist : ohne lesbare Woche oder ohne Tag bleibt der Fall wie bisher.
create or replace function public.planungsfall_hinfaellig(p_fall jsonb, p_heute date)
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare
  v_m text[] := pg_catalog.regexp_match(coalesce(p_fall ->> 'tag', ''), '^\d{2}\.\d{2}-(\d{2})\.(\d{2})\.(\d{2})$');
  v_k text[] := pg_catalog.regexp_match(coalesce(p_fall ->> 'schichtKey', ''), '^b(\d{1,4}):t([0-6])(?::p\d+)?$');
  v_datum date;
  v_s record;
begin
  if v_m is null or coalesce(p_fall ->> 'day', '') !~ '^[0-6]$' then return false; end if;
  v_datum := pg_catalog.make_date(2000 + v_m[3]::int, v_m[2]::int, v_m[1]::int) - 6 + (p_fall ->> 'day')::int;
  if v_datum < p_heute then return true; end if;
  if v_k is null then return false; end if;
  select * into v_s from public.plan_schichten_1224(v_datum, v_datum, p_fall ->> 'tag') p where p.bi = v_k[1]::int and p.d = v_k[2]::int limit 1;
  if v_s.tag is null then return false; end if;
  if v_s.faellt_aus then return true; end if;
  if coalesce(btrim(p_fall ->> 'maId'), '') = '' and coalesce(btrim(p_fall ->> 'name'), '') = '' then return false; end if;
  return not (coalesce(btrim(p_fall ->> 'maId') = any (v_s.ids), false)
              or coalesce(lower(regexp_replace(btrim(p_fall ->> 'name'), '\s+', ' ', 'g')) = any (v_s.namen), false));
exception when others then return false;
end;
$$;
revoke all on function public.planungsfall_hinfaellig(jsonb, date) from public, anon, authenticated;
grant execute on function public.planungsfall_hinfaellig(jsonb, date) to service_role;

create or replace function public.planungsfall_offen_erinnern(p_jetzt timestamptz default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_heute  date := (coalesce(p_jetzt, pg_catalog.now()) at time zone 'Europe/Berlin')::date;
  v_stunde int := extract(hour from (coalesce(p_jetzt, pg_catalog.now()) at time zone 'Europe/Berlin'))::int;
  v_an constant text := 'dispo:einsatzleiter';
  v_wt constant text[] := array['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  v_1064 boolean := coalesce((select c.value ->> 'glocke:keine_auferstehung_1064' = 'an' from public.app_config c where c.key = 'read_from'), false);
  v_roh text; v_faelle jsonb; f jsonb; e uuid; v_id uuid;
  v_fall text; v_basis text; v_quelle text; v_seit text; v_schicht text; v_text text;
  v_m text[]; v_ende date; v_day int;
  v_lebend text[] := '{}'; v_offen int := 0; v_geschr int := 0; v_empf int := 0; v_zurueck int := 0; v_n int;
  v_hinfaellig int := 0;   -- 24.12 Z4
  v_eigen boolean;   -- AUTO-PLAN (14.12) : la clé propre ; fausse = c'est l'autopilote qui tourne
begin
  v_eigen := coalesce((select c.value ->> 'bestaetigung:planungsfall_erinnerung_1130' = 'an' from public.app_config c where c.key = 'read_from'), false);   -- AUTO-PLAN (14.12)
  if not v_eigen and not public.autopilot_planung_an() then   -- AUTO-PLAN (14.12) : l'autopilote fait tourner la cloche seule
    return pg_catalog.jsonb_build_object('lauf', 'aus');
  end if;
  if v_stunde < 7 or v_stunde >= 21 then
    return pg_catalog.jsonb_build_object('lauf', 'nacht', 'stunde', v_stunde);
  end if;
  select a.value into v_roh from public.app_state a where a.key = 'state:planungsfaelle';
  if v_roh is null then
    return pg_catalog.jsonb_build_object('lauf', 'leer', 'grund', 'state:planungsfaelle fehlt');
  end if;
  begin
    v_faelle := pg_catalog.regexp_replace(v_roh, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb;
  exception when others then
    return pg_catalog.jsonb_build_object('lauf', 'quelle_unlesbar');
  end;
  if pg_catalog.jsonb_typeof(v_faelle) is distinct from 'array' then
    return pg_catalog.jsonb_build_object('lauf', 'quelle_unlesbar');
  end if;

  perform pg_catalog.set_config('josan.intern', 'on', true);   -- die Spaltenwache lässt den Server selbst durch
  for f in select x from pg_catalog.jsonb_array_elements(v_faelle) x
            where pg_catalog.jsonb_typeof(x) = 'object' and pg_catalog.jsonb_typeof(x -> 'id') = 'string'
              and coalesce(x ->> 'id', '') <> '' and x ->> 'status' = 'offen'
  loop
    v_fall := f ->> 'id';
    -- 24.12 Z4 : Tag vorbei, Schicht storniert oder Person nicht mehr darauf : nichts mehr zu klären, die Glocken dieses Falls gehen unten zurück
    if public.planungsfall_hinfaellig(f, v_heute) then v_hinfaellig := v_hinfaellig + 1; continue; end if;
    v_basis := 'planungsfall-offen:' || v_fall || ':';
    v_quelle := v_basis || pg_catalog.to_char(v_heute, 'YYYY-MM-DD');
    v_lebend := v_lebend || v_basis;
    v_offen := v_offen + 1;
    -- « seit » : created_at, Berliner Datum
    v_seit := null;
    if coalesce(f ->> 'created_at', '') ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}' then
      begin
        v_seit := pg_catalog.to_char(((f ->> 'created_at')::timestamptz at time zone 'Europe/Berlin'), 'DD.MM.YYYY');
      exception when others then v_seit := null;
      end;
    end if;
    -- die Schicht : Wochen-Tag « TT.MM-TT.MM.JJ » (Mo–So) + day (0 = Montag)
    v_schicht := null;
    v_m := pg_catalog.regexp_match(coalesce(f ->> 'tag', ''), '^\d{2}\.\d{2}-(\d{2})\.(\d{2})\.(\d{2})$');
    if v_m is not null and coalesce(f ->> 'day', '') ~ '^[0-6]$' then
      begin
        v_ende := pg_catalog.make_date(2000 + v_m[3]::int, v_m[2]::int, v_m[1]::int);
        v_day := (f ->> 'day')::int;
        v_schicht := 'Schicht ' || v_wt[v_day + 1] || ' ' || pg_catalog.to_char(v_ende - 6 + v_day, 'DD.MM.YYYY');
      exception when others then v_schicht := null;
      end;
    end if;
    if v_schicht is null and coalesce(f ->> 'tag', '') <> '' then
      v_schicht := 'Woche ' || pg_catalog.left(f ->> 'tag', 40);
    end if;
    v_text := 'Planungsfall offen seit ' || coalesce(v_seit, '?')
      || coalesce(' (' || v_schicht || ')', '') || ' — bitte klären oder schließen.';

    for e in select public.glocke_empfaenger(v_an) loop
      v_empf := v_empf + 1; v_id := null;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id, absender_id)
      values (e, v_an, 'abwesenheit_konflikt', 'wichtig'::public.notification_prioritaet, 'Planungsfall offen', v_text,
              pg_catalog.jsonb_build_object('view', 'unbest'),
              pg_catalog.jsonb_build_object('planungsfall', v_fall, 'tag', pg_catalog.to_char(v_heute, 'YYYY-MM-DD')),
              v_quelle, null)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null
      do update set
        an = excluded.an, typ = excluded.typ, prioritaet = excluded.prioritaet,
        titel = excluded.titel, text = excluded.text, ziel = excluded.ziel,
        deadline = excluded.deadline, daten = excluded.daten, absender_id = excluded.absender_id,
        created_at = pg_catalog.now(), gelesen_am = null, bestaetigt_am = null,
        abgelehnt_am = null, ablehnung_grund = null, zurueckgezogen_am = null,
        push_gesendet_am = null, push_ergebnis = null, push_versuche = 0,
        push_naechster_versuch = null, push_beansprucht_bis = null, push_rest = null
      where (n.typ, n.prioritaet, n.titel, n.text, n.ziel, n.daten, n.deadline)
            is distinct from (excluded.typ, excluded.prioritaet, excluded.titel, excluded.text,
                              excluded.ziel, excluded.daten, excluded.deadline)
         or (n.zurueckgezogen_am is not null and not v_1064)   -- n°1064 : keine Auferstehung im Gleichen
      returning n.id into v_id;
      if v_id is not null then v_geschr := v_geschr + 1; end if;
    end loop;

    -- die neue Tagesglocke zieht die der Vortage desselben Falls zurück
    update public.notifications n set zurueckgezogen_am = pg_catalog.now()
     where n.zurueckgezogen_am is null
       and pg_catalog.left(n.quelle_id, pg_catalog.length(v_basis)) = v_basis
       and n.quelle_id <> v_quelle;
    get diagnostics v_n = row_count; v_zurueck := v_zurueck + v_n;
  end loop;

  -- nicht mehr offen / verschwunden → alle seine Glocken zurück
  update public.notifications n set zurueckgezogen_am = pg_catalog.now()
   where n.zurueckgezogen_am is null
     and n.quelle_id like 'planungsfall-offen:%'
     and not exists (select 1 from pg_catalog.unnest(v_lebend) b where pg_catalog.left(n.quelle_id, pg_catalog.length(b)) = b);
  get diagnostics v_n = row_count; v_zurueck := v_zurueck + v_n;
  if not v_eigen and v_geschr > 0 then   -- AUTO-PLAN (14.12) : la trace « automatisch », avec sa raison et son profil
    insert into public.autopilot_planung_spur (art, grund, profil, anzahl)
    values ('planungsfall_erinnert', 'Planungsfall offen — automatisch erinnert, bis die Einsatzleitung ihn klärt', 'dispo:einsatzleiter', v_geschr);
  end if;
  perform pg_catalog.set_config('josan.intern', '', true);
  return pg_catalog.jsonb_build_object('lauf', 'gelaufen', 'tag', pg_catalog.to_char(v_heute, 'YYYY-MM-DD'),
    'offen', v_offen, 'hinfaellig', v_hinfaellig, 'empfaenger', v_empf, 'geschrieben', v_geschr, 'zurueckgezogen', v_zurueck);
end $$;

-- ③ Dokument läuft ab ------------------------------------------------------------------------------------------------------------
create or replace function public.dokument_ablauf_erledigt(p_dokument uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.ma_dokumente d join public.mitarbeiter m on m.id = d.mitarbeiter_id
     where d.id = p_dokument
       and (m.deleted_at is not null or not m.aktiv or coalesce(m.austritt <= d.ablauf_am, false)
            or exists (select 1 from public.ma_dokumente n
                        where n.mitarbeiter_id = d.mitarbeiter_id and n.typ_id = d.typ_id and n.id <> d.id and n.deleted_at is null
                          and (n.ablauf_am is null or n.ablauf_am > d.ablauf_am)
                          and coalesce(n.daten -> 'pruefung' ->> 'status', case when n.created_at < '2026-08-04' then 'geprueft' end) = 'geprueft')));
$$;
revoke all on function public.dokument_ablauf_erledigt(uuid) from public, anon, authenticated;
grant execute on function public.dokument_ablauf_erledigt(uuid) to service_role;

CREATE OR REPLACE FUNCTION public.dokumente_ablauf_pruefen()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  r        record;
  v_tage   int;
  w        int;
  v_alerts int := 0;
  v_ev     bigint;
  v_ma_gesehen uuid[] := '{}';   -- PERF 30.11.2026 (20261130030000) : les Mitarbeiter déjà réévalués dans CE passage
  -- 20261223653000 : tout ce que planbar lit, PAR PERSONNE (avant : pour tout le personnel ensemble, et tout le monde rejugé d'un coup à chaque heure pleine)
  v_stand   jsonb := public.waechter_ablauf_stand_je_ma_1223();
  v_vorher  jsonb := coalesce((select g.stempel::jsonb from public.waechter_gemerkt_1223 g where g.aufgabe = 'ablauf-je-person'), '{}'::jsonb);
begin
  -- DROITS-FUITES Ma-2 (06.11.2026), T4 Ma-6 : le texte de l'Einsatzleiter ne nomme JAMAIS le type.
  -- SANTE-PROD S1 (d) (06.11.2026) : la cloche du bureau ne double plus celle du navigateur.
  for r in
    select d.id, d.mitarbeiter_id, d.ablauf_am, d.typ_id, t.warnung_tage, t.name as typ_name,
           coalesce(nullif(d.source_key, ''), d.id::text) as kv_id,          -- SANTE-PROD S1 (d) : l'id du KV
           case when jsonb_typeof(d.daten -> 'ablaufAm') = 'string' then d.daten ->> 'ablaufAm' end as kv_ablauf
    from public.ma_dokumente d
    join public.dokument_typen t on t.id = d.typ_id
    where d.deleted_at is null
  loop
    -- 1) Rafraîchir le snapshot du status (le temps a pu passer).
    update public.ma_dokumente
      set status = public.dokument_status_wert(r.ablauf_am, r.warnung_tage)
      where id = r.id
        and status is distinct from public.dokument_status_wert(r.ablauf_am, r.warnung_tage);

    if r.ablauf_am is null then
      continue;
    end if;
    v_tage := r.ablauf_am - (now() at time zone 'Europe/Berlin')::date;   -- décision n°32 (11.11.2026) : le jour de BERLIN, comme le reste du tick

    -- 2) Alertes J-30 / J-7 (chaque palier une seule fois par document).
    for w in select unnest(case when public.dokument_ablauf_erledigt(r.id) then '{}'::int[] else r.warnung_tage end) loop   -- 24.12 Z4 : schon erneuert oder ausgetreten
      if v_tage = w then
        v_ev := public.log_event('dokument.ablauf_warnung', 'ma_dokumente', r.id,
          jsonb_build_object('tage', w, 'ablauf_am', r.ablauf_am),
          'dokument_warnung:' || r.id::text || ':' || w::text);
        if v_ev is not null then   -- pas déjà émis
          insert into public.erinnerungen (typ, ref_tabelle, ref_id, naechste_am, stufe, eskalation_rolle)
          values ('dokument_ablauf', 'ma_dokumente', r.id, r.ablauf_am::timestamptz,
                  case when w >= 30 then 1 else 2 end, 'teamleiter');
          -- SANTE-PROD S1 (d) : le bureau, sous la clé de SA cloche (dok-ablauf:<id KV>:<ablaufAm>:<palier>,
          -- verwaltung/repository.js:2658), et seulement si elle n'est pas déjà posée — jamais un jumeau.
          perform set_config('josan.intern', 'on', true);
          insert into public.notifications as n
            (empfaenger_id, an, typ, prioritaet, titel, text, ziel, ref_tabelle, ref_id, quelle_id, absender_id)
          select e, 'dispo:verwaltung', 'dokument_ablauf', 'wichtig'::public.notification_prioritaet,
                 'Dokument läuft ab', r.typ_name || ' läuft in ' || w || ' Tagen ab.',   -- le texte de 120510 ①, inchangé
                 '{"view":"dokumente"}'::jsonb, 'ma_dokumente', r.id,
                 left('dok-ablauf:' || r.kv_id || ':' || coalesce(nullif(r.kv_ablauf, ''), r.ablauf_am::text) || ':' || w::text, 160),
                 null
            from public.glocke_empfaenger('dispo:verwaltung') e
          on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing;
          perform set_config('josan.intern', '', true);
          perform public.benachrichtige_rolle('einsatzleiter', 'dokument_ablauf', 'wichtig',
            'Dokument läuft ab', 'Ein Nachweis läuft in ' || w || ' Tagen ab.',
            'ma_dokumente', r.id);
          v_alerts := v_alerts + 1;
        end if;
      end if;
    end loop;

    -- 3) Réévaluer le planbar (couvre le cas « expiré par écoulement du temps »).
    -- PERF 30.11.2026 (20261130030000) : UNE fois par Mitarbeiter et par passage, à sa PREMIÈRE pièce datée,
    -- là où le premier appel avait lieu. Les appels suivants ne changeaient rien : planbar ne lit ni le statut
    -- ni ce que ce passage écrit (cloches, journal, erinnerungen), now() est celui de la transaction, et après
    -- le premier appel planbar / gesperrte_funktionen sont déjà à la valeur recalculée. Le déclencheur
    -- trg_60_planbar d'une pièce dont le statut change reste tel quel.
    -- 20261223653000 : rien de ce que planbar lit pour CETTE personne n'a changé depuis son dernier recalcul → il rendrait la même valeur.
    if r.mitarbeiter_id is null or (not (r.mitarbeiter_id = any (v_ma_gesehen)) and (v_stand ->> r.mitarbeiter_id::text) is distinct from (v_vorher ->> r.mitarbeiter_id::text)) then
      perform public.mitarbeiter_planbar_setzen(r.mitarbeiter_id);
      if r.mitarbeiter_id is not null then
        v_ma_gesehen := v_ma_gesehen || r.mitarbeiter_id;
      end if;
    end if;
  end loop;

  -- le stempel d'AVANT le passage : si ce passage (ou un autre poste) a changé quelque chose, le prochain recalcule
  if v_stand is distinct from v_vorher then
    insert into public.waechter_gemerkt_1223 as g (aufgabe, stempel, am) values ('ablauf-je-person', v_stand::text, now())
    on conflict (aufgabe) do update set stempel = excluded.stempel, am = excluded.am;
  end if;
  return jsonb_build_object('alerts', v_alerts);
end $function$;

-- ④ AU fehlt ---------------------------------------------------------------------------------------------------------------------
create or replace function public._au_fehlt_soll(p_antraege jsonb, p_mitarbeiter jsonb, p_jetzt timestamptz default now())
returns table (o_an text, o_quelle text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_n3     boolean := coalesce((select c.value ->> 'fix:glocke_prioritaet_zusage_au_1213' = 'an' from public.app_config c where c.key = 'read_from'), false);   -- Z1 N3 (13.12)
  a        jsonb;
  v_heute  date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_von_t  text;
  v_bis_t  text;
  v_von    date;
  v_bis    date;
  v_tage   int;
  v_stufe  int;
  v_prio   text;
  v_titel  text;
  v_satz   text;
  v_raum   text;
  v_name   text;
  v_ma     text;
  v_cle    text;
  v_rolle  text;
begin
  if jsonb_typeof(p_antraege) <> 'array' then return; end if;
  for a in select x from jsonb_array_elements(p_antraege) x where jsonb_typeof(x) = 'object' loop
    if a -> 'typ' is distinct from '"krank"'::jsonb or a -> 'status' is distinct from '"genehmigt"'::jsonb then continue; end if;
    -- deletedAt faux (JS : absent, null, false, "", 0)
    if not (a -> 'deletedAt' is null or a -> 'deletedAt' in ('null'::jsonb, 'false'::jsonb, '0'::jsonb, '""'::jsonb)) then continue; end if;
    -- krankMitAU : fileId non vide après trim, ou auVorhanden === true
    if a -> 'auVorhanden' = 'true'::jsonb then continue; end if;
    if a -> 'fileId' is not null and jsonb_typeof(a -> 'fileId') <> 'null'
       and (jsonb_typeof(a -> 'fileId') <> 'string' or btrim(a ->> 'fileId', E' \t\r\n\f\v') <> '') then continue; end if;
    if jsonb_typeof(a -> 'id') not in ('string', 'number') or coalesce(a ->> 'id', '') = '' then continue; end if;
    -- tag(x) = String(x || "").slice(0, 10) ; bis || von
    v_von_t := case when jsonb_typeof(a -> 'von') = 'string' then left(a ->> 'von', 10) end;
    if coalesce(v_von_t, '') = '' then continue; end if;
    v_bis_t := case when jsonb_typeof(a -> 'bis') = 'string' and a ->> 'bis' <> '' then left(a ->> 'bis', 10) else v_von_t end;
    v_von := null; v_bis := null;
    begin
      if v_von_t ~ '^\d{4}-\d{2}-\d{2}$' and to_char(v_von_t::date, 'YYYY-MM-DD') = v_von_t then v_von := v_von_t::date; end if;
      if v_bis_t ~ '^\d{4}-\d{2}-\d{2}$' and to_char(v_bis_t::date, 'YYYY-MM-DD') = v_bis_t then v_bis := v_bis_t::date; end if;
    exception when others then v_von := null; v_bis := null;
    end;
    if v_von is null or v_bis is null then continue; end if;   -- une autre forme : le navigateur seul en juge
    v_tage := greatest(0, v_heute - v_von);
    v_stufe := case when v_tage >= 14 then 14 when v_tage >= 7 then 7 when v_tage >= 3 then 3 end;
    if v_stufe is null then continue; end if;          -- trop tôt : la liste suffit
    if v_heute - v_bis > 30 then continue; end if;      -- AU_ABSCHLUSS_TAGE : dossier clos, plus de relance
    -- 24.12 Z4 : die AU liegt schon an einer anderen Krankmeldung derselben Person, die diese Tage ganz deckt (wie auMahnungen in der App)
    if jsonb_typeof(a -> 'maId') = 'string' and a ->> 'maId' <> '' and exists (
      select 1 from jsonb_array_elements(p_antraege) b
       where jsonb_typeof(b) = 'object' and b -> 'id' is distinct from a -> 'id' and b -> 'maId' = a -> 'maId' and b ->> 'typ' = 'krank' and b ->> 'status' = 'genehmigt' and coalesce(b ->> 'deletedAt', '') = ''
         and (b -> 'auVorhanden' = 'true'::jsonb or coalesce(btrim(b ->> 'fileId'), '') <> '')
         and coalesce(b ->> 'von', '') <> '' and left(b ->> 'von', 10) <= v_von_t and left(coalesce(nullif(b ->> 'bis', ''), b ->> 'von'), 10) >= v_bis_t) then continue; end if;
    v_cle := 'au-fehlt:' || (a ->> 'id') || ':' || v_stufe::text;
    v_raum := to_char(v_von, 'DD.MM.YYYY') || ' – ' || to_char(v_bis, 'DD.MM.YYYY');
    v_prio := case v_stufe when 14 then 'kritisch' when 7 then 'wichtig' else case when v_n3 then 'wichtig' else 'info' end end;   -- Z1 N3 (13.12) : fix:glocke_prioritaet_zusage_au_1213 → le 1er rappel (J+3) compte
    v_titel := case v_stufe when 14 then 'AU-Bescheinigung seit zwei Wochen offen'
                            when 7 then 'AU-Bescheinigung seit einer Woche offen'
                            else 'AU-Bescheinigung fehlt noch' end;
    v_satz := case v_stufe when 14 then 'Bitte umgehend nachreichen oder mit der Verwaltung klären.'
                           when 7 then 'Ohne AU bleibt die Krankmeldung unbelegt.'
                           else 'Bitte reiche die Arbeitsunfähigkeitsbescheinigung nach.' end;
    -- le nom tel que le gabarit JS l'écrit (`${f.name}`) ; la clé de rapprochement : trim + minuscules
    v_name := case when a -> 'name' is null then 'undefined' when jsonb_typeof(a -> 'name') = 'null' then 'null' else a ->> 'name' end;
    -- maId : la fiche au même nom (String(name).trim().toLowerCase()), la dernière l'emporte (new Map) ; `if (maId)` :
    -- une chaîne non vide, un nombre non nul, true
    v_ma := case when jsonb_typeof(a -> 'maId') = 'string' then nullif(a ->> 'maId', '') end;   -- 24.12 Z4 : zuerst die Nummer des Antrags
    if v_ma is null and jsonb_typeof(p_mitarbeiter) = 'array' then
      select case when count(*) over () > 1 then null when jsonb_typeof(m -> 'id') = 'string' and m ->> 'id' <> '' then m ->> 'id'
                  when jsonb_typeof(m -> 'id') = 'number' and (m ->> 'id')::numeric <> 0 then m ->> 'id'
                  when m -> 'id' = 'true'::jsonb then 'true' end into v_ma
        from jsonb_array_elements(p_mitarbeiter) with ordinality z(m, n)
       where jsonb_typeof(m) = 'object'
         and ((jsonb_typeof(m -> 'name') = 'string' and m ->> 'name' <> '') or (jsonb_typeof(m -> 'name') = 'number' and (m ->> 'name')::numeric <> 0))
         and lower(btrim(m ->> 'name')) = lower(btrim(case when jsonb_typeof(a -> 'name') in ('string', 'number') then a ->> 'name' else '' end))
       order by n desc limit 1;   -- 24.12 Z4 : ein doppelter Name bezeichnet niemanden
    end if;
    if v_ma is not null then
      o_an := 'ma:' || v_ma; o_quelle := left(v_cle, 160); o_prio := v_prio; o_titel := v_titel;
      o_text := v_satz || ' (' || v_raum || ')'; o_ziel := '{"tab": "antr"}'::jsonb;
      return next;
    end if;
    if v_stufe >= 14 then
      foreach v_rolle in array array['verwaltung', 'lohn'] loop
        o_an := 'dispo:' || v_rolle; o_quelle := left(v_cle || ':' || v_rolle, 160); o_prio := 'wichtig';
        o_titel := 'AU-Bescheinigung seit zwei Wochen offen';
        o_text := v_name || ': ' || v_raum || ' — seit über 14 Tagen ohne AU. Bitte klären.';
        o_ziel := '{"view": "abwesenheiten"}'::jsonb;
        return next;
      end loop;
    end if;
  end loop;
end $$;
