-- =============================================================================
-- LN-L123 · probe LOT B (07.11.2026, relecture A.rel-droits) — 20261107192500 pose sur app_state
-- le déclencheur trg_15w_app_state_ln_ma_inhalt sans réaligner la probe du chemin direct des
-- documents (dokumente_wache_probe) : dokumente_probe_paritaet() → fehlt = [trg_15w…].
-- GESTE : rejouer dokumente_probe_wachen_angleichen(), gardé (comme 20261107100000). Rejouable.
-- =============================================================================
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
