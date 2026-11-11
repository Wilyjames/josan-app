-- =============================================================================
-- M2.s-chantier 11.11.2026 — S-CHANTIER-07 (dat-07) : SECHS FREMDSCHLÜSSEL OHNE
-- INDEX IM BEREICH DATEIEN.
-- =============================================================================
-- BEFUND (Bank src/__tests__/m2-s-chantier/fk-indizes-dateien-perf-pglite.test.js) :
--  baustellen_fotos.datei_id, baustellen_fotos.baustelle_id, datei_bearbeitung.datei_id,
--  dokument_archiv.datei_id, profilbilder.datei_id, ln_dateien.datei_id verweisen auf
--  dateien / baustellen, ohne Index : jede Suche « wo ist diese Datei angehängt »
--  (und die Policy dateien_select_eigenes_portrait : EXISTS profilbilder b where
--  b.datei_id = dateien.id) läuft als Seq Scan ; ein Löschen/Ändern im Elternteil
--  ebenso. 30 000 Fotos : Seq Scan 2,33 ms → Index 0,21 ms.
-- WAS : sechs Teilindizes (where <spalte> is not null). Keine Policy, kein Recht,
--  keine Daten geändert. Kein Schalter nötig.
-- SPERRE : create index (nicht concurrently, Migration in einer Transaktion) =
--  SHARE-Sperre je Tafel für die Dauer des Aufbaus ; die Tafeln sind klein.
-- REJOUABLE : if not exists.
-- ROLLBACK : drop index if exists public.<name> (je einer der sechs).
-- =============================================================================

create index if not exists baustellen_fotos_datei_id_idx on public.baustellen_fotos (datei_id) where datei_id is not null;
create index if not exists baustellen_fotos_baustelle_id_idx on public.baustellen_fotos (baustelle_id) where baustelle_id is not null;
create index if not exists datei_bearbeitung_datei_id_idx on public.datei_bearbeitung (datei_id) where datei_id is not null;
create index if not exists dokument_archiv_datei_id_idx on public.dokument_archiv (datei_id) where datei_id is not null;
create index if not exists profilbilder_datei_id_idx on public.profilbilder (datei_id) where datei_id is not null;
create index if not exists ln_dateien_datei_id_idx on public.ln_dateien (datei_id) where datei_id is not null;
