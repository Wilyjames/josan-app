-- Inverse de 20261224009100 (Z1, 24.12.2026) : rend les trois corps d'avant au caractère, chacun seulement si le corps en place est celui de la migration ; puis la fonction et la table de repères s'en vont (aucun contenu).
drop function if exists public.planspiel_teile_kurz_1224(text, text[]);
drop table if exists public.planspiel_teile_stand_1224;
do $z1$ begin if to_regclass('public.tabellen_klassen') is not null then delete from public.tabellen_klassen where tabelle = 'planspiel_teile_stand_1224'; end if; end $z1$;
do $lot$
declare
  f     record;
  v_oid oid;
  v_src text;
  v_def text;
begin
  for f in select * from (values
    -- public.planspiel_buendel_teile_1224_lesen(jsonb)
    ('public.planspiel_buendel_teile_1224_lesen(jsonb)', '59c3002ac1dc9d4b599c212ae4e48456', 'plpgsql', $koerper$
declare
  antw json;
  e json;
  bekannt text[];
  aus json[] := '{}';
  lfd int := 0;
begin
  if jsonb_typeof(p_rufe) is distinct from 'array' then
    raise exception 'planspiel_buendel_teile_1224_lesen: p_rufe (Liste, höchstens 20)' using errcode = '22023';
  end if;
  antw := public.planspiel_buendel_lesen_1223(p_rufe);
  for e in select value from json_array_elements(antw) loop
    if jsonb_typeof(p_rufe -> lfd -> 'h') = 'array' and (e ->> 'ok') = 'true' and json_typeof(e -> 'd') = 'object' then
      select coalesce(array_agg(x), '{}') into bekannt from (select jsonb_array_elements_text(p_rufe -> lfd -> 'h') x limit 400) q;
      select json_build_object('ok', true, 't', coalesce(json_agg(q.teil order by q.feld, q.n), '[]'::json)) into e from (
        with f as materialized (
          select g.nr feld, g.key, g.value, case when json_typeof(g.value) = 'array' then json_array_length(g.value) > 200 else false end gross
            from json_each(e -> 'd') with ordinality g(key, value, nr)),
        s as materialized (
          select c.feld, c.key, c.n, c.w, md5(c.w) h from (
            select f.feld, f.key, (z.nr - 1) / 100 n, '[' || string_agg(z.value::text, ',' order by z.nr) || ']' w
              from f cross join lateral json_array_elements(case when f.gross then f.value else '[]'::json end) with ordinality z(value, nr)
             group by f.feld, f.key, (z.nr - 1) / 100) c)
        select f.feld, 0::bigint n, json_build_object('k', f.key, 'w', f.value) teil from f where not f.gross
        union all
        select s.feld, s.n, case when s.h = any (bekannt) then json_build_object('k', s.key, 'n', s.n, 'h', s.h)
                                 else json_build_object('k', s.key, 'n', s.n, 'h', s.h, 'w', s.w::json) end from s) q;
    end if;
    aus := aus || e;
    lfd := lfd + 1;
  end loop;
  return coalesce(array_to_json(aus), '[]'::json);
end
$koerper$),
    -- public.zwilling_messung_q_notenpunkte(text)
    ('public.zwilling_messung_q_notenpunkte(text)', 'ad4544951b6fb7ff904bbda915e28906', 'plpgsql', $koerper$
declare
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  v_s jsonb; v_n jsonb; a jsonb; t jsonb; b jsonb;
  v_delta numeric; v_aktiv boolean;
  v_tag date; v_ab timestamptz; v_tage int; v_bezahlt numeric;
  v_basis int := 0;
  v_f jsonb := '[]'::jsonb;
  v_name text;
begin
  if p_profil not in ('einsatzleiter', 'chefin') or not public.zwilling_messung_darf(p_profil) then
    raise exception 'Nur für Einsatzleitung und Geschäftsführung' using errcode = '42501';
  end if;
  v_n := coalesce(public.zwilling_messung_kv('state:notation'), '{}'::jsonb);
  if jsonb_typeof(v_n) <> 'object' then return null; end if;
  v_s := public.zwilling_messung_kv('state:fuelreq');
  if v_s is not null and jsonb_typeof(v_s) <> 'object' then return null; end if;
  v_aktiv := coalesce(v_n #>> '{regeln,aktiv,tankbeleg_fehlt}', 'true') <> 'false';
  begin v_delta := coalesce((v_n #>> '{regeln,deltas,tankbeleg_fehlt}')::numeric, -2);
  exception when others then v_delta := -2;
  end;

  -- ① Tankbeleg fehlt (≥ 7 jours)
  if v_s is not null and v_aktiv and v_delta <> 0 and jsonb_typeof(v_s -> 'anfragen') = 'array' then
    for a in select x from jsonb_array_elements(v_s -> 'anfragen') x where jsonb_typeof(x) = 'object' loop
      if coalesce(a ->> 'id', '') = '' or coalesce(btrim(a ->> 'maId'), '') = '' then continue; end if;
      select x into t from jsonb_array_elements(case when jsonb_typeof(v_s -> 'transaktionen') = 'array' then v_s -> 'transaktionen' else '[]'::jsonb end) x
       where x ->> 'anfrageId' = a ->> 'id' limit 1;
      if t is null then continue; end if;
      v_basis := v_basis + 1;
      begin v_bezahlt := coalesce((t ->> 'betrag')::numeric, (a ->> 'betragFreigegeben')::numeric);
      exception when others then v_bezahlt := null;
      end;
      if v_bezahlt = 0 then continue; end if;
      if public.zwilling_messung_weg(a -> 'belegVerlust') or public.zwilling_messung_weg(a -> 'fehlendesGeld') then continue; end if;
      if exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_s -> 'rueckzahlungen') = 'array' then v_s -> 'rueckzahlungen' else '[]'::jsonb end) r
                  where r ->> 'anfrageId' = a ->> 'id' and r ->> 'status' in ('offen', 'erledigt')) then continue; end if;
      v_tag := public.zwilling_messung_tag(a #> '{schichtInfo,datum}');
      if v_tag is not null and v_tag > v_heute then continue; end if;
      select x into b from jsonb_array_elements(case when jsonb_typeof(v_s -> 'belege') = 'array' then v_s -> 'belege' else '[]'::jsonb end) x
       where x ->> 'transaktionId' = t ->> 'id' and not public.zwilling_messung_weg(x -> 'geloescht') limit 1;
      if b is not null and coalesce(b ->> 'status', '') <> 'fehlt' then continue; end if;
      begin v_ab := coalesce(t ->> 'gesendetAm', b ->> 'createdAt')::timestamptz;
      exception when others then v_ab := null;
      end;
      if v_ab is null then continue; end if;
      v_tage := greatest(0, floor(extract(epoch from (now() - v_ab)) / 86400)::int);
      if v_tage < 7 then continue; end if;
      if jsonb_typeof(v_n -> 'bewertungEreignisse') = 'array' and exists (select 1 from jsonb_array_elements(v_n -> 'bewertungEreignisse') e
           where e ->> 'quelle' = 'tankbeleg_fehlt' and e ->> 'refId' = a ->> 'id') then continue; end if;
      if exists (select 1 from public.zwilling_messung_geste g where g.art = 'notenpunkt_abgelehnt' and g.ref = 'tb:' || (a ->> 'id')) then continue; end if;
      if jsonb_typeof(v_n -> 'notenVorschlaege') = 'array' and exists (select 1 from jsonb_array_elements(v_n -> 'notenVorschlaege') e
           where e ->> 'quelle' = 'tankbeleg_fehlt' and e ->> 'refId' = a ->> 'id') then continue; end if;   -- ② le porte : jamais deux fois
      v_name := left(coalesce(nullif(btrim(a ->> 'name'), ''), 'Mitarbeiter'), 60);
      v_f := v_f || jsonb_build_array(jsonb_build_object('id', 'note:tb:' || md5(a ->> 'id'),
        'text', v_name || ': Tankbeleg fehlt seit ' || v_tage || ' Tagen · noch nicht in der Notation',
        'seit', v_ab + interval '7 days', 'geste', 'notation', 'ref', 'tb:' || (a ->> 'id')));
    end loop;
  end if;

  -- ② les propositions en attente de la Notation (toutes sources ; une seule porte : faktVorschlagen / check-in)
  if jsonb_typeof(v_n -> 'notenVorschlaege') = 'array' then
    for a in select x from jsonb_array_elements(v_n -> 'notenVorschlaege') x where jsonb_typeof(x) = 'object' loop
      v_basis := v_basis + 1;
      if a ->> 'status' is distinct from 'vorgeschlagen' then continue; end if;
      if coalesce(a ->> 'refId', '') <> '' and jsonb_typeof(v_n -> 'bewertungEreignisse') = 'array' and exists (
           select 1 from jsonb_array_elements(v_n -> 'bewertungEreignisse') e where e ->> 'quelle' = a ->> 'quelle' and e ->> 'refId' = a ->> 'refId') then continue; end if;
      v_f := v_f || jsonb_build_array(jsonb_build_object('id', 'note:pv:' || md5(coalesce(a ->> 'id', a::text)),
        'text', case coalesce(a ->> 'quelle', 'puenktlichkeit')
                  when 'puenktlichkeit' then 'Pünktlichkeit: Vorschlag offen (in der Notation entscheiden)'
                  when 'tankbeleg_fehlt' then 'Tankbeleg fehlt: Vorschlag offen (in der Notation entscheiden)'
                  when 'dokument_verspaetung' then 'Nachweis abgelaufen: Vorschlag offen (in der Notation entscheiden)'
                  else 'Notenvorschlag offen (in der Notation entscheiden)' end,
        'seit', a ->> 'createdAt', 'geste', 'notation', 'ref', 'pv:' || md5(coalesce(a ->> 'id', a::text))));
    end loop;
  end if;
  return jsonb_build_object('basis', v_basis, 'faelle', v_f);
end;
$koerper$),
    -- public.zwilling_stufe5_lesen()
    ('public.zwilling_stufe5_lesen()', 'a7691edfbb610a1eaf6257005911b7f5', 'plpgsql', $koerper$
declare
  ich uuid;
begin
  ich := public.zwilling_regler_garde();
  if not public.zwilling_stufe5_an() then raise exception 'Stufe 5 ist ausgeschaltet' using errcode = '55000'; end if;
  return jsonb_build_object(
    'zeilen', coalesce((select jsonb_agg(x order by x ->> 'id') from (
      select jsonb_build_object('id', k.id, 'e', k.eintrag, 'stufe', public.zwilling_autonomie_stufe(k.id),
        'schwelle', s - 'quelle' - 'regel',
        'wert', case when f is not null and (f ->> 'aktiv')::boolean and f ->> 'einheit' = s ->> 'einheit' then (f ->> 'wert')::numeric else (s ->> 'hier')::numeric end,
        'grenzen', (select jsonb_build_object('min', c.minimum, 'max', c.maximum, 'aktiv', c.aktiv, 'gesperrt_bis', c.gesperrt_bis, 'geprueft_am', c.geprueft_am)
                      from public.zwilling_stufe5 c where c.katalog_id = k.id),
        'messung', public.zwilling_stufe5_messwert(k.id),
        'letzte', (select jsonb_build_object('id', a.id, 'vorher', coalesce(case when a.vorher is not null and (a.vorher ->> 'aktiv')::boolean then (a.vorher ->> 'wert')::numeric end,
                                                                              (a.basis ->> 'alt')::numeric),
                      'nachher', a.nachher, 'grund', a.grund, 'am', a.am, 'zurueck_am', a.rueckgaengig_am)
                     from public.zwilling_stufe5_anpassung a where a.katalog_id = k.id order by a.id desc limit 1)) x
        from (select k0.* from public.zwilling_katalog k0 where exists (select 1 from public.zwilling_anker a0 where a0.katalog_id = k0.id) offset 0) k   -- 20261224001600 : sans ancre, jamais de seuil
        cross join lateral (select public.zwilling_stufe5_schwelle(k.id) s) q
        cross join lateral (select public.zwilling_stufe5_frist(q.s ->> 'art', q.s ->> 'element') f) r
       where q.s is not null) z), '[]'::jsonb),
    'darf_setzen', not public.planspiel_tief_zu(ich),
    'darf_zurueck', public.planspiel_soll_offen(ich));
end;
$koerper$)
  ) w(sig, md5_vorher, sprache, koerper) loop
    v_oid := to_regprocedure(f.sig);
    if v_oid is null then raise warning 'Z1 20261224009100 inverse : % fehlt', f.sig; continue; end if;
    select replace(p.prosrc, E'\r', '') into v_src from pg_catalog.pg_proc p where p.oid = v_oid;
    if v_src = f.koerper then continue; end if;   -- schon da
    if md5(v_src) <> f.md5_vorher then
      raise warning 'Z1 20261224009100 inverse : % n''est pas le corps attendu (md5 %), laissée telle quelle', f.sig, md5(v_src);
      continue;
    end if;
    -- signature, volatilité, SECURITY DEFINER, search_path, propriétaire et droits d'exécution : repris de la base, inchangés
    v_def := pg_catalog.pg_get_functiondef(v_oid);
    v_def := left(v_def, position(E'\nAS $function$' in v_def) - 1);
    execute regexp_replace(v_def, E'\n LANGUAGE [a-z]+\n', E'\n LANGUAGE ' || f.sprache || E'\n') || E'\nAS ' || quote_literal(f.koerper);
  end loop;
end
$lot$;
