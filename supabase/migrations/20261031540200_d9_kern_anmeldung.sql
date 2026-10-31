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
-- WRITE-SKEW (Pflicht-Nachtrag 31.10.) — BLEIBEN BLOB (Lösung a), weil eine
-- Regel über MEHRERE Einträge desselben Schlüssels geht, die das CAS des ganzen
-- Schlüssels heute schützt und das CAS je Zeile nicht mehr schützen würde
-- (Liste mit Fundstelle : docs/schalter/umzug-u9.md « Write-Skew ») :
--   chat (sendeSchluessel), nichtkonformitaeten, auditmappen, statistik_befunde,
--   statistik_entscheidungen, ln_postfach, lnklaerung, sakrakanal, projekte,
--   nachtraege, finanzen, statistik, baustelle_delete_audit, buero, anschlaege
--
-- ROLLBACK :
--   update public.app_config set value = value - array(select 'schreib_zeile.' || domaene from public.kv_zeilen_domaenen where los = 'D9') where key = 'read_from';
--   delete from public.kv_zeilen where domaene in (select domaene from public.kv_zeilen_domaenen where los = 'D9');
--   delete from public.kv_zeilen_domaenen where los = 'D9';
-- =============================================================================

insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values
  ('dispomsgs', '^state:dispomsgs$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'D9'),
  ('baustellenfotos', '^state:baustellenfotos$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9'),
  ('dateien_status', '^state:dateien_status$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9'),
  ('dateien_archiv', '^state:dateien_archiv$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9'),
  ('dokumentation_regeln', '^state:dokumentation_regeln$', '[{"teil": "schwellen", "pfad": ["schwellen"], "form": "wert"}]', 'D9'),
  ('kundenkataloge', '^state:kundenkataloge$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9'),
  ('qm_freigaben', '^state:qm_freigaben$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9'),
  ('nachfassen', '^state:nachfassen$', '[{"teil": "eintraege", "pfad": ["eintraege"], "form": "objekt"}]', 'D9'),
  ('anschlag_lesungen', '^state:anschlag_lesungen$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9'),
  ('brett', '^state:brett$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'D9'),
  ('brettack', '^state:brettack$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9'),
  ('ketten', '^state:ketten$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'D9'),
  ('lehren', '^state:lehren$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'D9'),
  ('steuerfaelle', '^state:steuerfaelle$', '[{"teil": "faeden", "pfad": ["faeden"], "form": "objekt"}]', 'D9'),
  ('distanzmatrix', '^state:distanzmatrix$', '[{"teil": "eintraege", "pfad": ["eintraege"], "form": "objekt"}]', 'D9'),
  ('aufgabenerinnerung', '^state:aufgabenerinnerung$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9'),
  ('aufgabenerinnerung_zurueck', '^state:aufgabenerinnerung-zurueck$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9'),
  ('bueroabschluss', '^state:bueroabschluss$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9'),
  ('buerokonfig', '^state:buerokonfig$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9'),
  ('monatsabschluss', '^state:monatsabschluss$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9'),
  ('admin_reset_audit', '^state:admin_reset_audit$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'D9'),
  ('showroom', '^state:showroom$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'D9'),
  ('abschluss', '^state:abschluss$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9'),
  ('app_ui', '^app:ui$', '[{"teil": "lang", "pfad": ["lang"], "form": "wert"}, {"teil": "standard", "pfad": ["standard"], "form": "wert"}]', 'D9'),
  ('woerterbuch', '^state:woerterbuch$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'D9'),
  ('erloeszuordnung', '^state:erloeszuordnung$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'D9')
on conflict (domaene) do update set muster = excluded.muster, spec = excluded.spec, los = excluded.los;
