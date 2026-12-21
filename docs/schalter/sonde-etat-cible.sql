-- M2.t-serveur · T12 (12.11.2026) — SONDE EN LECTURE SEULE de l'état des interrupteurs serveur.
-- Un seul SELECT, aucune écriture. À lancer par A (staging, puis prod) après chaque train :
-- la sortie `ist` (jsonb) va dans docs/schalter/sonde-etat-cible.mjs, qui la compare à ETAT-CIBLE.json.
select jsonb_build_object(
  'c15',             coalesce((select jsonb_object_agg(s.tuer, s.scharf) from public.app_state_c15_schalter s), '{}'::jsonb),
  'read_from',       coalesce((select c.value from public.app_config c where c.key = 'read_from'), '{}'::jsonb),
  'kv_spiegel',      coalesce((select c.value from public.app_config c where c.key = 'kv_spiegel'), '{}'::jsonb),
  'ma_schalter',     (select to_jsonb(s) - 'einzig' from public.app_state_ma_schalter s limit 1),
  'matrix_schalter', (select to_jsonb(s) - 'einzig' from public.app_state_matrix_schalter s limit 1)
) as ist;
