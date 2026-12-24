-- =============================================================================
-- 20261224007100 · DIE ÜBRIGEN GEREGELTEN GLOCKEN (Z4, 24.12.2026, Auftrag des Chefs : « Korrigiere alle Fehler »). NUR GESCHRIEBEN : COORD setzt sie, nach 20261224006300.
-- Vorher prets/Z4-GLOCKEN-REST-lecture.sql spielen (nur Zahlen, je Sorte).
--
-- Gleiche Schranke wie 20261223147400 : read_from["zwilling:meldungen_ablegen_1223"] = "an" (in Produktion an) ; sonst geschieht nichts. Kein Ton, nichts gelöscht : zurueckgezogen_am
-- und der Grund in daten (zurueck_grund, zurueck_weil), wie dort.
--   ① Die Schicht ist vorbei : auch « Aus Schicht entfernt », « Schicht geändert », « Baustelle storniert » und die Antwort auf eine Schicht (signal_schicht_vorbei_typen ;
--      dieselbe Liste wie SCHICHT_VORBEI in signalErledigt.js) ; der stündliche Lauf von 147400 nimmt sie mit.
--   ② Neuer Antrag bei Lohn : der Antrag ist entschieden, zurückgenommen, gelöscht oder nicht mehr da (bisher blieb Lohn ausgenommen).
--   ③ Abwesenheit trifft eine Schicht : der Tag, den der Text nennt, ist vorbei.
--   ④ Baustelle aus dem Plan entfernt (Person) : alle Wochen, die ihr Name nennt, sind vorbei.
--   ⑥ « Dokument läuft ab », die namenlosen Kopien (« …:sv2:verwaltung », « Ein Nachweis läuft in N Tagen ab. » ; Produktion : 681, ohne Dokument und ohne ref) : dieselbe Person hat
--      dieselbe Sache schon mit dem Namen des Dokuments, oder der gemeinte Tag ist vorbei. Zwei Funktionen von 20261224006300 bekommen diese Regel dazu ; eine neue Kopie geht sofort.
--   ⑤ Eine reine Auskunft (signal_namen_1223, Priorität « info ») im Büro nach 14 Tagen, ebenso « Unterschriebenes Dokument ist zurück » ; bei der Person « Schicht erfasst ». Nie bei Lohn.
--   ⑦ Kraftstoff im Büro : über die Anfrage ist entschieden, oder der Beleg ist geprüft. Alte Glocken nennen ihren Beleg nicht : sie gehen, wenn sie älter sind als der älteste Beleg,
--      der noch auf eine Prüfung wartet. Eine « info » zur Anfrage bleibt 14 Tage (sie erzählt die Entscheidung). Neue nimmt die App schon beim Entscheiden zurück.
-- SOFORT : schreibt jemand state:antraege oder state:sonstige_antraege, gehen die Glocken der entschiedenen Anträge im selben Augenblick ; ①, ③, ④, ⑤, ⑦ hängen am Tag oder sind Altes : jede Stunde.
-- Was keinen lesbaren Tag nennt, bleibt.
-- Inverse : supabase/rollback/20261224007100_glocken_rest_geregelt_1224_inverse.sql · Bank : node scripts/alarm-wahr-1224/rest.pglite.mjs (erfundene Daten)
-- =============================================================================

-- ⑥ die zwei Funktionen von 20261224006300, sonst Wort für Wort gleich
create or replace function public.dok_glocken_urteil_1224(p_ma uuid default null, p_heute date default null)
returns table (id uuid, grund text)
language sql stable security definer set search_path = '' as $$
  with t as (select coalesce(p_heute, (now() at time zone 'Europe/Berlin')::date) as heute),
  d as (
    select x.id, x.mitarbeiter_id, x.typ_id, x.ablauf_am, x.deleted_at, coalesce(nullif(x.source_key, ''), x.id::text) as kv
      from public.ma_dokumente x where p_ma is null or x.mitarbeiter_id = p_ma
  ), n as (
    select g.id, g.empfaenger_id, g.typ, g.created_at, g.text, d.id as dok, d.mitarbeiter_id, d.typ_id, d.ablauf_am, d.deleted_at,
           case when g.quelle_id ~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:[^:]+$' then left(split_part(g.quelle_id, ':', 3), 10) end as sagt,
           case when g.quelle_id ~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:[^:]+$' then split_part(g.quelle_id, ':', 1) else 'ohne' end as art,
           case when g.quelle_id ~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:abgelaufen$' then -1
                when g.quelle_id ~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:\d{1,4}$' then split_part(g.quelle_id, ':', 4)::int
                when g.text ~ 'läuft in \d{1,4} Tagen ab' then substring(g.text from 'läuft in (\d{1,4}) Tagen ab')::int end as stufe
      from public.notifications g
      join d on d.kv = split_part(g.quelle_id, ':', 2) and g.quelle_id ~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:[^:]+$'
     where g.typ = 'dokument_ablauf' and g.zurueckgezogen_am is null
    union all
    select g.id, g.empfaenger_id, g.typ, g.created_at, g.text, d.id, d.mitarbeiter_id, d.typ_id, d.ablauf_am, d.deleted_at, null, 'ohne',
           case when g.text ~ 'läuft in \d{1,4} Tagen ab' then substring(g.text from 'läuft in (\d{1,4}) Tagen ab')::int end
      from public.notifications g join d on d.id = g.ref_id and g.ref_tabelle = 'ma_dokumente'
     where g.typ in ('dokument_ablauf', 'eskalation_dokument_ablauf') and g.zurueckgezogen_am is null and coalesce(g.quelle_id, '') !~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:[^:]+$'
  ), u as (
    select n.id, case
        when n.deleted_at is not null then 'Dokument gelöscht'
        when n.sagt is not null and n.sagt is distinct from coalesce(n.ablauf_am::text, '') then 'anderes Datum'
        when exists (select 1 from public.mitarbeiter m, t where m.id = n.mitarbeiter_id and (m.deleted_at is not null or not m.aktiv or m.austritt < t.heute)) then 'Person ausgetreten'
        when exists (select 1 from public.ma_dokumente y, t where y.mitarbeiter_id = n.mitarbeiter_id and y.typ_id = n.typ_id and y.id <> n.dok and y.deleted_at is null
                        and (y.ablauf_am is null or (y.ablauf_am > n.ablauf_am and y.ablauf_am >= t.heute))
                        and coalesce(y.daten -> 'pruefung' ->> 'status', case when y.created_at < '2026-08-04' then 'geprueft' end) = 'geprueft') then 'Dokument erneuert'
        when exists (select 1 from n z where z.dok = n.dok and z.empfaenger_id = n.empfaenger_id and z.typ = n.typ and z.art = n.art and z.id <> n.id and z.stufe < n.stufe) then 'nächste Stufe hat geklingelt'
        when n.stufe >= 0 and n.text ~ 'läuft in \d{1,4} Tagen ab' and n.ablauf_am < (select t.heute from t) then 'der Tag ist vorbei' end as grund
      from n
  ), k as (   -- die Kopien nennen kein Dokument : ihr Tag ist der Tag, an dem sie kamen, plus N ; die Glocke mit Namen trägt genau diesen Tag und diese Stufe
    select g.id, g.empfaenger_id, s.n, (g.created_at at time zone 'Europe/Berlin')::date + s.n::int as ende
      from public.notifications g, lateral (select substring(g.text from 'läuft in (\d{1,4}) Tagen ab') as n) s
     where (p_ma is null or p_ma = '00000000-0000-0000-0000-000000000000') and g.typ in ('dokument_ablauf', 'eskalation_dokument_ablauf') and g.zurueckgezogen_am is null
       and g.ref_id is null and g.quelle_id ~ '^[0-9a-f]{8}-[0-9a-f-]{27}:sv2:' and s.n is not null
  )
  select u.id, u.grund from u where u.grund is not null
  union all
  select k.id, case when z.da then 'steht schon mit Namen da' else 'der Tag ist vorbei' end
    from k, lateral (select exists (select 1 from public.notifications y where y.empfaenger_id = k.empfaenger_id and y.typ = 'dokument_ablauf' and y.quelle_id like 'dok-ablauf:%'
                                       and left(split_part(y.quelle_id, ':', 3), 10) = k.ende::text and split_part(y.quelle_id, ':', 4) = k.n) as da) z
   where z.da or k.ende < (select t.heute from t)
$$;

create or replace function public.dok_glocken_nach_glocke_1224()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_ma uuid;
begin
  select d.mitarbeiter_id into v_ma from public.ma_dokumente d
   where (new.ref_tabelle = 'ma_dokumente' and d.id = new.ref_id) or coalesce(nullif(d.source_key, ''), d.id::text) = split_part(new.quelle_id, ':', 2) limit 1;
  -- ohne Dokument : nur die Kopien ansehen (die Null-Person hat keine Dokumente)
  if v_ma is not null or new.quelle_id like '%:sv2:%' then perform public.dok_glocken_geregelt_1224(coalesce(v_ma, '00000000-0000-0000-0000-000000000000')); end if;
  return null;
exception when others then return null;
end;
$$;

-- ①
create or replace function public.signal_schicht_vorbei_typen()
returns text[] language sql immutable set search_path = '' as $$
  select array['bestaetigung_erinnerung', 'bestaetigung_offen', 'bestaetigung_zurueckgenommen', 'schicht_zuweisung', 'schicht_kritisch', 'schicht_abgelehnt_ohne_ersatz',
      'schicht_ohne_ersatz', 'schicht_ohne_ersatz_eskalation', 'team_posten_ohne_loesung', 'planungsfall_offen', 'verfuegbarkeit_anfrage', 'verfuegbarkeit_beantwortet',
      'tausch_umsetzen', 'fahrt_nach_planaenderung', 'fahrgemeinschaft_abgelehnt', 'fahrgemeinschaft_adresse_pruefen', 'fahrgemeinschaft_bestaetigung_aufgehoben', 'fahrgemeinschaft_fahrer_ausgefallen',
      'fahrgemeinschaft_fahrer_fehlt', 'fahrgemeinschaft_fahrzeug_problem', 'fahrgemeinschaft_passagier_offen', 'fahrgemeinschaft_vorschlag', 'material_geplant', 'material_nicht_bereit',
      'unterkunft_bedarf_offen', 'unterkunft_suche_offen', 'v2_freigabe_neu_pruefen', 'schicht_entfernt', 'schicht_aenderung', 'baustelle_storniert', 'zuweisung_status']::text[]
$$;
revoke all on function public.signal_schicht_vorbei_typen() from public, anon, authenticated;
grant execute on function public.signal_schicht_vorbei_typen() to service_role;

-- Der letzte Tag, den ein Text nennt ; null, wenn keiner zu lesen ist. Zwei Formen : « 24.12.2026 » und das Ende einer Woche « 21.12-27.12.26 ».
create or replace function public.glocke_letzter_tag_1224(p_text text, p_woche boolean)
returns date language plpgsql immutable set search_path = '' as $$
declare v date;
begin
  select max(pg_catalog.make_date(case when length(x[3]) = 2 then 2000 else 0 end + x[3]::int, x[2]::int, x[1]::int)) into v
    from pg_catalog.regexp_matches(p_text, case when p_woche then '-\s*(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})(?!\d)' else '(?:am|·) (\d{2})\.(\d{2})\.(\d{4})(?!\d)' end, 'g') x;
  return v;
exception when others then return null;
end;
$$;
revoke all on function public.glocke_letzter_tag_1224(text, boolean) from public, anon, authenticated;
grant execute on function public.glocke_letzter_tag_1224(text, boolean) to service_role;

-- Lesen, ohne zu schreiben : welche Glocke, warum. p_nur_antrag : nur ②.
create or replace function public.glocken_rest_urteil_1224(p_jetzt timestamptz default now(), p_nur_antrag boolean default false)
returns table (id uuid, typ text, grund text, weil text)
language plpgsql stable security definer set search_path = '' as $$
declare
  v_grenze date := ((p_jetzt at time zone 'Europe/Berlin') - interval '12 hours')::date;
  v_heute text := pg_catalog.to_char(p_jetzt at time zone 'Europe/Berlin', 'YYYY-MM-DD');
  a jsonb; s jsonb; f jsonb;
  v_offen timestamptz;
  v_ganz boolean;
begin
  if exists (select 1 from public.notifications y where y.zurueckgezogen_am is null and y.an = 'dispo:lohn' and y.typ = 'antrag_neu' and y.quelle_id like 'antrag:%') then
    begin
      select nullif(x.value, '')::jsonb into a from public.app_state x where x.key = 'state:antraege';
      if pg_catalog.jsonb_typeof(a) = 'object' then a := a -> 'antraege'; end if;
    exception when others then a := null; end;
    begin
      select nullif(x.value, '')::jsonb into s from public.app_state x where x.key = 'state:sonstige_antraege';
      if pg_catalog.jsonb_typeof(s) = 'object' then s := s -> 'antraege'; end if;
    exception when others then s := null; end;
    if pg_catalog.jsonb_typeof(a) is distinct from 'array' then a := null; end if;
    if pg_catalog.jsonb_typeof(s) is distinct from 'array' then s := null; end if;
    v_ganz := coalesce(pg_catalog.jsonb_array_length(a) > 0 and pg_catalog.jsonb_array_length(s) > 0, false);   -- « nicht mehr da » nur, wenn beide Bücher lesbar und nicht leer sind
    return query
      with e as (
        select 'antrag:' || pg_catalog.split_part(j.v ->> 'id', ':', 1) as q, j.v ->> 'status' as st, j.v ->> 'geloescht' = 'true' as weg, coalesce(j.v ->> 'typ', '') as art,
               left(coalesce(nullif(j.v ->> 'bis', ''), j.v ->> 'von', '9999'), 10) as bis
          from pg_catalog.jsonb_array_elements(coalesce(a, '[]'::jsonb) || coalesce(s, '[]'::jsonb)) j(v) where coalesce(j.v ->> 'id', '') <> ''
      ), z as (
        select e.q, count(*) as n, min(case when e.weg then 'der Antrag gelöscht ist' when e.st in ('zurueckgezogen', 'storniert', 'entfallen') then 'der Antrag zurückgenommen ist'
               when e.st = 'abgelehnt' or (e.st in ('genehmigt', 'umgesetzt', 'erledigt', 'abgezogen') and (e.art <> 'krank' or e.bis < v_heute)) then 'der Antrag entschieden ist' end) as wort
          from e group by e.q
      )
      select x.id, x.typ, 'erledigt'::text, coalesce(z.wort, 'es den Antrag nicht mehr gibt')
        from public.notifications x left join z on z.q = public.signal_antrag_sache(x.quelle_id)
       where x.zurueckgezogen_am is null and x.an = 'dispo:lohn' and x.typ = 'antrag_neu' and x.quelle_id like 'antrag:%'
         and ((z.n = 1 and z.wort is not null) or (z.q is null and v_ganz and x.created_at < p_jetzt - interval '7 days'));
  end if;
  if p_nur_antrag then return; end if;
  if exists (select 1 from public.notifications y where y.zurueckgezogen_am is null and y.typ in ('kraftstoff_anfrage', 'tankbeleg_eingereicht', 'tankbeleg_ergaenzt')) then
    begin
      select nullif(x.value, '')::jsonb into f from public.app_state x where x.key = 'state:fuelreq';
      if pg_catalog.jsonb_typeof(f -> 'anfragen') is distinct from 'array' or pg_catalog.jsonb_typeof(f -> 'belege') is distinct from 'array' or pg_catalog.jsonb_array_length(f -> 'belege') = 0 then f := null; end if;
      select min((b.v ->> 'createdAt')::timestamptz) into v_offen from pg_catalog.jsonb_array_elements(f -> 'belege') b(v) where b.v ->> 'status' = 'eingereicht' and coalesce(b.v ->> 'geloescht', '') <> 'true';
      -- ein offener Beleg ohne lesbaren Tag : dann wird nichts nach dem Alter geschlossen
      if exists (select 1 from pg_catalog.jsonb_array_elements(f -> 'belege') b(v) where b.v ->> 'status' = 'eingereicht' and coalesce(b.v ->> 'geloescht', '') <> 'true' and coalesce(b.v ->> 'createdAt', '') = '') then v_offen := '-infinity'; end if;
    exception when others then f := null; end;
    if f is not null then
      return query
        select x.id, x.typ, 'erledigt'::text, case when x.typ = 'kraftstoff_anfrage' then 'über die Anfrage entschieden ist' else 'der Beleg geprüft ist' end
          from public.notifications x
         where x.zurueckgezogen_am is null and x.an like 'dispo:%' and x.an <> 'dispo:lohn' and case
             when x.typ = 'kraftstoff_anfrage' then x.quelle_id like 'ks-anfrage:%' and (x.prioritaet::text <> 'info' or x.created_at < p_jetzt - interval '14 days')
               and exists (select 1 from pg_catalog.jsonb_array_elements(f -> 'anfragen') q(v) where q.v ->> 'id' = pg_catalog.split_part(x.quelle_id, ':', 2) and (coalesce(q.v ->> 'status', 'eingereicht') <> 'eingereicht' or q.v ->> 'geloescht' = 'true'))
             when x.typ in ('tankbeleg_eingereicht', 'tankbeleg_ergaenzt') and x.quelle_id ~ '^tankbeleg-(eingereicht|ergaenzt):' then
               exists (select 1 from pg_catalog.jsonb_array_elements(f -> 'belege') q(v) where q.v ->> 'id' = pg_catalog.split_part(x.quelle_id, ':', 2) and (coalesce(q.v ->> 'status', 'eingereicht') <> 'eingereicht' or q.v ->> 'geloescht' = 'true'))
             when x.typ in ('tankbeleg_eingereicht', 'tankbeleg_ergaenzt') then x.created_at < coalesce(v_offen, p_jetzt) - interval '1 day'
             else false end;
    end if;
  end if;
  return query
    select g.id, g.typ, g.grund, g.weil from (
      select x.id, x.typ, x.created_at, case
          when x.typ = 'abwesenheit_konflikt' and public.glocke_letzter_tag_1224(x.text, false) < v_grenze then 'vorbei'
          when x.typ = 'baustelle_geloescht' and x.an like 'ma:%' and public.glocke_letzter_tag_1224(x.quelle_id, true) < v_grenze then 'vorbei'
          when x.typ in ('abwesenheit_konflikt', 'baustelle_geloescht') and x.an like 'ma:%' then null
          when x.created_at >= p_jetzt - interval '14 days' or x.typ in ('kraftstoff_anfrage', 'tankbeleg_eingereicht', 'tankbeleg_ergaenzt') then null
          when x.typ = 'schicht_erfasst' and x.an like 'ma:%' then 'info_abgelegt'
          when x.an like 'dispo:%' and (x.typ = 'dokument_unterschrieben_zurueck' or (x.prioritaet::text = 'info' and exists (select 1 from public.signal_namen_1223() k where k.typ = x.typ and k.auskunft))) then 'info_abgelegt' end as grund,
          case when x.typ = 'abwesenheit_konflikt' then 'der Tag vorbei ist' when x.typ = 'baustelle_geloescht' and x.an like 'ma:%' then 'die Woche vorbei ist' else 'es nur eine Auskunft war' end as weil
        from public.notifications x where x.zurueckgezogen_am is null and x.bestaetigt_am is null and coalesce(x.an, '') <> 'dispo:lohn'
    ) g where g.grund is not null;
end;
$$;
revoke all on function public.glocken_rest_urteil_1224(timestamptz, boolean) from public, anon, authenticated;
grant execute on function public.glocken_rest_urteil_1224(timestamptz, boolean) to service_role;

create or replace function public.glocken_rest_geregelt_1224(p_jetzt timestamptz default now(), p_nur_antrag boolean default false)
returns int language plpgsql volatile security definer set search_path = '' as $$
declare
  v_intern text := coalesce(pg_catalog.current_setting('josan.intern', true), '');
  n int;
begin
  if coalesce((select c.value ->> 'zwilling:meldungen_ablegen_1223' from public.app_config c where c.key = 'read_from'), '') <> 'an' then return 0; end if;
  perform pg_catalog.set_config('josan.intern', 'on', true);
  update public.notifications x set zurueckgezogen_am = p_jetzt, daten = coalesce(x.daten, '{}'::jsonb) || pg_catalog.jsonb_build_object('zurueck_grund', z.grund, 'zurueck_weil', z.weil)
    from (select * from public.glocken_rest_urteil_1224(p_jetzt, p_nur_antrag) limit 1000) z where x.id = z.id and x.zurueckgezogen_am is null;
  get diagnostics n = row_count;
  perform pg_catalog.set_config('josan.intern', v_intern, true);
  return n;
end;
$$;
revoke all on function public.glocken_rest_geregelt_1224(timestamptz, boolean) from public, anon, authenticated;
grant execute on function public.glocken_rest_geregelt_1224(timestamptz, boolean) to service_role;

-- Sofort beim Schreiben der Anträge. Was hier schiefgeht, hält den Antrag nie auf.
create or replace function public.glocken_nach_antrag_1224()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform public.signale_faelle_zu_1223(now());
  perform public.glocken_rest_geregelt_1224(now(), true);
  return null;
exception when others then return null;
end;
$$;
revoke all on function public.glocken_nach_antrag_1224() from public, anon, authenticated;
drop trigger if exists trg_96_glocken_antrag_neu on public.app_state;
create trigger trg_96_glocken_antrag_neu after insert on public.app_state for each row
  when (new.key in ('state:antraege', 'state:sonstige_antraege')) execute function public.glocken_nach_antrag_1224();
drop trigger if exists trg_96_glocken_antrag on public.app_state;
create trigger trg_96_glocken_antrag after update of value on public.app_state for each row
  when (new.key in ('state:antraege', 'state:sonstige_antraege') and old.value is distinct from new.value) execute function public.glocken_nach_antrag_1224();

do $job$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    perform cron.schedule('glocken-rest-geregelt', '29 * * * *', $c$ select public.glocken_rest_geregelt_1224(now()) $c$);
  else
    raise notice 'pg_cron fehlt : « glocken-rest-geregelt » ist noch einzuplanen.';
  end if;
end
$job$;
