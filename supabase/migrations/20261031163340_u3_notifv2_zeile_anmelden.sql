-- =============================================================================
-- K1-UMZUG-U3 (31.10.2026) — UMZUG DOMÄNE FÜR DOMÄNE, Los U3, Domäne 4 :
-- state:notifv2 AM KERN (K1-UMZUG-U1, 20261031160000 / v2 20261031160200,
-- #43 6542012254 / 6542276989).
-- =============================================================================
-- MANIFEST
--   Domäne     notifv2 — Schlüssel ^state:notifv2$ (demo: nie, Kern)
--   Lage Prod  (Deploy #43 6541757205) read_from.notifications = tables,
--              notifications:kv = aus : die Glocken gehen schon je Zeile in
--              public.notifications (glocke_senden / glocke_zurueckziehen,
--              Klasse B) ; der KV-Wert wird dann nicht mehr geschrieben. Diese
--              Anmeldung betrifft NUR die KV-Kopie (notifications:kv nicht aus,
--              Modus kv/dual) : dort schrieb der Client die GANZE Liste.
--   Zeilen     public.kv_zeilen (Kern) : eine Zeile je Glocke (Liste mit id an
--              der Wurzel). Ein app_state-Spiegel fehlte ; kv_zeilen IST jetzt
--              die Zeile, Rückfüllen mit Vorschau/Zählung über den Kern
--              (kv_zeilen_rueckfuellen('notifv2', false) / kv_zeilen_paritaet).
--   Tür        public.kv_zeilen_setzen (Kern), CAS je Zeile, KV-Kopie im
--              selben Statement mit den Rechten des Aufrufers (RLS « eigene
--              Einträge » 20261027035900 urteilt wie heute).
--   Schalter   app_config.read_from["schreib_zeile.notifv2"] = "ein".
--              Fehlt = AUS = heutiger Weg (diese Migration setzt ihn NICHT).
--   Rechte     unverändert (keine Policy, kein GRANT, role_permissions unberührt).
--   Daten      keine. Rückfüllen nur durch Deploy.
--   Objekte    keine neuen : kein Eintrag in manifest-abweichungen.json nötig.
--
-- ROLLBACK :
--   update public.app_config set value = value - 'schreib_zeile.notifv2' where key = 'read_from';
--   delete from public.kv_zeilen where domaene = 'notifv2';
--   delete from public.kv_zeilen_domaenen where domaene = 'notifv2';
-- =============================================================================

insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values
  ('notifv2', '^state:notifv2$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'U3')
on conflict (domaene) do update
  set muster = excluded.muster, spec = excluded.spec, los = excluded.los;
