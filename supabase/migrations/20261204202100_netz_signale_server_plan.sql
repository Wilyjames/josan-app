-- =============================================================================
-- 20261204202100 · M10 LOT T15-bis (04.12.2026, décision M10 59) — LES SIGNAUX DU PLAN DEVIENNENT DES FAITS DU SERVEUR.
--  Socle + S22 (« Schicht auf Problem-Status »).
-- =============================================================================
-- CONSTAT (trou T15, A/t15.md) : huit liens du Netz ont pour source une règle de la file du NAVIGATEUR qui lit le plan
--  ou le Stamm (S15, S16, S22, S26, S57, S70, S80, S90) ; le passage du Netz (fonction edge netz-vorschlaege) ne les
--  voit jamais. La décision M10 59 demande une voie SERVEUR, sous une clé neuve AUS, au MÊME résultat que le navigateur.
--
-- CE QUE POSE CETTE MIGRATION (objets NEUFS seulement ; aucune fonction existante redéfinie) :
--  ① des aides PURES (IMMUTABLE, service_role seul) qui refont À L'IDENTIQUE les lectures du navigateur :
--     · netz_plan_js_wahr(jsonb)     : la vérité de JavaScript (null, false, 0, "" → faux ; tout le reste → vrai) ;
--     · netz_plan_js_text(jsonb)     : String(x) de JavaScript pour une valeur relue (chaîne, nombre, booléen, tableau
--                                      joint par « , », objet « [object Object] », null/absent « ») ;
--     · netz_plan_js_clean(text)     : clean() de lib/format.js — chaque suite d'espaces (la classe \s de JavaScript,
--                                      espaces Unicode compris) devient un espace, puis trim ;
--     · netz_plan_js_trim(text)      : String.prototype.trim (même classe d'espaces) ;
--     · netz_plan_fnv1a(text)        : l'empreinte de lib/schichtId.js (FNV-1a 32 bits sur les unités UTF-16) ;
--     · netz_plan_sid(jsonb, text, int, int) : sidFuer — le sid stocké (index 13), sinon le pont « s0-<fnv(tag|bi|d)> » ;
--     · netz_plan_schicht_problem(jsonb) : problemSchichten(unpackWeek(woche)) de lib/woche.js, sur la semaine COMPACTE
--                                      que rend plan_woche_lesen (forme packWeek) → [{ block, tag, sid }] ;
--  ② public.netz_plan_server_fakten(date) (STABLE, service_role seul) : la semaine du jour du Tagesbericht (Berlin,
--     lundi = jour − (isodow − 1)), relue des tables comme plan_woche_lesen la rend (kopf + blocs dans l'ordre de
--     block_index, jours par wochentag) ; fait `plan:schicht_problem`, objet = le sid ; un sid hors
--     ^[A-Za-z0-9_.-]{1,71}$ n'est pas rendu (le passage le refuserait) ; aucune semaine → [] ; plusieurs → toutes ;
--  ③ public.netz_plan_d2_baustelle(jsonb, date) : la réponse D2 « Baustelle abgeschlossen » d'hier, mêmes lignes ;
--  ④ le groupe « plan » EXISTANT du Netz, tagesbericht_netz_ereignisse_plan() (20261128900800, appelé par la fonction
--     edge à chaque passage) : son corps EN VIGUEUR à l'octet + trois lignes « -- lot T15-bis » en tête. Clé
--     read_from["netz:signale_server_plan_1204"] ≠ "an" → ces lignes ne font rien, le corps d'hier s'exécute (AUS = hier
--     à l'octet, AVANT toute lecture du plan) ; AN → la réponse D2 d'hier + les faits du plan. L'EDGE N'EST PAS TOUCHÉE.
--  Lecture SEULE : plan_wochen, plan_bloecke, schichten (colonne roh). Aucune ligne de personne (schicht_zeilen),
--  aucune table ni aucun champ de paie, aucun nom.
-- LA FONCTION EDGE n'est pas modifiée : elle appelle déjà ce groupe ; clé AUS, sa réponse est celle d'hier à l'octet.
-- DROITS : SECURITY DEFINER, search_path '' ; service_role seul, réémis à l'identique. Aucune écriture, 0 DELETE.
-- INVERSE : supabase/rollback/20261204202100_netz_signale_server_plan_inverse.sql (jamais joué d'office ; 55000 sous AN).
-- Fiche : docs/schalter/netz-signale-server-plan-1204.md
-- Bancs : src/__tests__/m10-t15bis/
-- =============================================================================
do $t15bis$
begin
  if to_regprocedure('public.tagesbericht_netz_ereignisse_plan()') is null or to_regprocedure('public.tagesbericht_netz_an()') is null or to_regprocedure('public.tagesbericht_heute()') is null
     or to_regclass('public.plan_wochen') is null or to_regclass('public.plan_bloecke') is null or to_regclass('public.schichten') is null then
    raise exception '20261204202100 : tagesbericht_netz_ereignisse_plan (20261128900800) / tagesbericht_netz_an / tagesbericht_heute / plan_wochen / plan_bloecke / schichten does not exist' using errcode = '42883';
  end if;
end
$t15bis$;

-- ① les aides pures --------------------------------------------------------------------------------------------------
create or replace function public.netz_plan_js_wahr(p jsonb)
returns boolean language sql immutable set search_path = '' as $$
  select case when p is null then false   -- absent (undefined)
              when jsonb_typeof(p) = 'string' then (p #>> '{}') <> ''
              when jsonb_typeof(p) = 'number' then (p #>> '{}')::numeric <> 0
              when jsonb_typeof(p) = 'boolean' then (p #>> '{}')::boolean
              when jsonb_typeof(p) = 'null' then false
              else true end;   -- tableau / objet : vrais en JavaScript, même vides
$$;

create or replace function public.netz_plan_js_text(p jsonb)
returns text language plpgsql immutable set search_path = '' as $$
declare v text; e jsonb; teile text[] := '{}';
begin
  if p is null then return ''; end if;   -- absent (undefined) : seul `a[i] || ""` y mène, donc « »
  case jsonb_typeof(p)
    when 'string' then return p #>> '{}';
    when 'null' then return 'null';
    when 'boolean' then return p #>> '{}';
    when 'number' then
      v := p #>> '{}';
      if v ~ '^-?\d+$' then return regexp_replace(v, '^-0$', '0'); end if;
      v := (v::numeric)::text;
      if v like '%.%' then v := rtrim(rtrim(v, '0'), '.'); end if;
      return regexp_replace(v, '^-0$', '0');
    when 'array' then
      for e in select x from jsonb_array_elements(p) x loop
        teile := teile || case when jsonb_typeof(e) = 'null' then '' else public.netz_plan_js_text(e) end;
      end loop;
      return array_to_string(teile, ',');
    else return '[object Object]';
  end case;
end $$;

-- la classe \s de JavaScript : espaces ASCII, NBSP, U+1680, U+2000–U+200A, U+2028/2029, U+202F, U+205F, U+3000, U+FEFF
create or replace function public.netz_plan_js_trim(p text)
returns text language sql immutable set search_path = '' as $$
  select regexp_replace(coalesce(p, ''),
    '^[\t\n\v\f\r    -     　﻿]+|[\t\n\v\f\r    -     　﻿]+$', '', 'g');
$$;

create or replace function public.netz_plan_js_clean(p text)
returns text language sql immutable set search_path = '' as $$
  select public.netz_plan_js_trim(regexp_replace(coalesce(p, ''),
    '[\t\n\v\f\r    -     　﻿]+', ' ', 'g'));
$$;

-- FNV-1a 32 bits sur les UNITÉS UTF-16 (charCodeAt) : un caractère hors du plan de base compte pour deux unités
create or replace function public.netz_plan_fnv1a(p text)
returns text language plpgsql immutable set search_path = '' as $$
declare h bigint := 2166136261; c int; i int; u int[];
begin
  for i in 1 .. coalesce(length(p), 0) loop
    c := ascii(substr(p, i, 1));
    if c > 65535 then
      u := array[55296 + ((c - 65536) >> 10), 56320 + ((c - 65536) & 1023)];
    else
      u := array[c];
    end if;
    foreach c in array u loop
      h := ((h # c) * 16777619) % 4294967296;
    end loop;
  end loop;
  return lpad(to_hex(h), 8, '0');
end $$;

-- sidFuer(a[13], woche.tag, bi, d) : le sid stocké (String + trim), sinon le pont dérivé
create or replace function public.netz_plan_sid(p_gespeichert jsonb, p_tag text, p_bi int, p_d int)
returns text language sql immutable set search_path = '' as $$
  select coalesce(nullif(public.netz_plan_js_trim(case when p_gespeichert is null or jsonb_typeof(p_gespeichert) = 'null' then ''
                                                      else public.netz_plan_js_text(p_gespeichert) end), ''),
                  's0-' || public.netz_plan_fnv1a(p_tag || '|' || p_bi || '|' || p_d));
$$;

-- problemSchichten(unpackWeek(woche)) : tagGeplant(D) et clean(D.status) = "Problem", dans l'ordre (bloc, jour)
create or replace function public.netz_plan_schicht_problem(p_woche jsonb)
returns jsonb language sql immutable set search_path = '' as $$
  with w as (
    select p_woche woche,
           case when p_woche ? 'tag' then public.netz_plan_js_text(p_woche -> 'tag') else 'undefined' end wtag
     where jsonb_typeof(p_woche) = 'object'
  ), bl as (
    select w.wtag, b.v blk, (b.o - 1)::int bi
      from w, jsonb_array_elements(case when jsonb_typeof(w.woche -> 'blocks') = 'array' then w.woche -> 'blocks' else '[]'::jsonb end)
           with ordinality b(v, o)
  ), ta as (
    select bl.wtag, bl.bi, (t.o - 1)::int d, t.a
      from bl, jsonb_array_elements(case when jsonb_typeof(bl.blk) = 'object' and jsonb_typeof(bl.blk -> 'd') = 'array' then bl.blk -> 'd' else '[]'::jsonb end)
           with ordinality t(a, o)
     where t.o <= 7 and jsonb_typeof(t.a) = 'array'   -- sieben(b.d) : sept jours ; un jour vide ou d'une autre forme n'est jamais planifié en Problem
  ), geplant as (
    select ta.*,
           (public.netz_plan_js_wahr(ta.a -> 0) or public.netz_plan_js_wahr(ta.a -> 1) or public.netz_plan_js_wahr(ta.a -> 2)
            or (jsonb_typeof(ta.a -> 15) in ('object', 'array')
                and coalesce((ta.a -> 15 -> 'geplant') in ('true'::jsonb, '1'::jsonb, '"1"'::jsonb, '"x"'::jsonb, '"X"'::jsonb)
                             or (jsonb_typeof(ta.a -> 15 -> 'geplant') = 'number' and (ta.a -> 15 ->> 'geplant')::numeric = 1), false))) ist
      from ta
  )
  select coalesce(jsonb_agg(jsonb_build_object('block', g.bi, 'tag', g.d, 'sid', public.netz_plan_sid(g.a -> 13, g.wtag, g.bi, g.d))
                            order by g.bi, g.d), '[]'::jsonb)
    from geplant g
   where g.ist
     and public.netz_plan_js_clean(case when public.netz_plan_js_wahr(g.a -> 6) then public.netz_plan_js_text(g.a -> 6) else '' end) = 'Problem';
$$;

do $rechte$
declare f text;
begin
  foreach f in array array['public.netz_plan_js_wahr(jsonb)', 'public.netz_plan_js_text(jsonb)', 'public.netz_plan_js_trim(text)',
                           'public.netz_plan_js_clean(text)', 'public.netz_plan_fnv1a(text)', 'public.netz_plan_sid(jsonb, text, integer, integer)',
                           'public.netz_plan_schicht_problem(jsonb)'] loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to service_role', f);
  end loop;
end
$rechte$;

-- ② les faits du plan lus au serveur (la semaine du jour du Tagesbericht) ----------------------------------------------
create or replace function public.netz_plan_server_fakten(p_heute date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_montag date := p_heute - (extract(isodow from p_heute)::int - 1);
  v_w record;
  v_woche jsonb;
  v_fakten jsonb := '[]'::jsonb;
begin
  if p_heute is null then return '[]'::jsonb; end if;
  for v_w in select w.id, w.kopf from public.plan_wochen w
              where w.monday = v_montag and w.deleted_at is null and w.kopf is not null
              order by w.rang nulls last, w.tag collate "C" loop
    -- la semaine telle que plan_woche_lesen la rend (cpu_2210) : kopf + blocs (ordre block_index), jours par wochentag
    select v_w.kopf || jsonb_build_object('blocks', coalesce(jsonb_agg(jsonb_build_object('d', d.tage) order by b.block_index), '[]'::jsonb))
      into v_woche
      from public.plan_bloecke b
      cross join lateral (
        select coalesce(jsonb_agg(coalesce(s.roh, 'null'::jsonb) order by t.t), '[]'::jsonb) tage
          from generate_series(0, (select coalesce(max(x.wochentag), -1) from public.schichten x where x.block_id = b.id)) t(t)
          left join public.schichten s on s.block_id = b.id and s.wochentag = t.t
      ) d
     where b.woche_id = v_w.id;
    v_fakten := v_fakten || coalesce((select jsonb_agg(jsonb_build_object('typ', 'plan:schicht_problem', 'objekt', x ->> 'sid'))
                                        from jsonb_array_elements(public.netz_plan_schicht_problem(v_woche)) x
                                       where x ->> 'sid' ~ '^[A-Za-z0-9_.-]{1,71}$'), '[]'::jsonb);
  end loop;
  return coalesce((select jsonb_agg(distinct f order by f) from jsonb_array_elements(v_fakten) f), '[]'::jsonb);
end;
$$;

-- ③ la réponse D2 « Baustelle abgeschlossen » d'hier (20261128900800), mêmes lignes, pour la branche clé AN du groupe -----
create or replace function public.netz_plan_d2_baustelle(p_rf jsonb, p_heute date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_out jsonb;
begin
  if coalesce(p_rf ->> 'tagesbericht:netz_baustelle_abgeschlossen', '') <> 'an' then
    return '[]'::jsonb;
  end if;
  if to_regclass('public.baustellen') is null then return '[]'::jsonb; end if;
  select jsonb_agg(jsonb_build_object('typ', 'plan:baustelle_abgeschlossen', 'objekt', b.id::text) order by b.id) into v_out
    from public.baustellen b
   where b.status::text = 'abgeschlossen' and b.deleted_at is null
     and (b.updated_at at time zone 'Europe/Berlin')::date between p_heute - 30 and p_heute;
  return coalesce(v_out, '[]'::jsonb);
end;
$$;
revoke all on function public.netz_plan_server_fakten(date) from public, anon, authenticated;
grant execute on function public.netz_plan_server_fakten(date) to service_role;
revoke all on function public.netz_plan_d2_baustelle(jsonb, date) from public, anon, authenticated;
grant execute on function public.netz_plan_d2_baustelle(jsonb, date) to service_role;

-- ④ le groupe « plan » du Netz (20261128900800) : le corps EN VIGUEUR à l'octet + trois lignes « -- lot T15-bis » ----------
create or replace function public.tagesbericht_netz_ereignisse_plan()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_heute date := public.tagesbericht_heute();
  v_rf jsonb;
  v_quelle jsonb;
  v_out jsonb;
begin
  if not public.tagesbericht_netz_an() then
    return jsonb_build_object('aus', true);
  end if;
  v_rf := coalesce((select c.value from public.app_config c where c.key = 'read_from'), '{}'::jsonb);
  if jsonb_typeof(v_rf) is distinct from 'object' then v_rf := '{}'::jsonb; end if;
  if coalesce((select c.value ->> 'netz:signale_server_plan_1204' from public.app_config c where c.key = 'read_from'), '') = 'an' then   -- lot T15-bis (04.12, décision M10 59) : clé AN seulement ; clé absente = le corps d'hier à l'octet
    return public.netz_plan_d2_baustelle(v_rf, v_heute) || public.netz_plan_server_fakten(v_heute);   -- lot T15-bis : la réponse D2 d'hier (même logique, banc) + les faits du plan lus au serveur
  end if;   -- lot T15-bis
  if coalesce(v_rf ->> 'tagesbericht:netz_baustelle_abgeschlossen', '') <> 'an' then
    return '[]'::jsonb;
  end if;
  if to_regclass('public.baustellen') is null then return '[]'::jsonb; end if;
  select jsonb_agg(jsonb_build_object('typ', 'plan:baustelle_abgeschlossen', 'objekt', b.id::text) order by b.id) into v_out
    from public.baustellen b
   where b.status::text = 'abgeschlossen' and b.deleted_at is null
     and (b.updated_at at time zone 'Europe/Berlin')::date between v_heute - 30 and v_heute;
  return coalesce(v_out, '[]'::jsonb);
end;
$$;
revoke all on function public.tagesbericht_netz_ereignisse_plan() from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_ereignisse_plan() to service_role;
