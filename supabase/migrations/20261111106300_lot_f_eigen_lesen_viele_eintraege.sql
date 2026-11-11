-- =============================================================================
-- LOT F 11.11.2026 « Lesen schnell » ③ — DIE PART (app_state_eigen_lesen) EINES
-- WERTES, DER KLEIN IN OCTETS, ABER REICH AN EINTRÄGEN IST, NIMMT DEN SCHNELLEN
-- WEG VON LOT C. Hinter dem Schalter read_from["eigen_lesen_viele"], Standard AUS.
-- =============================================================================
-- BEFUND (Bank lot-f-lesen-1111, Welt von Lot C + 300 Fiches, track_functions) :
--  Lot C (20261103172000) rechnet « ohne » und Projektion als EINE Abfrage — aber
--  nur ab 16 kB (app_state_eigen_lesen_schwelle) : darunter « der Weg von vorher,
--  dort billiger als Planen ». Das stimmt für wenige Einträge. Die Part des
--  Mitarbeiters von app:stammdaten (alle Fiches, auf Name und Kennung gekürzt :
--  unter 16 kB, aber Hunderte Einträge) geht so weiter durch app_state_pfad_ohne,
--  Eintrag für Eintrag und Pfad für Pfad : 3 336 Aufrufe, 138 ms von 303 ms der
--  ganzen Startlesung (33 Schlüssel) ; app:stammdaten allein 127 ms statt 53 ms.
--  (lib/maStartLesung.js nennt genau diese Lesung : 57014 beim Start des MA.)
--
-- WAS :
--  ① app_state_eigen_lesen_viele(wert) : Schalter EIN und der Wert — oder eines
--    seiner Glieder der ersten Ebene — trägt mehr als 64 Einträge (Liste oder
--    Objekt). Schalter AUS : immer false.
--  ② app_state_eigen_lesen_pfade und app_state_eigen_lesen_projektion : der
--    Körper von 20261103172000 WORT FÜR WORT, eine Bedingung geändert : « klein »
--    (der Weg von vorher) gilt nur noch, wenn ① false ist. Beide Wege geben
--    dasselbe Ergebnis (Bänke lot-c : alle Rollen × alle Schlüssel und Zufall,
--    mit josan.lotc_schwelle = 0 — der schnelle Weg auch für kleine Werte).
--
-- RECHTE : nichts geändert (Signaturen, STABLE, search_path, kein Recht für
--  Clients — wie 20261103172000). Kein Ergebnis ändert sich, in keiner Stellung.
-- NICHT GEÄNDERT : app_state_eigen_lesen, app_state_eigen_lesen_schwelle,
--  app_state_pfad_ohne, app_state_eigen_projektion (Schreibweg), jede Policy.
-- SPERRE : keine (create or replace). Keine Daten geschrieben oder gelöscht.
-- REJOUABLE : create or replace ; revoke idempotent.
-- ROLLBACK : sofort : update public.app_config set value = value - 'eigen_lesen_viele' where key = 'read_from';
--   ganz : app_state_eigen_lesen_pfade und app_state_eigen_lesen_projektion aus
--   20261103172000_lotc_eigen_lesen_schnell.sql neu einspielen (create or replace), dann
--   drop function if exists public.app_state_eigen_lesen_viele(jsonb);
-- Bank : src/__tests__/lot-f-lesen-1111/eigen-viele-eintraege-pglite.test.js
-- Runbook : docs/schalter/eigen-lesen-viele.md
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.app_state_eigen_lesen_viele(p_wert jsonb)
returns boolean
language sql
stable
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'eigen_lesen_viele' from public.app_config c where c.key = 'read_from'), '') = 'ein'
     and case jsonb_typeof(p_wert)
           when 'array' then jsonb_array_length(p_wert) > 64
           when 'object' then (select count(*) from jsonb_object_keys(p_wert)) > 64
                or exists (select 1 from jsonb_each(p_wert) e
                            where case jsonb_typeof(e.value)
                                    when 'array' then jsonb_array_length(e.value) > 64
                                    when 'object' then (select count(*) from jsonb_object_keys(e.value)) > 64
                                    else false end)
           else false end
$$;
revoke all on function public.app_state_eigen_lesen_viele(jsonb) from public, anon, authenticated;

-- ② ---------------------------------------------------------------------------
create or replace function public.app_state_eigen_lesen_pfade(p_neu jsonb, p_pfade jsonb, p_ids text[], p_regel jsonb)
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  -- = für pf in p_pfade : neu := app_state_pfad_ohne(neu, null, pf, ids, regel), einer nach dem
  -- anderen — als EINE Abfrage : alle Pfade in einem Gang, wenn mergebar ; sonst je Pfad eine
  -- Stufe (lateral, offset 0 : jede Stufe genau einmal gerechnet).
  pf  jsonb;
  q   text := 'from (select $1 as v0) s0';
  i   int := 0;
  v   jsonb := p_neu;
begin
  if p_neu is null or coalesce(jsonb_array_length(p_pfade), 0) = 0 then return p_neu; end if;
  -- klein (Standard : unter 16 kB) : der Weg von vorher ist dort billiger als Planen ; Ergebnis dasselbe
  -- LOT F 11.11.2026 : « klein » zählt nicht mehr, wenn der Wert VIELE Einträge trägt (Schalter eigen_lesen_viele)
  if (pg_column_size(p_neu) < public.app_state_eigen_lesen_schwelle() and not public.app_state_eigen_lesen_viele(p_neu))
     or not coalesce((p_regel ->> 'lesen')::boolean, false)
     or exists (select 1 from jsonb_array_elements(p_pfade) x
                 where jsonb_typeof(x) <> 'array'
                    or exists (select 1 from jsonb_array_elements(x) y where jsonb_typeof(y) <> 'string')) then
    -- klein, oder unerwartete Form : der Weg von vorher, Pfad für Pfad
    for pf in select x from jsonb_array_elements(p_pfade) x loop
      v := public.app_state_pfad_ohne(v, null, array(select jsonb_array_elements_text(pf)), p_ids, p_regel);
    end loop;
    return v;
  end if;
  if public.app_state_eigen_lesen_mergebar(p_pfade, p_regel) then
    q := q || format(', lateral (select %s as v1 offset 0) s1', public.app_state_eigen_lesen_sql(p_pfade, 's0.v0', p_regel, 1));
    i := 1;
  else
    for pf in select x from jsonb_array_elements(p_pfade) x loop
      i := i + 1;
      q := q || format(', lateral (select %1$s as v%2$s offset 0) s%2$s',
                       public.app_state_eigen_lesen_sql(jsonb_build_array(pf), format('s%1$s.v%1$s', i - 1), p_regel, 1), i);
    end loop;
  end if;
  execute format('select s%1$s.v%1$s ', i) || q into v using p_neu, coalesce(p_ids, '{}'::text[]), p_regel;
  return v;
end;
$$;
revoke all on function public.app_state_eigen_lesen_pfade(jsonb, jsonb, text[], jsonb) from public, anon, authenticated;

create or replace function public.app_state_eigen_lesen_projektion(p_spec jsonb, p_wert jsonb, p_ids text[], p_name text)
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  t jsonb;
  f text;
  v jsonb;
  liste jsonb;
  eigene jsonb;
  aus jsonb := '{}';
  verweise jsonb := '{}';
  einfach boolean;
  fremd text;
  fremd_ohne text[];
  fremd_felder jsonb;
begin
  -- = app_state_eigen_projektion : dieselben Teile in derselben Reihenfolge (die « verweise » eines
  -- Teils gelten für die folgenden), je Teil EINE Abfrage statt einer Schleife mit « liste || … »
  -- (jede Runde eine Kopie). app_state_eigen_ist je Eintrag genau einmal (offset 0) ;
  -- app_state_eigen_zeigen ausgeschrieben, wenn der Teil keine seiner Sonderregeln trägt
  -- (eigen_felder, unter_eigen, nur_eigene_in, fremd_nur_ohne), sonst aufgerufen.
  if jsonb_typeof(p_wert) <> 'object' then return '{}'; end if;
  -- klein (Standard : unter 16 kB) : die Schleife von vorher ist dort billiger als Planen ; Ergebnis dasselbe
  -- LOT F 11.11.2026 : « klein » zählt nicht mehr, wenn der Wert VIELE Einträge trägt (Schalter eigen_lesen_viele)
  if pg_column_size(p_wert) < public.app_state_eigen_lesen_schwelle() and not public.app_state_eigen_lesen_viele(p_wert) then
    return public.app_state_eigen_projektion(p_spec, p_wert, p_ids, p_name);
  end if;
  for t in select jsonb_array_elements(p_spec -> 'teile') loop
    f := t ->> 'feld';
    v := p_wert -> f;
    if v is null then continue; end if;
    einfach := not (t ?| array['eigen_felder', 'unter_eigen', 'nur_eigene_in', 'fremd_nur_ohne']);
    fremd := coalesce(t ->> 'fremd', 'nein');
    fremd_ohne := array(select jsonb_array_elements_text(t -> 'fremd_ohne'));
    fremd_felder := t -> 'fremd_felder';
    case coalesce(t ->> 'form', 'liste')
      when 'wert' then
        aus := aus || jsonb_build_object(f, v);
      when 'liste' then
        if jsonb_typeof(v) <> 'array' then continue; end if;
        select coalesce(jsonb_agg(y.z order by y.n) filter (where y.z is not null), '[]'::jsonb),
               -- vorher : eigene || to_jsonb(id) — eine eigene ohne id machte die Liste NULL
               case when bool_or(y.mein and y.eid is null) then null
                    else coalesce(jsonb_agg(to_jsonb(y.eid) order by y.n) filter (where y.mein), '[]'::jsonb) end
          into liste, eigene
          from (select m.n, m.mein,
                       case when m.mein then public.app_state_eigen_id(m.e, t -> 'id') end as eid,
                       case when not einfach then public.app_state_eigen_zeigen(m.e, t, m.mein, p_ids)
                            when m.mein then m.e
                            when jsonb_typeof(m.e) <> 'object' then case when fremd <> 'nein' then m.e end
                            when fremd = 'voll' then m.e - fremd_ohne
                            when fremd = 'felder' then coalesce((select jsonb_object_agg(ff.feld, m.e -> ff.feld)
                                                                   from jsonb_array_elements_text(fremd_felder) ff(feld) where m.e ? ff.feld), '{}'::jsonb)
                       end as z
                  from (select x.e, x.n, public.app_state_eigen_ist(x.e, t -> 'eigen', p_ids, p_name, verweise) as mein
                          from jsonb_array_elements(v) with ordinality x(e, n) offset 0) m
                offset 0) y;
        verweise := verweise || jsonb_build_object(coalesce(t ->> 'teil', f), eigene);
        aus := aus || jsonb_build_object(f, liste);
      when 'objekt' then
        if jsonb_typeof(v) <> 'object' then continue; end if;
        select coalesce(jsonb_object_agg(y.k, y.z) filter (where y.z is not null), '{}'::jsonb),
               coalesce(jsonb_agg(to_jsonb(y.k) order by y.n) filter (where y.mein), '[]'::jsonb)
          into liste, eigene
          from (select m.k, m.n, m.mein,
                       case when not einfach then public.app_state_eigen_zeigen(m.e, t, m.mein, p_ids)
                            when m.mein then m.e
                            when jsonb_typeof(m.e) <> 'object' then case when fremd <> 'nein' then m.e end
                            when fremd = 'voll' then m.e - fremd_ohne
                            when fremd = 'felder' then coalesce((select jsonb_object_agg(ff.feld, m.e -> ff.feld)
                                                                   from jsonb_array_elements_text(fremd_felder) ff(feld) where m.e ? ff.feld), '{}'::jsonb)
                       end as z
                  from (select x.k, x.e, x.n, public.app_state_eigen_ist(x.e, t -> 'eigen', p_ids, p_name, verweise, x.k) as mein
                          from jsonb_each(v) with ordinality x(k, e, n) offset 0) m
                offset 0) y;
        verweise := verweise || jsonb_build_object(coalesce(t ->> 'teil', f), eigene);
        aus := aus || jsonb_build_object(f, liste);
      else null;
    end case;
  end loop;
  return aus;
end;
$$;
revoke all on function public.app_state_eigen_lesen_projektion(jsonb, jsonb, text[], text) from public, anon, authenticated;
