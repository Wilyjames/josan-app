-- =============================================================================
-- DROITS-FUITES · probe LOT B (07.11.2026, relecture A.rel-droits de droits-fuites-t23)
-- CONSTAT : 20261106120500 ⑫ pose sur app_state le déclencheur BEFORE UPDATE
--  trg_13_notifv2_ohne_stueck sans réaligner la probe du chemin direct des documents
--  (dokumente_wache_probe, 20261103171100). dokumente_probe_paritaet() rend alors
--  fehlt = [trg_13_notifv2_ohne_stueck] : banc lot-b/lotb-wachen-probe rouge.
-- GESTE : rejouer dokumente_probe_wachen_angleichen(), comme 20261104095000 et
--  20261107100000 (même garde : sans la fonction, rien). Aucune règle nouvelle ; rejouable.
-- ROLLBACK : aucun (la probe suit app_state ; rejouer la fonction suffit).
-- =============================================================================
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
