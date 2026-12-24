-- =============================================================================
-- 20261224009100 · Z1 (24.12.2026, compte 4, audit du serveur V5) : LES LECTURES LES PLUS LENTES DU PLANSPIEL.
-- ÉCRITE SEULEMENT : COORD la pose, après 20261224007800 (SRV2). Aucune clé.
--
-- CONSTAT (production, 24.12., 16:32 à 17:48) : planspiel_buendel_teile_1224_lesen 56 × 1,3 s ; planspiel_buendel_lesen_1223 357 × 0,3 s.
--   ① Le catalogue et ses niveaux (1,2 Mo) étaient reconstruits, relus et empreints à chaque ouverture, même quand l'appareil avait déjà tout.
--   ② zwilling_messung_q_notenpunkte relisait toutes les transactions, tous les reçus et toutes les propositions pour CHAQUE demande de carburant.
--   ③ zwilling_stufe5_lesen cherchait un seuil pour chaque ligne qui a une ancre ; seules trois sortes d'ancres en ont un.
-- CORRECTIF : ① planspiel_teile_kurz_1224 compare une empreinte des sources et rend les repères ; sinon il écrit les morceaux une seule fois.
--   ② tout est rangé une fois avant la boucle. ③ les trois sortes seulement.
-- CE QUI NE CHANGE PAS : les réponses, au caractère ; les gardes ; signatures, volatilité, SECURITY DEFINER, search_path, droits.
-- NEUF : une table de repères sans contenu (planspiel_teile_stand_1224, fermée à tous les comptes) et la fonction planspiel_teile_kurz_1224.
-- SÛRETÉ : un corps n'est remplacé que si son md5 est celui attendu. Si zwilling_katalog_lesen ou zwilling_autonomie_lesen change un jour,
--   planspiel_teile_kurz_1224 s'en aperçoit (md5) et se tait : la voie d'hier répond.
-- ROLLBACK : supabase/rollback/20261224009100_planspiel_lesungen_schnell_1224_inverse.sql
-- BANC : src/__tests__/serveur-1224/planspiel-lesungen-pglite.test.js
-- =============================================================================
-- ① les repères : pour chacune des deux lectures, l'empreinte de ses sources et la liste des morceaux avec leur empreinte. Aucun contenu.
create table if not exists public.planspiel_teile_stand_1224 (
  f     text primary key check (f in ('zwilling_katalog_lesen', 'zwilling_autonomie_lesen')),
  stand text not null,
  teile jsonb not null,
  am    timestamptz not null default now()
);
comment on table public.planspiel_teile_stand_1224 is 'Z1 1224 : Fingerabdrücke der Stücke von zwilling_katalog_lesen und zwilling_autonomie_lesen (planspiel_teile_kurz_1224). Kein Inhalt ; jederzeit löschbar, wird neu gerechnet.';
alter table public.planspiel_teile_stand_1224 enable row level security;
revoke all on table public.planspiel_teile_stand_1224 from public, anon, authenticated;
do $klasse$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('planspiel_teile_stand_1224', 'system', 'Z1 20261224009100 : Fingerabdrücke, jederzeit neu rechenbar.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$klasse$;

-- ② une de ces deux lectures en morceaux, sans refaire ce que l'appareil a déjà. NULL : la voie d'hier (planspiel_buendel_teile_1224_lesen).
create or replace function public.planspiel_teile_kurz_1224(p_f text, p_bekannt text[])
returns json
language plpgsql
volatile
security definer
set search_path to ''
as $kurz$
#variable_conflict use_variable
declare
  ich     uuid;
  v_rest  jsonb;
  v_gross text[];
  v_stand text;
  v_alt   text;
  v_teile jsonb;
  v_tag   date;
  v_aus   json;
begin
  -- les corps d'hier doivent être ceux que cette fonction connaît : sinon elle se tait, et la voie d'hier répond
  if (select count(*) from pg_catalog.pg_proc p
       where (p.oid = to_regprocedure('public.zwilling_katalog_lesen()') and md5(replace(p.prosrc, E'\r', '')) = '3cfebf8a004629f125a859fc52f75902')
          or (p.oid = to_regprocedure('public.zwilling_autonomie_lesen()') and md5(replace(p.prosrc, E'\r', '')) = '4092ab268b62e1194f2af161f2c8be4d')
          or (p.oid = to_regprocedure('public.zwilling_autonomie_lesen_1222()') and md5(replace(p.prosrc, E'\r', '')) = '6416a1237c9c7f9c464945682866fb04')) <> 3 then return null; end if;

  if p_f = 'zwilling_katalog_lesen' then
    -- a · la garde et les petits champs, mot pour mot ceux de zwilling_katalog_lesen
    ich := public.zwilling_buero_garde();
    v_tag := (now() at time zone 'Europe/Berlin')::date;
    v_rest := jsonb_build_object(
      'vertretungen', coalesce((select jsonb_agg(jsonb_build_object('profil', b, 'vertretung', z.vertretung,
                    'abwesend', public.zwilling_profil_abwesend(b, v_tag), 'konten', cardinality(public.zwilling_profil_konten(b))) order by o)
                    from unnest(public.zwilling_buero_profile()) with ordinality u(b, o)
                    left join public.zwilling_vertretung z on z.profil = u.b), '[]'::jsonb),
      'verlauf', coalesce((select jsonb_agg(x order by x ->> 'am' desc) from (
                    select jsonb_build_object('art', h.art, 'ziel', h.ziel, 'vorher', h.vorher, 'nachher', h.nachher,
                           'grund', h.grund, 'von_profil', h.von_profil, 'am', h.am) x
                      from public.zwilling_katalog_verlauf h order by h.am desc limit 40) q), '[]'::jsonb),
      'darf_regeln', public.planspiel_wer(ich, 'planspiel.einstellen') is not null,
      'ich', to_jsonb(public.zwilling_konto_profile(ich)),
      'tag', v_tag);
    v_gross := array['zeilen', 'anker'];
    -- b · l'empreinte des sources : chaque ligne par sa place et sa transaction ; l'heure de « geaendert_am » s'écrit dans le fuseau de la session
    select current_setting('TimeZone') || '|' || (select count(*) || ':' || coalesce(sum(hashtextextended(k.ctid::text || '/' || k.xmin::text, 0)::numeric), 0) from public.zwilling_katalog k)
             || '|' || (select count(*) || ':' || coalesce(sum(hashtextextended(a.ctid::text || '/' || a.xmin::text, 1)::numeric), 0) from public.zwilling_anker a),
           s.stand, s.teile
      into v_stand, v_alt, v_teile
      from (select 1) e left join public.planspiel_teile_stand_1224 s on s.f = p_f;
  elsif p_f = 'zwilling_autonomie_lesen' then
    if not public.perf_zwilling_autonomie_lesen_1222_an() then return null; end if;
    ich := public.zwilling_regler_garde();
    v_rest := jsonb_build_object('darf_autonomie', not public.planspiel_tief_zu(ich));
    v_gross := array['zeilen'];
    select (select count(*) || ':' || coalesce(sum(hashtextextended(k.ctid::text || '/' || k.xmin::text, 0)::numeric), 0) from public.zwilling_katalog k)
             || '|' || (select md5(string_agg(z.katalog_id || ' ' || coalesce(z.stufe::text, '-') || ' ' || coalesce(z.grenze::text, '-'), ',' order by z.katalog_id collate "C")) from public.zwilling_autonomie_stufen_1222() z)
             || '|' || (select coalesce(md5(string_agg(a.katalog_id, ',' order by a.katalog_id collate "C")), '-') from public.zwilling_autonomie a)
             || '|' || (select coalesce(md5(string_agg(m.katalog_id || ' ' || public.zwilling_autonomie_verlauf(m.katalog_id)::text, ',' order by m.katalog_id collate "C")), '-')
                          from (select distinct x.katalog_id from public.zwilling_autonomie_messung x where x.am >= now() - interval '28 days') m)
             || '|' || public.zwilling_autonomie_verlauf(null)::text,
           s.stand, s.teile
      into v_stand, v_alt, v_teile
      from (select 1) e left join public.planspiel_teile_stand_1224 s on s.f = p_f;
  else
    return null;
  end if;

  -- c · l'appareil a tout, et rien n'a changé : seulement les empreintes
  if v_stand is not null and v_alt = v_stand
     and not exists (select 1 from jsonb_array_elements(v_teile) t where not (t ->> 'h' = any (coalesce(p_bekannt, '{}'::text[])))) then
    with feld as (select g.key, g.nr from jsonb_each(v_rest || (select jsonb_object_agg(x, null) from unnest(v_gross) x)) with ordinality g(key, value, nr))
    select json_agg(q.teil order by q.nr, q.n) into v_aus from (
      select feld.nr, 0::bigint n, json_build_object('k', feld.key, 'w', v_rest -> feld.key) teil from feld where not feld.key = any (v_gross)
      union all
      select feld.nr, (t.value ->> 'n')::bigint, json_build_object('k', feld.key, 'n', (t.value ->> 'n')::bigint, 'h', t.value ->> 'h')
        from jsonb_array_elements(v_teile) t join feld on feld.key = t.value ->> 'k') q;
    return v_aus;
  end if;

  -- d · sinon les morceaux, écrits une fois en texte : les mêmes caractères que la voie d'hier (100 lignes par morceau)
  if p_f = 'zwilling_katalog_lesen' then
    with r as materialized (
      select 'zeilen' k, (row_number() over (order by k.domaene, k.modul, k.id) - 1) nr,
             jsonb_build_object('id', k.id, 'd', k.domaene, 'm', k.modul, 'b', k.bildschirm, 'e', k.eintrag, 'fr', k.erklaerung,
                    'a', k.ausloeser, 'h', k.heute, 'art', k.art, 'v', to_jsonb(k.profile), 'vorschlag', to_jsonb(k.profile_vorschlag),
                    'herkunft', k.herkunft, 'geaendert_am', k.geaendert_am)::text w
        from public.zwilling_katalog k
      union all
      select 'anker', (row_number() over (order by a.art, a.element) - 1),
             jsonb_build_object('art', a.art, 'element', a.element, 'id', a.katalog_id, 'sicher', a.sicher)::text
        from public.zwilling_anker a),
    s as materialized (select r.k, r.nr / 100 n, '[' || string_agg(r.w, ',' order by r.nr) || ']' w from r group by r.k, r.nr / 100),
    m as materialized (select s.k, s.n, s.w, md5(s.w) h from s),
    feld as (select g.key, g.nr from jsonb_each(v_rest || (select jsonb_object_agg(x, null) from unnest(v_gross) x)) with ordinality g(key, value, nr))
    select case when (select count(*) from r where r.k = 'zeilen') > 200 and (select count(*) from r where r.k = 'anker') > 200 then
             (select json_agg(q.teil order by q.nr, q.n) from (
                select feld.nr, 0::bigint n, json_build_object('k', feld.key, 'w', v_rest -> feld.key) teil from feld where not feld.key = any (v_gross)
                union all
                select feld.nr, m.n, case when m.h = any (coalesce(p_bekannt, '{}'::text[])) then json_build_object('k', m.k, 'n', m.n, 'h', m.h)
                                          else json_build_object('k', m.k, 'n', m.n, 'h', m.h, 'w', m.w::json) end
                  from m join feld on feld.key = m.k) q) end,
           (select jsonb_agg(jsonb_build_object('k', m.k, 'n', m.n, 'h', m.h) order by m.k, m.n) from m),
           current_setting('TimeZone') || '|' || (select count(*) || ':' || coalesce(sum(hashtextextended(k.ctid::text || '/' || k.xmin::text, 0)::numeric), 0) from public.zwilling_katalog k)
             || '|' || (select count(*) || ':' || coalesce(sum(hashtextextended(a.ctid::text || '/' || a.xmin::text, 1)::numeric), 0) from public.zwilling_anker a)
      into v_aus, v_teile, v_alt;
  else
    with r as materialized (
      select (row_number() over (order by k.domaene, k.modul, k.id) - 1) nr,
             jsonb_build_object('id', k.id, 'd', k.domaene, 'm', k.modul, 'b', k.bildschirm, 'e', k.eintrag, 'art', k.art,
                  'v', to_jsonb(k.profile), 'stufe', z.stufe, 'grenze', z.grenze,
                  'gesetzt', exists (select 1 from public.zwilling_autonomie a where a.katalog_id = k.id),
                  'verlauf', case when gemessen.id is null then leer.v else public.zwilling_autonomie_verlauf(k.id) end)::text w
        from public.zwilling_katalog k join public.zwilling_autonomie_stufen_1222() z on z.katalog_id = k.id
        left join (select distinct m.katalog_id id from public.zwilling_autonomie_messung m where m.am >= now() - interval '28 days') gemessen on gemessen.id = k.id
        cross join (select public.zwilling_autonomie_verlauf(null) v offset 0) leer),
    s as materialized (select r.nr / 100 n, '[' || string_agg(r.w, ',' order by r.nr) || ']' w from r group by r.nr / 100),
    m as materialized (select 'zeilen'::text k, s.n, s.w, md5(s.w) h from s),
    feld as (select g.key, g.nr from jsonb_each(v_rest || (select jsonb_object_agg(x, null) from unnest(v_gross) x)) with ordinality g(key, value, nr))
    select case when (select count(*) from r) > 200 then
             (select json_agg(q.teil order by q.nr, q.n) from (
                select feld.nr, 0::bigint n, json_build_object('k', feld.key, 'w', v_rest -> feld.key) teil from feld where not feld.key = any (v_gross)
                union all
                select feld.nr, m.n, case when m.h = any (coalesce(p_bekannt, '{}'::text[])) then json_build_object('k', m.k, 'n', m.n, 'h', m.h)
                                          else json_build_object('k', m.k, 'n', m.n, 'h', m.h, 'w', m.w::json) end
                  from m join feld on feld.key = m.k) q) end,
           (select jsonb_agg(jsonb_build_object('k', m.k, 'n', m.n, 'h', m.h) order by m.n) from m),
           (select count(*) || ':' || coalesce(sum(hashtextextended(k.ctid::text || '/' || k.xmin::text, 0)::numeric), 0) from public.zwilling_katalog k)
             || '|' || (select md5(string_agg(z.katalog_id || ' ' || coalesce(z.stufe::text, '-') || ' ' || coalesce(z.grenze::text, '-'), ',' order by z.katalog_id collate "C")) from public.zwilling_autonomie_stufen_1222() z)
             || '|' || (select coalesce(md5(string_agg(a.katalog_id, ',' order by a.katalog_id collate "C")), '-') from public.zwilling_autonomie a)
             || '|' || (select coalesce(md5(string_agg(m.katalog_id || ' ' || public.zwilling_autonomie_verlauf(m.katalog_id)::text, ',' order by m.katalog_id collate "C")), '-')
                          from (select distinct x.katalog_id from public.zwilling_autonomie_messung x where x.am >= now() - interval '28 days') m)
             || '|' || public.zwilling_autonomie_verlauf(null)::text
      into v_aus, v_teile, v_alt;
  end if;
  -- e · les repères, seulement s'ils disent autre chose et si personne d'autre ne les écrit en ce moment ; un refus d'écrire ne coûte pas la réponse
  if v_aus is not null and v_alt is not null then
    begin
      if pg_try_advisory_xact_lock(hashtextextended('planspiel_teile_stand_1224:' || p_f, 0)) then
        insert into public.planspiel_teile_stand_1224 as s (f, stand, teile, am) values (p_f, v_alt, v_teile, now())
        on conflict (f) do update set stand = excluded.stand, teile = excluded.teile, am = excluded.am where s.stand is distinct from excluded.stand or s.teile is distinct from excluded.teile;
      end if;
    exception when others then null;
    end;
  end if;
  return v_aus;
exception when others then
  return null;   -- un refus ou une panne : la voie d'hier dit la même chose qu'hier, avec son message
end
$kurz$;
revoke all on function public.planspiel_teile_kurz_1224(text, text[]) from public, anon;
grant execute on function public.planspiel_teile_kurz_1224(text, text[]) to authenticated, service_role;
comment on function public.planspiel_teile_kurz_1224(text, text[]) is 'Z1 1224 : zwilling_katalog_lesen / zwilling_autonomie_lesen in Stücken, ohne sie neu zu bauen, wenn das Gerät sie schon hat. Dieselbe Garde wie diese zwei Lesungen ; NULL : der Weg von gestern.';

-- ③ les trois corps
do $lot$
declare
  f     record;
  v_oid oid;
  v_src text;
  v_def text;
begin
  for f in select * from (values
    -- public.planspiel_buendel_teile_1224_lesen(jsonb)
    ('public.planspiel_buendel_teile_1224_lesen(jsonb)', '1a5e00ef640dd18bbeb23d811a4a1c6f', 'plpgsql', $koerper$
declare
  antw json;
  e json;
  bekannt text[];
  aus json[] := '{}';
  -- 20261224009100 : was planspiel_teile_kurz_1224 schon beantwortet, wird nicht mehr ganz gebaut
  kurz json[] := '{}';
  k json;
  z jsonb;
  offen jsonb := '[]';
  nr int := 0;
begin
  if jsonb_typeof(p_rufe) is distinct from 'array' then
    raise exception 'planspiel_buendel_teile_1224_lesen: p_rufe (Liste, höchstens 20)' using errcode = '22023';
  end if;
  if jsonb_array_length(p_rufe) <= 20 then
    for z in select value from jsonb_array_elements(p_rufe) loop
      k := null;
      if z ->> 'f' in ('zwilling_katalog_lesen', 'zwilling_autonomie_lesen') and coalesce(z -> 'a', '{}'::jsonb) = '{}'::jsonb and jsonb_typeof(z -> 'h') = 'array' then
        k := public.planspiel_teile_kurz_1224(z ->> 'f', array(select x from (select jsonb_array_elements_text(z -> 'h') x limit 400) q));
      end if;
      kurz := array_append(kurz, k);
      if k is null then offen := offen || jsonb_build_array(z); end if;
    end loop;
  else offen := p_rufe;
  end if;
  antw := case when jsonb_array_length(offen) > 0 or jsonb_array_length(p_rufe) = 0 then public.planspiel_buendel_lesen_1223(offen) end;
  for lfd in 0 .. jsonb_array_length(p_rufe) - 1 loop
    if kurz[lfd + 1] is not null then aus := aus || json_build_object('ok', true, 't', kurz[lfd + 1]); continue; end if;
    e := antw -> nr; nr := nr + 1;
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
  end loop;
  return coalesce(array_to_json(aus), '[]'::json);
end
$koerper$),
    -- public.zwilling_messung_q_notenpunkte(text)
    ('public.zwilling_messung_q_notenpunkte(text)', 'e6cb516d381e436d48152fa6fbab8449', 'plpgsql', $koerper$
declare
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  v_s jsonb; v_n jsonb; a jsonb; t jsonb; b jsonb;
  v_delta numeric; v_aktiv boolean;
  v_tag date; v_ab timestamptz; v_tage int; v_bezahlt numeric;
  v_basis int := 0;
  v_f jsonb := '[]'::jsonb;
  v_name text;
  -- 20261224009100 : was jede Anfrage nachschlägt, EINMAL geordnet (vorher : jede Anfrage las alle Transaktionen, Belege und Vorschläge)
  v_tr jsonb; v_be jsonb; v_rz text[]; v_er jsonb; v_vo text[]; v_ab_ref text[];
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

  select coalesce(jsonb_object_agg(jsonb_build_array(e ->> 'quelle', e ->> 'refId')::text, true) filter (where e ->> 'quelle' is not null and e ->> 'refId' is not null), '{}'::jsonb)
    into v_er from jsonb_array_elements(case when jsonb_typeof(v_n -> 'bewertungEreignisse') = 'array' then v_n -> 'bewertungEreignisse' else '[]'::jsonb end) e;
  -- ① Tankbeleg fehlt (≥ 7 jours)
  if v_s is not null and v_aktiv and v_delta <> 0 and jsonb_typeof(v_s -> 'anfragen') = 'array' then
    select coalesce(jsonb_object_agg(q.k, q.x), '{}'::jsonb) into v_tr
      from (select distinct on (o.x ->> 'anfrageId') o.x ->> 'anfrageId' as k, o.x
              from jsonb_array_elements(case when jsonb_typeof(v_s -> 'transaktionen') = 'array' then v_s -> 'transaktionen' else '[]'::jsonb end) with ordinality o(x, n)
             where o.x ->> 'anfrageId' is not null order by o.x ->> 'anfrageId', o.n) q;
    select coalesce(jsonb_object_agg(q.k, q.x), '{}'::jsonb) into v_be
      from (select distinct on (o.x ->> 'transaktionId') o.x ->> 'transaktionId' as k, o.x
              from jsonb_array_elements(case when jsonb_typeof(v_s -> 'belege') = 'array' then v_s -> 'belege' else '[]'::jsonb end) with ordinality o(x, n)
             where o.x ->> 'transaktionId' is not null and not public.zwilling_messung_weg(o.x -> 'geloescht') order by o.x ->> 'transaktionId', o.n) q;
    v_rz := array(select r ->> 'anfrageId' from jsonb_array_elements(case when jsonb_typeof(v_s -> 'rueckzahlungen') = 'array' then v_s -> 'rueckzahlungen' else '[]'::jsonb end) r
                   where r ->> 'status' in ('offen', 'erledigt') and r ->> 'anfrageId' is not null);
    v_vo := array(select e ->> 'refId' from jsonb_array_elements(case when jsonb_typeof(v_n -> 'notenVorschlaege') = 'array' then v_n -> 'notenVorschlaege' else '[]'::jsonb end) e
                   where e ->> 'quelle' = 'tankbeleg_fehlt' and e ->> 'refId' is not null);
    v_ab_ref := array(select g.ref from public.zwilling_messung_geste g where g.art = 'notenpunkt_abgelehnt' and g.ref is not null);
    for a in select x from jsonb_array_elements(v_s -> 'anfragen') x where jsonb_typeof(x) = 'object' loop
      if coalesce(a ->> 'id', '') = '' or coalesce(btrim(a ->> 'maId'), '') = '' then continue; end if;
      t := v_tr -> (a ->> 'id');
      if t is null then continue; end if;
      v_basis := v_basis + 1;
      begin v_bezahlt := coalesce((t ->> 'betrag')::numeric, (a ->> 'betragFreigegeben')::numeric);
      exception when others then v_bezahlt := null;
      end;
      if v_bezahlt = 0 then continue; end if;
      if public.zwilling_messung_weg(a -> 'belegVerlust') or public.zwilling_messung_weg(a -> 'fehlendesGeld') then continue; end if;
      if a ->> 'id' = any (v_rz) then continue; end if;
      v_tag := public.zwilling_messung_tag(a #> '{schichtInfo,datum}');
      if v_tag is not null and v_tag > v_heute then continue; end if;
      b := v_be -> (t ->> 'id');
      if b is not null and coalesce(b ->> 'status', '') <> 'fehlt' then continue; end if;
      begin v_ab := coalesce(t ->> 'gesendetAm', b ->> 'createdAt')::timestamptz;
      exception when others then v_ab := null;
      end;
      if v_ab is null then continue; end if;
      v_tage := greatest(0, floor(extract(epoch from (now() - v_ab)) / 86400)::int);
      if v_tage < 7 then continue; end if;
      if v_er ? jsonb_build_array('tankbeleg_fehlt', a ->> 'id')::text then continue; end if;
      if 'tb:' || (a ->> 'id') = any (v_ab_ref) then continue; end if;
      if a ->> 'id' = any (v_vo) then continue; end if;   -- ② le porte : jamais deux fois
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
      if coalesce(a ->> 'refId', '') <> '' and a ->> 'quelle' is not null and v_er ? jsonb_build_array(a ->> 'quelle', a ->> 'refId')::text then continue; end if;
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
    ('public.zwilling_stufe5_lesen()', '674d088a1cdaf29e065ee838a0663426', 'plpgsql', $koerper$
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
        from (select k0.* from public.zwilling_katalog k0 where exists (select 1 from public.zwilling_anker a0 where a0.katalog_id = k0.id
                                                                                   and ((a0.art = 'regel' and a0.element in ('aufgabe_ueberfaellig', 'nachweis_laeuft_ab')) or (a0.art = 'modell' and a0.element = 'nachtrag'))) offset 0) k   -- 20261224001600 : sans ancre, jamais de seuil ; 20261224009100 : seulement les ancres que zwilling_stufe5_schwelle connaît
        cross join lateral (select public.zwilling_stufe5_schwelle(k.id) s) q
        cross join lateral (select public.zwilling_stufe5_frist(q.s ->> 'art', q.s ->> 'element') f) r
       where q.s is not null) z), '[]'::jsonb),
    'darf_setzen', not public.planspiel_tief_zu(ich),
    'darf_zurueck', public.planspiel_soll_offen(ich));
end;
$koerper$)
  ) w(sig, md5_vorher, sprache, koerper) loop
    v_oid := to_regprocedure(f.sig);
    if v_oid is null then raise warning 'Z1 20261224009100 : % fehlt', f.sig; continue; end if;
    select replace(p.prosrc, E'\r', '') into v_src from pg_catalog.pg_proc p where p.oid = v_oid;
    if v_src = f.koerper then continue; end if;   -- schon da
    if md5(v_src) <> f.md5_vorher then
      raise warning 'Z1 20261224009100 : % n''est pas le corps attendu (md5 %), laissée telle quelle', f.sig, md5(v_src);
      continue;
    end if;
    -- signature, volatilité, SECURITY DEFINER, search_path, propriétaire et droits d'exécution : repris de la base, inchangés
    v_def := pg_catalog.pg_get_functiondef(v_oid);
    v_def := left(v_def, position(E'\nAS $function$' in v_def) - 1);
    execute regexp_replace(v_def, E'\n LANGUAGE [a-z]+\n', E'\n LANGUAGE ' || f.sprache || E'\n') || E'\nAS ' || quote_literal(f.koerper);
  end loop;
end
$lot$;
