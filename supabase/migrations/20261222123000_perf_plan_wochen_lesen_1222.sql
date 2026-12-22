-- =============================================================================
-- 20261222123000 · C2-VITESSE-SERVEUR (22.12.2026, compte 2, ordre COORD2) — plan_wochen_lesen : les blocs agrégés UNE fois.
-- Clé NEUVE read_from["perf:plan_wochen_lesen_1222"] = "an" (AUS par défaut). Fiche : docs/schalter/perf-plan-wochen-lesen-1222.md.
-- ÉCRITE SEULEMENT : COORD2 la pose en staging, compare les md5, puis la prod.
--
-- CONSTAT : plan_wochen_lesen est la seule lecture de la Lage au démarrage au-dessus de 150 ms (relevé app.mjs, Chefin, clés
--   de prod : 1er appel ≈ 273–309 ms au banc). EXPLAIN ANALYZE : le CTE « agg » (référencé une fois) est inliné par Postgres
--   et placé sous un « Nested Loop Left Join » avec les semaines : il est recalculé pour CHAQUE semaine demandée (loops = 25,
--   995 blocs calculés pour 40). Le coût croît comme le CARRÉ du nombre de semaines (4 sem. 13 ms, 16 sem. 149 ms, 25 sem. 404 ms).
-- CORRECTIF (clé AN) : plan_wochen_lesen_1222 = le corps de 20261103170200 à l'octet + « materialized » sur « agg » (calculé une
--   fois, puis joint). Mêmes lignes, même JSON (md5 égal) : 16 sem. 149 → 19 ms, 25 sem. 404 → 31 ms (banc).
-- AUS : plan_wochen_lesen = le corps de 20261103170200 + UNE ligne en tête (l'aiguillage de la clé). Droits inchangés
--   (plan.select / plan.write lus dans la copie, à l'identique).
-- ROLLBACK : supabase/rollback/20261222123000_perf_plan_wochen_lesen_1222_inverse.sql.
-- BANC : src/__tests__/c2-vitesse-serveur-1222/plan-wochen-lesen-1222-pglite.test.js
-- =============================================================================

create or replace function public.perf_plan_wochen_lesen_1222_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'perf:plan_wochen_lesen_1222' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.perf_plan_wochen_lesen_1222_an() from public, anon, authenticated;
grant execute on function public.perf_plan_wochen_lesen_1222_an() to service_role;

-- plan_wochen_lesen (20261103170200) + « materialized » sur agg.
create or replace function public.plan_wochen_lesen_1222(p_tags text[])
returns json
language plpgsql stable
security definer set search_path = public, pg_temp
as $$
declare
  v_aus json;
begin
  if p_tags is null then return '{}'::json; end if;
  if cardinality(p_tags) > 60 then
    raise exception 'plan_wochen_lesen : höchstens 60 Wochen je Aufruf (%)', cardinality(p_tags)
      using errcode = '22023';
  end if;
  if not (public.authorize('plan.select') or public.authorize('plan.write')) then
    select coalesce(json_object_agg(x, json_build_object('woche', null, 'gelesen', null, 'version', null, 'grund', 'kein_recht')), '{}'::json)
      into v_aus from (select distinct t as x from unnest(p_tags) t where t is not null) d;
    return v_aus;
  end if;
  with t as (select distinct x as tag from unnest(p_tags) x where x is not null),
  w as (select pw.id, pw.tag, pw.kopf, pw.struktur_hash, pw.version
          from public.plan_wochen pw join t on t.tag = pw.tag
         where pw.deleted_at is null and pw.kopf is not null),
  bl as (
    select b.woche_id, b.block_index, b.inhalt_hash,
           coalesce(b.kasten, '{}'::jsonb) || jsonb_build_object('d', d.tage, 'p', p.zeilen, 'm', coalesce(b.material, '[]'::jsonb)) as j
      from public.plan_bloecke b
      join w on w.id = b.woche_id
      cross join lateral (
        select coalesce(jsonb_agg(coalesce(s.roh, 'null'::jsonb) order by g.t), '[]'::jsonb) as tage
          from generate_series(0, (select coalesce(max(x.wochentag), -1) from public.schichten x where x.block_id = b.id)) as g(t)
          left join public.schichten s on s.block_id = b.id and s.wochentag = g.t
      ) d
      cross join lateral (
        select coalesce(jsonb_agg(r.zeile order by r.pi), '[]'::jsonb) as zeilen
          from (select pi.pi, jsonb_agg(coalesce(z.roh, 'null'::jsonb) order by g.t) as zeile
                  from generate_series(0, b.zeilen_anzahl - 1) as pi(pi)
                  cross join generate_series(0, 6) as g(t)
                  left join (public.schichten s2 join public.schicht_zeilen z on z.schicht_id = s2.id)
                         on s2.block_id = b.id and s2.wochentag = g.t and z.zeilen_index = pi.pi
                 group by pi.pi) r
      ) p
  ),
  agg as materialized (   -- C2-VITESSE-SERVEUR 1222 : calculé UNE fois (hier : CTE inliné, recalculé pour chaque semaine du « left join », coût quadratique)
    select bl.woche_id, json_agg(bl.j order by bl.block_index) as blocks,
           json_agg(bl.inhalt_hash order by bl.block_index) as hashes
      from bl group by bl.woche_id
  )
  select coalesce(json_object_agg(t.tag, case
           when w.id is null then json_build_object('woche', null, 'gelesen', null, 'version', null)
           else json_build_object(
             'woche', case
               when jsonb_typeof(w.kopf) <> 'object' then (w.kopf || jsonb_build_object('blocks', coalesce(agg.blocks::jsonb, '[]'::jsonb)))::json
               when (w.kopf - 'blocks') = '{}'::jsonb then ('{"blocks": ' || coalesce(agg.blocks::text, '[]') || '}')::json
               else (left((w.kopf - 'blocks')::text, -1) || ', "blocks": ' || coalesce(agg.blocks::text, '[]') || '}')::json end,
             'gelesen', json_build_object('struktur', w.struktur_hash, 'bloecke', coalesce(agg.hashes, '[]'::json)),
             'version', w.version) end), '{}'::json)
    into v_aus
    from t left join w on w.tag = t.tag left join agg on agg.woche_id = w.id;
  return v_aus;
end;
$$;
revoke all on function public.plan_wochen_lesen_1222(text[]) from public, anon, authenticated;
grant execute on function public.plan_wochen_lesen_1222(text[]) to service_role;

-- plan_wochen_lesen : le corps de 20261103170200 + l'aiguillage de la clé (première ligne).
create or replace function public.plan_wochen_lesen(p_tags text[])
returns json
language plpgsql stable
security definer set search_path = public, pg_temp
as $$
declare
  v_aus json;
begin
  if public.perf_plan_wochen_lesen_1222_an() then return public.plan_wochen_lesen_1222(p_tags); end if;   -- C2-VITESSE-SERVEUR 1222 : clé AN → la même lecture, blocs agrégés une fois (AUS : le corps de 20261103170200, ci-dessous)
  if p_tags is null then return '{}'::json; end if;
  if cardinality(p_tags) > 60 then
    raise exception 'plan_wochen_lesen : höchstens 60 Wochen je Aufruf (%)', cardinality(p_tags)
      using errcode = '22023';
  end if;
  if not (public.authorize('plan.select') or public.authorize('plan.write')) then
    select coalesce(json_object_agg(x, json_build_object('woche', null, 'gelesen', null, 'version', null, 'grund', 'kein_recht')), '{}'::json)
      into v_aus from (select distinct t as x from unnest(p_tags) t where t is not null) d;
    return v_aus;
  end if;
  with t as (select distinct x as tag from unnest(p_tags) x where x is not null),
  w as (select pw.id, pw.tag, pw.kopf, pw.struktur_hash, pw.version
          from public.plan_wochen pw join t on t.tag = pw.tag
         where pw.deleted_at is null and pw.kopf is not null),
  bl as (
    select b.woche_id, b.block_index, b.inhalt_hash,
           coalesce(b.kasten, '{}'::jsonb) || jsonb_build_object('d', d.tage, 'p', p.zeilen, 'm', coalesce(b.material, '[]'::jsonb)) as j
      from public.plan_bloecke b
      join w on w.id = b.woche_id
      cross join lateral (
        select coalesce(jsonb_agg(coalesce(s.roh, 'null'::jsonb) order by g.t), '[]'::jsonb) as tage
          from generate_series(0, (select coalesce(max(x.wochentag), -1) from public.schichten x where x.block_id = b.id)) as g(t)
          left join public.schichten s on s.block_id = b.id and s.wochentag = g.t
      ) d
      cross join lateral (
        select coalesce(jsonb_agg(r.zeile order by r.pi), '[]'::jsonb) as zeilen
          from (select pi.pi, jsonb_agg(coalesce(z.roh, 'null'::jsonb) order by g.t) as zeile
                  from generate_series(0, b.zeilen_anzahl - 1) as pi(pi)
                  cross join generate_series(0, 6) as g(t)
                  left join (public.schichten s2 join public.schicht_zeilen z on z.schicht_id = s2.id)
                         on s2.block_id = b.id and s2.wochentag = g.t and z.zeilen_index = pi.pi
                 group by pi.pi) r
      ) p
  ),
  agg as (
    select bl.woche_id, json_agg(bl.j order by bl.block_index) as blocks,
           json_agg(bl.inhalt_hash order by bl.block_index) as hashes
      from bl group by bl.woche_id
  )
  select coalesce(json_object_agg(t.tag, case
           when w.id is null then json_build_object('woche', null, 'gelesen', null, 'version', null)
           else json_build_object(
             'woche', case
               when jsonb_typeof(w.kopf) <> 'object' then (w.kopf || jsonb_build_object('blocks', coalesce(agg.blocks::jsonb, '[]'::jsonb)))::json
               when (w.kopf - 'blocks') = '{}'::jsonb then ('{"blocks": ' || coalesce(agg.blocks::text, '[]') || '}')::json
               else (left((w.kopf - 'blocks')::text, -1) || ', "blocks": ' || coalesce(agg.blocks::text, '[]') || '}')::json end,
             'gelesen', json_build_object('struktur', w.struktur_hash, 'bloecke', coalesce(agg.hashes, '[]'::json)),
             'version', w.version) end), '{}'::json)
    into v_aus
    from t left join w on w.tag = t.tag left join agg on agg.woche_id = w.id;
  return v_aus;
end;
$$;
