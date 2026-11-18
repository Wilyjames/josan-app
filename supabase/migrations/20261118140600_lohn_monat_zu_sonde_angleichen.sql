-- =============================================================================
-- LOHN 18.11.2026 — garde de mois clos : la SONDE réalignée (jumeau probe_* de trg_17_lohn_monat_conf2_ds).
-- =============================================================================
-- CAUSE : 20261118140000 (figée, octet pour octet celle de 69043e5814) pose le déclencheur
--  trg_17_lohn_monat_conf2_ds sur public.app_state SANS réaligner la sonde dokumente_wache_probe :
--  dokumente_probe_paritaet() dit « fehlt : trg_17_lohn_monat_conf2_ds » (bancs lauf4/wache-sonden-t26,
--  m2-audit-serveur/aus-01). Même geste que 20261113433315 (p49), 20261115100400 (e3), 20261117110000 (c15).
-- WAS : dokumente_probe_wachen_angleichen() — la sonde reçoit son jumeau probe_trg_17_lohn_monat_conf2_ds.
--  Rien d'autre : aucune fonction de garde, aucun droit, aucune donnée. La clé
--  lohn:monat_zu_conf2_durchfuehrung_1118 n'y joue aucun rôle (la sonde ne juge rien en production).
-- REJOUABLE (l'alignement est idempotent ; fonction absente → rien).
-- ROLLBACK : aucun nécessaire (la sonde suit les déclencheurs ; un drop du trg_17 se suit du même appel).
-- =============================================================================
do $angleichen$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$angleichen$;
