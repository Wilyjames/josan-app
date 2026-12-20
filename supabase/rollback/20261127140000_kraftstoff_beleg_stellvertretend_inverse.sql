-- =============================================================================
-- Inverse exact de 20261127140000_kraftstoff_beleg_stellvertretend.sql.
-- ATTENTION : retirer la table retire le protocole. Avant de jouer cet inverse
-- sur une base qui a servi, exporter public.kraftstoff_beleg_stellvertretend.
-- Les Belege déposés restent dans state:fuelreq (avec leur marque
-- `stellvertretend`, inerte sans la clé) ; les fichiers restent dans file:<id>.
-- =============================================================================
drop trigger if exists trg_13_datei_beleg_stellvertretend_del on public.app_state;
drop trigger if exists trg_13_datei_beleg_stellvertretend on public.app_state;
drop trigger if exists trg_13_fuelreq_beleg_stellvertretend on public.app_state;
-- la sonde de dokumente_wache_probe suit les déclencheurs BEFORE d'app_state : ses jumeaux partent AVANT les fonctions
do $do$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$do$;
drop function if exists public.kraftstoff_beleg_stv_datei_halten();
drop function if exists public.kraftstoff_beleg_stellvertretend_pruefen();
drop function if exists public.kraftstoff_beleg_stellvertretend_protokollieren(text, text, text, text, bigint, text, text, text, date, date, numeric, numeric, text);
drop trigger if exists trg_kbs_kein_truncate on public.kraftstoff_beleg_stellvertretend;
drop trigger if exists trg_kbs_unveraenderlich on public.kraftstoff_beleg_stellvertretend;
drop table if exists public.kraftstoff_beleg_stellvertretend;
drop function if exists public.kraftstoff_beleg_stv_unveraenderlich();
drop function if exists public.kraftstoff_beleg_stv_ist_eigen(text, text[]);
drop function if exists public.kraftstoff_beleg_stv_eigene_ids();
