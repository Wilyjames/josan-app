-- =============================================================================
-- INVERSE de 20261222123000_perf_plan_wochen_lesen_1222 (C2-VITESSE-SERVEUR, 22.12.2026) : plan_wochen_lesen reprend le corps de
-- 20261103170200 à l'octet (create or replace : les droits restent) ; les deux fonctions neuves sont retirées. Idempotent.
-- Plus simple : laisser la migration et remettre read_from["perf:plan_wochen_lesen_1222"] à « aus » (effet immédiat).
-- =============================================================================

create or replace function public.plan_wochen_lesen(p_tags text[])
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

drop function if exists public.plan_wochen_lesen_1222(text[]);
drop function if exists public.perf_plan_wochen_lesen_1222_an();
