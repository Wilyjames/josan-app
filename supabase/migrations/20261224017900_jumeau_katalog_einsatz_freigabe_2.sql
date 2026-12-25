-- =============================================================================
-- 20261224017900_jumeau_katalog_einsatz_freigabe_2 · LOTS-RESTES, 25.12.2026 — DELTA « dazu » après 20261224017500 (jamais réécrite ;
-- liste des deltas : scripts/adapt-jumeau-1216/deltas-1218.mjs).
-- « Einsatz-Freigabe erteilen oder ablehnen » a un écran de l'app maintenant : c'est le pas 1 de l'Ablauf ; « zurücknehmen », posé comme pas 1
-- par 017500, est le pas 2, comme le générateur les tire du code. Une base où 017500 n'a pas couru reçoit les deux pas, pareil.
-- Données du catalogue seulement ; aucune fonction, aucun schéma, aucune clé, aucune paie. Idempotente.
-- Inverse : supabase/rollback/20261224017900_jumeau_katalog_einsatz_freigabe_2_inverse.sql (l'état de 017500).
-- =============================================================================
do $einsatzfreigabe2$
begin
  if to_regclass('public.jumeau_katalog_1216') is null then return; end if;
  insert into public.jumeau_katalog_1216 (ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage) values
    ('d4_verwaltung_einsatz_freigabe', 'Einsatz-Freigabe für Urlaub entscheiden', 1, 'Einsatz-Freigabe erteilen oder ablehnen', 'einsatzleiter', array['chefin', 'master']::text[], null),
    ('d4_verwaltung_einsatz_freigabe', 'Einsatz-Freigabe für Urlaub entscheiden', 2, 'Einsatz-Freigabe-Entscheidung zurücknehmen', 'einsatzleiter', array['chefin', 'master']::text[], null)
  on conflict (ablauf_id, nr) do update set ablauf_name = excluded.ablauf_name, titel = excluded.titel, profil = excluded.profil, auch = excluded.auch, frist_werktage = excluded.frist_werktage;
end
$einsatzfreigabe2$;
