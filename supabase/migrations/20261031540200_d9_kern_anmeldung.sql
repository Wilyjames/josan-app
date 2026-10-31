-- =============================================================================
-- UMZUG D9 (31.10.2026, Los U9/D9 « Rest ») — ANMELDUNG DER D9-DOMÄNEN AM KERN
-- (K1-UMZUG-U1, 20261031160000 : kv_zeilen_domaenen → kv_zeilen_setzen).
-- =============================================================================
-- MANIFEST
--   Daten     je Domäne EINE Zeile in kv_zeilen_domaenen (los 'D9') : Muster
--             und Spezifikation, gleich kv_lese_quellen (ohne Spalte `id`).
--   Schalter  keiner wird gesetzt. read_from["schreib_zeile.<d>"] = "ein" je
--             Domäne (Runbook docs/schalter/umzug-u9.md) ; fehlt = AUS.
--   Rechte    unverändert (kein GRANT, keine Policy, kein role_permissions).
--   Client    src/lib/umzug/d9.js (zeilenDomaeneAnmelden, dieselben Spezifikationen).
--
-- NICHT HIER (eigener Weg, siehe Runbook) :
--   fileindex, chatindex            Kennungs-Listen → d9_index_setzen (20261031540100)
--   file:, foto:, geo:, geoadr:, route:   jede Entität ist ein eigener Schlüssel
--                                   (CAS des Schlüssels = CAS je Zeile)
--   statistik_wirtschaftregeln      ein einziger Wert (eine Entität)
--   dokumentkatalog, baustellenfotos_papierkorb   zusammengesetzte Kennung
--                                   (kv_lese_quellen `id`), der KERN kennt nur `id`
--
-- ROLLBACK :
--   update public.app_config set value = value - array(select 'schreib_zeile.' || domaene from public.kv_zeilen_domaenen where los = 'D9') where key = 'read_from';
--   delete from public.kv_zeilen where domaene in (select domaene from public.kv_zeilen_domaenen where los = 'D9');
--   delete from public.kv_zeilen_domaenen where los = 'D9';
-- =============================================================================

insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values
  ('chat', '^chat:konv:.+$', '[{"teil": "", "pfad": ["messages"], "form": "liste"}]', 'D9'),
  ('dispomsgs', '^state:dispomsgs$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'D9'),
  ('baustellenfotos', '^state:baustellenfotos$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9'),
  ('dateien_status', '^state:dateien_status$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9'),
  ('dateien_archiv', '^state:dateien_archiv$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9'),
  ('dokumentation_regeln', '^state:dokumentation_regeln$', '[{"teil": "schwellen", "pfad": ["schwellen"], "form": "wert"}]', 'D9'),
  ('ln_postfach', '^state:ln_postfach$', '[{"teil": "kwAbschluesse", "pfad": ["kwAbschluesse"], "form": "liste"}, {"teil": "erwartungen", "pfad": ["erwartungen"], "form": "liste"}]', 'D9'),
  ('statistik', '^state:statistik$', '[{"teil": "zuordnungen", "pfad": ["zuordnungen"], "form": "objekt"}, {"teil": "eigeneKosten", "pfad": ["eigeneKosten"], "form": "liste"}, {"teil": "papierkorb", "pfad": ["papierkorb"], "form": "liste"}, {"teil": "einstellungen", "pfad": ["einstellungen"], "form": "wert"}]', 'D9'),
  ('statistik_befunde', '^state:statistik_befunde$', '[{"teil": "befunde", "pfad": ["befunde"], "form": "liste"}]', 'D9'),
  ('statistik_entscheidungen', '^state:statistik_entscheidungen$', '[{"teil": "entscheidungen", "pfad": ["entscheidungen"], "form": "liste"}]', 'D9'),
  ('projekte', '^state:projekte$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'D9'),
  ('nachtraege', '^state:nachtraege$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'D9'),
  ('kundenkataloge', '^state:kundenkataloge$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9'),
  ('qm_freigaben', '^state:qm_freigaben$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9'),
  ('nichtkonformitaeten', '^state:nichtkonformitaeten$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'D9'),
  ('nachfassen', '^state:nachfassen$', '[{"teil": "eintraege", "pfad": ["eintraege"], "form": "objekt"}]', 'D9'),
  ('auditmappen', '^state:auditmappen$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'D9'),
  ('anschlaege', '^state:anschlaege$', '[{"teil": "items", "pfad": ["items"], "form": "liste"}, {"teil": "rufe", "pfad": ["rufe"], "form": "wert"}]', 'D9'),
  ('anschlag_lesungen', '^state:anschlag_lesungen$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9'),
  ('brett', '^state:brett$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'D9'),
  ('brettack', '^state:brettack$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9'),
  ('ketten', '^state:ketten$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'D9'),
  ('lehren', '^state:lehren$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'D9'),
  ('steuerfaelle', '^state:steuerfaelle$', '[{"teil": "faeden", "pfad": ["faeden"], "form": "objekt"}]', 'D9'),
  ('distanzmatrix', '^state:distanzmatrix$', '[{"teil": "eintraege", "pfad": ["eintraege"], "form": "objekt"}]', 'D9'),
  ('finanzen', '^state:finanzen$', '[{"teil": "rechnungen", "pfad": ["rechnungen"], "form": "liste"}, {"teil": "ausgaben", "pfad": ["ausgaben"], "form": "liste"}, {"teil": "kostenmodell", "pfad": ["kostenmodell"], "form": "liste"}, {"teil": "matpreise", "pfad": ["matpreise"], "form": "objekt"}, {"teil": "reglinks", "pfad": ["reglinks"], "form": "objekt"}, {"teil": "regZeit", "pfad": ["regZeit"], "form": "objekt"}]', 'D9'),
  ('aufgabenerinnerung', '^state:aufgabenerinnerung$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9'),
  ('aufgabenerinnerung_zurueck', '^state:aufgabenerinnerung-zurueck$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9'),
  ('buero', '^state:buero$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'D9'),
  ('bueroabschluss', '^state:bueroabschluss$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9'),
  ('buerokonfig', '^state:buerokonfig$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9'),
  ('monatsabschluss', '^state:monatsabschluss$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9'),
  ('lnklaerung', '^state:lnklaerung$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'D9'),
  ('sakrakanal', '^state:sakrakanal$', '[{"teil": "messages", "pfad": ["messages"], "form": "liste"}]', 'D9'),
  ('baustelle_delete_audit', '^state:baustelle_delete_audit$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'D9'),
  ('admin_reset_audit', '^state:admin_reset_audit$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'D9'),
  ('showroom', '^state:showroom$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'D9'),
  ('abschluss', '^state:abschluss$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9'),
  ('app_ui', '^app:ui$', '[{"teil": "lang", "pfad": ["lang"], "form": "wert"}, {"teil": "standard", "pfad": ["standard"], "form": "wert"}]', 'D9'),
  ('woerterbuch', '^state:woerterbuch$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'D9'),
  ('erloeszuordnung', '^state:erloeszuordnung$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9')
on conflict (domaene) do update set muster = excluded.muster, spec = excluded.spec, los = excluded.los;
