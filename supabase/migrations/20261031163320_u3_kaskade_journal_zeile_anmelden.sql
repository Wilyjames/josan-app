-- =============================================================================
-- K1-UMZUG-U3 (31.10.2026) — UMZUG DOMÄNE FÜR DOMÄNE, Los U3, Domäne 2 :
-- state:kaskade_journal AM KERN (K1-UMZUG-U1, 20261031160000, #43 6542012254).
-- =============================================================================
-- MANIFEST
--   Domäne     kaskade_journal — Schlüssel ^state:kaskade_journal$ (demo: nie)
--              Nicht in U1 : lib/kaskade-journal.js schreibt seinen EIGENEN
--              Schlüssel, nicht über die eventlog-Familie.
--   Zeilen     public.kv_zeilen (Kern) : eine Zeile je Absicht (Eintrag mit id,
--              kaskadeId) ; Liste an der Wurzel — gleich dem Spiegel
--              kaskade_kv_eintraege (kvLeseQuellen.js kaskaden, L([])).
--   Tür        public.kv_zeilen_setzen (Kern), CAS je Zeile, KV-Kopie im
--              selben Statement mit den Rechten des Aufrufers ; Spiegel folgen.
--              Doppelte id im Wert (geschlossene + neue Absicht gleicher id) :
--              nicht je Zeile ausdrückbar → der Client nimmt den heutigen Weg.
--   Schalter   app_config.read_from["schreib_zeile.kaskade_journal"] = "ein".
--              Fehlt = AUS = heutiger Weg (diese Migration setzt ihn NICHT).
--   Rechte     unverändert (keine Policy, kein GRANT, role_permissions unberührt).
--   Daten      keine. Rückfüllen nur durch Deploy (kv_zeilen_rueckfuellen).
--   Objekte    keine neuen : kein Eintrag in manifest-abweichungen.json nötig.
--
-- ROLLBACK :
--   update public.app_config set value = value - 'schreib_zeile.kaskade_journal' where key = 'read_from';
--   delete from public.kv_zeilen where domaene = 'kaskade_journal';
--   delete from public.kv_zeilen_domaenen where domaene = 'kaskade_journal';
-- =============================================================================

insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values
  ('kaskade_journal', '^state:kaskade_journal$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'U3')
on conflict (domaene) do update
  set muster = excluded.muster, spec = excluded.spec, los = excluded.los;
