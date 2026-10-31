-- =============================================================================
-- UMZUG Los U8/D8 (31.10.2026) — NACHTRAG : Write-Skew, Stand-Zeile, Eigen-Weg.
-- Ersetzt die Anmeldung von 20261031530000 (Zeilen los = 'U8') durch den Stand
-- von src/lib/umzug/u8Domaenen.js (u8ServerSpec) ; die Bank verlangt Gleichheit.
-- =============================================================================
-- ① WRITE-SKEW (Pflicht-Nachtrag Review U5). Regeln über mehrere Einträge, die
--    bisher das CAS des ganzen Schlüssels schützte :
--    (a) BLEIBEN BEIM GANZEN WERT (Anmeldung entfernt) :
--        unterkunft_regeln, unterkunft_entscheidung_regeln, fahrgemeinschaft_regeln
--        (Schwellen über mehrere Felder) ; planungsfaelle (Doppelt-Prüfung offener
--        Fälle über die ganze Liste, Wurzel-Liste ohne Platz für einen Wächter).
--    (b) WÄCHTER-ZEILE : Teil `waechter` (Objekt, eine Zeile je Bereich) bei
--        unterkunft (Haus name|adresse ; Person je Belegung), unterkunft_zuordnungen
--        (Unterkunft : Anteile = 100 %, Kapazität), unterkunft_vertraege (Unterkunft),
--        unterkunft_zahlungen (Unterkunft × Monat), unterkunft_entscheidungen
--        (Person × Baustelle × Beginn : eine lebende Entscheidung, ein Kandidat),
--        fahrgemeinschaft / fahrgemeinschaften (Tag × Baustelle, Tag × Person,
--        Quell-Vorschlag), fahrgemeinschaft_probleme (Fahrgemeinschaft), notation
--        (Bewertung je Quelle × Bezug × Person, Notenvorschlag je Quelle × Bezug),
--        dokumentationen (Linie ; dazu der Zähler als eigene Zeile).
--        Den Wächter setzt die Client-Anmeldung (u8Anmelden) bei jeder Geste, die
--        einen Eintrag des Bereichs berührt : zwei gleichzeitige Gesten im selben
--        Bereich kollidieren an dieser Zeile, benannt.
-- ② fahrgemeinschaft_vorschlaege : Teil `staende` (Stand je Tag × Baustelle) ;
--    `stand` schreibt keine Geste mehr (war eine heiße Zeile).
-- ③ Eigen-Weg : ein « en part » gelesener Schlüssel (MA) geht nie durch die Tür —
--    nur Client (u8Anmelden), hier nichts.
--
-- RECHTE. Keine. Nur Datenzeilen der KERN-Tabelle (los U8).
-- ROLLBACK : die Zeilen von 20261031530000 wieder einspielen (siehe dort) ;
--   delete from public.kv_zeilen where domaene in (...) and teil in ('waechter', 'staende') ist NICHT nötig
--   (die KV ist durchgehend gültig) ; Schalter schreib_zeile.<d> aus.
-- =============================================================================

delete from public.kv_zeilen_domaenen
 where los = 'U8' and domaene in ('unterkunft_regeln', 'unterkunft_entscheidung_regeln', 'fahrgemeinschaft_regeln', 'planungsfaelle');

insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values
  ('unterkunft', '^state:unterkunft$', '[{"teil":"","pfad":["unterkuenfte"],"form":"liste"},{"teil":"waechter","pfad":["waechter"],"form":"objekt"}]', 'U8'),
  ('unterkunft_elmarke', '^state:unterkunft:elmarke$', '[{"teil":"","pfad":["marken"],"form":"liste"}]', 'U8'),
  ('unterkunft_entscheidungen', '^state:unterkunft_entscheidungen$', '[{"teil":"entscheidungen","pfad":["entscheidungen"],"form":"liste"},{"teil":"kandidaten","pfad":["kandidaten"],"form":"liste"},{"teil":"waechter","pfad":["waechter"],"form":"objekt"}]', 'U8'),
  ('unterkunft_vertraege', '^state:unterkunft_vertraege$', '[{"teil":"","pfad":["vertraege"],"form":"liste"},{"teil":"waechter","pfad":["waechter"],"form":"objekt"}]', 'U8'),
  ('unterkunft_zahlungen', '^state:unterkunft_zahlungen$', '[{"teil":"","pfad":["zahlungen"],"form":"liste"},{"teil":"waechter","pfad":["waechter"],"form":"objekt"}]', 'U8'),
  ('unterkunft_zuordnungen', '^state:unterkunft_zuordnungen$', '[{"teil":"","pfad":["zuordnungen"],"form":"liste"},{"teil":"waechter","pfad":["waechter"],"form":"objekt"}]', 'U8'),
  ('fahrgemeinschaft', '^state:fahrgemeinschaft$', '[{"teil":"","pfad":["fahrten"],"form":"liste"},{"teil":"waechter","pfad":["waechter"],"form":"objekt"}]', 'U8'),
  ('fahrgemeinschaften', '^state:fahrgemeinschaften$', '[{"teil":"","pfad":["fahrgemeinschaften"],"form":"liste"},{"teil":"waechter","pfad":["waechter"],"form":"objekt"}]', 'U8'),
  ('fahrgemeinschaft_vorschlaege', '^state:fahrgemeinschaft_vorschlaege$', '[{"teil":"vorschlaege","pfad":["vorschlaege"],"form":"liste"},{"teil":"stand","pfad":["stand"],"form":"wert"},{"teil":"staende","pfad":["staende"],"form":"objekt"}]', 'U8'),
  ('fahrgemeinschaft_probleme', '^state:fahrgemeinschaft_probleme$', '[{"teil":"","pfad":["probleme"],"form":"liste"},{"teil":"waechter","pfad":["waechter"],"form":"objekt"}]', 'U8'),
  ('fahrgemeinschaft_papierkorb', '^state:fahrgemeinschaft_papierkorb$', '[{"teil":"","pfad":[],"form":"liste"}]', 'U8'),
  ('koordination', '^state:koordination$', '[{"teil":"todos","pfad":["todos"],"form":"liste"},{"teil":"ziele","pfad":["ziele"],"form":"liste"},{"teil":"berichte","pfad":["berichte"],"form":"liste"},{"teil":"entscheidungen","pfad":["entscheidungen"],"form":"liste"}]', 'U8'),
  ('notation', '^state:notation$', '[{"teil":"bewertungEreignisse","pfad":["bewertungEreignisse"],"form":"liste"},{"teil":"stellungnahmen","pfad":["stellungnahmen"],"form":"liste"},{"teil":"notenVorschlaege","pfad":["notenVorschlaege"],"form":"liste"},{"teil":"regeln","pfad":["regeln"],"form":"wert"},{"teil":"waechter","pfad":["waechter"],"form":"objekt"}]', 'U8'),
  ('dokumentationen', '^state:dokumentationen$', '[{"teil":"eintraege","pfad":["eintraege"],"form":"liste"},{"teil":"zaehler","pfad":["zaehler"],"form":"objekt"},{"teil":"waechter","pfad":["waechter"],"form":"objekt"}]', 'U8'),
  ('dokumentregister_zeiger', '^state:dokumentregister_zeiger$', '[{"teil":"","pfad":[],"form":"liste"}]', 'U8'),
  ('datencenter', '^state:datencenter$', '[{"teil":"dokumente","pfad":["dokumente"],"form":"objekt"},{"teil":"sortFeld","pfad":["sortFeld"],"form":"wert"},{"teil":"sortRichtung","pfad":["sortRichtung"],"form":"wert"},{"teil":"kategorien","pfad":["kategorien"],"form":"wert"}]', 'U8'),
  ('rechnreg', '^state:rechnreg$', '[{"teil":"stand","pfad":["stand"],"form":"wert"}]', 'U8'),
  ('rechnungzuordnung', '^state:rechnungzuordnung$', '[{"teil":"","pfad":[],"form":"objekt"}]', 'U8'),
  ('smart_bilanz', '^state:smart-bilanz$', '[{"teil":"v","pfad":["v"],"form":"wert"}]', 'U8')

on conflict (domaene) do update
  set muster = excluded.muster, spec = excluded.spec, los = excluded.los;
