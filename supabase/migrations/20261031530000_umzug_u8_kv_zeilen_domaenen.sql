-- =============================================================================
-- UMZUG Los U8/D8 (31.10.2026) — BETRIEB : die Domänen von U8 melden sich beim
-- KERN von K1-UMZUG-U1 an (kv_zeilen_domaenen, Migration 20261031160000).
-- =============================================================================
-- WAS. Je Domäne EINE Zeile in kv_zeilen_domaenen (Schlüssel-Muster, Spezifikation
-- teil/pfad/form). Erzeugt aus src/lib/umzug/u8Domaenen.js (u8ServerSpec) ; die
-- Bank src/__tests__/umzug-u8/u8-zeilen-pglite.test.js (f) verlangt Gleichheit.
-- Danach schreibt die Domäne je Zeile über kv_zeilen_setzen, NUR wenn
-- app_config.read_from["schreib_zeile.<domaene>"] = "ein" (Standard AUS : nichts
-- ändert sich, die Tür antwortet grund 'aus').
--
-- ANGEMELDET (23) : unterkunft, unterkunft_elmarke, unterkunft_entscheidungen,
--   unterkunft_entscheidung_regeln, unterkunft_regeln, unterkunft_vertraege,
--   unterkunft_zahlungen, unterkunft_zuordnungen, fahrgemeinschaft,
--   fahrgemeinschaften, fahrgemeinschaft_vorschlaege, fahrgemeinschaft_probleme,
--   fahrgemeinschaft_papierkorb, fahrgemeinschaft_regeln, koordination, notation,
--   dokumentationen, dokumentregister_zeiger, datencenter, rechnreg (nur stand),
--   rechnungzuordnung, planungsfaelle, smart_bilanz (nur v).
-- Einstellungs-Werte (*_regeln, entscheidung_regeln) : Wurzel-Objekt, eine Zeile
--   je Feld (der KERN kennt keinen Wurzel-Wert).
-- NICHT ANGEMELDET (Entität heißt nicht `id`, der KERN liest kein id-Feld) :
--   bareme (abIso|baremId), sentinelle (art|schluessel|am), dokumentregister
--   (wurzel) ; ebenso die Teile koordination.entscheidungAufschuebe (lfd),
--   rechnreg.rows (nr), smart_bilanz.wochen (woche). Ihre Gesten bleiben beim
--   heutigen Weg (Blob, CAS des Schlüssels), byte-gleich. Offen beim KERN.
--
-- AUSLÖSER. Die Tür schreibt app_state (KV-Kopie) und kv_zeilen ; die Spiegel
-- trg_95 folgen wie heute in *_kv_eintraege / bareme / dokumentationen … Die
-- Prozess-Tabellen mit Geschäftsauslösern (todos trg_60_zuweisung,
-- stellungnahmen trg_60_stell_aktiv, rechnung_zuordnungen trg_45_erloes)
-- schreibt der KV-Weg nicht : kein Auslöser feuert doppelt (Bank (e)).
--
-- RECHTE. Keine. Nur Datenzeilen in einer KERN-Tabelle ; role_permissions, RLS,
-- Policies, GRANTs unberührt. Kein Schalter wird gesetzt.
--
-- ROLLBACK :
--   update public.app_config set value = value - <schreib_zeile.<d> je Domäne> where key = 'read_from';
--   delete from public.kv_zeilen_domaenen where los = 'U8';
--   (kv_zeilen der Domänen bleiben stehen ; die KV ist durchgehend gültig.)
-- =============================================================================

insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values
  ('unterkunft', '^state:unterkunft$', '[{"teil":"","pfad":["unterkuenfte"],"form":"liste"}]', 'U8'),
  ('unterkunft_elmarke', '^state:unterkunft:elmarke$', '[{"teil":"","pfad":["marken"],"form":"liste"}]', 'U8'),
  ('unterkunft_entscheidungen', '^state:unterkunft_entscheidungen$', '[{"teil":"entscheidungen","pfad":["entscheidungen"],"form":"liste"},{"teil":"kandidaten","pfad":["kandidaten"],"form":"liste"}]', 'U8'),
  ('unterkunft_entscheidung_regeln', '^state:unterkunft_entscheidung_regeln$', '[{"teil":"","pfad":[],"form":"objekt"}]', 'U8'),
  ('unterkunft_regeln', '^state:unterkunft_regeln$', '[{"teil":"","pfad":[],"form":"objekt"}]', 'U8'),
  ('unterkunft_vertraege', '^state:unterkunft_vertraege$', '[{"teil":"","pfad":["vertraege"],"form":"liste"}]', 'U8'),
  ('unterkunft_zahlungen', '^state:unterkunft_zahlungen$', '[{"teil":"","pfad":["zahlungen"],"form":"liste"}]', 'U8'),
  ('unterkunft_zuordnungen', '^state:unterkunft_zuordnungen$', '[{"teil":"","pfad":["zuordnungen"],"form":"liste"}]', 'U8'),
  ('fahrgemeinschaft', '^state:fahrgemeinschaft$', '[{"teil":"","pfad":["fahrten"],"form":"liste"}]', 'U8'),
  ('fahrgemeinschaften', '^state:fahrgemeinschaften$', '[{"teil":"","pfad":["fahrgemeinschaften"],"form":"liste"}]', 'U8'),
  ('fahrgemeinschaft_vorschlaege', '^state:fahrgemeinschaft_vorschlaege$', '[{"teil":"vorschlaege","pfad":["vorschlaege"],"form":"liste"},{"teil":"stand","pfad":["stand"],"form":"wert"}]', 'U8'),
  ('fahrgemeinschaft_probleme', '^state:fahrgemeinschaft_probleme$', '[{"teil":"","pfad":["probleme"],"form":"liste"}]', 'U8'),
  ('fahrgemeinschaft_papierkorb', '^state:fahrgemeinschaft_papierkorb$', '[{"teil":"","pfad":[],"form":"liste"}]', 'U8'),
  ('fahrgemeinschaft_regeln', '^state:fahrgemeinschaft_regeln$', '[{"teil":"","pfad":[],"form":"objekt"}]', 'U8'),
  ('koordination', '^state:koordination$', '[{"teil":"todos","pfad":["todos"],"form":"liste"},{"teil":"ziele","pfad":["ziele"],"form":"liste"},{"teil":"berichte","pfad":["berichte"],"form":"liste"},{"teil":"entscheidungen","pfad":["entscheidungen"],"form":"liste"}]', 'U8'),
  ('notation', '^state:notation$', '[{"teil":"bewertungEreignisse","pfad":["bewertungEreignisse"],"form":"liste"},{"teil":"stellungnahmen","pfad":["stellungnahmen"],"form":"liste"},{"teil":"notenVorschlaege","pfad":["notenVorschlaege"],"form":"liste"},{"teil":"regeln","pfad":["regeln"],"form":"wert"}]', 'U8'),
  ('dokumentationen', '^state:dokumentationen$', '[{"teil":"eintraege","pfad":["eintraege"],"form":"liste"},{"teil":"zaehler","pfad":["zaehler"],"form":"objekt"}]', 'U8'),
  ('dokumentregister_zeiger', '^state:dokumentregister_zeiger$', '[{"teil":"","pfad":[],"form":"liste"}]', 'U8'),
  ('datencenter', '^state:datencenter$', '[{"teil":"dokumente","pfad":["dokumente"],"form":"objekt"},{"teil":"sortFeld","pfad":["sortFeld"],"form":"wert"},{"teil":"sortRichtung","pfad":["sortRichtung"],"form":"wert"},{"teil":"kategorien","pfad":["kategorien"],"form":"wert"}]', 'U8'),
  ('rechnreg', '^state:rechnreg$', '[{"teil":"stand","pfad":["stand"],"form":"wert"}]', 'U8'),
  ('rechnungzuordnung', '^state:rechnungzuordnung$', '[{"teil":"","pfad":[],"form":"objekt"}]', 'U8'),
  ('planungsfaelle', '^state:planungsfaelle$', '[{"teil":"","pfad":[],"form":"liste"}]', 'U8'),
  ('smart_bilanz', '^state:smart-bilanz$', '[{"teil":"v","pfad":["v"],"form":"wert"}]', 'U8')

on conflict (domaene) do update
  set muster = excluded.muster, spec = excluded.spec, los = excluded.los;
