-- =============================================================================
-- PLAN KV, ÉTAPE 8c — plan:week:* ↔ plan_wochen / plan_bloecke : LA PARITÉ, PAS DE MIROIR
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 26.10.2026) : read_from.planung =
-- tables ; 19 clés plan:week:*, 11 semaines portées dans les tables, structure
-- égale pour les 11 ; 57 Kästen au KV, 57 égaux (plan_kasten_hash = inhalt_hash),
-- 0 manquant, 0 en trop.
--
-- POURQUOI AUCUN DÉCLENCHEUR ICI (décision d'ingénierie, documentée dans
-- KV-PLAN.md, réversible) :
--  · l'écran écrit déjà les TABLES d'abord (plan_woche_schreiben, Kasten par
--    Kasten, sur les empreintes lues), puis la copie au KV ; la lecture
--    rapproche (tabellenAbgleichen) avec la garde KASTEN-01 — une copie KV
--    PLUS PAUVRE (moins de Kästen portés) ne retourne jamais aux tables. Cette
--    garde se juge sur la forme dépaquetée du client (packWeek / emptyBlock,
--    `sid` en case 13 de chaque jour) : la recopier en SQL serait une
--    deuxième règle qui divergerait ;
--  · le seul chemin serveur, plan_woche_schreiben, a été mesuré au staging le
--    22.10 à 691 ms en moyenne et 7,46 s au plus (20261022130000, qui l'a
--    allégé depuis, sans nouvelle borne mesurée) : posé dans le déclencheur
--    d'app_state, il tiendrait chaque écriture du KV aussi longtemps ;
--  · il exige plan.write de celui qui écrit, et une lecture (`gelesen`) prise
--    dans la même transaction : un miroir le réduirait à « écraser ».
-- Ce que cette étape livre : la parité, pour que la bascule finale (fin des
-- écritures KV du plan) se décide sur 0 écart mesuré, et rien d'autre.
--
-- ROLLBACK :
--   drop function if exists public.kvs_plan_paritaet();
-- =============================================================================

create or replace function public.kvs_plan_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with kvw as (
    select substring(a.key from 11) tag, a.value::jsonb w
      from public.app_state a
     where left(a.key, 10) = 'plan:week:' and public.kv_lesbar(a.value, 'objekt')
  ), kvk as (
    select kvw.tag, (o.ord - 1)::int bi, public.plan_kasten_hash(o.k) h
      from kvw, jsonb_array_elements(public.als_array(kvw.w -> 'blocks')) with ordinality o(k, ord)
  ), tk as (
    select pw.tag, pb.block_index bi, pb.inhalt_hash h
      from public.plan_bloecke pb join public.plan_wochen pw on pw.id = pb.woche_id
     where exists (select 1 from kvw where kvw.tag = pw.tag)
  )
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a
                  where left(a.key, 10) = 'plan:week:' and not public.kv_lesbar(a.value, 'objekt')),
    'kv_wochen', (select count(*) from kvw),
    'tabelle_wochen', (select count(*) from public.plan_wochen where kopf is not null and deleted_at is null),
    'struktur_abweichend', (select count(*) from kvw join public.plan_wochen pw on pw.tag = kvw.tag
                             where pw.struktur_hash is distinct from public.plan_struktur_hash(kvw.w)),
    'kv', (select count(*) from kvk),
    'tabelle', (select count(*) from tk),
    'fehlt', (select count(*) from kvk where not exists (select 1 from tk where tk.tag = kvk.tag and tk.bi = kvk.bi)),
    'abweichend', (select count(*) from kvk join tk using (tag, bi) where kvk.h is distinct from tk.h),
    'ueberzaehlig', (select count(*) from tk where not exists (select 1 from kvk where kvk.tag = tk.tag and kvk.bi = tk.bi)))
$$;
revoke all on function public.kvs_plan_paritaet() from public, anon, authenticated;
