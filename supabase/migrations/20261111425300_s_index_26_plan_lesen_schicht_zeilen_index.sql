-- =============================================================================
-- M2.s-index 11.11.2026 · S-INDEX-26 — LIRE UNE SEMAINE DU PLAN NE PARCOURT
-- PLUS TOUTE LA TABLE schicht_zeilen PAR KASTEN.
-- =============================================================================
-- CONSTAT (banc s-index-26, PGlite, schicht_zeilen gonflée à 60 000 lignes) :
--  · plan_woche_lesen (une semaine ; c'est aussi la réponse de CHAQUE
--    plan_woche_schreiben) : la jointure « sch join schicht_zeilen on
--    z.schicht_id = sch.id » est jouée par Kasten, et le planificateur, sans
--    estimation sur le CTE, choisit Hash Join + Seq Scan de schicht_zeilen :
--    1 parcours complet par Kasten (semaine de démo à 2 Kästen : 120 658 lignes
--    lues pour 63 cases).
--  · plan_wochen_lesen (lecture groupée du DÉMARRAGE, jusqu'à 60 semaines) :
--    même forme dans le lateral par Kasten : 3 semaines = 18 parcours complets,
--    1 085 922 lignes lues.
--  · papierkorb_plan_block_ablegen (un Kasten retiré) : 1 parcours complet.
--  L'index unique schicht_zeilen (schicht_id, zeilen_index) existe ; il n'était
--  pas pris.
-- CE QUE FAIT LA MIGRATION : les trois fonctions sont reprises MOT POUR MOT de
--  leur dernière définition (20261022130000 / 20261103170200 / 20261030340000,
--  relues dans la base reconstruite), seule la jointure change de forme :
--  « join … on z.schicht_id = sch.id » devient un « cross join lateral » (ou
--  « left join lateral … on true ») qui porte les MÊMES conditions — même
--  ensemble de lignes, même multiplicité, mêmes NULL de la jointure externe.
--  La sous-requête porte « offset 0 » (sans effet sur les lignes) : sans lui
--  le planificateur l'APLATIT en jointure ordinaire et, selon ses estimations,
--  revient au Seq Scan (vu au banc : la réécriture seule ne suffisait pas).
--  Avec lui, elle est exécutée par Schicht / par case et servie par l'index.
--  plan_woche_lesen : le CTE zei est en plus matérialisé (calculé une fois
--  par semaine, plus une fois par Kasten).
-- CE QUI NE CHANGE PAS : le résultat (banc de parité : réponse identique, octet
--  pour octet, avant / après, sur les semaines du banc et sur une semaine à
--  cases vides, Kästen sans jour, lignes au-delà de zeilen_anzahl) ; les
--  droits (authorize plan.select / plan.write, inchangés) ; SECURITY DEFINER,
--  STABLE / VOLATILE, search_path, grants (CREATE OR REPLACE les garde).
-- POSE (A.mig) : CREATE OR REPLACE FUNCTION × 3, catalogue seul, aucune table
--  touchée ; dans une transaction.
-- RETOUR : rejouer les trois définitions d'origine (fichiers nommés ci-dessus).
-- =============================================================================
CREATE OR REPLACE FUNCTION public.plan_woche_lesen(p_tag text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path = public,pg_temp
AS $function$
declare
  v_w      public.plan_wochen%rowtype;
  v_blocks jsonb;
  v_hashes jsonb;
begin
  -- 14.10.2026 : sans plan.select ni plan.write (Mitarbeiter, Statistiker…),
  -- la réponse est « pas de semaine lisible ici », nommée, sans exception.
  -- Le client lit alors la copie KV (planung.js, istRechtRefus / readWeek).
  if not (public.authorize('plan.select') or public.authorize('plan.write')) then
    return jsonb_build_object('woche', null, 'gelesen', null, 'version', null,
                              'grund', 'kein_recht');
  end if;
  select * into v_w from public.plan_wochen where tag = p_tag and deleted_at is null;
  if not found or v_w.kopf is null then
    return jsonb_build_object('woche', null, 'gelesen', null, 'version', null);
  end if;

  -- cpu_2210_eine_abfrage : les Schichten de la semaine une fois, leurs lignes
  -- une fois, puis le rangement. Plus une requête par case.
  with sch as (
    select s.id, s.block_id, s.wochentag, s.roh
      from public.schichten s
     where s.block_id in (select b.id from public.plan_bloecke b where b.woche_id = v_w.id)
  ), zei as materialized (
    -- S-INDEX-26 : les lignes par Schicht, par l'index (schicht_id, zeilen_index) — plus un Seq Scan de schicht_zeilen par Kasten ; « offset 0 » : la sous-requête n'est pas aplatie en jointure, elle reste par Schicht
    select sch.block_id, sch.wochentag, z.zeilen_index, z.roh
      from sch cross join lateral (
        select z.zeilen_index, z.roh from public.schicht_zeilen z where z.schicht_id = sch.id offset 0) z
  )
  select coalesce(jsonb_agg(
           coalesce(b.kasten, '{}'::jsonb)
             || jsonb_build_object('d', d.tage, 'p', p.zeilen, 'm', coalesce(b.material, '[]'::jsonb))
           order by b.block_index), '[]'::jsonb),
         coalesce(jsonb_agg(to_jsonb(b.inhalt_hash) order by b.block_index), '[]'::jsonb)
    into v_blocks, v_hashes
    from public.plan_bloecke b
    cross join lateral (
      select coalesce(jsonb_agg(coalesce(sch.roh, 'null'::jsonb) order by t.t), '[]'::jsonb) as tage
        from generate_series(0, (select coalesce(max(x.wochentag), -1) from sch x where x.block_id = b.id)) as t(t)
        left join sch on sch.block_id = b.id and sch.wochentag = t.t
    ) d
    cross join lateral (
      select coalesce(jsonb_agg(r.zeile order by r.pi), '[]'::jsonb) as zeilen
        from (select pi.pi, jsonb_agg(coalesce(zei.roh, 'null'::jsonb) order by t.t) as zeile
                from generate_series(0, b.zeilen_anzahl - 1) as pi(pi)
                cross join generate_series(0, 6) as t(t)
                left join zei on zei.block_id = b.id and zei.wochentag = t.t and zei.zeilen_index = pi.pi
               group by pi.pi) r
    ) p
   where b.woche_id = v_w.id;

  return jsonb_build_object(
    'woche',   v_w.kopf || jsonb_build_object('blocks', v_blocks),
    'gelesen', jsonb_build_object('struktur', v_w.struktur_hash, 'bloecke', v_hashes),
    'version', v_w.version);
end $function$;

CREATE OR REPLACE FUNCTION public.plan_wochen_lesen(p_tags text[])
 RETURNS json
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path = public,pg_temp
AS $function$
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
                  -- S-INDEX-26 : la case (Kasten, jour, ligne) par les index schichten(block_id) et schicht_zeilen(schicht_id, zeilen_index) ; « offset 0 » : pas aplatie en jointure
                  left join lateral (
                    select z.roh
                      from public.schichten s2 join public.schicht_zeilen z on z.schicht_id = s2.id
                     where s2.block_id = b.id and s2.wochentag = g.t and z.zeilen_index = pi.pi offset 0) z on true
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
$function$;

CREATE OR REPLACE FUNCTION public.papierkorb_plan_block_ablegen(p_block uuid, p_quelle text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public,pg_temp
AS $function$
declare
  v_schon text := coalesce(current_setting('josan.papierkorb_plan_bloecke', true), '');
  v_blk   jsonb;
  v_tag   text;
  v_ver   bigint;
  v_bi    int;
begin
  if p_block is null or position(p_block::text in v_schon) > 0 then return; end if;
  perform set_config('josan.papierkorb_plan_bloecke', v_schon || p_block::text || ',', true);
  with sch as (
    select s.id, s.wochentag, s.roh from public.schichten s where s.block_id = p_block
  ), zei as (
    -- S-INDEX-26 : par l'index schicht_zeilen(schicht_id, zeilen_index)
    select sch.wochentag, z.zeilen_index, z.roh
      from sch cross join lateral (select z.zeilen_index, z.roh from public.schicht_zeilen z where z.schicht_id = sch.id offset 0) z
  )
  select coalesce(b.kasten, '{}'::jsonb)
           || jsonb_build_object('d', d.tage, 'p', p.zeilen, 'm', coalesce(b.material, '[]'::jsonb)),
         coalesce(w.tag, substring(b.source_key from '^plan:(.*):b[0-9]+$')), w.version, b.block_index
    into v_blk, v_tag, v_ver, v_bi
    from public.plan_bloecke b
    -- une semaine supprimée (DELETE plan_wochen) : la cascade arrive ici
    -- quand la ligne de la semaine est déjà partie ; le tag vient de source_key.
    left join public.plan_wochen w on w.id = b.woche_id
    cross join lateral (
      select coalesce(jsonb_agg(coalesce(sch.roh, 'null'::jsonb) order by t.t), '[]'::jsonb) as tage
        from generate_series(0, (select coalesce(max(x.wochentag), -1) from sch x)) as t(t)
        left join sch on sch.wochentag = t.t
    ) d
    cross join lateral (
      select coalesce(jsonb_agg(r.zeile order by r.pi), '[]'::jsonb) as zeilen
        from (select pi.pi, jsonb_agg(coalesce(zei.roh, 'null'::jsonb) order by t.t) as zeile
                from generate_series(0, b.zeilen_anzahl - 1) as pi(pi)
                cross join generate_series(0, 6) as t(t)
                left join zei on zei.wochentag = t.t and zei.zeilen_index = pi.pi
               group by pi.pi) r
    ) p
   where b.id = p_block;
  -- sans aucun jour, le Kasten a déjà été déposé avec ses Schichten
  -- (une suppression des schichten d'abord, dans une autre transaction)
  if v_blk is null or jsonb_array_length(v_blk -> 'd') = 0 then return; end if;
  perform public.papierkorb_plan_einlegen(v_tag, 'kasten', public.papierkorb_plan_kasten_id(v_blk), v_blk,
            public.papierkorb_plan_name(v_blk) || ' · ' || v_tag, p_quelle, v_ver, v_bi);
end $function$;
