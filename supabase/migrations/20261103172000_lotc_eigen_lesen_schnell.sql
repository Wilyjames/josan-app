-- =============================================================================
-- LOT C · 03.11.2026 — DIE PART (« eigen ») SCHNELL GELESEN : DIESELBE PART,
-- OHNE QUADRATISCHES ZUSAMMENFÜGEN.
-- =============================================================================
-- BEFUND (Prod, 03.11., nur lesend — Transaktion READ ONLY + ROLLBACK, unter
-- der Rolle authenticated, je Schlüssel das Minimum von 3 Läufen, alles im
-- Cache) :
--  · app_state_eigen_lesen : state:zeitbefunde 135–142 ms für jede Rolle ohne
--    lohn.betraege_lesen (5,5 ms mit), state:verwaltung 304–314 ms für JEDE
--    Dispo-Rolle (MA 55 ms), app:stammdaten 57–79 ms (EL, Lohn, Fuhrpark, MA).
--  · Die Ursache steht nicht im Umwandeln des Textes (verwaltung, 210 kB :
--    5 ms) : sie steht im Zusammenfügen. app_state_pfad_ohne baut jede Liste
--    und jedes Objekt Eintrag für Eintrag neu (« aus := aus || … » : jede
--    Runde kopiert alles Bisherige → quadratisch) und steigt in JEDEN Eintrag
--    hinab, auch in die, die den Pfad gar nicht tragen ; allein
--    ["maDokumente","*","notiz"] (571 Einträge) kostet 268 ms und ändert
--    nichts. app_state_eigen_projektion ebenso (« liste := liste || … »).
--    app_state_verwaltung_medizinisch liest und wandelt state:verwaltung ein
--    ZWEITES Mal (12 ms), obwohl die Part denselben Wert schon hält.
--  Prod = Staging = Repo für alle hier berührten Funktionen
--  (md5(prosrc), 03.11., lesend verglichen).
--
-- WAS (Signaturen, Rechte, Volatilität, Schnappschuss und PARTS unverändert) :
--  ① app_state_eigen_lesen_trifft(e, pfad) : kann der Pfad an e überhaupt
--    etwas ändern ? (konservativ : im Zweifel ja). ①b app_state_eigen_lesen_schwelle :
--    unter 16 kB (GUC josan.lotc_schwelle für die Bänke) rechnen ② und ④ den Weg von
--    vorher — dasselbe Ergebnis, dort billiger als das Planen der Abfrage.
--  ② die « ohne »-Pfade einer Regel als EINE Abfrage : app_state_eigen_lesen_sql
--    schreibt den SQL-Ausdruck von « für pf in pfade : x := app_state_pfad_ohne(x,
--    null, pf, ids, regel) » im LESE-Fall (p_alt = null, regel.lesen = true),
--    Zweig für Zweig — Blatt « k=wert » / « !liste » / entfernen als case, je
--    « * » / « *fremd » eine Unterabfrage über die Einträge (mein, wenn wie
--    vorher, Einträge ohne den Pfad unberührt), je Schlüssel ein Ersetzen. Der
--    Text entsteht nur aus der Spec (Literale zitiert), nie aus Daten.
--    app_state_eigen_lesen_mergebar : mehrere Pfade in EINEM Gang nur, wenn das
--    dasselbe ist (entfernende Blätter vertauschen mit allem ; verschiedene
--    Schlüssel = getrennte Teilbäume ; « alle » einer Art, und kein Pfad berührt
--    ein Feld, das mein / wenn prüfen) — sonst eine Stufe je Pfad, in Reihenfolge.
--    app_state_eigen_lesen_pfade führt das aus (unerwartete Form, oder nicht
--    lesend : wörtlich app_state_pfad_ohne, Pfad für Pfad).
--  ③ app_state_eigen_lesen_ohne(spec, wert, roh) : app_state_eigen_ohne(spec,
--    wert, null, true), Regel für Regel, die Pfade über ② ; « verwaltung_medizinisch »
--    aus dem schon gewandelten Rohwert (roh = derselbe Schlüssel, derselbe
--    Schnappschuss : STABLE), nicht ein zweites Mal aus app_state.
--  ④ app_state_eigen_lesen_projektion : app_state_eigen_projektion als
--    Mengen-Abfrage je Teil (jsonb_agg / jsonb_object_agg ; app_state_eigen_ist
--    je Eintrag einmal ; app_state_eigen_zeigen ausgeschrieben, wenn der Teil
--    keine Sonderregel trägt ; die « verweise » weiterhin Teil für Teil ; eine
--    eigene ohne id macht die Liste NULL wie vorher).
--  ⑤ app_state_eigen_lesen : derselbe Körper, ruft ③ und ④ statt
--    app_state_eigen_ohne / app_state_eigen_projektion.
--
-- NICHT GEÄNDERT : app_state_pfad_ohne, app_state_eigen_ohne,
--  app_state_eigen_projektion (Schreibweg, Auslöser trg_17 …), Policies,
--  Tabellen, Auslöser, role_permissions, GRANTs bestehender Funktionen,
--  app_state_ma_projektion und ihre Projektoren, kv_tabellen_lesen.
--
-- WELTEN : app_state_eigen_lesen wird nur ersetzt, wenn die Basis die
--  Prod-Fassung (md5 des Körpers cc18389317048bb3e91f50eaf5cf8ac2) oder schon
--  diese trägt — sonst Notice, der Körper bleibt.
-- REJOUABLE : create or replace ; der Wächter erkennt die eigene Fassung.
-- Beweis : src/__tests__/lot-c/eigen-lesen-schnell-pglite.test.js (alte und neue
--  Fassung nebeneinander, alle Rollen × alle eigen-Schlüssel, md5 gleich) ;
--  src/__tests__/lot-c/eigen-lesen-zufall-pglite.test.js (Zufall : neue Bausteine = alte).
-- ROLLBACK :
--   -- app_state_eigen_lesen aus 20261029180600_r35_ma_nur_eigene_zeilen.sql
--   -- (Abschnitt app_state_eigen_lesen, create or replace) neu einspielen, dann :
--   drop function if exists public.app_state_eigen_lesen_projektion(jsonb, jsonb, text[], text);
--   drop function if exists public.app_state_eigen_lesen_ohne(jsonb, jsonb, jsonb);
--   drop function if exists public.app_state_eigen_lesen_pfade(jsonb, jsonb, text[], jsonb);
--   drop function if exists public.app_state_eigen_lesen_sql(jsonb, text, jsonb, int);
--   drop function if exists public.app_state_eigen_lesen_mergebar(jsonb, jsonb);
--   drop function if exists public.app_state_eigen_lesen_blattart(text);
--   drop function if exists public.app_state_eigen_lesen_schwelle();
--   drop function if exists public.app_state_eigen_lesen_trifft(jsonb, text[]);
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.app_state_eigen_lesen_trifft(p_e jsonb, p_pfad text[])
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  -- Darf app_state_pfad_ohne(p_e, null, p_pfad, …, lesen) etwas anderes als p_e
  -- zurückgeben ? Nein, wenn der Pfad leer ist, wenn das Blatt kein Objekt trifft
  -- oder den Schlüssel nicht trägt, wenn ein Zwischenschlüssel fehlt. Sonst : ja.
  select case
    when p_e is null or coalesce(array_length(p_pfad, 1), 0) = 0 then false
    when array_length(p_pfad, 1) = 1 then
      jsonb_typeof(p_e) = 'object'
      and case when position('=' in p_pfad[1]) > 1 then p_e ? split_part(p_pfad[1], '=', 1)
               when left(p_pfad[1], 1) = '!' then true
               else coalesce(p_e ? p_pfad[1], true) end
    when p_pfad[1] in ('*', '*fremd') then coalesce(jsonb_typeof(p_e) in ('object', 'array'), false)
    else jsonb_typeof(p_e) = 'object' and coalesce(p_e ? p_pfad[1], true)
  end
$$;
revoke all on function public.app_state_eigen_lesen_trifft(jsonb, text[]) from public, anon, authenticated;

-- ①b -------------------------------------------------------------------------
create or replace function public.app_state_eigen_lesen_schwelle()
returns int
language sql
stable
set search_path = public, pg_temp
as $$
  -- unter dieser Größe (Bytes) rechnen ② und ④ den Weg von vorher (dasselbe Ergebnis, dort billiger
  -- als Planen). Die Bänke setzen josan.lotc_schwelle = 0, um den neuen Weg auch klein zu prüfen.
  select case when current_setting('josan.lotc_schwelle', true) ~ '^\d{1,9}$'
              then current_setting('josan.lotc_schwelle', true)::int else 16384 end
$$;
revoke all on function public.app_state_eigen_lesen_schwelle() from public, anon, authenticated;

-- ② ---------------------------------------------------------------------------
create or replace function public.app_state_eigen_lesen_blattart(p_h text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  -- wie app_state_pfad_ohne ein Blatt liest : « k=wert » setzen, « !a,b » Liste, sonst entfernen
  select case when p_h is null then null when position('=' in p_h) > 1 then 'setzen' when left(p_h, 1) = '!' then 'liste' else 'weg' end
$$;
revoke all on function public.app_state_eigen_lesen_blattart(text) from public, anon, authenticated;

create or replace function public.app_state_eigen_lesen_mergebar(p_pfade jsonb, p_regel jsonb)
returns boolean
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  -- Dürfen diese Pfade (einer nach dem anderen) in EINEM Gang laufen ? Ja, wenn auf jeder Ebene
  -- (a) nur entfernende Blätter neben anderen stehen (sie vertauschen mit allem),
  -- (b) nicht wörtliche Schlüssel und « alle » gemischt sind, « alle » nur einer Art,
  -- (c) bei einer Prüfung je Eintrag (*fremd : mein ; wenn) kein Pfad ein geprüftes Feld berührt —
  --     dann ist die Prüfung für jeden Pfad dieselbe.
  p     jsonb := coalesce((select jsonb_agg(x) from jsonb_array_elements(p_pfade) x where jsonb_array_length(x) > 0), '[]');
  n     int := jsonb_array_length(p);
  w     jsonb;
  geprueft text[];
  h     text;
begin
  if n <= 1 then return true; end if;   -- ein Pfad allein : immer
  if exists (select 1 from jsonb_array_elements(p) x where jsonb_array_length(x) = 1 and public.app_state_eigen_lesen_blattart(x ->> 0) <> 'weg') then
    return false;
  end if;
  w := coalesce((select jsonb_agg(x) from jsonb_array_elements(p) x where jsonb_array_length(x) > 1 and x ->> 0 in ('*', '*fremd')), '[]');
  if jsonb_array_length(w) > 0 then
    if exists (select 1 from jsonb_array_elements(p) x where jsonb_array_length(x) > 1 and x ->> 0 not in ('*', '*fremd')) then return false; end if;
    if (select count(distinct x ->> 0) from jsonb_array_elements(w) x) > 1 then return false; end if;
    h := w -> 0 ->> 0;
    if h = '*fremd' or p_regel ? 'wenn' then
      geprueft := array['id', 'email']
        || array(select jsonb_array_elements_text(coalesce(p_regel -> 'eigen' -> 'felder', '[]')))
        || array(select jsonb_array_elements_text(coalesce(p_regel -> 'eigen' -> 'namen', '[]')))
        || array(select jsonb_object_keys(case when jsonb_typeof(p_regel -> 'wenn') = 'object' then p_regel -> 'wenn' else '{}' end));
      if exists (select 1 from jsonb_array_elements(w) x
                  where x ->> 1 in ('*', '*fremd') or public.app_state_eigen_lesen_blattart(x ->> 1) <> 'weg' or x ->> 1 = any(geprueft)) then
        return false;
      end if;
    end if;
    return public.app_state_eigen_lesen_mergebar((select jsonb_agg(x - 0) from jsonb_array_elements(w) x), p_regel);
  end if;
  return not exists (
    select 1 from (select x ->> 0 as k, jsonb_agg(x - 0) as r from jsonb_array_elements(p) x where jsonb_array_length(x) > 1 group by 1) g
     where not public.app_state_eigen_lesen_mergebar(g.r, p_regel));
end;
$$;
revoke all on function public.app_state_eigen_lesen_mergebar(jsonb, jsonb) from public, anon, authenticated;

create or replace function public.app_state_eigen_lesen_sql(p_pfade jsonb, p_x text, p_regel jsonb, p_t int)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  -- Der Ausdruck (SQL-Text) von « für pf in p_pfade : x := app_state_pfad_ohne(x, null, pf, $2,
  -- p_regel) » im Lese-Fall, Zweig für Zweig ($2 = ids, nie NULL ; $3 = regel). Mehrere Pfade nur,
  -- wenn app_state_eigen_lesen_mergebar sie zusammen erlaubt. Statt eines Aufrufs je Eintrag EINE
  -- Abfrage : je « * » eine Unterabfrage über die Einträge, je Schlüssel ein Ersetzen, das Blatt als
  -- case. Der Text entsteht nur aus der Spec (Pfade als Literale zitiert), nie aus Daten.
  p     jsonb := coalesce((select jsonb_agg(x) from jsonb_array_elements(p_pfade) x where jsonb_array_length(x) > 0), '[]');
  n     int := jsonb_array_length(p);
  blatt text[];
  w     jsonb;
  rests jsonb;
  h     text;
  k     text;
  o     text := 'o' || p_t;
  a     text := 'a' || p_t;
  mein  text;
  keep  text;
  trifft text;
  faelle text;
  heads text[];
begin
  if n = 0 then return p_x; end if;
  -- ein einzelnes Blatt « k=wert » / « !liste » (nur allein, siehe mergebar)
  if n = 1 and jsonb_array_length(p -> 0) = 1 and public.app_state_eigen_lesen_blattart(p -> 0 ->> 0) <> 'weg' then
    h := p -> 0 ->> 0;
    if public.app_state_eigen_lesen_blattart(h) = 'setzen' then
      k := split_part(h, '=', 1);
      return format('(case when jsonb_typeof(%1$s) = ''object'' and %1$s ? %2$L then %1$s || jsonb_build_object(%2$L, %3$L::text) else %1$s end)',
                    p_x, k, substr(h, length(k) + 2));
    end if;
    return format('(case when jsonb_typeof(%1$s) = ''object'' then coalesce((select jsonb_object_agg(w.key, w.value) from jsonb_each(%1$s) w '
                  'where w.key = any(string_to_array(%2$L, '',''))), ''{}''::jsonb) else %1$s end)', p_x, substr(h, 2));
  end if;
  -- entfernende Blätter dieser Ebene : vertauschen mit allem anderen, alle auf einmal
  blatt := array(select x ->> 0 from jsonb_array_elements(p) x where jsonb_array_length(x) = 1);
  w := coalesce((select jsonb_agg(x) from jsonb_array_elements(p) x where jsonb_array_length(x) > 1), '[]');
  if jsonb_array_length(w) = 0 then
    return format('(case when jsonb_typeof(%1$s) = ''object'' then %1$s - %2$L::text[] else %1$s end)', p_x, blatt::text);
  end if;
  h := w -> 0 ->> 0;
  if h in ('*', '*fremd') then
    rests := (select jsonb_agg(x - 0) from jsonb_array_elements(w) x);
    trifft := (select string_agg(format('public.app_state_eigen_lesen_trifft(@E@, %L::text[])',
                                        array(select jsonb_array_elements_text(r))::text), ' or ')
                 from jsonb_array_elements(rests) r);
    -- Objekt : ein Eintrag zu mir (Schlüssel = id / mail) bleibt bei *fremd
    mein := case when h = '*fremd'
                 then format('(%1$s.key = any($2) or (''email:'' || lower(btrim(%1$s.key))) = any($2))', o)
                 else 'false' end;
    -- Liste : « *fremd » — ein Eintrag zu mir bleibt ganz ; « wenn » — nur Einträge, die es tragen
    keep := format('(%s or %s)',
      case when h <> '*fremd' then 'false'
           when p_regel ? 'eigen'
             then format('(jsonb_typeof(%1$s.e) = ''object'' and public.app_state_ohne_mein(%1$s.e, $3 -> ''eigen'', $2, $3 ->> ''name''))', a)
           else format('(jsonb_typeof(%1$s.e) = ''object'' and (coalesce(%1$s.e ->> ''id'', '''') = any($2) '
                       'or (''email:'' || lower(btrim(coalesce(%1$s.e ->> ''email'', '''')))) = any($2)))', a) end,
      case when p_regel ? 'wenn' then format('not (%1$s.e @> ($3 -> ''wenn''))', a) else 'false' end);
    return format(
      '(case jsonb_typeof(%1$s) '
      'when ''object'' then (%1$s - %6$L::text[]) || coalesce((select jsonb_object_agg(%2$s.key, %4$s) from jsonb_each(%1$s) %2$s '
      'where %2$s.key <> all(%6$L::text[]) and not coalesce(%5$s, false) and (%7$s)), ''{}''::jsonb) '
      'when ''array'' then (select coalesce(jsonb_agg(case when (%8$s) and not coalesce(%9$s, false) '
      'then %10$s else %3$s.e end order by %3$s.n), ''[]''::jsonb) from jsonb_array_elements(%1$s) with ordinality %3$s(e, n)) '
      'else %1$s end)',
      p_x, o, a,
      public.app_state_eigen_lesen_sql(rests, o || '.value', p_regel, p_t + 1),
      mein, blatt::text, replace(trifft, '@E@', o || '.value'), replace(trifft, '@E@', a || '.e'), keep,
      public.app_state_eigen_lesen_sql(rests, a || '.e', p_regel, p_t + 1));
  end if;
  -- wörtliche Schlüssel : je Schlüssel seine Reste (verschiedene Schlüssel = getrennte Teilbäume)
  heads := array(select distinct x ->> 0 from jsonb_array_elements(w) x);
  faelle := '';
  trifft := '';
  foreach k in array heads loop
    rests := (select jsonb_agg(x - 0) from jsonb_array_elements(w) x where x ->> 0 = k);
    faelle := faelle || format(' when %L then %s', k, public.app_state_eigen_lesen_sql(rests, o || '.value', p_regel, p_t + 1));
    trifft := trifft || format(' when %L then (%s)', k,
      (select string_agg(format('public.app_state_eigen_lesen_trifft(%s.value, %L::text[])', o, array(select jsonb_array_elements_text(r))::text), ' or ')
         from jsonb_array_elements(rests) r));
  end loop;
  return format('(case when jsonb_typeof(%1$s) = ''object'' then (%1$s - %2$L::text[]) || coalesce((select jsonb_object_agg(%3$s.key, case %3$s.key%4$s end) '
                'from jsonb_each(%1$s) %3$s where %3$s.key = any(%5$L::text[]) and %3$s.key <> all(%2$L::text[]) and (case %3$s.key%6$s else false end)), ''{}''::jsonb) '
                'else %1$s end)',
                p_x, blatt::text, o, faelle, heads::text, trifft);
end;
$$;
revoke all on function public.app_state_eigen_lesen_sql(jsonb, text, jsonb, int) from public, anon, authenticated;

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
  if pg_column_size(p_neu) < public.app_state_eigen_lesen_schwelle()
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

-- ③ ---------------------------------------------------------------------------
create or replace function public.app_state_eigen_lesen_ohne(p_spec jsonb, p_wert jsonb, p_roh jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  r  jsonb;
  pf jsonb;
  v  jsonb := p_wert;
  v_ids text[] := public.app_state_eigene_ids()
    || coalesce((select array['email:' || lower(btrim(p.email))] from public.profiles p
                  where p.id = auth.uid() and coalesce(btrim(p.email), '') <> ''), '{}');
  v_name text := nullif(lower(btrim(regexp_replace(coalesce(public.app_state_eigener_name(), ''), '\s+', ' ', 'g'))), '');
  v_med  text[];
begin
  -- = app_state_eigen_ohne(p_spec, p_wert, null, true), Regel für Regel
  for r in select x from jsonb_array_elements(coalesce(p_spec -> 'ohne', '[]')) x loop
    if public.app_state_lese_recht(r ->> 'recht') then continue; end if;
    if r ? 'entfernen' then
      v := public.app_state_eintraege_ohne(v, null, r -> 'entfernen',
             case when r -> 'entfernen' ->> 'ids_quelle' = 'akte_medizinisch'
                  then public.app_state_akte_medizinisch(coalesce(p_spec ->> '_schluessel', ''))
                  else '{}'::text[] end);
    end if;
    if r ? 'felder_ohne' then
      if r -> 'felder_ohne' ->> 'ids_quelle' = 'verwaltung_medizinisch' then
        -- app_state_verwaltung_medizinisch(_schluessel) liest GENAU diese Zeile (derselbe
        -- Schnappschuss) : dieselbe Regel auf den schon gewandelten Rohwert
        v_med := case when jsonb_typeof(p_roh -> 'maDokumente') <> 'array' then '{}'::text[] else coalesce((
          select array_agg(x ->> 'id')
            from jsonb_array_elements(p_roh -> 'maDokumente') x
           where jsonb_typeof(x) = 'object' and x ? 'id'
             and not exists (
               select 1 from jsonb_array_elements(case when jsonb_typeof(p_roh -> 'dokumentTypen') = 'array' then p_roh -> 'dokumentTypen' else '[]' end) t
                where jsonb_typeof(t) = 'object' and t ->> 'id' = x ->> 'typId'
                  and nullif(t ->> 'kategorie', '') is not null and t ->> 'kategorie' <> 'medizinisch')), '{}') end;
        if p_roh is null then v_med := public.app_state_verwaltung_medizinisch(coalesce(p_spec ->> '_schluessel', '')); end if;
      else
        v_med := '{}'::text[];
      end if;
      v := public.app_state_felder_ohne(v, r -> 'felder_ohne', v_med);
    end if;
    -- die Pfade der Regel in EINEM Gang (app_state_eigen_lesen_pfade = einer nach dem anderen)
    v := public.app_state_eigen_lesen_pfade(v, coalesce(r -> 'pfade', '[]'), v_ids,
           (r - 'pfade' - 'recht') || jsonb_build_object('lesen', true)
             || case when v_name is null then '{}'::jsonb else jsonb_build_object('name', v_name) end);
  end loop;
  return v;
end;
$$;
revoke all on function public.app_state_eigen_lesen_ohne(jsonb, jsonb, jsonb) from public, anon, authenticated;

-- ④ ---------------------------------------------------------------------------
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
  if pg_column_size(p_wert) < public.app_state_eigen_lesen_schwelle() then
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

-- ⑤ ---------------------------------------------------------------------------
do $do$
declare
  v_src text := coalesce((select prosrc from pg_proc where oid = to_regprocedure('public.app_state_eigen_lesen(text)')), '');
begin
  if not (md5(v_src) = 'cc18389317048bb3e91f50eaf5cf8ac2' or position('LOT-C 03.11' in v_src) > 0) then
    raise notice 'LOT-C 03.11 : app_state_eigen_lesen unveraendert (diese Welt traegt nicht die Prod-Fassung)';
    return;
  end if;
  execute $fn$
create or replace function public.app_state_eigen_lesen(p_key text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_spec jsonb;
  v_row  record;
  v_wert jsonb;
  v_teil jsonb;
  v_aus  jsonb;
begin
  -- LOT-C 03.11 : derselbe Weg ; Projektion und « ohne » ohne quadratisches Zusammenfügen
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
                 then public.app_state_eigen_lesen_projektion(v_spec, v_wert, public.app_state_eigene_ids(), public.app_state_eigener_name())
                 else v_wert end;
  v_aus := public.app_state_eigen_lesen_ohne(v_spec || jsonb_build_object('_schluessel', p_key), v_teil, v_wert);
  return jsonb_build_object('value', v_aus::text, 'version', v_row.version)
      -- r35 : « Quelle fehlt » — une part Dispo vide d'une clé qui a des données.
      || case when v_spec ? 'quelle_pflicht' and public.app_state_wert_leer(v_aus) and not public.app_state_wert_leer(v_wert)
              then jsonb_build_object('quelle_fehlt', true) else '{}'::jsonb end;
end;
$$
$fn$;
end
$do$;
