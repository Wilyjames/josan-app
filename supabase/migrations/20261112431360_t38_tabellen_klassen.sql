-- =============================================================================
-- T38 · KLASSEN der zwei neuen Tabellen (train 35, 12.11.2026)
--
-- 20261112431110 (R10, public.audit_kette) und 20261112431120 (R16, public.pruefer_zugang)
-- legen je eine Tabelle an, ohne Zeile in public.tabellen_klassen. Die Wache
-- feld-merge-klassen-104000 (« keine Tabelle in public ohne Klasse ») wird dadurch rot.
-- Die zwei Migrationen sind gesetzt und werden NICHT umgeschrieben : diese Migration
-- trägt nur die zwei Klassen nach. Idempotent (on conflict). Kein Schema, keine Daten
-- außer diesen zwei Zeilen.
-- =============================================================================
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('audit_kette', 'system',
   'T38 R10 (12.11.2026) : Hash-Kette über event_log, nur anhängen. Technisches Journal, kein Betriebsinhalt.',
   null, 1),
  ('pruefer_zugang', 'betrieb',
   'T38 R16 (12.11.2026) : erteilte und entzogene Prüfer-Zugänge (Profil, Umfang, Frist, Grund), nur anhängen.',
   null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();
