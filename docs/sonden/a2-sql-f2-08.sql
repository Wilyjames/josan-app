-- =============================================================================
-- SONDE en lecture seule (M2.a2-sql, 13.11.2026) — mineures A2-sql F2 et 08, décision M1 « A et A »
-- (rien ne bouge dans les miroirs ; l'écart reste VISIBLE). Agrégats seulement, aucune donnée de
-- personne ni de paie. À lire avec la sonde du train et après err24 :
--   node scripts/v10/balayage/sql-mondes.mjs production "$(cat docs/sonden/a2-sql-f2-08.sql)"
-- Lecture : pkv02_lohnsaetze > 0 ou lohnsaetze_ueberzaehlig > 0 → des taux retirés au KV restent dans
-- lohn_stundensaetze (garde « > 20 retraits ») : un humain décide (20261026231200). bestaetigungen_
-- ueberzaehlig > 0 → des confirmations retirées au KV restent en table (aucun lecteur : gardien
-- src/__tests__/a2-sql-mineurs-1113/gardiens-f2-08-pglite.test.js).
-- =============================================================================
select
  (select count(*) from public.kv_spiegel_fehler f where f.domaene = 'lohnsaetze' and f.sqlstate = 'PKV02')::int as pkv02_lohnsaetze,
  (select count(*) from public.kv_spiegel_fehler f where f.domaene = 'verwaltung_dokumente' and f.sqlstate = 'PKV02')::int as pkv02_verwaltung_dokumente,
  coalesce((public.kvs_lohnsaetze_paritaet() ->> 'ueberzaehlig')::int, 0) as lohnsaetze_ueberzaehlig,
  coalesce((public.kvs_bestaetigungen_paritaet() ->> 'ueberzaehlig')::int, 0) as bestaetigungen_ueberzaehlig;
