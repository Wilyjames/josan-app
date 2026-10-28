-- =============================================================================
-- Umbenannt 28.10.2026 (Zug 3.5, Koordination) : vorher 20261029180000 — mitverschoben, damit sie weiter NACH 180500 (vorher 130400) läuft, dessen Funktionen sie erneuert.
-- r35 (27.10.2026) — DER MITARBEITER SIEHT NUR SICH SELBST, plus das Nötigste,
-- um mit SEINER Schicht zu arbeiten (Koordinations-Entscheid E1–E9, 27.10).
-- =============================================================================
-- BEFUND (Staging, Konto p-rolle-mitarbeiter ; Referenz p-vt2609-m06, gleiche
-- Zahlen : bestehendes Verhalten). Fremde MA-Namen je Antwort : app:stammdaten
-- (eigen_lesen) 165, plan:week:* 38, state:antraege 20, state:msgs 19,
-- state:material 19, state:anwesen 14, state:ln 3, state:fuhrpark 3, state:psaq 1.
--  · plan:week:*, msgs, material, anwesen, ln, psaq, fahrgemeinschaften : KEINE
--    Zeile in app_state_lesematrix → app_state_lesbar endet auf « else true »,
--    der MA liest sie GANZ ;
--  · antraege, stammdaten : Projektion über app_state_eigen_lesen, aber die
--    Spec nimmt nur FELDER weg — die Einträge der anderen bleiben, mit Namen ;
--  · fuhrpark : fremde Fahrzeuge « voll » ohne mitarbeiterId — mitarbeiterName
--    (der Fahrer) rutschte durch.
--
-- DER GRIFF (nur die MA-Sitzung, app_state_ma_sitzung ; Dispo und viewAsMa
-- unverändert) :
--  ① app_state_eigen_spec bekommt eine Teil-Spec « ma » (wie « dispo » in
--    20261029180500) : { "projektor": <art> } — eine benannte Projektion auf
--    die eigenen Zeilen (app_state_ma_projektion). Präfix-Zeilen (« plan:week:* »)
--    gelten für die ganze Familie (app_state_eigen_spec_von).
--  ② app_state_lesbar : eine Zeile der Spec mit « ma » → « verbergen » ⇒ für die
--    MA-Sitzung false ; der Client liest dann die Projektion (kvEigen.js,
--    kv_tabellen_lesen « eigen »). chat:konv:<id> : lesbar nur bei Beteiligung.
--  ③ SCHREIBEN über die Projektion verliert nichts : app_state_eigen_schreiben
--    rechnet bei einer « projektor »-Spec den Unterschied zwischen dem, was der
--    MA GESEHEN hat (die Projektion des Server-Werts) und dem, was er schickt,
--    und trägt NUR diesen Unterschied in den vollen Wert ein
--    (app_state_ma_einblenden) ; trg_15 urteilt danach wie bisher.
--
-- AUSNAHMEN (freigegeben 27.10) :
--  E1 plan:week   eigene Schichten ; Kollegen derselben Schicht (Block+Tag) :
--                 funktion, gemeldet/abgerechnet, auto, maId, zweitfunktion ;
--                 der eigene Kasten (Adresse, Material, Uhrzeit, Hinweise).
--                 Andere Blöcke und Tage : leer (Positionen bleiben).
--  E2 antraege    eigene ; Sakra : Abwesenheit seines Teams am selben Block und
--                 Tag, nur « abwesend » mit von/bis/status (ohne Typ, ohne Grund).
--  E3 msgs        der eigene Faden ; chat:konv:* nur bei Beteiligung.
--  E4 material    eigene Bewegungen ; fremde ohne Person (artikelId, typ, menge,
--                 einheitNr, baustelle, ts, geplantFuer ; Verbrauch analog).
--  E5 anwesen     eigener Eintrag ; Sakra : Team am selben Block+Tag (st, grund).
--  E6 ln          der Kasten der eigenen Schicht, mit « wer ».
--  E7 psaq        die eigene Schicht.
--  E8 stammdaten  andere nur {id, name} ; tel und funktionen für Kollegen der
--                 eigenen Schichten der nahen Wochen (−6 bis +8 Wochen).
--  E9 fahrgem.    eigene Fahrten mit Fahrer und Mitfahrern, ohne Gründe anderer ;
--                 offene Fahrten anderer nur Ziel, Zeit, freie Plätze.
--  fuhrpark       fremde Fahrzeuge : Weißliste der Fahrzeugfelder.
--
-- ROLLBACK (sofort, ohne Deploy) :
--   update public.app_state_eigen_spec set spec = spec - 'ma';
--   delete from public.app_state_eigen_spec where spec = '{}'::jsonb;
--   (die Funktionen bleiben harmlos ; app_state_lesbar fällt ohne « ma » zurück)
-- Bank : src/__tests__/w4/r35-ma-nur-eigene-zeilen-pglite.test.js.
-- =============================================================================

-- ------------------------------------------------------------
-- 0) HILFEN
-- ------------------------------------------------------------
create or replace function public.app_state_ma_json(p text)
returns jsonb
language plpgsql
immutable
as $$
begin
  return case when p is null then null else p::jsonb end;
exception when others then return null;
end;
$$;

-- slug (src/lib/format.js:307) : Kleinbuchstaben, ohne Akzente, [^a-z0-9]+ → « - ».
create or replace function public.app_state_ma_slug(p text)
returns text
language sql
immutable
as $$
  select btrim(regexp_replace(translate(lower(regexp_replace(btrim(coalesce(p, '')), '\s+', ' ', 'g')),
           'àáâãäåçèéêëìíîïñòóôõöùúûüýÿ', 'aaaaaaceeeeiiiinooooouuuuyy'), '[^a-z0-9]+', '-', 'g'), '-');
$$;

-- isSakraFn (src/lib/lohn.js:904) : Code 150 oder 175, oder ein alter Name dafür.
create or replace function public.app_state_ma_ist_sakra(p_fn text)
returns boolean
language sql
immutable
as $$
  select case when upper(btrim(coalesce(p_fn, ''))) ~ '^\d{3}(\D|$)'
              then substring(upper(btrim(p_fn)) from '^(\d{3})') in ('150', '175')
              else regexp_replace(upper(btrim(coalesce(p_fn, ''))), '\s+', ' ', 'g')
                     in ('SA', 'SAKRA', 'SA W', 'SAW', 'SA-UV', 'SAUV', 'SAKRA WEICHE') end;
$$;

-- Die Zellen einer gepackten Woche (packWeek, src/lib/woche.js:437) : je Block,
-- Person, Tag die EFFEKTIVE Person (abgerechnet vor gemeldet, wie
-- app_state_ma_zelle_eigen).
create or replace function public.app_state_ma_woche_zellen(p_w jsonb)
returns table (bi int, d int, pi int, name text, maid text, funktion text, zweit text)
language sql
immutable
as $$
  select (b.nr - 1)::int, (c.nr - 1)::int, (p.nr - 1)::int,
         case when btrim(coalesce(c.z ->> 2, '')) <> '' then c.z ->> 2 else c.z ->> 1 end,
         case when btrim(coalesce(c.z ->> 2, '')) <> '' then nullif(btrim(coalesce(c.z ->> 5, '')), '')
              else nullif(btrim(coalesce(c.z ->> 4, '')), '') end,
         c.z ->> 0, c.z ->> 6
    from jsonb_array_elements(case when jsonb_typeof(p_w -> 'blocks') = 'array' then p_w -> 'blocks' else '[]'::jsonb end)
         with ordinality b(blk, nr)
   cross join lateral jsonb_array_elements(case when jsonb_typeof(b.blk -> 'p') = 'array' then b.blk -> 'p' else '[]'::jsonb end)
         with ordinality p(pers, nr)
   cross join lateral jsonb_array_elements(case when jsonb_typeof(p.pers) = 'array' then p.pers else '[]'::jsonb end)
         with ordinality c(z, nr)
   where jsonb_typeof(c.z) = 'array'
     and btrim(coalesce(case when btrim(coalesce(c.z ->> 2, '')) <> '' then c.z ->> 2 else c.z ->> 1 end, '')) <> '';
$$;

-- Die Zellen der Wochen p_tags (Präfix « demo: » wie der Schlüssel), mit
-- « eigen » (ich) — die Grundlage aller Ausnahmen « derselbe Block und Tag ».
-- plpgsql (et non sql) : un rejeu partiel sans 20261027035900 (bancs ROUGE) crée
-- la fonction sans que app_state_ma_namensschluessel existe déjà.
create or replace function public.app_state_ma_wochen_zellen(p_praefix text, p_tags text[], p_id text, p_name text)
returns table (tag text, montag date, bi int, d int, pi int, name text, maid text, funktion text, zweit text, eigen boolean)
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
#variable_conflict use_column
begin
  return query
  select w.t, w.montag, z.bi, z.d, z.pi, z.name, z.maid, z.funktion, z.zweit,
         ((p_id is not null and z.maid = p_id)
          or (p_name is not null and public.app_state_ma_namensschluessel(z.name) = p_name))
    from (select t, j,
                 (case when (j ->> 'monday') ~ '^\d{4}-\d{2}-\d{2}T'
                       then ((j ->> 'monday')::timestamptz at time zone 'Europe/Berlin')::date end) as montag
            from (select t, public.app_state_ma_json(s.value) as j
                    from unnest(coalesce(p_tags, '{}'::text[])) t
                    join public.app_state s on s.key = coalesce(p_praefix, '') || 'plan:week:' || t) x) w
   cross join lateral public.app_state_ma_woche_zellen(w.j) z;
end;
$$;

-- Die nahen Wochen (−6 bis +8 Wochen um heute), ohne jede Woche ganz zu parsen.
create or replace function public.app_state_ma_nahe_wochen(p_praefix text)
returns text[]
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select coalesce(array_agg(substr(s.key, length(coalesce(p_praefix, '') || 'plan:week:') + 1)), '{}')
    from public.app_state s
   where s.key like coalesce(p_praefix, '') || 'plan:week:%'
     and (case when substring(s.value from '"monday"\s*:\s*"(\d{4}-\d{2}-\d{2})') is null then false
               else substring(s.value from '"monday"\s*:\s*"(\d{4}-\d{2}-\d{2})')::date
                    between current_date - 43 and current_date + 57 end);
$$;

-- Ein Objekt auf eine Weißliste von Feldern.
create or replace function public.app_state_ma_nur(p_e jsonb, p_felder text[])
returns jsonb
language sql
immutable
as $$
  select case when jsonb_typeof(p_e) = 'object'
              then coalesce((select jsonb_object_agg(k, v) from jsonb_each(p_e) x(k, v) where k = any (p_felder)), '{}'::jsonb)
              else p_e end;
$$;

create or replace function public.app_state_ma_ich(p_e jsonb, p_idfelder text[], p_namefelder text[], p_id text, p_name text)
returns boolean
language plpgsql
immutable
as $$
begin
  return jsonb_typeof(p_e) = 'object' and (
       (p_id is not null and exists (select 1 from unnest(coalesce(p_idfelder, '{}'::text[])) f
                                      where btrim(coalesce(p_e ->> f, '')) = p_id))
    or (p_name is not null and exists (select 1 from unnest(coalesce(p_namefelder, '{}'::text[])) f
                                        where public.app_state_ma_namensschluessel(p_e ->> f) = p_name)));
end;
$$;

-- ------------------------------------------------------------
-- 1) DIE PROJEKTIONEN, je Art
-- ------------------------------------------------------------
-- E1 — eine Planwoche : eigene Tage je Block ; sonst leer, Positionen bleiben
-- (trg_15/app_state_ma_plan_woche gleicht Material nach Position ab).
create or replace function public.app_state_ma_plan_sicht(p_w jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
immutable
as $$
declare
  v_b      jsonb;
  v_bi     int;
  v_tage   int[];
  v_blocks jsonb := '[]'::jsonb;
  v_einzel jsonb;
begin
  if jsonb_typeof(p_w) is distinct from 'object' or jsonb_typeof(p_w -> 'blocks') is distinct from 'array' then
    return p_w;
  end if;
  for v_b, v_bi in select x.b, (x.nr - 1)::int from jsonb_array_elements(p_w -> 'blocks') with ordinality x(b, nr) loop
    v_einzel := jsonb_build_object('blocks', jsonb_build_array(v_b));
    select coalesce(array_agg(distinct z.d), '{}') into v_tage
      from public.app_state_ma_woche_zellen(v_einzel) z
     where (p_id is not null and z.maid = p_id)
        or (p_name is not null and public.app_state_ma_namensschluessel(z.name) = p_name);
    if cardinality(v_tage) = 0 then
      v_blocks := v_blocks || jsonb_build_array(jsonb_build_object(
        'a', '', 'rn', '', 't', '["","","","","","",""]'::jsonb, 'd', '[]'::jsonb, 'p', '[]'::jsonb, 'm', '[]'::jsonb));
      continue;
    end if;
    v_blocks := v_blocks || jsonb_build_array(v_b || jsonb_build_object(
      't', (select coalesce(jsonb_agg(case when (y.n - 1)::int = any (v_tage) then y.x else '""'::jsonb end order by y.n), '[]'::jsonb)
              from jsonb_array_elements(case when jsonb_typeof(v_b -> 't') = 'array' then v_b -> 't' else '[]'::jsonb end)
                   with ordinality y(x, n)),
      'd', (select coalesce(jsonb_agg(case when (y.n - 1)::int = any (v_tage) then y.x else 'null'::jsonb end order by y.n), '[]'::jsonb)
              from jsonb_array_elements(case when jsonb_typeof(v_b -> 'd') = 'array' then v_b -> 'd' else '[]'::jsonb end)
                   with ordinality y(x, n)),
      -- Kollegen derselben Schicht : funktion, gemeldet, abgerechnet, auto, maId,
      -- abMaId, zweitfunktion (Index 0–6) ; die Lettre-Surcharge (7) nicht.
      'p', (select coalesce(jsonb_agg(
                     (select coalesce(jsonb_agg(case when (w.n - 1)::int = any (v_tage) and jsonb_typeof(w.c) = 'array'
                                                     then (select coalesce(jsonb_agg(q.e order by q.i), '[]'::jsonb)
                                                             from jsonb_array_elements(w.c) with ordinality q(e, i) where q.i <= 7)
                                                     else 'null'::jsonb end order by w.n), '[]'::jsonb)
                        from jsonb_array_elements(case when jsonb_typeof(v.r) = 'array' then v.r else '[]'::jsonb end)
                             with ordinality w(c, n))
                     order by v.n), '[]'::jsonb)
              from jsonb_array_elements(case when jsonb_typeof(v_b -> 'p') = 'array' then v_b -> 'p' else '[]'::jsonb end)
                   with ordinality v(r, n))));
  end loop;
  return p_w || jsonb_build_object('blocks', v_blocks);
end;
$$;

-- E5 / E7 — Karten « <tag>_<bi>_<d>_<pi> » (anwesen, psaq).
create or replace function public.app_state_ma_schicht_karte(p_praefix text, p_wert jsonb, p_id text, p_name text, p_sakra_felder text[])
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_tags text[];
begin
  if jsonb_typeof(p_wert) is distinct from 'object' then return p_wert; end if;
  v_tags := array(select distinct substring(k from '^(.*)_\d+_\d+_\d+$') from jsonb_object_keys(p_wert) k
                   where k ~ '^.*_\d+_\d+_\d+$');
  return coalesce((
    with z as (select * from public.app_state_ma_wochen_zellen(p_praefix, v_tags, p_id, p_name)),
         eintrag as (
           select e.k, e.v,
                  substring(e.k from '^(.*)_\d+_\d+_\d+$') as tag,
                  substring(e.k from '_(\d+)_\d+_\d+$')::int as bi,
                  substring(e.k from '_(\d+)_\d+$')::int as d,
                  substring(e.k from '_(\d+)$')::int as pi
             from jsonb_each(p_wert) e(k, v) where e.k ~ '^.*_\d+_\d+_\d+$')
    select jsonb_object_agg(x.k, x.v)
      from (select e.k,
                   case when exists (select 1 from z where z.eigen and z.tag = e.tag and z.bi = e.bi and z.d = e.d and z.pi = e.pi)
                        then e.v
                        when p_sakra_felder is not null
                             and exists (select 1 from z where z.eigen and z.tag = e.tag and z.bi = e.bi and z.d = e.d
                                                         and (public.app_state_ma_ist_sakra(z.funktion) or public.app_state_ma_ist_sakra(z.zweit)))
                        then public.app_state_ma_nur(e.v, p_sakra_felder)
                   end as v
              from eintrag e) x
     where x.v is not null), '{}'::jsonb);
end;
$$;

-- E6 — state:ln, « <tag>|<bi>|<d> » : der Kasten der eigenen Schicht.
create or replace function public.app_state_ma_ln_sicht(p_praefix text, p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_tags text[];
begin
  if jsonb_typeof(p_wert) is distinct from 'object' then return p_wert; end if;
  v_tags := array(select distinct split_part(k, '|', 1) from jsonb_object_keys(p_wert) k where k ~ '^[^|]+\|\d+\|\d+$');
  return coalesce((
    with z as (select * from public.app_state_ma_wochen_zellen(p_praefix, v_tags, p_id, p_name) where eigen)
    select jsonb_object_agg(e.k, e.v)
      from jsonb_each(p_wert) e(k, v)
     where e.k ~ '^[^|]+\|\d+\|\d+$'
       and exists (select 1 from z where z.tag = split_part(e.k, '|', 1)
                                     and z.bi = split_part(e.k, '|', 2)::int and z.d = split_part(e.k, '|', 3)::int)), '{}'::jsonb);
end;
$$;

-- E2 — state:antraege (Liste) : eigene ; Sakra : sein Team am selben Block und
-- Tag, nur « abwesend » mit von/bis/status.
create or replace function public.app_state_ma_antraege_sicht(p_praefix text, p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
begin
  if jsonb_typeof(p_wert) is distinct from 'array' then return p_wert; end if;
  return coalesce((
    with z as (select * from public.app_state_ma_wochen_zellen(p_praefix, public.app_state_ma_nahe_wochen(p_praefix), p_id, p_name)),
         sakra as (select tag, montag, bi, d from z
                    where eigen and montag is not null
                      and (public.app_state_ma_ist_sakra(funktion) or public.app_state_ma_ist_sakra(zweit))),
         team as (select z.name, z.maid, s.montag + s.d as datum
                    from z join sakra s on s.tag = z.tag and s.bi = z.bi and s.d = z.d where not z.eigen)
    select jsonb_agg(x.v order by x.n)
      from (select a.n,
                   case when (p_id is not null and btrim(coalesce(a.e ->> 'maId', '')) = p_id)
                          or (btrim(coalesce(a.e ->> 'maId', '')) = '' and p_name is not null
                              and public.app_state_ma_namensschluessel(a.e ->> 'name') = p_name)
                        then a.e
                        when exists (select 1 from team t
                                      where ((t.maid is not null and t.maid = btrim(coalesce(a.e ->> 'maId', '')))
                                             or public.app_state_ma_namensschluessel(t.name) = public.app_state_ma_namensschluessel(a.e ->> 'name'))
                                        and (a.e ->> 'von') ~ '^\d{4}-\d{2}-\d{2}'
                                        and t.datum between left(a.e ->> 'von', 10)::date
                                                        and (case when (a.e ->> 'bis') ~ '^\d{4}-\d{2}-\d{2}'
                                                                  then left(a.e ->> 'bis', 10) else left(a.e ->> 'von', 10) end)::date)
                        then public.app_state_ma_nur(a.e, array['id', 'name', 'maId', 'von', 'bis', 'status'])
                             || jsonb_build_object('typ', 'abwesend')
                   end as v
              from jsonb_array_elements(p_wert) with ordinality a(e, n)
             where jsonb_typeof(a.e) = 'object') x
     where x.v is not null), '[]'::jsonb);
end;
$$;

-- E8 — app:stammdaten : andere nur {id, name} ; tel und funktionen für die
-- Kollegen der eigenen Schichten der nahen Wochen. Die eigene Fiche ganz
-- (die « ohne »-Regeln der Basis-Spec — PIN, dispoPin, rollen — laufen danach).
create or replace function public.app_state_ma_stammdaten_sicht(p_praefix text, p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
begin
  if jsonb_typeof(p_wert) is distinct from 'object' or jsonb_typeof(p_wert -> 'mitarbeiter') is distinct from 'array' then
    return p_wert;
  end if;
  return p_wert || jsonb_build_object('mitarbeiter', coalesce((
    with z as (select * from public.app_state_ma_wochen_zellen(p_praefix, public.app_state_ma_nahe_wochen(p_praefix), p_id, p_name)),
         kollegen as (select k.name, k.maid from z k
                       where not k.eigen and exists (select 1 from z m where m.eigen and m.tag = k.tag and m.bi = k.bi and m.d = k.d))
    select jsonb_agg(case
             when jsonb_typeof(m.e) <> 'object' then null
             when (p_id is not null and btrim(coalesce(m.e ->> 'id', '')) = p_id)
               or (p_name is not null and public.app_state_ma_namensschluessel(m.e ->> 'name') = p_name)
             then m.e
             when exists (select 1 from kollegen k
                           where (k.maid is not null and k.maid = btrim(coalesce(m.e ->> 'id', '')))
                              or public.app_state_ma_namensschluessel(k.name) = public.app_state_ma_namensschluessel(m.e ->> 'name'))
             then public.app_state_ma_nur(m.e, array['id', 'name', 'tel', 'funktionen'])
             else public.app_state_ma_nur(m.e, array['id', 'name']) end order by m.n)
      from jsonb_array_elements(p_wert -> 'mitarbeiter') with ordinality m(e, n)), '[]'::jsonb));
end;
$$;

-- E4 — state:material.
create or replace function public.app_state_ma_material_sicht(p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
immutable
as $$
declare
  v jsonb := p_wert;
begin
  if jsonb_typeof(p_wert) is distinct from 'object' then return p_wert; end if;
  if jsonb_typeof(v -> 'bewegungen') = 'array' then
    v := v || jsonb_build_object('bewegungen', coalesce((select jsonb_agg(case
           when public.app_state_ma_ich(b.e, array['empfaengerId'], array['empfaenger', 'wer'], p_id, p_name) then b.e
           else public.app_state_ma_nur(b.e, array['id', 'artikelId', 'typ', 'menge', 'einheitNr', 'baustelle', 'ts', 'geplantFuer']) end
         order by b.n) from jsonb_array_elements(v -> 'bewegungen') with ordinality b(e, n)), '[]'::jsonb));
  end if;
  if jsonb_typeof(v -> 'verbrauch') = 'array' then
    v := v || jsonb_build_object('verbrauch', coalesce((select jsonb_agg(case
           when public.app_state_ma_ich(b.e, null, array['akteur'], p_id, p_name) then b.e
           else public.app_state_ma_nur(b.e, array['id', 'artikelId', 'name', 'menge', 'einheit', 'einheitNr', 'ts', 'storniert', 'quelle'])
                || case when jsonb_typeof(b.e -> 'schicht') = 'object'
                        then jsonb_build_object('schicht', public.app_state_ma_nur(b.e -> 'schicht', array['sid', 'baustelle', 'tag']))
                        else '{}'::jsonb end end
         order by b.n) from jsonb_array_elements(v -> 'verbrauch') with ordinality b(e, n)), '[]'::jsonb));
  end if;
  if jsonb_typeof(v -> 'rueckgaben') = 'array' then
    v := v || jsonb_build_object('rueckgaben', coalesce((select jsonb_agg(b.e order by b.n)
           from jsonb_array_elements(v -> 'rueckgaben') with ordinality b(e, n)
          where public.app_state_ma_ich(b.e, array['maId'], array['maName'], p_id, p_name)), '[]'::jsonb));
  end if;
  if jsonb_typeof(v -> 'nichtErhalten') = 'array' then
    v := v || jsonb_build_object('nichtErhalten', coalesce((select jsonb_agg(b.e order by b.n)
           from jsonb_array_elements(v -> 'nichtErhalten') with ordinality b(e, n)
          where public.app_state_ma_ich(b.e, null, array['gemeldetVon', 'person'], p_id, p_name)), '[]'::jsonb));
  end if;
  if jsonb_typeof(v -> 'audit') = 'array' then
    v := v || jsonb_build_object('audit', coalesce((select jsonb_agg(b.e order by b.n)
           from jsonb_array_elements(v -> 'audit') with ordinality b(e, n)
          where public.app_state_ma_ich(b.e, array['maId'], array['wer'], p_id, p_name)), '[]'::jsonb));
  end if;
  return v - 'vorschlagEntscheidungen';
end;
$$;

-- E9 — state:fahrgemeinschaften.
create or replace function public.app_state_ma_fahrgem_sicht(p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
immutable
as $$
begin
  if jsonb_typeof(p_wert) is distinct from 'object' or jsonb_typeof(p_wert -> 'fahrgemeinschaften') is distinct from 'array' then
    return case when jsonb_typeof(p_wert) = 'object' then jsonb_build_object('fahrgemeinschaften', '[]'::jsonb) else p_wert end;
  end if;
  return jsonb_build_object('fahrgemeinschaften', coalesce((select jsonb_agg(case
           when jsonb_typeof(f.e) <> 'object' then f.e
           when public.app_state_ma_ich(f.e -> 'fahrer', array['maId'], array['name'], p_id, p_name)
             or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(f.e -> 'mitfahrer') = 'array'
                                                                then f.e -> 'mitfahrer' else '[]'::jsonb end) m
                         where public.app_state_ma_ich(m, array['maId'], array['name'], p_id, p_name))
           then f.e
                || (select coalesce(jsonb_object_agg(feld, (select coalesce(jsonb_object_agg(k, case
                           when k = coalesce(p_id, '#') or public.app_state_ma_namensschluessel(k) = p_name then v
                           when jsonb_typeof(v) = 'object' then v - 'grund' else v end), '{}'::jsonb)
                         from jsonb_each(f.e -> feld) y(k, v))), '{}'::jsonb)
                      from unnest(array['absagen', 'empfangZurueckgezogen']) feld
                     where jsonb_typeof(f.e -> feld) = 'object')
           else public.app_state_ma_nur(f.e, array['id', 'datum', 'baustelle', 'zielOrt', 'abfahrtZeit', 'uhrzeit', 'status', 'plaetze'])
                || jsonb_build_object('freiePlaetze', greatest(0,
                     coalesce(case when (f.e ->> 'plaetze') ~ '^\d+(\.\d+)?$' then (f.e ->> 'plaetze')::numeric end, 0)
                     - coalesce(case when jsonb_typeof(f.e -> 'mitfahrer') = 'array' then jsonb_array_length(f.e -> 'mitfahrer') end, 0)))
         end order by f.n) from jsonb_array_elements(p_wert -> 'fahrgemeinschaften') with ordinality f(e, n)), '[]'::jsonb));
end;
$$;

-- Der Verteiler : die Projektion einer Art für das angemeldete MA-Konto.
create or replace function public.app_state_ma_projektion(p_art text, p_key text, p_wert jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_akte record;
  v_pf   text := case when p_key like 'demo:%' then 'demo:' else '' end;
begin
  select a.ma_id, a.ma_name into v_akte from public.app_state_ma_akte() a;
  return case p_art
    when 'plan_woche'  then public.app_state_ma_plan_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'msgs'        then case when jsonb_typeof(p_wert) = 'array'
                                 then coalesce((select jsonb_agg(m.e order by m.n) from jsonb_array_elements(p_wert) with ordinality m(e, n)
                                                 where public.app_state_ma_ich(m.e, array['maId'], null, v_akte.ma_id, v_akte.ma_name)), '[]'::jsonb)
                                 else p_wert end
    when 'anwesen'     then public.app_state_ma_schicht_karte(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name, array['st', 'grund'])
    when 'psaq'        then public.app_state_ma_schicht_karte(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name, null)
    when 'ln'          then public.app_state_ma_ln_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'antraege'    then public.app_state_ma_antraege_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'stammdaten'  then public.app_state_ma_stammdaten_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'material'    then public.app_state_ma_material_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'fahrgem'     then public.app_state_ma_fahrgem_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    else null end;
end;
$$;

-- E3 — chat:konv:<id> : beteiligt ? eine eigene Nachricht im Faden (vonId) ;
-- s_<woche>_b<bi>_t<d> (Schicht-Gruppe : ich auf diesem Block-Tag) ;
-- d_<schicht>_<a>__<b> (privat : mein Slug) ; a_<abteilung>_<person> (mein
-- Slug oder meine id). Alles andere : nein.
create or replace function public.app_state_ma_konv_beteiligt(p_praefix text, p_konv text)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_akte record;
  v_slug text;
  m      text[];
begin
  select a.ma_id, a.ma_name into v_akte from public.app_state_ma_akte() a;
  v_slug := nullif(public.app_state_ma_slug(v_akte.ma_name), '');
  -- Wer im Faden geschrieben hat, ist beteiligt (jede Form der id).
  if v_akte.ma_id is not null and exists (
       select 1 from public.app_state s
        cross join lateral jsonb_array_elements(case when jsonb_typeof(public.app_state_ma_json(s.value) -> 'messages') = 'array'
                                                     then public.app_state_ma_json(s.value) -> 'messages' else '[]'::jsonb end) n
        where s.key = coalesce(p_praefix, '') || 'chat:konv:' || p_konv
          and btrim(coalesce(n ->> 'vonId', '')) = v_akte.ma_id) then
    return true;
  end if;
  m := regexp_match(p_konv, '^d_.*_([a-z0-9-]+)__([a-z0-9-]+)$');
  if m is not null then return v_slug is not null and v_slug in (m[1], m[2]); end if;
  m := regexp_match(p_konv, '^s_(.+)_b(\d+)_t(\d+)$');
  if m is not null then
    return exists (select 1
      from public.app_state s
     where s.key like coalesce(p_praefix, '') || 'plan:week:%'
       and public.app_state_ma_slug(substr(s.key, length(coalesce(p_praefix, '') || 'plan:week:') + 1)) = m[1]
       and exists (select 1 from public.app_state_ma_woche_zellen(public.app_state_ma_json(s.value)) z
                    where z.bi = m[2]::int and z.d = m[3]::int
                      and ((v_akte.ma_id is not null and z.maid = v_akte.ma_id)
                           or (v_akte.ma_name is not null and public.app_state_ma_namensschluessel(z.name) = v_akte.ma_name))));
  end if;
  m := regexp_match(p_konv, '^a_.*_([a-z0-9-]+)$');
  if m is not null then
    return (v_slug is not null and m[1] = v_slug)
        or (v_akte.ma_id is not null and m[1] = public.app_state_ma_slug(v_akte.ma_id));
  end if;
  return false;
end;
$$;

-- ------------------------------------------------------------
-- 2) DER UNTERSCHIED : nur, was der MA geändert hat, in den vollen Wert
-- ------------------------------------------------------------
--  p_voll  : der Wert in der Datenbank ; p_sicht : was der MA davon sah ;
--  p_neu   : was er schickt. Unverändert gesehen → der volle Wert bleibt
--  (verborgene Felder, verborgene Einträge, ersetzte Werte). Objekte : je
--  Schlüssel ; Listen von Objekten mit id : je id (verborgene bleiben an ihrem
--  Platz, neue kommen ans Ende) ; gleich lange Listen : je Position ; sonst
--  gilt p_neu und trg_15 urteilt.
create or replace function public.app_state_ma_einblenden(p_voll jsonb, p_sicht jsonb, p_neu jsonb)
returns jsonb
language plpgsql
immutable
as $$
declare
  k     text;
  e     jsonb;
  aus   jsonb;
  ids   boolean;
  i     int;
begin
  if p_sicht is not distinct from p_neu then return p_voll; end if;
  if p_voll is null or p_sicht is null or p_neu is null then return p_neu; end if;
  if jsonb_typeof(p_voll) = 'object' and jsonb_typeof(p_sicht) = 'object' and jsonb_typeof(p_neu) = 'object' then
    aus := p_voll;
    for k in select jsonb_object_keys(p_sicht) loop
      if not (p_neu ? k) then aus := aus - k; end if;
    end loop;
    for k, e in select x.key, x.value from jsonb_each(p_neu) x loop
      if p_sicht ? k then
        aus := aus || jsonb_build_object(k, public.app_state_ma_einblenden(p_voll -> k, p_sicht -> k, e));
      else
        aus := aus || jsonb_build_object(k, e);
      end if;
    end loop;
    return aus;
  end if;
  if jsonb_typeof(p_voll) = 'array' and jsonb_typeof(p_sicht) = 'array' and jsonb_typeof(p_neu) = 'array' then
    ids := not exists (select 1 from jsonb_array_elements(p_sicht || p_neu) x
                        where jsonb_typeof(x) <> 'object' or coalesce(x ->> 'id', '') = '')
           and (select count(*) = count(distinct x ->> 'id') from jsonb_array_elements(p_sicht) x)
           and (select count(*) = count(distinct x ->> 'id') from jsonb_array_elements(p_neu) x)
           and jsonb_array_length(p_sicht || p_neu) > 0;
    if ids then
      aus := '[]'::jsonb;
      for e in select x from jsonb_array_elements(p_voll) with ordinality t(x, n) order by n loop
        if jsonb_typeof(e) = 'object' and coalesce(e ->> 'id', '') <> ''
           and exists (select 1 from jsonb_array_elements(p_sicht) s where s ->> 'id' = e ->> 'id') then
          if exists (select 1 from jsonb_array_elements(p_neu) s where s ->> 'id' = e ->> 'id') then
            aus := aus || jsonb_build_array(public.app_state_ma_einblenden(e,
                     (select s from jsonb_array_elements(p_sicht) s where s ->> 'id' = e ->> 'id' limit 1),
                     (select s from jsonb_array_elements(p_neu) s where s ->> 'id' = e ->> 'id' limit 1)));
          end if;   -- gesehen und nicht mehr geschickt : entfernt (trg_15 urteilt)
        elsif jsonb_typeof(e) = 'object' and coalesce(e ->> 'id', '') <> ''
              and exists (select 1 from jsonb_array_elements(p_neu) s where s ->> 'id' = e ->> 'id') then
          -- ein verborgener Eintrag, den der MA mit derselben id schickt : sein Wert (trg_15 urteilt)
          aus := aus || jsonb_build_array((select s from jsonb_array_elements(p_neu) s where s ->> 'id' = e ->> 'id' limit 1));
        else
          aus := aus || jsonb_build_array(e);
        end if;
      end loop;
      for e in select x from jsonb_array_elements(p_neu) with ordinality t(x, n) order by n loop
        if not exists (select 1 from jsonb_array_elements(p_voll) s where jsonb_typeof(s) = 'object' and s ->> 'id' = e ->> 'id') then
          aus := aus || jsonb_build_array(e);
        end if;
      end loop;
      return aus;
    end if;
    if jsonb_array_length(p_voll) = jsonb_array_length(p_sicht) and jsonb_array_length(p_sicht) = jsonb_array_length(p_neu) then
      aus := '[]'::jsonb;
      for i in 0 .. jsonb_array_length(p_voll) - 1 loop
        aus := aus || jsonb_build_array(public.app_state_ma_einblenden(p_voll -> i, p_sicht -> i, p_neu -> i));
      end loop;
      return aus;
    end if;
  end if;
  return p_neu;
end;
$$;

-- ------------------------------------------------------------
-- 3) SPEC : Präfix-Zeilen, die Teil-Spec « ma »
-- ------------------------------------------------------------
create or replace function public.app_state_eigen_spec_von(p_gk text)
returns jsonb
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select s.spec from public.app_state_eigen_spec s
   where s.grundschluessel = p_gk
      or (right(s.grundschluessel, 1) = '*'
          and left(p_gk, length(s.grundschluessel) - 1) = left(s.grundschluessel, length(s.grundschluessel) - 1))
   order by (s.grundschluessel = p_gk) desc, length(s.grundschluessel) desc
   limit 1;
$$;

-- r35 : MA-Sitzung → « ma » ; Dispo-Sitzung → « dispo » (180500) ; sonst die Basis.
create or replace function public.app_state_eigen_spec_fuer(p_spec jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
begin
  if p_spec is null then return null; end if;
  if public.app_state_ma_sitzung() then
    return case when p_spec ? 'ma' then p_spec -> 'ma' else p_spec - 'dispo' end;
  end if;
  return case when p_spec ? 'dispo' then p_spec -> 'dispo' else p_spec - 'dispo' - 'ma' end;
end;
$$;

-- Die MA-Sitzung liest diesen Schlüssel nicht ganz (Spec « ma » mit « verbergen »),
-- und chat:konv:<id> nur bei Beteiligung.
create or replace function public.app_state_ma_verborgen(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_gk   text := public.app_state_grundschluessel(p_key);
  v_spec jsonb;
begin
  if v_gk like 'chat:konv:%' then
    return public.app_state_ma_sitzung()
       and exists (select 1 from public.app_state a where a.key = p_key)
       and not public.app_state_ma_konv_beteiligt(case when p_key like 'demo:%' then 'demo:' else '' end,
                                                  substr(v_gk, length('chat:konv:') + 1));
  end if;
  if not (v_gk like 'plan:week:%' or v_gk in ('state:msgs', 'state:material', 'state:anwesen', 'state:ln',
                                               'state:psaq', 'state:fahrgemeinschaften')) then
    return false;
  end if;
  v_spec := public.app_state_eigen_spec_von(v_gk);
  -- Eine Zeile, die es noch nicht gibt, verbirgt nichts : der MA legt die
  -- Schlüssel an wie bisher (die INSERT-Policy prüft app_state_lesbar ; trg_15
  -- urteilt über den Inhalt).
  return v_spec is not null and coalesce((v_spec -> 'ma' ->> 'verbergen')::boolean, false)
     and public.app_state_ma_sitzung()
     and exists (select 1 from public.app_state a where a.key = p_key);
end;
$$;

-- ------------------------------------------------------------
-- 4) LESEN
-- ------------------------------------------------------------
create or replace function public.app_state_lesbar(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select case when public.app_state_grundschluessel(p_key) = 'state:lohnsaetze'
                   then public.authorize('lohnsatz.select') and public.app_state_lohn_enger(p_key)
              when public.app_state_grundschluessel(p_key) = 'state:lohnkosten'
                   then public.authorize('lohn.select') or public.authorize('personalkosten.select')
              when public.app_state_ist_lohn(p_key)
                   then public.authorize('lohn.select') and public.app_state_lohn_enger(p_key)
              when public.app_state_ist_personal(p_key) then public.authorize('personal.select')
              -- r35 : die MA-Sitzung liest ihre Projektion (app_state_eigen_lesen).
              when public.app_state_ma_verborgen(p_key) then false
              when public.app_state_lese_urteil(p_key) is not null
                   then public.app_state_lese_urteil(p_key)
              else true end;
$$;
comment on function public.app_state_lesbar(text) is
  'Qui LIT quelle cle du KV app_state. L''ordre EST la regle. state:lohnsaetze : lohnsatz.select. state:lohnkosten : lohn.select ou personalkosten.select. Toute autre cle de paie : lohn.select. state:personalakte : personal.select. '
  'BUGS-947 T2 (16.10.2026) : ensuite app_state_lesematrix (lignes armees), repli final true. '
  'W4 27.10.2026 : une ligne armee de la matrice RESSERRE aussi state:lohnsaetze et les cles de paie (lohn.saetze_lesen pour les taux). '
  'r35 27.10.2026 : la session Mitarbeiter ne lit pas en entier les cles a part « ma » (verbergen) ni un chat:konv ou elle n''est pas ; elle lit sa projection.';

create or replace function public.app_state_hat_eigen(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select public.app_state_eigen_spec_von(public.app_state_grundschluessel(p_key)) is not null;
$$;

create or replace function public.app_state_eigen_lesen(p_key text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_spec jsonb;
  v_row  record;
  v_wert jsonb;
  v_teil jsonb;
  v_aus  jsonb;
begin
  if auth.uid() is null then return null; end if;
  v_spec := public.app_state_eigen_spec_von(public.app_state_grundschluessel(p_key));   -- r35 : Präfix-Zeilen
  if v_spec is null then return null; end if;
  v_spec := public.app_state_eigen_spec_fuer(v_spec);   -- r35 : la part Dispo / MA
  if v_spec is null or v_spec = '{}'::jsonb then return null; end if;
  if v_spec ? 'lesen_mit' and not public.app_state_lese_recht(v_spec ->> 'lesen_mit') then return null; end if;
  select a.value, a.version into v_row from public.app_state a where a.key = p_key;
  if not found or v_row.value is null then return null; end if;
  begin v_wert := v_row.value::jsonb; exception when others then return null; end;
  v_teil := case when v_spec ? 'projektor'
                      then public.app_state_ma_projektion(v_spec ->> 'projektor', p_key, v_wert)
                 when v_spec ? 'teile'
                      and not (v_spec ? 'ganz_mit' and public.app_state_lese_recht(v_spec ->> 'ganz_mit'))
                 then public.app_state_eigen_projektion(v_spec, v_wert, public.app_state_eigene_ids(), public.app_state_eigener_name())
                 else v_wert end;
  v_aus := public.app_state_eigen_ohne(v_spec || jsonb_build_object('_schluessel', p_key), v_teil, null, true);
  return jsonb_build_object('value', v_aus::text, 'version', v_row.version)
      -- r35 : « Quelle fehlt » — une part Dispo vide d'une clé qui a des données.
      || case when v_spec ? 'quelle_pflicht' and public.app_state_wert_leer(v_aus) and not public.app_state_wert_leer(v_wert)
              then jsonb_build_object('quelle_fehlt', true) else '{}'::jsonb end;
end;
$$;

-- ------------------------------------------------------------
-- 5) SCHREIBEN : la part « projektor » se fond par différence (2).
-- ------------------------------------------------------------
-- Les portes r32 (20261028020400 / 020700), appelées seulement si elles
-- existent : un rejeu partiel sans r32 (bancs ROUGE) garde le comportement
-- d'avant r32, et le code de r35 ne dépend pas de leur présence.
create or replace function public.app_state_ma_r32_oeffnet(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v boolean;
begin
  if to_regprocedure('public.app_state_feld_oeffnet(text)') is null then return false; end if;
  execute 'select public.app_state_feld_oeffnet($1)' into v using p_key;
  return coalesce(v, false);
end;
$$;

create or replace function public.app_state_ma_r32_feld(p_key text, p_voll jsonb, p_aus jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_halt text[];
  v_proj jsonb;
  v_an   boolean;
begin
  if to_regprocedure('public.app_state_feld_projizieren(jsonb, jsonb, jsonb, text[])') is null
     or to_regprocedure('public.app_state_feld_scharf(text)') is null
     or to_regprocedure('public.app_state_feld_halt(text)') is null then
    return p_aus;
  end if;
  execute 'select public.app_state_feld_scharf($1)' into v_an using p_key;
  if not coalesce(v_an, false) or public.app_state_ma_sitzung() then return p_aus; end if;
  execute 'select public.app_state_feld_halt($1)' into v_halt using public.app_state_grundschluessel(p_key);
  if coalesce(cardinality(v_halt), 0) = 0 or 'ganz' = any (v_halt) then return p_aus; end if;
  execute 'select public.app_state_feld_projizieren((select f.form from public.app_state_feldprojektion f
                                                      where f.grundschluessel = public.app_state_grundschluessel($1)), $2, $3, $4)'
     into v_proj using p_key, p_voll, p_aus, v_halt;
  return case when v_proj is distinct from p_voll then v_proj else p_aus end;
end;
$$;

create or replace function public.app_state_eigen_schreiben(p_key text, p_wert text, p_version bigint)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_spec  jsonb;
  v_row   record;
  v_voll  jsonb;
  v_neu   jsonb;
  v_ids   text[] := public.app_state_eigene_ids();
  v_name  text := public.app_state_eigener_name();
  v_aus   jsonb;
  v_teile boolean;
  v_sicht jsonb;
begin
  if auth.uid() is null then
    raise exception 'app_state_eigen_schreiben : pas de session' using errcode = '42501';
  end if;
  v_spec := public.app_state_eigen_spec_von(public.app_state_grundschluessel(p_key));
  -- r35 : la part de la session (MA : « ma » ; Dispo : la base, comme avant —
  -- l'écriture Dispo ne passe jamais par la part « dispo », cf. 180500).
  if v_spec is not null and public.app_state_ma_sitzung() and v_spec ? 'ma' then
    v_spec := v_spec -> 'ma';
  elsif v_spec is not null then
    v_spec := v_spec - 'ma';
  end if;
  if v_spec is null or v_spec = '{}'::jsonb
     or (v_spec ? 'lesen_mit' and not public.app_state_lese_recht(v_spec ->> 'lesen_mit')) then
    raise exception 'app_state_eigen_schreiben : % n''a pas de part' , p_key using errcode = '42501';
  end if;
  begin v_neu := p_wert::jsonb; exception when others then
    raise exception 'app_state_eigen_schreiben : valeur illisible' using errcode = '22023';
  end;
  -- r35 : PROJEKTOR — ce que le MA a vu, ce qu'il envoie, la différence dans le
  -- vrai. trg_15 juge ensuite la valeur entière comme un upsert du MA.
  if v_spec ? 'projektor' then
    select a.value, a.version into v_row from public.app_state a where a.key = p_key for update;
    if not found then
      insert into public.app_state (key, value, version, updated_at) values (p_key, v_neu::text, 1, now());
      return jsonb_build_object('version', 1);
    end if;
    if p_version is not null and v_row.version is distinct from p_version then
      raise exception 'Kollision: %', p_key using errcode = 'PT409';
    end if;
    begin v_voll := v_row.value::jsonb; exception when others then
      raise exception 'app_state_eigen_schreiben : % illisible au serveur', p_key using errcode = '22023';
    end;
    v_sicht := public.app_state_eigen_ohne(v_spec || jsonb_build_object('_schluessel', p_key),
                 public.app_state_ma_projektion(v_spec ->> 'projektor', p_key, v_voll), null, true);
    v_aus := public.app_state_ma_einblenden(v_voll, v_sicht, v_neu);
    if v_aus is not distinct from v_voll then
      return jsonb_build_object('version', v_row.version, 'unveraendert', true);
    end if;
    update public.app_state set value = v_aus::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()
     where key = p_key;
    return jsonb_build_object('version', coalesce(v_row.version, 0) + 1);
  end if;
  -- 27.10.2026 — « ganz_mit » : qui le porte écrit la clé entière (moins « ohne »),
  -- jugé par la matrice d'écriture comme une clé sans « teile ».
  v_teile := v_spec ? 'teile' and not (v_spec ? 'ganz_mit' and public.app_state_lese_recht(v_spec ->> 'ganz_mit'));
  if not v_teile
     and ((not (v_spec ? 'ganz_mit') and coalesce(v_spec ->> 'schreiben', 'nein') <> 'ganz')
          -- R3.2 (020700) : comme app_state_schreibbar (020400), la part d'un groupe `oeffnet`
          or not (coalesce(public.app_state_matrix_urteil(p_key), true)
                  or public.app_state_ma_r32_oeffnet(p_key))) then
    raise exception 'app_state_eigen_schreiben : % ne s''ecrit pas ainsi', p_key using errcode = '42501';
  end if;
  select a.value, a.version into v_row from public.app_state a where a.key = p_key for update;
  if not found then
    v_neu := public.app_state_eigen_ohne(v_spec || jsonb_build_object('_schluessel', p_key), v_neu, null, false);
    v_aus := case when v_teile then public.app_state_eigen_mischen(v_spec, '{}', v_neu, v_ids, v_name) else v_neu end;
    insert into public.app_state (key, value, version, updated_at) values (p_key, v_aus::text, 1, now());
    return jsonb_build_object('version', 1);
  end if;
  if p_version is not null and v_row.version is distinct from p_version then
    raise exception 'Kollision: %', p_key using errcode = 'PT409';
  end if;
  begin v_voll := v_row.value::jsonb; exception when others then
    raise exception 'app_state_eigen_schreiben : % illisible au serveur', p_key using errcode = '22023';
  end;
  v_neu := public.app_state_eigen_ohne(v_spec || jsonb_build_object('_schluessel', p_key), v_neu, v_voll, false);
  v_aus := case when v_teile then public.app_state_eigen_mischen(v_spec, v_voll, v_neu, v_ids, v_name) else v_neu end;
  -- R3.2 (020700) : la valeur arrive projetée par champ, comme l'upsert REST que
  -- trg_17 projette dès sa phase INSERT — sans quoi une garde qui passe avant
  -- trg_17 (app_state_schreibrechte_garde_trg) juge ce que la session ne tient
  -- pas. Rien hors de la part : trg_17 juge ensuite (et refuse le geste vide).
  v_aus := public.app_state_ma_r32_feld(p_key, v_voll, v_aus);
  if v_aus is not distinct from v_voll then
    return jsonb_build_object('version', v_row.version, 'unveraendert', true);
  end if;
  update public.app_state set value = v_aus::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()
   where key = p_key;
  return jsonb_build_object('version', coalesce(v_row.version, 0) + 1);
end;
$$;

-- ------------------------------------------------------------
-- 6) DIE ZEILEN (rejouable : on conflict, und « ma » wird gesetzt, nicht gemischt)
-- ------------------------------------------------------------
insert into public.app_state_eigen_spec (grundschluessel, spec, notiz) values
  ('plan:week:*', '{"ma": {"projektor": "plan_woche", "verbergen": true}}',
   'r35 27.10.2026 (E1) : MA — eigene Schichten, Kollegen derselben Schicht, der eigene Kasten ; andere Blöcke/Tage leer.'),
  ('state:msgs', '{"ma": {"projektor": "msgs", "verbergen": true}}',
   'r35 27.10.2026 (E3) : MA — nur der eigene Faden (maId).'),
  ('state:material', '{"ma": {"projektor": "material", "verbergen": true}}',
   'r35 27.10.2026 (E4) : MA — eigene Bewegungen ; fremde ohne Person.'),
  ('state:anwesen', '{"ma": {"projektor": "anwesen", "verbergen": true}}',
   'r35 27.10.2026 (E5) : MA — eigener Eintrag ; Sakra : Team am selben Block und Tag (st, grund).'),
  ('state:ln', '{"ma": {"projektor": "ln", "verbergen": true}}',
   'r35 27.10.2026 (E6) : MA — der Kasten der eigenen Schicht, mit wer.'),
  ('state:psaq', '{"ma": {"projektor": "psaq", "verbergen": true}}',
   'r35 27.10.2026 (E7) : MA — die eigene Schicht.'),
  ('state:fahrgemeinschaften', '{"ma": {"projektor": "fahrgem", "verbergen": true}}',
   'r35 27.10.2026 (E9) : MA — eigene Fahrten ohne Gründe anderer ; offene Fahrten nur Ziel, Zeit, freie Plätze.')
on conflict (grundschluessel) do update
  set spec = (public.app_state_eigen_spec.spec - 'ma') || excluded.spec, notiz = excluded.notiz;

insert into public.tabellen_klassen (tabelle, klasse, begruendung)
values ('app_state_eigen_spec', 'referenz',
  'W4 27.10.2026 : la carte « ma part » des cles partagees, semee par la migration. Reference de la maison : se garde.')
on conflict (tabelle) do nothing;

-- E2 / E8 : la part MA à côté de la base (la base sert aussi les profils Dispo).
update public.app_state_eigen_spec
   set spec = spec - 'ma' || jsonb_build_object('ma', jsonb_build_object('projektor', 'antraege'))
 where grundschluessel = 'state:antraege';
update public.app_state_eigen_spec
   set spec = spec - 'ma' || jsonb_build_object('ma', (spec - 'ma' - 'dispo') || '{"projektor": "stammdaten"}'::jsonb)
 where grundschluessel = 'app:stammdaten';

-- fuhrpark : fremde Fahrzeuge — Weißliste der Fahrzeugfelder (kein Fahrer, keine Notiz).
update public.app_state_eigen_spec
   set spec = jsonb_set(spec, '{teile}', (
         select jsonb_agg(case when t ->> 'feld' = 'fahrzeuge'
                               then (t - 'fremd_ohne') || jsonb_build_object('fremd', 'felder', 'fremd_felder',
                                      '["id", "kennzeichen", "name", "typ", "verbrauch", "tuevBis", "status", "adac", "adacNummer", "adacBis", "sitze", "deletedAt", "createdAt"]'::jsonb)
                               else t end order by n)
           from jsonb_array_elements(spec -> 'teile') with ordinality x(t, n)))
 where grundschluessel = 'state:fuhrpark';

-- ------------------------------------------------------------
-- 7) RECHTE : keine Client-Tür außer den bestehenden
-- ------------------------------------------------------------
revoke all on function public.app_state_ma_json(text) from public, anon;
revoke all on function public.app_state_ma_wochen_zellen(text, text[], text, text) from public, anon, authenticated;
revoke all on function public.app_state_ma_nahe_wochen(text) from public, anon, authenticated;
revoke all on function public.app_state_ma_schicht_karte(text, jsonb, text, text, text[]) from public, anon, authenticated;
revoke all on function public.app_state_ma_ln_sicht(text, jsonb, text, text) from public, anon, authenticated;
revoke all on function public.app_state_ma_antraege_sicht(text, jsonb, text, text) from public, anon, authenticated;
revoke all on function public.app_state_ma_stammdaten_sicht(text, jsonb, text, text) from public, anon, authenticated;
revoke all on function public.app_state_ma_projektion(text, text, jsonb) from public, anon, authenticated;
revoke all on function public.app_state_ma_konv_beteiligt(text, text) from public, anon, authenticated;
revoke all on function public.app_state_eigen_spec_von(text) from public, anon, authenticated;
grant execute on function public.app_state_eigen_lesen(text) to authenticated, service_role;
grant execute on function public.app_state_eigen_schreiben(text, text, bigint) to authenticated, service_role;
grant execute on function public.app_state_hat_eigen(text) to authenticated, service_role;
revoke all on function public.app_state_ma_verborgen(text) from public, anon, authenticated;
revoke all on function public.app_state_ma_r32_oeffnet(text) from public, anon, authenticated;
revoke all on function public.app_state_ma_r32_feld(text, jsonb, jsonb) from public, anon, authenticated;
revoke all on function public.app_state_ma_einblenden(jsonb, jsonb, jsonb) from public, anon;
revoke all on function public.app_state_ma_plan_sicht(jsonb, text, text) from public, anon;
revoke all on function public.app_state_ma_material_sicht(jsonb, text, text) from public, anon;
revoke all on function public.app_state_ma_fahrgem_sicht(jsonb, text, text) from public, anon;
revoke all on function public.app_state_ma_ich(jsonb, text[], text[], text, text) from public, anon;
revoke all on function public.app_state_ma_nur(jsonb, text[]) from public, anon;
revoke all on function public.app_state_ma_slug(text) from public, anon;
revoke all on function public.app_state_ma_ist_sakra(text) from public, anon;
revoke all on function public.app_state_ma_woche_zellen(jsonb) from public, anon;
