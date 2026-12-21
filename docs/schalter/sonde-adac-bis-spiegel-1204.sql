-- =============================================================================
-- SONDE EN LECTURE SEULE · M10 lot T15 (04.12.2026) — la colonne public.fahrzeuge.adac_bis est-elle alimentée
-- par le miroir KV (kvs_fuhrpark_fahrzeuge, 20261027020900, corps en vigueur : 20261105010100) ?
-- UN SELECT, des NOMBRES seulement (aucune plaque, aucun nom, aucun numéro ADAC). À jouer par M3 dans
--   begin transaction read only; … ; rollback;
-- Lecture attendue, miroir sain : spiegel_fuhrpark = "an", fehlt_in_tabelle = 0, adac_bis_abweichend = 0,
--   adac_abweichend = 0, spiegel_fehler_24h = 0. kv_mit_adac_bis = le nombre de véhicules dont l'écran ADAC porte
--   une date. Si fehlt_in_tabelle > 0 : le rattrapage de la maison (public.kv_spiegel_angleichen('fuhrpark', true))
--   pose les lignes manquantes — une ÉCRITURE, donc une décision de M3, jamais d'office. Si *_abweichend > 0 sur une
--   ligne présente : ce rattrapage NE la corrige PAS (le miroir n'écrit que si `daten` change) ; question à M3.
-- Une source illisible ou une date impossible fait ÉCHOUER la sonde (jamais « en ordre » sur une lecture tombée).
-- Banc : src/__tests__/m10-t15/t15-adac-bis-spiegel-pglite.test.js · Fiche : docs/schalter/fuhrpark-fuehrerschein-d2-1204.md
-- =============================================================================
with kv as (
  select f.v ->> 'id' as id, f.v as v
    from public.app_state a
    cross join lateral jsonb_array_elements(
      case when jsonb_typeof(a.value::jsonb -> 'fahrzeuge') = 'array' then a.value::jsonb -> 'fahrzeuge' else '[]'::jsonb end) f(v)
   where a.key = 'state:fuhrpark' and jsonb_typeof(f.v) = 'object' and coalesce(f.v ->> 'id', '') <> ''
), soll as (   -- ce que le miroir tire du KV, par les MÊMES expressions que kvs_fuhrpark_fahrzeuge
  select kv.id,
         case when (kv.v ->> 'adacBis') ~ '^\d{4}-\d{2}-\d{2}' then left(kv.v ->> 'adacBis', 10)::date end as bis,
         coalesce(case when jsonb_typeof(kv.v -> 'adac') = 'boolean' then (kv.v ->> 'adac')::boolean end, false) as adac
    from kv
), paar as (
  select s.id, s.bis, s.adac, t.adac_bis, t.adac as t_adac
    from soll s join public.fahrzeuge t on t.source_key = s.id and t.daten is not null
)
select jsonb_build_object(
  'spiegel_fuhrpark', (select c.value ->> 'fuhrpark' from public.app_config c where c.key = 'kv_spiegel'),
  'kv_fahrzeuge', (select count(*) from soll),
  'kv_mit_adac_bis', (select count(*) from soll where bis is not null),
  'tabelle_aus_kv', (select count(*) from public.fahrzeuge t where t.daten is not null),
  'tabelle_mit_adac_bis', (select count(*) from public.fahrzeuge t where t.daten is not null and t.adac_bis is not null),
  'fehlt_in_tabelle', (select count(*) from soll s where not exists (select 1 from paar p where p.id = s.id)),
  'adac_bis_abweichend', (select count(*) from paar p where p.adac_bis is distinct from p.bis),
  'adac_abweichend', (select count(*) from paar p where p.t_adac is distinct from p.adac),
  'spiegel_fehler_24h', (select count(*) from public.kv_spiegel_fehler f where f.domaene = 'fuhrpark' and f.am > now() - interval '24 hours')
) as ist;
