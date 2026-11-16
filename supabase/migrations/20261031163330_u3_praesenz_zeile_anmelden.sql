-- =============================================================================
-- K1-UMZUG-U3 (31.10.2026) — UMZUG DOMÄNE FÜR DOMÄNE, Los U3, Domäne 3 :
-- plan:praesenz:<tag> AM KERN (K1-UMZUG-U1, 20261031160000, #43 6542012254).
-- =============================================================================
-- MANIFEST
--   Domäne     praesenz — Schlüssel ^plan:praesenz:.+$ (demo: nie, Kern)
--   Zeilen     public.kv_zeilen (Kern) : eine Zeile je Sitzung (Objekt an der
--              Wurzel, Mitglied = Sitzungskennung des Tabs) — gleich dem
--              Spiegel plan_praesenz (kvLeseQuellen.js praesenz, O([])) und
--              kv_eintrag_spec (20261031070100).
--   Tür        public.kv_zeilen_setzen (Kern), CAS je Zeile, KV-Kopie im selben
--              Statement mit den Rechten des Aufrufers ; der Spiegel folgt.
--   Client     data/repositories/planung.js praesenzSchreiben : bei EIN zuerst
--              NUR die eigene Zeile, danach das Aufräumen abgelaufener fremder
--              Sitzungen TOLERANT (Konflikt = die fremde Sitzung lebt, bleibt).
--   Schalter   app_config.read_from["schreib_zeile.praesenz"] = "ein".
--              Fehlt = AUS = heutiger Weg (diese Migration setzt ihn NICHT).
--   Rechte     unverändert (keine Policy, kein GRANT, role_permissions unberührt).
--   Daten      keine. Rückfüllen nur durch Deploy (kv_zeilen_rueckfuellen).
--   Objekte    keine neuen : kein Eintrag in manifest-abweichungen.json nötig.
--
-- ROLLBACK :
--   update public.app_config set value = value - 'schreib_zeile.praesenz' where key = 'read_from';
--   delete from public.kv_zeilen where domaene = 'praesenz';
--   delete from public.kv_zeilen_domaenen where domaene = 'praesenz';
-- =============================================================================

insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values
  ('praesenz', '^plan:praesenz:.+$', '[{"teil": "", "pfad": [], "form": "objekt"}]', 'U3')
on conflict (domaene) do update
  set muster = excluded.muster, spec = excluded.spec, los = excluded.los;
