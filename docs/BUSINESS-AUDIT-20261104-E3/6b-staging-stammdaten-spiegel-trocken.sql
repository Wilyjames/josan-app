-- =============================================================================
-- LOT E3 · 6b · STAGING SEULEMENT · TROCKEN (lecture seule) — miroir Stammdaten
-- =============================================================================
-- docs/BETRIEB-STAGING-MESSREGELN.md §4 : staging kv_spiegel sans « stammdaten »
-- (prod : an) ; parité kvs_stammdaten_paritaet() abweichend 120 (05.11.2026 :
-- kv 137, tabelle 210, fehlt 0, abweichend 120 — tel/email/start : table NULL,
-- KV rempli, depuis le backfill du 29.10).
-- Lancement : begin transaction read only; <ce fichier>; rollback;
-- =============================================================================
select jsonb_build_object(
  'spiegel_stammdaten_an', public.kv_spiegel_an('stammdaten'),
  'kv_spiegel_eintrag', (select c.value -> 'stammdaten' from public.app_config c where c.key = 'kv_spiegel'),
  'paritaet', public.kvs_stammdaten_paritaet(),
  'mitarbeiter_zeilen', (select count(*) from public.mitarbeiter),
  'schon_gesichert', (select count(*) from information_schema.tables where table_schema = 'public' and table_name = 'audit_e3_mitarbeiter_sicherung'),
  'fehler_24h', (select count(*) from public.kv_spiegel_fehler f where f.domaene = 'stammdaten' and f.am > now() - interval '24 hours'),
  'hinweis_verwaltung_an', public.kv_spiegel_an('verwaltung')
);
-- ATTENDU : spiegel_stammdaten_an = false, paritaet.abweichend > 0 (120), fehlt 0.
-- (hinweis_verwaltung_an : staging false, prod true — hors décision, signalé seulement.)
