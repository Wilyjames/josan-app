-- =============================================================================
-- UMZUG Los D8 (vormals U8, 31.10.2026) — BETRIEB : die Domänen von D8 melden sich
-- beim KERN von K1-UMZUG-U1 an (kv_zeilen_domaenen, KERN 20261031161100 ff.).
-- =============================================================================
-- WAS. Je Domäne EINE Zeile in kv_zeilen_domaenen (los = 'D8') : Schlüssel-Muster
-- und Spezifikation (teil/pfad/form), erzeugt aus src/lib/umzug/u8Domaenen.js
-- (u8ServerSpec) ; die Bank u8-zeilen-pglite (f) verlangt Gleichheit. Danach
-- schreibt die Domäne je Zeile über kv_zeilen_setzen, NUR wenn
-- app_config.read_from["schreib_zeile.<domaene>"] = "ein" (Standard AUS).
-- Diese Migration war nirgends eingespielt (Koordinator R13 A1) : sie trägt den
-- Endstand, keine Folge-Migration löscht etwas.
--
-- ANGEMELDET (19) : unterkunft, unterkunft_elmarke, unterkunft_entscheidungen,
--   unterkunft_vertraege, unterkunft_zahlungen, unterkunft_zuordnungen,
--   fahrgemeinschaft, fahrgemeinschaften, fahrgemeinschaft_vorschlaege,
--   fahrgemeinschaft_probleme, fahrgemeinschaft_papierkorb, koordination, notation,
--   dokumentationen, dokumentregister_zeiger, datencenter, rechnreg (nur stand),
--   rechnungzuordnung, smart_bilanz (nur v).
-- NICHT ANGEMELDET :
--   · Write-Skew (a), ganzer Wert : unterkunft_regeln, unterkunft_entscheidung_regeln,
--     fahrgemeinschaft_regeln (Schwellen über mehrere Felder), planungsfaelle
--     (Doppelt-Prüfung offener Fälle, Wurzel-Liste ohne Platz für einen Wächter) ;
--   · Entität nicht an `id` (KERN) : bareme, sentinelle, dokumentregister ; Teile
--     koordination.entscheidungAufschuebe, rechnreg.rows, smart_bilanz.wochen.
-- WRITE-SKEW (b) : Teil `waechter` (Objekt, eine Zeile je Bereich) bei unterkunft,
--   unterkunft_zuordnungen, _vertraege, _zahlungen, _entscheidungen, fahrgemeinschaft,
--   fahrgemeinschaften, fahrgemeinschaft_probleme, notation, dokumentationen ; der
--   Client (u8Anmelden) setzt ihn. fahrgemeinschaft_vorschlaege : Teil `staende`
--   (Stand je Tag × Baustelle) statt der heißen Zeile `stand`. Regel-Liste :
--   docs/schalter/umzug-u8.md.
--
-- AUSLÖSER. Die Tür schreibt app_state (KV-Kopie) und kv_zeilen ; die Spiegel
-- trg_95 folgen wie heute. Prozess-Tabellen mit Geschäftsauslösern (todos
-- trg_60_zuweisung, stellungnahmen trg_60_stell_aktiv, rechnung_zuordnungen
-- trg_45_erloes) schreibt der KV-Weg nicht : kein Auslöser feuert doppelt.
--
-- RECHTE. Keine. Nur Datenzeilen in einer KERN-Tabelle ; role_permissions, RLS,
-- Policies, GRANTs unberührt. Kein Schalter wird gesetzt.
--
-- ROLLBACK :
--   update public.app_config set value = value - <schreib_zeile.<d> je Domäne> where key = 'read_from';
--   delete from public.kv_zeilen_domaenen where los = 'D8';
--   (kv_zeilen der Domänen bleiben stehen ; die KV ist durchgehend gültig.)
-- =============================================================================

insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values
  ('unterkunft', '^state:unterkunft$', '[{"teil":"","pfad":["unterkuenfte"],"form":"liste"},{"teil":"waechter","pfad":["waechter"],"form":"objekt"}]', 'D8'),
  ('unterkunft_elmarke', '^state:unterkunft:elmarke$', '[{"teil":"","pfad":["marken"],"form":"liste"}]', 'D8'),
  ('unterkunft_entscheidungen', '^state:unterkunft_entscheidungen$', '[{"teil":"entscheidungen","pfad":["entscheidungen"],"form":"liste"},{"teil":"kandidaten","pfad":["kandidaten"],"form":"liste"},{"teil":"waechter","pfad":["waechter"],"form":"objekt"}]', 'D8'),
  ('unterkunft_vertraege', '^state:unterkunft_vertraege$', '[{"teil":"","pfad":["vertraege"],"form":"liste"},{"teil":"waechter","pfad":["waechter"],"form":"objekt"}]', 'D8'),
  ('unterkunft_zahlungen', '^state:unterkunft_zahlungen$', '[{"teil":"","pfad":["zahlungen"],"form":"liste"},{"teil":"waechter","pfad":["waechter"],"form":"objekt"}]', 'D8'),
  ('unterkunft_zuordnungen', '^state:unterkunft_zuordnungen$', '[{"teil":"","pfad":["zuordnungen"],"form":"liste"},{"teil":"waechter","pfad":["waechter"],"form":"objekt"}]', 'D8'),
  ('fahrgemeinschaft', '^state:fahrgemeinschaft$', '[{"teil":"","pfad":["fahrten"],"form":"liste"},{"teil":"waechter","pfad":["waechter"],"form":"objekt"}]', 'D8'),
  ('fahrgemeinschaften', '^state:fahrgemeinschaften$', '[{"teil":"","pfad":["fahrgemeinschaften"],"form":"liste"},{"teil":"waechter","pfad":["waechter"],"form":"objekt"}]', 'D8'),
  ('fahrgemeinschaft_vorschlaege', '^state:fahrgemeinschaft_vorschlaege$', '[{"teil":"vorschlaege","pfad":["vorschlaege"],"form":"liste"},{"teil":"stand","pfad":["stand"],"form":"wert"},{"teil":"staende","pfad":["staende"],"form":"objekt"}]', 'D8'),
  ('fahrgemeinschaft_probleme', '^state:fahrgemeinschaft_probleme$', '[{"teil":"","pfad":["probleme"],"form":"liste"},{"teil":"waechter","pfad":["waechter"],"form":"objekt"}]', 'D8'),
  ('fahrgemeinschaft_papierkorb', '^state:fahrgemeinschaft_papierkorb$', '[{"teil":"","pfad":[],"form":"liste"}]', 'D8'),
  ('koordination', '^state:koordination$', '[{"teil":"todos","pfad":["todos"],"form":"liste"},{"teil":"ziele","pfad":["ziele"],"form":"liste"},{"teil":"berichte","pfad":["berichte"],"form":"liste"},{"teil":"entscheidungen","pfad":["entscheidungen"],"form":"liste"}]', 'D8'),
  ('notation', '^state:notation$', '[{"teil":"bewertungEreignisse","pfad":["bewertungEreignisse"],"form":"liste"},{"teil":"stellungnahmen","pfad":["stellungnahmen"],"form":"liste"},{"teil":"notenVorschlaege","pfad":["notenVorschlaege"],"form":"liste"},{"teil":"regeln","pfad":["regeln"],"form":"wert"},{"teil":"waechter","pfad":["waechter"],"form":"objekt"}]', 'D8'),
  ('dokumentationen', '^state:dokumentationen$', '[{"teil":"eintraege","pfad":["eintraege"],"form":"liste"},{"teil":"zaehler","pfad":["zaehler"],"form":"objekt"},{"teil":"waechter","pfad":["waechter"],"form":"objekt"}]', 'D8'),
  ('dokumentregister_zeiger', '^state:dokumentregister_zeiger$', '[{"teil":"","pfad":[],"form":"liste"}]', 'D8'),
  ('datencenter', '^state:datencenter$', '[{"teil":"dokumente","pfad":["dokumente"],"form":"objekt"},{"teil":"sortFeld","pfad":["sortFeld"],"form":"wert"},{"teil":"sortRichtung","pfad":["sortRichtung"],"form":"wert"},{"teil":"kategorien","pfad":["kategorien"],"form":"wert"}]', 'D8'),
  ('rechnreg', '^state:rechnreg$', '[{"teil":"stand","pfad":["stand"],"form":"wert"}]', 'D8'),
  ('rechnungzuordnung', '^state:rechnungzuordnung$', '[{"teil":"","pfad":[],"form":"objekt"}]', 'D8'),
  ('smart_bilanz', '^state:smart-bilanz$', '[{"teil":"v","pfad":["v"],"form":"wert"}]', 'D8')

on conflict (domaene) do update
  set muster = excluded.muster, spec = excluded.spec, los = excluded.los;
