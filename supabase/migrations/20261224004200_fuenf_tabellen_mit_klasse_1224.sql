-- =============================================================================
-- 20261224004200 · SRV2 (24.12.2026) — CINQ TABLES SANS CLASSE : LA PHOTO DE NUIT NE LES PRENAIT PAS.
-- CONSTAT (lu en production par COORD, 24.12., 13:00) : v2_praeferenzen, v2_sicht_audit, zwilling_entscheidung_bezuege,
--   zwilling_entscheidung_operationen et zwilling_entscheidung_phasen ne sont pas dans tabellen_klassen. sicherung_taeglich photographie les
--   tables d'après cette liste : aucune photo ne les contient, et rien ne le dit. Leurs fichiers du 20.12. ont été posés sans cette ligne.
-- CE QU'IL FAIT : la classe « betrieb », la même que dans 20261220700100 à 700500, pour celles qui existent et n'en ont pas encore.
--   La photo de la nuit suivante les prend. Aucune ligne de ces tables n'est touchée, aucun droit, aucune clé. Rejouable.
-- RETOUR : supabase/rollback/20261224004200_fuenf_tabellen_mit_klasse_1224_inverse.sql
-- BANC : src/__tests__/srv2-schnell2-1223/fuenf-tabellen-klasse-1224.test.js
-- =============================================================================
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung)
select t, 'betrieb', 'SRV2 20261224004200 : im Betrieb erfasst, fehlte in der Foto der Nacht.', null, 0
  from unnest(array['v2_praeferenzen', 'v2_sicht_audit', 'zwilling_entscheidung_bezuege', 'zwilling_entscheidung_operationen', 'zwilling_entscheidung_phasen']) t
 where to_regclass('public.' || t) is not null
on conflict (tabelle) do nothing;
