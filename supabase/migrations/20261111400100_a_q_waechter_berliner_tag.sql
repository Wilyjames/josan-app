-- ============================================================
--  20261111400100 · F-S4 · DER TAG DES SERVERS IST DER BERLINER TAG — hinter dem Schalter
--  read_from["berliner_tag"] (Standard AUS). A.q-waechter, 11.11.2026. Fiche : docs/schalter/berliner-tag.md
--
--  Die Sitzung von pg_cron und PostgREST läuft in UTC : von 00:00 bis 01:00 in Berlin (im Sommer bis 02:00)
--  ist `current_date` noch der Vortag. Beispiel : `dokument_status_wert` gibt um 00:30 für ein Dokument,
--  das GESTERN ablief, « laeuft_ab » statt « abgelaufen » zurück. Regel des Hauses : Entscheidung n°32
--  (der gezählte Tag ist der Berliner Tag).
--
--  WAS : eine neue Funktion `public.server_heute()` ; die 12 Funktionen des Schemas public, die heute
--  `current_date` lesen, lesen sie statt dessen (create or replace, gleiche Signatur, gleiche Rückgabe,
--  gleiche Optionen ; die Rechte bleiben, create or replace ändert kein ACL). Die Körper sind die
--  geltenden Definitionen nach allen Migrationen bis 20261111400000 (pg_get_functiondef), nur
--  `current_date` → `public.server_heute()`.
--  NICHT HIER : dokumente_ablauf_pruefen() — die gehört der Migration 20261111301000 (Lot H, M1).
--
--  SCHALTER : app_config.read_from["berliner_tag"]
--    fehlt / alles ausser "ein" (STANDARD, AUS) : server_heute() = current_date → genau wie heute.
--    "ein" : server_heute() = (now() at time zone 'Europe/Berlin')::date.
--  Diese Migration setzt NICHTS in app_config.
--  ROLLBACK sofort : update public.app_config set value = value - 'berliner_tag' where key = 'read_from';
--  Bank : src/__tests__/sante-prod/s4-jour-de-berlin-sql-pglite.test.js
-- ============================================================

create or replace function public.server_heute()
 returns date
 language sql
 stable security definer
 set search_path to ''
as $function$
  select case when coalesce((select c.value ->> 'berliner_tag' from public.app_config c where c.key = 'read_from'), '') = 'ein'
              then (now() at time zone 'Europe/Berlin')::date
              else current_date end;
$function$;
comment on function public.server_heute() is
  'F-S4 (11.11.2026) : der gezählte Tag. Schalter app_config.read_from["berliner_tag"] = "ein" → Berliner Tag ; absent = AUS = current_date (wie bisher).';
revoke all on function public.server_heute() from public, anon;
grant execute on function public.server_heute() to authenticated, service_role;

-- app_state_ma_nahe_sicht(text)
CREATE OR REPLACE FUNCTION public.app_state_ma_nahe_sicht(p_praefix text)
 RETURNS text[]
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  -- = app_state_ma_nahe_wochen(p_praefix), der Montag je Woche EINMAL gesucht
  select coalesce(array_agg(substr(s.key, length(coalesce(p_praefix, '') || 'plan:week:') + 1)), '{}')
    from public.app_state s
    cross join lateral (select public.app_state_ma_montag_sicht(s.value) as m offset 0) x
   where s.key like coalesce(p_praefix, '') || 'plan:week:%'
     and (case when x.m is null then false
               else x.m::date between public.server_heute() - 43 and public.server_heute() + 57 end);
$function$;

-- app_state_ma_nahe_wochen(text)
CREATE OR REPLACE FUNCTION public.app_state_ma_nahe_wochen(p_praefix text)
 RETURNS text[]
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select coalesce(array_agg(substr(s.key, length(coalesce(p_praefix, '') || 'plan:week:') + 1)), '{}')
    from public.app_state s
   where s.key like coalesce(p_praefix, '') || 'plan:week:%'
     and (case when substring(s.value from '"monday"\s*:\s*"(\d{4}-\d{2}-\d{2})') is null then false
               else substring(s.value from '"monday"\s*:\s*"(\d{4}-\d{2}-\d{2})')::date
                    between public.server_heute() - 43 and public.server_heute() + 57 end);
$function$;

-- d5_schreib_zeile_gleich(text,text,text,text)
CREATE OR REPLACE FUNCTION public.d5_schreib_zeile_gleich(p_key text, p_teil text, p_id text, p_neu text)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_spec jsonb := public.d5_schreib_zeile_spec(p_key);
  s      jsonb;
  v_neu  jsonb := case when p_neu is null then null else p_neu::jsonb end;
  v_weg  boolean;
  v_d    jsonb;
  v_da   boolean;
  v_ma   uuid;
  v_jahr int;
  m      public.mitarbeiter%rowtype;
begin
  if v_spec is null then
    raise exception 'd5_schreib_zeile_gleich : kein Schlüssel von D5 (%)', p_key using errcode = '22023';
  end if;
  select x into s from jsonb_array_elements(v_spec -> 'teile') x where x ->> 'teil' = coalesce(p_teil, '');
  if s is null then
    raise exception 'd5_schreib_zeile_gleich : Teil % unbekannt', p_teil using errcode = '22023';
  end if;
  if not coalesce(public.app_state_lesbar(p_key), false) then return null; end if;
  if (s ->> 'tabelle') is null then return null; end if;
  if not public.kv_spiegel_an(v_spec ->> 'domaene') then return null; end if;
  v_weg := v_neu is null or jsonb_typeof(v_neu) = 'null';
  p_id := coalesce(p_id, '');

  -- kv4-Tabellen (quelle, teil, eintrag_id, daten) : genau die Zeile
  if (s ->> 'tabelle') in ('ma_kv_qualis', 'personalakte_kv_dokumente', 'fuhrpark_kv_eintraege') then
    execute format('select daten from public.%I where quelle = $1 and teil = $2 and eintrag_id = $3', s ->> 'tabelle')
      into v_d using p_key, coalesce(p_teil, ''), p_id;
    return case when v_weg then v_d is null else v_d is not distinct from v_neu end;
  end if;

  if s ->> 'tabelle' = 'dispo_profile' then
    select t.daten into v_d from public.dispo_profile t where t.email = p_id;
    return case when v_weg then v_d is null else v_d is not distinct from v_neu end;
  end if;

  if s ->> 'tabelle' = 'fahrzeuge' then
    select t.daten, true into v_d, v_da from public.fahrzeuge t where t.source_key = p_id;
    -- entfernt : der Spiegel löscht nur Zeilen, die er selbst trägt (daten not null)
    return case when v_weg then v_d is null else v_d is not distinct from v_neu end;
  end if;

  if s ->> 'tabelle' = 'medizinisch_zugriffe' then
    select t.daten into v_d from public.medizinisch_zugriffe t where t.source_key = 'state:personalakte|' || p_id;
    return case when v_weg then v_d is null else v_d is not distinct from v_neu end;
  end if;

  if s ->> 'tabelle' = 'urlaub_konto' then
    if v_weg then return null; end if;                       -- der Spiegel entfernt kein Konto
    v_ma := public.ma_von_source(p_id);
    if v_ma is null or jsonb_typeof(v_neu) <> 'object' then return null; end if;   -- ohne_mitarbeiter : nur gezählt
    v_jahr := coalesce(nullif(v_neu ->> 'jahr', '')::int, extract(year from public.server_heute())::int);
    select u.daten into v_d from public.urlaub_konto u where u.mitarbeiter_id = v_ma and u.jahr = v_jahr;
    return v_d is not distinct from v_neu;
  end if;

  if s ->> 'tabelle' in ('ma_dokumente', 'dokument_typen') then
    if not public.kv_spiegel_an('verwaltung_dokumente') then return null; end if;   -- zweiter Schalter des Spiegels
    if s ->> 'tabelle' = 'dokument_typen' then
      if v_weg then return null; end if;                     -- Wechsel Liste/Papierkorb : zwei Einträge, eine Zeile
      select t.daten, t.aktiv into v_d, v_da from public.dokument_typen t where t.source_key = p_id;
      return v_d is not distinct from v_neu and v_da is not distinct from (p_teil = 'dokumentTypen');
    end if;
    if v_weg then
      return not exists (select 1 from public.ma_dokumente d where d.source_key = p_id and d.deleted_at is null);
    end if;
    if jsonb_typeof(v_neu) <> 'object' or public.ma_von_source(v_neu ->> 'mitarbeiterId') is null
       or not exists (select 1 from public.dokument_typen t where t.source_key = v_neu ->> 'typId') then
      return null;                                           -- ohne_mitarbeiter / ohne_typ : nur gezählt
    end if;
    select d.daten into v_d from public.ma_dokumente d where d.source_key = p_id;
    return v_d is not distinct from v_neu;
  end if;

  if s ->> 'tabelle' = 'mitarbeiter' then
    if p_teil <> 'mitarbeiter' or v_weg then return null; end if;   -- Austritte / Wegfall : der Spiegel löscht keine Zeile
    if jsonb_typeof(v_neu) <> 'object' or btrim(coalesce(public.sd_text(v_neu, 'name'), '')) = '' then return null; end if;
    select * into m from public.mitarbeiter t where t.source_key = p_id;
    if not found then return false; end if;
    return m.deleted_at is null and
      row(btrim(public.sd_text(v_neu, 'name')), public.sd_text(v_neu, 'tel'), public.sd_text(v_neu, 'email'),
          public.sd_text(v_neu, 'start'), public.sd_datum(v_neu, 'eintritt'), public.sd_datum(v_neu, 'austritt'),
          public.sd_text(v_neu, 'personalnr'), public.sd_zahl(v_neu, 'urlaubTage'),
          coalesce(public.sd_bool(v_neu, 'aktiv'), m.aktiv), coalesce(public.sd_liste(v_neu, 'funktionen'), m.funktionen))
      is not distinct from
      row(btrim(m.name), m.tel, m.email, m.start_adresse, m.eintritt, m.austritt, m.personalnr, m.urlaub_tage,
          m.aktiv, m.funktionen);
  end if;
  return null;
end;
$function$;

-- dokument_status_wert(date,integer[])
CREATE OR REPLACE FUNCTION public.dokument_status_wert(p_ablauf date, p_warnung integer[])
 RETURNS dokument_status
 LANGUAGE plpgsql
 STABLE
AS $function$
declare
  v_tage int;
  v_max  int;
begin
  if p_ablauf is null then
    return 'unbefristet';
  end if;
  v_tage := p_ablauf - public.server_heute();
  if v_tage < 0 then
    return 'abgelaufen';
  end if;
  select coalesce(max(w), 0) into v_max from unnest(coalesce(p_warnung, '{}'::int[])) as w;
  if v_tage <= v_max then
    return 'laeuft_ab';
  end if;
  return 'gueltig';
end $function$;

-- dokument_typ_gedeckt(uuid,uuid)
CREATE OR REPLACE FUNCTION public.dokument_typ_gedeckt(p_ma uuid, p_typ uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE
AS $function$
  select exists (
    select 1
    from public.ma_dokumente d
    where d.mitarbeiter_id = p_ma
      and d.typ_id = p_typ
      and d.deleted_at is null
      and (d.ablauf_am is null or d.ablauf_am >= public.server_heute())
  );
$function$;

-- kosten_zuordnung_verbuchung()
CREATE OR REPLACE FUNCTION public.kosten_zuordnung_verbuchung()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_zaehlt boolean;
  v_betrag numeric(12,2);
  v_tag    date;
begin
  if tg_op = 'DELETE' then
    if old.verbucht_baustelle_id is not null then
      perform public.agg_kosten_baustelle_delta(old.verbucht_baustelle_id, old.verbucht_tag,
        0, 0, 0, -old.verbucht_betrag, 0);
    end if;
    return old;
  end if;

  if tg_op = 'INSERT' then
    new.verbucht_baustelle_id := null;
    new.verbucht_betrag := null;
    new.verbucht_tag := null;
  end if;

  if new.kosten_position_id is not null then
    select betrag, coalesce(datum, public.server_heute()) into v_betrag, v_tag
      from public.kosten_positionen where id = new.kosten_position_id;
  else
    v_betrag := new.betrag;
    v_tag    := coalesce(new.datum, public.server_heute());
  end if;

  v_zaehlt := new.status in ('bestaetigt', 'manuell')
          and new.ziel_baustelle_id is not null
          and v_betrag is not null;

  if tg_op = 'UPDATE' and old.verbucht_baustelle_id is not null
     and (not v_zaehlt
          or old.verbucht_baustelle_id is distinct from new.ziel_baustelle_id
          or old.verbucht_betrag is distinct from v_betrag
          or old.verbucht_tag is distinct from v_tag) then
    perform public.agg_kosten_baustelle_delta(old.verbucht_baustelle_id, old.verbucht_tag,
      0, 0, 0, -old.verbucht_betrag, 0);
    new.verbucht_baustelle_id := null;
    new.verbucht_betrag := null;
    new.verbucht_tag := null;
  end if;

  if v_zaehlt and new.verbucht_baustelle_id is null then
    new.verbucht_baustelle_id := new.ziel_baustelle_id;
    new.verbucht_betrag := v_betrag;
    new.verbucht_tag := v_tag;
    perform public.agg_kosten_baustelle_delta(new.ziel_baustelle_id, v_tag,
      0, 0, 0, v_betrag, 0);
  end if;

  return new;
end $function$;

-- kvs_verwaltung(text,text,bigint,text)
CREATE OR REPLACE FUNCTION public.kvs_verwaltung(p_alt text, p_neu text, p_version bigint, p_key text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_alt    jsonb := case when p_alt is null then null else p_alt::jsonb end;
  v_neu    jsonb;
  r        record;
  v_ma     uuid;
  v_jahr   int;
  v_schr   int := 0;
  v_ohne   int := 0;
  v_fehler int := 0;
  v_dok    jsonb;
begin
  if p_neu is null then return jsonb_build_object('geschrieben', 0); end if;
  v_neu := p_neu::jsonb;
  if jsonb_typeof(v_neu) <> 'object' then
    raise exception 'kvs_verwaltung : objet attendu, % lu', jsonb_typeof(v_neu) using errcode = '22023';
  end if;
  if v_alt is not null and jsonb_typeof(v_alt) <> 'object' then v_alt := null; end if;

  for r in
    select e.key as ref, e.value as k from jsonb_each(public.als_objekt(v_neu -> 'urlaubKonto')) e
     where jsonb_typeof(e.value) = 'object'
       and (v_alt is null or (public.als_objekt(v_alt -> 'urlaubKonto') -> e.key) is distinct from e.value)
  loop
    begin
      v_ma := public.ma_von_source(r.ref);
      if v_ma is null then v_ohne := v_ohne + 1; continue; end if;
      v_jahr := coalesce(nullif(r.k ->> 'jahr', '')::int, extract(year from public.server_heute())::int);
      insert into public.urlaub_konto as u
        (mitarbeiter_id, jahr, anspruch, uebertrag, verbraucht,
         basis_anspruch, basis_genommen, basis_uebertrag, source_key, daten, kv_version)
      values (v_ma, v_jahr,
              coalesce(nullif(r.k ->> 'anspruch', '')::numeric, 0),
              coalesce(nullif(r.k ->> 'uebertrag', '')::numeric, 0),
              coalesce(nullif(r.k ->> 'genommen', '')::numeric, 0),
              nullif(r.k -> 'basis' ->> 'anspruch', '')::numeric,
              nullif(r.k -> 'basis' ->> 'genommen', '')::numeric,
              nullif(r.k -> 'basis' ->> 'uebertrag', '')::numeric,
              'vw:urlaubkonto:' || r.ref || ':' || v_jahr, r.k, p_version)
      on conflict (mitarbeiter_id, jahr) do update set
        anspruch = excluded.anspruch, uebertrag = excluded.uebertrag, verbraucht = excluded.verbraucht,
        basis_anspruch = excluded.basis_anspruch, basis_genommen = excluded.basis_genommen,
        basis_uebertrag = excluded.basis_uebertrag, daten = excluded.daten, kv_version = excluded.kv_version
      where (u.kv_version is null or u.kv_version <= excluded.kv_version)
        and u.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('verwaltung', p_key, p_version, left(md5(r.ref), 12), sqlstate,
              'compte refusé (message non gardé : donnée personnelle)');
    end;
  end loop;
  -- W2 27.10.2026 : les pièces et leurs types, derrière leur propre interrupteur
  if public.kv_spiegel_an('verwaltung_dokumente') then
    v_dok := public.kvs_verwaltung_dokumente(v_alt, v_neu, p_version, p_key);
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'ohne_mitarbeiter', v_ohne, 'fehler', v_fehler)
         || case when v_dok is null then '{}'::jsonb else jsonb_build_object('dokumente', v_dok) end;
end;
$function$;

-- kvs_verwaltung_paritaet()
CREATE OR REPLACE FUNCTION public.kvs_verwaltung_paritaet()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  with v as (select a.value::jsonb v from public.app_state a
              where a.key = 'state:verwaltung' and public.kv_lesbar(a.value, 'objekt')),
  kv as (select e.key ref, e.value k, public.ma_von_source(e.key) ma,
                coalesce(nullif(e.value ->> 'jahr', '')::int, extract(year from public.server_heute())::int) jahr
           from v, jsonb_each(public.als_objekt(v.v -> 'urlaubKonto')) e where jsonb_typeof(e.value) = 'object')
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a where a.key = 'state:verwaltung' and not public.kv_lesbar(a.value, 'objekt')),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from public.urlaub_konto),
    'ohne_mitarbeiter', (select count(*) from kv where kv.ma is null),
    'fehlt', (select count(*) from kv where kv.ma is not null
               and not exists (select 1 from public.urlaub_konto u where u.mitarbeiter_id = kv.ma and u.jahr = kv.jahr)),
    'abweichend', (select count(*) from kv join public.urlaub_konto u on u.mitarbeiter_id = kv.ma and u.jahr = kv.jahr
                    where u.daten is distinct from kv.k),
    'nicht_gespiegelt', (select jsonb_build_object(
        'maDokumente', jsonb_array_length(public.als_array(v.v -> 'maDokumente')),
        'dokumentTypen', jsonb_array_length(public.als_array(v.v -> 'dokumentTypen')),
        'maFunktionen', (select count(*) from jsonb_object_keys(public.als_objekt(v.v -> 'maFunktionen')))) from v),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler e
                    where e.domaene = 'verwaltung' and e.am > now() - interval '24 hours'))
  || jsonb_build_object('dokumente', public.kvs_verwaltung_dokumente_paritaet())
$function$;

-- push_erreichbarkeit()
CREATE OR REPLACE FUNCTION public.push_erreichbarkeit()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_aus jsonb;
begin
  if auth.uid() is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  if not (public.authorize('plan.select') or public.authorize('plan.write')) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;

  with ma as (
    select m.id, m.source_key, m.name
      from public.mitarbeiter m
     where m.deleted_at is null
       and m.aktiv
       and (m.austritt is null or m.austritt >= public.server_heute())
  ), stand as (
    select ma.source_key, ma.name,
           exists (select 1 from public.profiles p
                    where p.aktiv and p.role = 'mitarbeiter'
                      and (p.mitarbeiter_uuid = ma.id
                           or (nullif(p.mitarbeiter_id, '') is not null and p.mitarbeiter_id = ma.source_key))) as konto,
           exists (select 1 from public.profiles p
                     join public.push_subscriptions s on s.profile_id = p.id and s.abgelehnt_am is null
                    where p.aktiv and p.role = 'mitarbeiter'
                      and (p.mitarbeiter_uuid = ma.id
                           or (nullif(p.mitarbeiter_id, '') is not null and p.mitarbeiter_id = ma.source_key))) as geraet
      from ma
  )
  select jsonb_build_object(
           'aktiv', count(*),
           'verbunden', count(*) filter (where geraet),
           'ohne_geraet', coalesce(jsonb_agg(jsonb_build_object('ma', source_key, 'name', name) order by name)
                                     filter (where konto and not geraet), '[]'::jsonb),
           'ohne_konto', coalesce(jsonb_agg(jsonb_build_object('ma', source_key, 'name', name) order by name)
                                    filter (where not konto), '[]'::jsonb))
    into v_aus
    from stand;
  return v_aus;
end $function$;

-- rechnung_zuordnung_erloes()
CREATE OR REPLACE FUNCTION public.rechnung_zuordnung_erloes()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_zaehlt boolean;
  v_betrag numeric(12,2);
  v_tag    date;
begin
  if tg_op = 'DELETE' then
    if old.verbucht_baustelle_id is not null then
      perform public.agg_kosten_baustelle_delta(old.verbucht_baustelle_id, old.verbucht_tag,
        0, 0, 0, 0, -old.verbucht_erloes);
    end if;
    return old;
  end if;

  if tg_op = 'INSERT' then
    new.verbucht_baustelle_id := null;
    new.verbucht_erloes := null;
    new.verbucht_tag := null;
  end if;

  -- Montant : part imputée (multi-chantiers) sinon le montant de la Rechnung.
  select coalesce(new.betrag_anteil, r.betrag, 0), coalesce(r.datum, public.server_heute())
    into v_betrag, v_tag
    from public.rechnungen r where r.id = new.rechnung_id;

  v_zaehlt := new.bestaetigt_am is not null and new.baustelle_id is not null and coalesce(v_betrag,0) <> 0;

  if tg_op = 'UPDATE' and old.verbucht_baustelle_id is not null
     and (not v_zaehlt
          or old.verbucht_baustelle_id is distinct from new.baustelle_id
          or old.verbucht_erloes is distinct from v_betrag
          or old.verbucht_tag is distinct from v_tag) then
    perform public.agg_kosten_baustelle_delta(old.verbucht_baustelle_id, old.verbucht_tag,
      0, 0, 0, 0, -old.verbucht_erloes);
    new.verbucht_baustelle_id := null;
    new.verbucht_erloes := null;
    new.verbucht_tag := null;
  end if;

  if v_zaehlt and new.verbucht_baustelle_id is null then
    new.verbucht_baustelle_id := new.baustelle_id;
    new.verbucht_erloes := v_betrag;
    new.verbucht_tag := v_tag;
    perform public.agg_kosten_baustelle_delta(new.baustelle_id, v_tag, 0, 0, 0, 0, v_betrag);
  end if;

  return new;
end $function$;

-- team_schulung_zuweisen(text,uuid,text,date,text)
CREATE OR REPLACE FUNCTION public.team_schulung_zuweisen(p_id text, p_profil uuid, p_thema text, p_datum date DEFAULT NULL::date, p_notiz text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  ich uuid := auth.uid();
  alt public.team_schulungen;
  th  text := btrim(coalesce(p_thema, ''));
  nz  text := nullif(btrim(coalesce(p_notiz, '')), '');
begin
  if not public.team_schulung_buero(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_id is null or p_id !~ '^[A-Za-z0-9_.:-]{6,80}$' then raise exception 'Id ungültig' using errcode = '22023'; end if;
  select * into alt from public.team_schulungen s where s.id = p_id;
  if found then
    if alt.von is distinct from ich then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
    return jsonb_build_object('id', p_id, 'neu', false);
  end if;
  if not public.team_postfach_ma(p_profil) then raise exception 'Kein Mitarbeiter' using errcode = '22023'; end if;
  if char_length(th) not between 1 and 200 then raise exception 'Thema fehlt oder ist zu lang' using errcode = '22023'; end if;
  if char_length(coalesce(nz, '')) > 1000 then raise exception 'Notiz zu lang' using errcode = '22023'; end if;
  if p_datum is not null and (p_datum < public.server_heute() - 3650 or p_datum > public.server_heute() + 730) then
    raise exception 'Datum ungültig' using errcode = '22023';
  end if;
  insert into public.team_schulungen (id, profil, thema, datum, notiz, von) values (p_id, p_profil, th, p_datum, nz, ich);
  return jsonb_build_object('id', p_id, 'neu', true);
end $function$;

-- uebernahme_verwaltung()
CREATE OR REPLACE FUNCTION public.uebernahme_verwaltung()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v     jsonb;
  r     record;
  n_frg int := 0; n_fkt int := 0; n_pa int := 0; n_pb int := 0;
  n_uk  int := 0; n_ub int := 0;
begin
  select value::jsonb into v from public.app_state where key = 'state:verwaltung';
  if v is null then return jsonb_build_object('quelle', 'leer'); end if;

  -- 9.1 urlaubFreigaben : { antragId → { … } }
  for r in select key as antrag_ref, value as f from jsonb_each(public.als_objekt(v->'urlaubFreigaben'))
  loop
    insert into public.urlaub_freigaben
      (antrag_ref, mitarbeiter_id, ma_name, von, bis, schichten, status,
       angefordert_am, entschieden_am, grund, source_key)
    values (
      r.antrag_ref,
      public.ma_von_source(r.f->>'maId'),
      r.f->>'maName',
      nullif(r.f->>'von', '')::date,
      nullif(r.f->>'bis', '')::date,
      coalesce(r.f->'schichten', '[]'::jsonb),
      coalesce(nullif(r.f->>'status', ''), 'offen')::public.freigabe_status,
      coalesce(nullif(r.f->>'angefordertAm', '')::timestamptz, now()),
      nullif(r.f->>'entschiedenAm', '')::timestamptz,
      -- La contrainte exige un motif hors « offen » : une décision reprise sans
      -- motif est NOMMÉE comme telle, jamais inventée.
      case when coalesce(r.f->>'status', 'offen') = 'offen' then r.f->>'grund'
           else coalesce(nullif(btrim(coalesce(r.f->>'grund', '')), ''),
                         'Übernahme aus dem Speicher — kein Grund erfasst') end,
      'vw:freigabe:' || r.antrag_ref)
    on conflict (source_key) do nothing;
    n_frg := n_frg + 1;
  end loop;

  -- 9.2 maFunktionen : { maId → [funktion] }  →  une ligne par fonction
  for r in
    select public.ma_von_source(e.key) as ma, f.wert
      from jsonb_each(public.als_objekt(v->'maFunktionen')) e
      cross join lateral jsonb_array_elements_text(
        case when jsonb_typeof(e.value::jsonb) = 'array' then e.value::jsonb else '[]'::jsonb end) as f(wert)
  loop
    continue when r.ma is null;
    insert into public.ma_funktionen (mitarbeiter_id, funktion)
    values (r.ma, r.wert)
    on conflict (mitarbeiter_id, funktion) do nothing;
    n_fkt := n_fkt + 1;
  end loop;

  -- 9.3 psaArtikel
  for r in select a from jsonb_array_elements(public.als_array(v->'psaArtikel')) a
  loop
    insert into public.psa_artikel (name, groesse, bestand, mindest, notiz, source_key)
    values (coalesce(r.a->>'name', '—'), r.a->>'groesse',
            coalesce(nullif(r.a->>'bestand', '')::numeric, 0),
            nullif(r.a->>'mindest', '')::numeric,
            r.a->>'notiz', r.a->>'id')
    on conflict (source_key) do nothing;
    n_pa := n_pa + 1;
  end loop;
  -- la corbeille garde sa date : une pièce à la corbeille n'est pas une pièce vivante
  for r in select a from jsonb_array_elements(public.als_array(v->'psaArtikelPapierkorb')) a
  loop
    insert into public.psa_artikel (name, groesse, bestand, mindest, notiz, source_key,
                                    deleted_at, geloescht_grund)
    values (coalesce(r.a->>'name', '—'), r.a->>'groesse',
            coalesce(nullif(r.a->>'bestand', '')::numeric, 0),
            nullif(r.a->>'mindest', '')::numeric, r.a->>'notiz', r.a->>'id',
            coalesce(nullif(r.a->>'deletedAt', '')::timestamptz, now()), r.a->>'grund')
    on conflict (source_key) do nothing;
  end loop;

  -- 9.4 psaBestellungen
  for r in select b from jsonb_array_elements(public.als_array(v->'psaBestellungen')) b
  loop
    insert into public.psa_bestellungen
      (artikel_id, artikel_name, menge, betrag, lieferant, bestellt_am, status,
       geliefert_am, notiz, source_key)
    values (
      (select p.id from public.psa_artikel p where p.source_key = r.b->>'artikelId'),
      r.b->>'artikelName',
      coalesce(nullif(r.b->>'menge', '')::numeric, 1),
      nullif(r.b->>'betrag', '')::numeric,
      r.b->>'lieferant',
      nullif(r.b->>'bestelltAm', '')::date,
      coalesce(nullif(r.b->>'status', ''), 'offen')::public.psa_bestell_status,
      case when r.b->>'status' = 'geliefert'
           then coalesce(nullif(r.b->>'geliefertAm', '')::timestamptz, now()) end,
      r.b->>'notiz', r.b->>'id')
    on conflict (source_key) do nothing;
    n_pb := n_pb + 1;
  end loop;

  -- 9.5 urlaubKonto : le compte, puis SES JOURS.
  --     `genommen` reste dans `verbraucht` (l'écran ne bouge pas), et les jours
  --     de `gebuchteAntraege.tageListe` deviennent des lignes. Un jour porté
  --     deux fois par deux Anträge ne fait qu'UNE ligne : c'est exactement le
  --     double décompte que `neueUrlaubstage` évitait à la main.
  for r in select key as ma_ref, value as k from jsonb_each(public.als_objekt(v->'urlaubKonto'))
  loop
    declare v_ma uuid := public.ma_von_source(r.ma_ref);
            v_jahr int := coalesce(nullif(r.k->>'jahr', '')::int, extract(year from public.server_heute())::int);
    begin
      continue when v_ma is null;
      insert into public.urlaub_konto
        (mitarbeiter_id, jahr, anspruch, uebertrag, verbraucht,
         basis_anspruch, basis_genommen, basis_uebertrag, source_key)
      values (v_ma, v_jahr,
              coalesce(nullif(r.k->>'anspruch', '')::numeric, 0),
              coalesce(nullif(r.k->>'uebertrag', '')::numeric, 0),
              coalesce(nullif(r.k->>'genommen', '')::numeric, 0),
              nullif(r.k->'basis'->>'anspruch', '')::numeric,
              nullif(r.k->'basis'->>'genommen', '')::numeric,
              nullif(r.k->'basis'->>'uebertrag', '')::numeric,
              'vw:urlaubkonto:' || r.ma_ref || ':' || v_jahr)
      on conflict (mitarbeiter_id, jahr) do nothing;
      n_uk := n_uk + 1;

      insert into public.urlaub_buchungen (mitarbeiter_id, tag, antrag_ref, source_key)
      select v_ma, t.tag::date, g.key,
             'vw:urlaubtag:' || r.ma_ref || ':' || t.tag
        from jsonb_each(public.als_objekt(r.k->'gebuchteAntraege')) g
        cross join lateral jsonb_array_elements_text(
          case when jsonb_typeof(g.value::jsonb ->'tageListe') = 'array' then g.value::jsonb ->'tageListe' else '[]'::jsonb end) as t(tag)
       where t.tag ~ '^\d{4}-\d{2}-\d{2}$'
      on conflict (mitarbeiter_id, tag) do nothing;
      get diagnostics n_ub = row_count;
    end;
  end loop;

  return jsonb_build_object('freigaben', n_frg, 'funktionen', n_fkt,
    'psa_artikel', n_pa, 'psa_bestellungen', n_pb,
    'urlaub_konten', n_uk, 'urlaub_tage', n_ub);
end $function$;
