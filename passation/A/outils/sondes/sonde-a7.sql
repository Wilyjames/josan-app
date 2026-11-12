-- A.mig 12.11.2026 — sonde LECTURE SEULE pour l'express 33a A7 (m2/zero-a7-express-1111 @f2599a7644).
-- Une seule requête, aucun effet. À lancer AVANT la pose (attendu : avant_*) puis APRÈS (attendu : apres_*).
-- node scripts/v10/balayage/sql-mondes.mjs staging "$(cat docs/a-mig-preuve-33/a7-f2599a7644/sonde-a7-33a.sql)"
with f as (
  select pg_get_functiondef(to_regprocedure('public.app_state_ma_pruefen(jsonb, jsonb, jsonb, text, text, jsonb)')) d
), r as (
  select regel, notiz from public.app_state_ma_schreibregel where muster = 'state:material'
)
select
  (select (length(d) - length(replace(d, '20261111429300 C1', ''))) / 17 from f)                    as marque_c1,        -- avant 0 · après 1 (jamais 2)
  (select (length(d) - length(replace(d, E'elsif v_form = ''objekt'' then\n', ''))) / length(E'elsif v_form = ''objekt'' then\n') from f) as motif_objekt, -- 1 avant et après
  (select regel #> '{teile,nichtErhalten}' from r)                                                    as ne_teil,          -- avant null · après {"form":"schalter",...}
  (select regel #> '{teile,nichtErhalten}' = '{"form":"schalter","schalter":"material.ma_nicht_erhalten","ein":{"form":"liste","nur_neu":true,"kein_weg":true,"eigen":"name:gemeldetVon||name:person"},"aus":{"form":"gleich"}}'::jsonb from r) as ne_exact, -- après true
  (select regel -> 'rest' from r)                                                                     as rest,             -- {"form":"gleich"} avant et après
  (select regel #>> '{teile,bewegungen,form}' from r)                                                 as bewegungen_form,  -- inchangé par 33a (pas « schalter » : c'est 429300 ③, train 34)
  (select (length(notiz) - length(replace(notiz, '429310', ''))) / 6 from r)                           as notiz_429310,     -- avant 0 · après 1
  (select value -> 'material.ma_nicht_erhalten' from public.app_config where key = 'read_from')       as interrupteur,     -- null (AUS) avant et après : aucune migration ne l'allume
  (select string_agg(version, ',' order by version) from supabase_migrations.schema_migrations
    where version in ('20261111429300', '20261111429305', '20261111429310'))                          as registre;         -- avant null · après 20261111429305,20261111429310
