-- =============================================================================
-- M2.s-chantier 11.11.2026 — S-CHANTIER-02 (ln-06) : app_state_feld_projizieren,
-- ZWEIG « karte », RECHNET LINEAR STATT QUADRATISCH.
-- =============================================================================
-- BEFUND (Bank src/__tests__/m2-s-chantier/ln-kv-schreiben-perf-pglite.test.js,
--  Welt OHNE diese Migration) : jede Schreibung von state:ln durch ein Dispo-Profil
--  ausser dem Administrator geht durch trg_17_app_state_feldprojektion →
--  app_state_feld_projizieren, Zweig « karte ». Dort baut « v_out := v_out ||
--  jsonb_build_object(k, …) » das Ergebnis Schlüssel für Schlüssel neu : jede
--  Runde kopiert alles bisher Gesammelte. state:ln 1 000 Nachweise 298 ms,
--  4 000 Nachweise 4 613 ms (×15 für ×4), Administrator 45 ms ; ohne trg_17 43 ms.
--  state:rechnungzuordnung (gleiche Form) 500 → 76 ms, 2 000 → 1 083 ms.
--
-- WAS : create or replace der Funktion, Körper = die heute gültige Fassung
--  (20261030150000_ext15_buero_personal_lohn.sql) WORT FÜR WORT, mit FÜNF
--  Ersetzungen im Zweig « karte » : Schlüssel und Werte werden in zwei Listen
--  gesammelt (v_ks, v_vs) und am Ende EINMAL mit jsonb_object_agg zusammengesetzt.
--  Die Schlüssel einer Karte sind eindeutig : das Ergebnis ist dasselbe Objekt.
--  Zweige « gruppe », « liste » und alle anderen : unverändert.
--
-- RECHTE : NICHTS geändert (Signatur, STABLE, SECURITY DEFINER, search_path ;
--  create or replace behält die Grants). Kein Ergebnis ändert sich (Bank :
--  derselbe gespeicherte Wert, md5, für lnb, lohn, einsatzleiter, teamleiter ;
--  derselbe Fehlercode bei Refus). Kein Schalter nötig.
-- SPERRE : keine (create or replace). Keine Daten geschrieben.
-- REJOUABLE : ja.
-- ROLLBACK : die Fassung aus 20261030150000_ext15_buero_personal_lohn.sql neu einspielen.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.app_state_feld_projizieren(p_spec jsonb, p_alt jsonb, p_neu jsonb, p_halt text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_p      text := coalesce(p_spec ->> 'p', 'gruppe');
  v_out    jsonb;
  v_r      jsonb;
  v_s      jsonb;
  v_k      text;
  v_z      jsonb;
  v_std    jsonb;
  v_hat    boolean := false;
  v_idf    text;
  v_ids    text[];
  v_altel  jsonb[];
  v_benutzt boolean[];
  v_i      int;
  v_j      int;
  v_n      jsonb;
  v_id     text;
  v_f      text;
  v_g      jsonb;
  v_pos    jsonb;
  v_nset   jsonb;
  v_cur    int;
  v_ks     text[] := '{}';
  v_vs     jsonb[] := '{}';
begin
  if p_alt is not distinct from p_neu then return p_alt; end if;

  if v_p = 'gruppe' then
    if public.app_state_feld_gehalten(p_spec -> 'g', p_halt)
       and (p_spec -> 'wenn' is null or (p_neu is not null and public.app_state_feld_wenn(p_spec -> 'wenn', p_neu)))
       and (not coalesce((p_spec ->> 'nicht_leer')::boolean, false)
            or coalesce(p_neu #>> '{}', '') <> '')
       and (not coalesce((p_spec ->> 'nur_leer')::boolean, false)
            or coalesce(p_neu #>> '{}', '') = '') then
      return p_neu;
    end if;
    return p_alt;
  end if;

  if v_p = 'wahl' then
    for v_z in select jsonb_array_elements(p_spec -> 'zweige') loop
      v_r := public.app_state_feld_projizieren(v_z, p_alt, p_neu, p_halt);
      if v_r is not distinct from p_neu then return p_neu; end if;
      if coalesce((v_z ->> 'standard')::boolean, false) and not v_hat then v_std := v_r; v_hat := true; end if;
    end loop;
    return case when v_hat then v_std else p_alt end;
  end if;

  -- EXT-15 (28.10.2026) : « falls » — l'ÉLÉMENT entier (la base avec
  -- "auf":"alt", l'écriture avec "auf":"neu", l'une ou l'autre sans "auf")
  -- répond au prédicat → forme « dann », sinon « andernfalls ». Un prédicat
  -- absent ne vaut jamais oui : sans « wenn », c'est « andernfalls ».
  if v_p = 'falls' then
    if p_spec -> 'wenn' is not null
       and ((coalesce(p_spec ->> 'auf', 'beide') in ('alt', 'beide') and p_alt is not null
             and public.app_state_feld_wenn(p_spec -> 'wenn', p_alt))
         or (coalesce(p_spec ->> 'auf', 'beide') in ('neu', 'beide') and p_neu is not null
             and public.app_state_feld_wenn(p_spec -> 'wenn', p_neu))) then
      return public.app_state_feld_projizieren(coalesce(p_spec -> 'dann', '{"g":"-"}'::jsonb), p_alt, p_neu, p_halt);
    end if;
    return public.app_state_feld_projizieren(coalesce(p_spec -> 'andernfalls', '{"g":"-"}'::jsonb), p_alt, p_neu, p_halt);
  end if;

  if v_p = 'objekt' then
    if (p_alt is not null and jsonb_typeof(p_alt) <> 'object') or (p_neu is not null and jsonb_typeof(p_neu) <> 'object') then
      return public.app_state_feld_projizieren(coalesce(p_spec -> 'sonst', '{"g":"-"}'::jsonb), p_alt, p_neu, p_halt);
    end if;
    v_out := '{}'::jsonb;
    for v_k in select jsonb_object_keys(coalesce(p_alt, '{}'::jsonb))
               union select jsonb_object_keys(coalesce(p_neu, '{}'::jsonb)) loop
      v_s := coalesce(p_spec -> 'teile' -> v_k, p_spec -> 'rest', '{"g":"-"}'::jsonb);
      v_r := public.app_state_feld_projizieren(v_s, p_alt -> v_k, p_neu -> v_k, p_halt);
      if v_r is not null then v_out := v_out || jsonb_build_object(v_k, v_r); end if;
    end loop;
    if v_out = '{}'::jsonb and (p_neu is null or (p_alt is null and p_neu <> '{}'::jsonb)) then
      return null;
    end if;
    return v_out;
  end if;

  if v_p = 'liste' then
    if (p_alt is not null and jsonb_typeof(p_alt) <> 'array') or (p_neu is not null and jsonb_typeof(p_neu) <> 'array') then
      return public.app_state_feld_projizieren(coalesce(p_spec -> 'sonst', '{"g":"-"}'::jsonb), p_alt, p_neu, p_halt);
    end if;
    v_idf := coalesce(p_spec ->> 'id', 'id');
    v_altel := array(select e from jsonb_array_elements(coalesce(p_alt, '[]'::jsonb)) with ordinality t(e, o) order by o);
    v_ids := array(select public.app_state_feld_ident(e, v_idf) from unnest(v_altel) with ordinality t(e, o) order by o);
    v_benutzt := array_fill(false, array[greatest(coalesce(array_length(v_altel, 1), 0), 1)]);
    -- identité → rang (la première occurrence), et les identités écrites
    select coalesce(jsonb_object_agg(x.i, x.o), '{}'::jsonb) into v_pos
      from (select distinct on (i) i, o from unnest(v_ids) with ordinality t(i, o) order by i, o) x;
    select coalesce(jsonb_object_agg(x.i, true), '{}'::jsonb) into v_nset
      from (select distinct public.app_state_feld_ident(e, v_idf) i from jsonb_array_elements(coalesce(p_neu, '[]'::jsonb)) e) x;
    v_cur := 1;
    v_out := '[]'::jsonb;
    for v_n in select e from jsonb_array_elements(coalesce(p_neu, '[]'::jsonb)) with ordinality t(e, o) order by o loop
      v_id := public.app_state_feld_ident(v_n, v_idf);
      v_i := (v_pos ->> v_id)::int;
      if v_i is not null and v_benutzt[v_i] then v_i := null; end if;   -- doublon : un ajout
      if v_i is not null then
        -- les retraits refusés AVANT cet élément reprennent leur place
        for v_j in v_cur .. v_i - 1 loop
          if not v_benutzt[v_j] and not (v_nset ? v_ids[v_j])
             and not public.app_state_feld_bedingung(p_spec -> 'weg', p_halt, v_altel[v_j]) then
            v_out := v_out || jsonb_build_array(v_altel[v_j]);
            v_benutzt[v_j] := true;
          end if;
        end loop;
        v_cur := greatest(v_cur, v_i);
        v_benutzt[v_i] := true;
        v_r := public.app_state_feld_projizieren(coalesce(p_spec -> 'element', '{"g":"-"}'::jsonb), v_altel[v_i], v_n, p_halt);
        if v_r is not null then v_out := v_out || jsonb_build_array(v_r); end if;
      elsif public.app_state_feld_bedingung(p_spec -> 'neu', p_halt, v_n) then
        -- un ajout : les retraits refusés qui le précèdent dans la base (jusqu'au
        -- prochain élément encore écrit) se posent avant lui
        while v_cur <= coalesce(array_length(v_altel, 1), 0)
              and (v_benutzt[v_cur] or not (v_nset ? v_ids[v_cur])) loop
          if not v_benutzt[v_cur]
             and not public.app_state_feld_bedingung(p_spec -> 'weg', p_halt, v_altel[v_cur]) then
            v_out := v_out || jsonb_build_array(v_altel[v_cur]);
            v_benutzt[v_cur] := true;
          end if;
          v_cur := v_cur + 1;
        end loop;
        v_r := v_n;
        if jsonb_typeof(v_r) = 'object' and p_spec -> 'neu_streng' is not null then
          for v_f, v_g in select key, value from jsonb_each(p_spec -> 'neu_streng') loop
            if not public.app_state_feld_gehalten(v_g, p_halt) then v_r := v_r - v_f; end if;
          end loop;
        end if;
        v_out := v_out || jsonb_build_array(v_r);
      end if;
    end loop;
    -- ce qui reste de la base : retiré par l'écriture
    for v_j in 1 .. coalesce(array_length(v_altel, 1), 0) loop
      if not v_benutzt[v_j] and not public.app_state_feld_bedingung(p_spec -> 'weg', p_halt, v_altel[v_j]) then
        v_out := v_out || jsonb_build_array(v_altel[v_j]);
      end if;
    end loop;
    if p_neu is null and v_out = '[]'::jsonb then return null; end if;
    if p_alt is null and v_out = '[]'::jsonb and p_neu <> '[]'::jsonb then return null; end if;
    return v_out;
  end if;

  if v_p = 'karte' then
    if (p_alt is not null and jsonb_typeof(p_alt) <> 'object') or (p_neu is not null and jsonb_typeof(p_neu) <> 'object') then
      return public.app_state_feld_projizieren(coalesce(p_spec -> 'sonst', '{"g":"-"}'::jsonb), p_alt, p_neu, p_halt);
    end if;
    v_out := '{}'::jsonb;
    for v_k in select jsonb_object_keys(coalesce(p_alt, '{}'::jsonb))
               union select jsonb_object_keys(coalesce(p_neu, '{}'::jsonb)) loop
      if p_alt -> v_k is null then
        if public.app_state_feld_bedingung(p_spec -> 'neu', p_halt, p_neu -> v_k)
           or public.app_state_feld_verschoben(p_spec -> 'verschieben', p_halt, p_alt, v_k, p_neu -> v_k) then
          v_ks := array_append(v_ks, v_k); v_vs := array_append(v_vs, p_neu -> v_k);
        end if;
      elsif p_neu -> v_k is null then
        -- une entrée qui QUITTE sa clé pour une autre (réindexation) : son retrait
        -- est la moitié du déplacement
        if not public.app_state_feld_bedingung(p_spec -> 'weg', p_halt, p_alt -> v_k)
           and not (p_spec -> 'verschieben' ->> 'richtung' = 'auf'
                    and public.app_state_feld_verschoben(jsonb_set(p_spec -> 'verschieben', '{richtung}', '"ab"'),
                                                         p_halt, p_neu, v_k, p_alt -> v_k)) then
          v_ks := array_append(v_ks, v_k); v_vs := array_append(v_vs, p_alt -> v_k);
        end if;
      else
        v_r := public.app_state_feld_projizieren(coalesce(p_spec -> 'wert', '{"g":"-"}'::jsonb), p_alt -> v_k, p_neu -> v_k, p_halt);
        if v_r is distinct from p_neu -> v_k
           and public.app_state_feld_verschoben(p_spec -> 'verschieben', p_halt, p_alt, v_k, p_neu -> v_k) then
          v_r := p_neu -> v_k;
        end if;
        if v_r is not null then v_ks := array_append(v_ks, v_k); v_vs := array_append(v_vs, v_r); end if;
      end if;
    end loop;
    v_out := coalesce((select jsonb_object_agg(t.k, t.v) from unnest(v_ks, v_vs) as t(k, v)), '{}'::jsonb);
    if p_neu is null and v_out = '{}'::jsonb then return null; end if;
    if p_alt is null and v_out = '{}'::jsonb and p_neu <> '{}'::jsonb then return null; end if;
    return v_out;
  end if;

  -- forme inconnue : la base
  return p_alt;
end $function$;
