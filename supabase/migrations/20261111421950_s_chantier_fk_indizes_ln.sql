-- =============================================================================
-- M2.s-chantier 11.11.2026 — S-CHANTIER-25 (ln-15) : drei Fremdschlüssel des
-- Bereichs ln OHNE Index (Entscheidung M2.chef-serveur 13:12Z).
-- =============================================================================
-- BEFUND (Katalog pg_constraint × pg_index) : jede Löschung / Änderung des Elternschlüssels
--  (eine Datei, eine Register-Zeile, ein LN) prüft die Kindtabelle per Seq Scan ; jede
--  Suche « alle LN dieser Datei » ebenso.
--   · leistungsnachweise.datei_id → dateien(id)
--   · rechnungen.register_zeile_id → rechnung_register_zeilen(id)
--   · ln_zeitraum_freigaben.ln_id → leistungsnachweise(id)
--  (Die *_von → profiles bleiben, wie S-KOMM-39 : Kosten nur beim Löschen eines Kontos.)
-- WAS : drei Teil-Indizes « where … is not null », wie 20261111421400. Additiv.
-- RECHTE : unverändert. Kein Schalter. Keine Daten.
-- SPERRE : create index (SHARE auf der Tabelle, kurz bei diesen Größen ; A kann
--  « concurrently » außerhalb der Transaktion wählen). REJOUABLE : ja (if not exists).
-- ROLLBACK : drop index der drei Indizes.
-- Bank : src/__tests__/m2-s-chantier/fk-indizes-ln-perf-pglite.test.js
-- =============================================================================

create index if not exists leistungsnachweise_datei_id_idx on public.leistungsnachweise (datei_id) where datei_id is not null;
create index if not exists rechnungen_register_zeile_id_idx on public.rechnungen (register_zeile_id) where register_zeile_id is not null;
create index if not exists ln_zeitraum_freigaben_ln_id_idx on public.ln_zeitraum_freigaben (ln_id) where ln_id is not null;
