-- =============================================================================
-- Inverse exact de 20261128180000_kraftstoff_beleg_ablehnen.sql.
-- ATTENTION : retirer la table retire le protocole. Avant de jouer cet inverse
-- sur une base qui a servi, exporter public.kraftstoff_beleg_ablehnung.
-- Les Belege refusés restent dans state:fuelreq (`ablehnungen[]`, inerte sans
-- la clé) ; les fichiers restent dans file:<id>.
-- =============================================================================
drop trigger if exists trg_13_datei_beleg_ablehnung_del on public.app_state;
drop trigger if exists trg_13_datei_beleg_ablehnung on public.app_state;
drop trigger if exists trg_13_fuelreq_beleg_ablehnung on public.app_state;
-- la sonde de dokumente_wache_probe suit les déclencheurs BEFORE d'app_state : ses jumeaux partent AVANT les fonctions
do $do$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$do$;
drop function if exists public.kraftstoff_beleg_abl_datei_halten();
drop function if exists public.kraftstoff_beleg_ablehnung_pruefen();
drop function if exists public.kraftstoff_beleg_ablehnen_protokollieren(text, text, text);
drop function if exists public.kraftstoff_beleg_abl_ts(text);
drop trigger if exists trg_kba_kein_truncate on public.kraftstoff_beleg_ablehnung;
drop trigger if exists trg_kba_unveraenderlich on public.kraftstoff_beleg_ablehnung;
drop table if exists public.kraftstoff_beleg_ablehnung;
drop function if exists public.kraftstoff_beleg_abl_unveraenderlich();
drop function if exists public.kraftstoff_beleg_abl_ist_eigen(text, text[]);
drop function if exists public.kraftstoff_beleg_abl_eigene_ids();
