-- =============================================================================
-- 20261224006200 · Z1 (24.12.2026, compte 4, audit du serveur V5) : LES SEMAINES DU PLAN, LEUR TEXTE ÉCRIT UNE FOIS.
-- ÉCRITE SEULEMENT : COORD la pose. La réponse de plan_wochen_lesen est la même, au caractère.
--
-- CONSTAT (production : 26 semaines, 1,7 Mo, 139 ms dans la base, 2 276 lectures en 24 h) : chaque ligne du plan était copiée quatre fois
--   (jsonb_agg par ligne, jsonb_agg par bloc, réunion avec le Kasten, puis le texte).
-- CORRECTIF : plan_wochen_lesen_1222 écrit directement le texte de chaque bloc, clés dans l'ordre de jsonb.
--   Banc PostgreSQL 17, réglages de la production, 26 semaines de 135 Ko : 260 → 150 ms ; 6 semaines : 58 → 39 ms.
-- CE QUI NE CHANGE PAS : le droit exigé, la forme, signature, STABLE, SECURITY DEFINER, search_path, droits d'exécution.
-- SÛRETÉ : le corps n'est remplacé que si son md5 est celui de 20261222123000 ; sinon rien, avec un avertissement.
-- ROLLBACK : supabase/rollback/20261224006200_plan_wochen_ein_text_1224_inverse.sql
-- BANC : src/__tests__/serveur-1224/plan-wochen-text-pglite.test.js
-- =============================================================================
do $lot$
declare
  f     record;
  v_oid oid;
  v_src text;
  v_def text;
begin
  for f in select * from (values
    -- public.plan_wochen_lesen_1222(text[])
    ('public.plan_wochen_lesen_1222(text[])', 'b40d70113234e67e8b6e89b32b00fb81', 'plpgsql', $koerper$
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
  -- Z1 1224 : le texte de chaque bloc est écrit UNE fois, dans l'ordre de jsonb. Avant, la même donnée passait par jsonb_agg (ligne),
  -- jsonb_agg (bloc), « || » (Kasten), puis le texte : copiée quatre fois. Même texte, au caractère : une case vide vaut null, les lignes
  -- au-delà de zeilen_anzahl et les jours hors de 0 à 6 restent dehors, comme hier.
  bl as (
    select b.woche_id, b.block_index, b.inhalt_hash,
           case when jsonb_typeof(coalesce(b.kasten, '{}'::jsonb)) = 'object' then
             (select '{' || string_agg(to_jsonb(e.k)::text || ': ' || e.v, ', ' order by octet_length(e.k), e.k collate "C") || '}'
                from (select k.key, k.value::text from jsonb_each(b.kasten) k where k.key not in ('d', 'm', 'p')
                      union all values ('d', d.d), ('m', coalesce(b.material, '[]'::jsonb)::text), ('p', p.p)) e(k, v))
           else (b.kasten || jsonb_build_object('d', d.d::jsonb, 'p', p.p::jsonb, 'm', coalesce(b.material, '[]'::jsonb)))::text end as j
      from public.plan_bloecke b
      join w on w.id = b.woche_id
      cross join lateral (   -- une case par jour, de lundi au dernier jour qui a un poste
        select '[' || coalesce(string_agg(coalesce(s.roh, 'null'::jsonb)::text, ', ' order by g.t), '') || ']' as d
          from generate_series(0, (select coalesce(max(x.wochentag), -1) from public.schichten x where x.block_id = b.id)) as g(t)
          left join public.schichten s on s.block_id = b.id and s.wochentag = g.t
      ) d
      cross join lateral (   -- zeilen_anzahl lignes de sept jours
        select '[' || coalesce(string_agg(coalesce(r.zeile, '[null, null, null, null, null, null, null]'), ', ' order by g.pi), '') || ']' as p
          from generate_series(0, b.zeilen_anzahl - 1) as g(pi)
          left join (select z.zeilen_index as pi,
                            '[' || coalesce(string_agg(coalesce(z.roh, 'null'::jsonb)::text, ', ') filter (where s.wochentag = 0), 'null')
                               || ', ' || coalesce(string_agg(coalesce(z.roh, 'null'::jsonb)::text, ', ') filter (where s.wochentag = 1), 'null')
                               || ', ' || coalesce(string_agg(coalesce(z.roh, 'null'::jsonb)::text, ', ') filter (where s.wochentag = 2), 'null')
                               || ', ' || coalesce(string_agg(coalesce(z.roh, 'null'::jsonb)::text, ', ') filter (where s.wochentag = 3), 'null')
                               || ', ' || coalesce(string_agg(coalesce(z.roh, 'null'::jsonb)::text, ', ') filter (where s.wochentag = 4), 'null')
                               || ', ' || coalesce(string_agg(coalesce(z.roh, 'null'::jsonb)::text, ', ') filter (where s.wochentag = 5), 'null')
                               || ', ' || coalesce(string_agg(coalesce(z.roh, 'null'::jsonb)::text, ', ') filter (where s.wochentag = 6), 'null') || ']' as zeile
                       from public.schichten s join public.schicht_zeilen z on z.schicht_id = s.id
                      where s.block_id = b.id and s.wochentag between 0 and 6
                      group by z.zeilen_index offset 0) r on r.pi = g.pi
      ) p
  ),
  agg as materialized (   -- C2-VITESSE-SERVEUR 1222 : calculé UNE fois (hier : CTE inliné, recalculé pour chaque semaine du « left join », coût quadratique)
    select bl.woche_id, '[' || string_agg(bl.j, ', ' order by bl.block_index) || ']' as blocks,
           json_agg(bl.inhalt_hash order by bl.block_index) as hashes
      from bl group by bl.woche_id
  )
  select coalesce(json_object_agg(t.tag, case
           when w.id is null then json_build_object('woche', null, 'gelesen', null, 'version', null)
           else json_build_object(
             'woche', case
               when jsonb_typeof(w.kopf) <> 'object' then (w.kopf || jsonb_build_object('blocks', coalesce(agg.blocks::jsonb, '[]'::jsonb)))::json
               when (w.kopf - 'blocks') = '{}'::jsonb then ('{"blocks": ' || coalesce(agg.blocks, '[]') || '}')::json
               else (left((w.kopf - 'blocks')::text, -1) || ', "blocks": ' || coalesce(agg.blocks, '[]') || '}')::json end,
             'gelesen', json_build_object('struktur', w.struktur_hash, 'bloecke', coalesce(agg.hashes, '[]'::json)),
             'version', w.version) end), '{}'::json)
    into v_aus
    from t left join w on w.tag = t.tag left join agg on agg.woche_id = w.id;
  return v_aus;
end;
$koerper$)
  ) w(sig, md5_vorher, sprache, koerper) loop
    v_oid := to_regprocedure(f.sig);
    if v_oid is null then raise warning 'Z1 20261224006200 : % fehlt', f.sig; continue; end if;
    select replace(p.prosrc, E'\r', '') into v_src from pg_catalog.pg_proc p where p.oid = v_oid;
    if v_src = f.koerper then continue; end if;   -- schon da
    if md5(v_src) <> f.md5_vorher then
      raise warning 'Z1 20261224006200 : % n''est pas le corps attendu (md5 %), laissée telle quelle', f.sig, md5(v_src);
      continue;
    end if;
    -- signature, volatilité, SECURITY DEFINER, search_path, propriétaire et droits d'exécution : repris de la base, inchangés
    v_def := pg_catalog.pg_get_functiondef(v_oid);
    v_def := left(v_def, position(E'\nAS $function$' in v_def) - 1);
    execute regexp_replace(v_def, E'\n LANGUAGE [a-z]+\n', E'\n LANGUAGE ' || f.sprache || E'\n') || E'\nAS ' || quote_literal(f.koerper);
  end loop;
end
$lot$;
