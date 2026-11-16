-- =============================================================================
-- 20261101565100 · K1-BAU-ZEILE-A — ANMELDUNG DER LETZTEN BLOB-DOMÄNEN AM KERN (kv_zeilen_domaenen, los 'ZEILE-A').
-- Inhaber-Weisung 01.11. (~01:55 Paris, Auftrag K1-BAU-ZEILE-A) : « ils doivent basculer..je tai dit que
-- tout doit avoir leur ligne..plus rien ds les block ».
-- =============================================================================
-- MANIFEST
--   Daten     je Domäne EINE Zeile in kv_zeilen_domaenen (los 'ZEILE-A') : Muster und Spezifikation,
--             gleich kv_lese_quellen (Teil, Pfad, Form, `id`) — Ausnahmen : fahrgemeinschaft_regeln,
--             unterkunft_regeln, unterkunft_entscheidung_regeln (kv_lese_quellen « wert » an der Wurzel → hier
--             « objekt » : ein Feld je Zeile, ein Wächter-Bereich für den ganzen Wert), lohnkonfig (« objekt »
--             wie kv_lese_quellen), notifstatus (kv_lese_quellen Form « notifstatus » → hier « objekt » : ein
--             Namensraum je Zeile). Client : src/lib/umzug/zeileA.js (ZEILE_A_DOMAENEN), angemeldet in d9.js.
--   17 Write-Skew (D9) : chat (W), nichtkonformitaeten (W), auditmappen (W), statistik_befunde (W), statistik_entscheidungen (W), ln_postfach (W), lnklaerung (W), sakrakanal (W), projekte (W), nachtraege (W), finanzen (W), statistik (W), baustelle_delete_audit (W), buero (W), anschlaege (W), admin_reset_audit (W), woerterbuch (W)
--   2 offen (zusammengesetzte Kennung, KERN v2b liest `id`) : dokumentkatalog (W), baustellenfotos_papierkorb
--   W4-Spiegel ohne Anmeldung : antraege (W), azkkorrektur (W), bareme, dokumentregister, fahrgemeinschaft_regeln (W), lnanfragen (W), lohnexporte (W), lohnklaerung (W), lohnkonditionen (W), lohnkonfig (W), notifstatus, planungsfaelle (W), sentinelle, sonstige_antraege (W), unterkunft_entscheidung_regeln (W), unterkunft_regeln (W)
--             (W) = mit Wächter-Zeile je Bereich (KERN v2i, 20261101565000) ; Bereiche und Regel je Domäne :
--             docs/schalter/umzug-u9.md « ZEILE-A ».
--   Schon am KERN (nicht hier) : kaskaden = state:kaskade_journal (Domäne kaskade_journal, U3).
--   Eigen-Schlüssel monatsabschluss, buerokonfig, bueroabschluss : schon angemeldet (20261031540200) ;
--             Teilsicht-Sicherung in der Tür (20261101565000).
--   Schalter  keiner wird gesetzt. read_from["schreib_zeile.<d>"] = "ein" je Domäne (Runbook) ; fehlt = AUS.
--   Rechte    unverändert (kein GRANT, keine Policy, kein role_permissions). Die Tür schreibt die KV-Kopie
--             mit den Rechten des Aufrufers (INVOKER, RLS wie heute).
-- ROLLBACK :
--   update public.app_config set value = value - array(select 'schreib_zeile.' || domaene from public.kv_zeilen_domaenen where los = 'ZEILE-A') where key = 'read_from';
--   delete from public.kv_zeilen_waechter w using public.kv_zeilen_domaenen d where d.los = 'ZEILE-A' and w.schluessel ~ d.muster;
--   delete from public.kv_zeilen where domaene in (select domaene from public.kv_zeilen_domaenen where los = 'ZEILE-A');
--   delete from public.kv_zeilen_domaenen where los = 'ZEILE-A';
-- =============================================================================

insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values
  ('chat', '^chat:konv:.+$', '[{"teil": "", "pfad": ["messages"], "form": "liste"}]', 'ZEILE-A'),
  ('nichtkonformitaeten', '^state:nichtkonformitaeten$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'ZEILE-A'),
  ('auditmappen', '^state:auditmappen$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'ZEILE-A'),
  ('statistik_befunde', '^state:statistik_befunde$', '[{"teil": "befunde", "pfad": ["befunde"], "form": "liste"}]', 'ZEILE-A'),
  ('statistik_entscheidungen', '^state:statistik_entscheidungen$', '[{"teil": "entscheidungen", "pfad": ["entscheidungen"], "form": "liste"}]', 'ZEILE-A'),
  ('ln_postfach', '^state:ln_postfach$', '[{"teil": "kwAbschluesse", "pfad": ["kwAbschluesse"], "form": "liste"},{"teil": "erwartungen", "pfad": ["erwartungen"], "form": "liste"}]', 'ZEILE-A'),
  ('lnklaerung', '^state:lnklaerung$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'ZEILE-A'),
  ('sakrakanal', '^state:sakrakanal$', '[{"teil": "messages", "pfad": ["messages"], "form": "liste"}]', 'ZEILE-A'),
  ('projekte', '^state:projekte$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'ZEILE-A'),
  ('nachtraege', '^state:nachtraege$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'ZEILE-A'),
  ('finanzen', '^state:finanzen$', '[{"teil": "rechnungen", "pfad": ["rechnungen"], "form": "liste"},{"teil": "ausgaben", "pfad": ["ausgaben"], "form": "liste"},{"teil": "kostenmodell", "pfad": ["kostenmodell"], "form": "liste"},{"teil": "matpreise", "pfad": ["matpreise"], "form": "objekt"},{"teil": "reglinks", "pfad": ["reglinks"], "form": "objekt"},{"teil": "regZeit", "pfad": ["regZeit"], "form": "objekt"}]', 'ZEILE-A'),
  ('statistik', '^state:statistik$', '[{"teil": "zuordnungen", "pfad": ["zuordnungen"], "form": "objekt"},{"teil": "eigeneKosten", "pfad": ["eigeneKosten"], "form": "liste"},{"teil": "papierkorb", "pfad": ["papierkorb"], "form": "liste"},{"teil": "einstellungen", "pfad": ["einstellungen"], "form": "wert"}]', 'ZEILE-A'),
  ('baustelle_delete_audit', '^state:baustelle_delete_audit$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'ZEILE-A'),
  ('buero', '^state:buero$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'ZEILE-A'),
  ('anschlaege', '^state:anschlaege$', '[{"teil": "items", "pfad": ["items"], "form": "liste"},{"teil": "rufe", "pfad": ["rufe"], "form": "wert"}]', 'ZEILE-A'),
  ('admin_reset_audit', '^state:admin_reset_audit$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'ZEILE-A'),
  ('woerterbuch', '^state:woerterbuch$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'ZEILE-A'),
  ('dokumentkatalog', '^state:dokumentkatalog$', '[{"teil": "", "pfad": [], "form": "liste", "id": ["version", "beobachtetAb"]}]', 'ZEILE-A'),
  ('baustellenfotos_papierkorb', '^state:baustellenfotos_papierkorb$', '[{"teil": "", "pfad": [], "form": "liste", "id": ["baustelleKey", "id"]}]', 'ZEILE-A'),
  ('antraege', '^state:antraege$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'ZEILE-A'),
  ('azkkorrektur', '^state:azkkorrektur$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'ZEILE-A'),
  ('bareme', '^state:bareme$', '[{"teil": "", "pfad": ["historie"], "form": "liste", "id": ["abIso", "baremId"]}]', 'ZEILE-A'),
  ('dokumentregister', '^state:dokumentregister$', '[{"teil": "", "pfad": [], "form": "liste", "id": "wurzel"}]', 'ZEILE-A'),
  ('fahrgemeinschaft_regeln', '^state:fahrgemeinschaft_regeln$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'ZEILE-A'),
  ('lnanfragen', '^state:lnanfragen$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'ZEILE-A'),
  ('lohnexporte', '^state:lohnexporte$', '[{"teil": "items", "pfad": ["items"], "form": "liste"}]', 'ZEILE-A'),
  ('lohnklaerung', '^state:lohnklaerung$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'ZEILE-A'),
  ('lohnkonditionen', '^state:lohnkonditionen$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'ZEILE-A'),
  ('lohnkonfig', '^state:lohnkonfig$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'ZEILE-A'),
  ('notifstatus', '^state:notifstatus$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'ZEILE-A'),
  ('planungsfaelle', '^state:planungsfaelle$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'ZEILE-A'),
  ('sentinelle', '^state:sentinelle$', '[{"teil": "konstate", "pfad": ["konstate"], "form": "liste", "id": ["art", "schluessel", "am"]}]', 'ZEILE-A'),
  ('sonstige_antraege', '^state:sonstige_antraege$', '[{"teil": "antraege", "pfad": ["antraege"], "form": "liste"},{"teil": "checkins", "pfad": ["checkins"], "form": "liste"}]', 'ZEILE-A'),
  ('unterkunft_entscheidung_regeln', '^state:unterkunft_entscheidung_regeln$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'ZEILE-A'),
  ('unterkunft_regeln', '^state:unterkunft_regeln$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'ZEILE-A')
on conflict (domaene) do update set muster = excluded.muster, spec = excluded.spec, los = excluded.los;
