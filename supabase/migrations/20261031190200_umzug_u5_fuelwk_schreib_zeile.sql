-- =============================================================================
-- K1-UMZUG-U5 (31.10.2026) — UMZUG DOMÄNE FÜR DOMÄNE, Los U5 (kraftstoff),
-- Domäne fuelwk : SCHREIB-TÜR JE ZEILE auf dem KERN von K1-UMZUG-U1
-- (#43 6542012254, 20261031161100). Koordinator #43 6541726201, Deploy-Messung
-- #43 6541757205, KV-PLAN « Étape 6 ».
-- =============================================================================
-- MANIFEST
--   Domäne        fuelwk (Schlüssel state:fuelwk, kein demo:)
--   Zeilen        public.kv_zeilen (KERN, eine Zeile je teil/id, mit Version) ;
--                 der Spiegel kraftstoff_wochen folgt wie heute über trg_95 aus der
--                 KV-Kopie, die kv_zeilen_setzen in DERSELBEN Transaktion schreibt
--   Form          Wurzel-Objekt, eine Zeile je Woche (Schlüssel = Woche), wie kvs_fuelwk
--   Tür           public.kv_zeilen_setzen(p_key, p_aenderungen) (KERN, INVOKER)
--   Schalter      app_config.read_from["schreib_zeile.fuelwk"] = "ein" ;
--                 fehlt / anderer Wert = AUS = heutiger Weg (die Tür antwortet
--                 grund 'aus', der Browser schreibt den ganzen Wert wie heute)
--   Schreiber     legacy/App.jsx:1975 (spiegelSchreiben nach calcFuelWeek) über sSet
--   Rechte        unverändert : keine Policy, kein GRANT, role_permissions
--                 unberührt. Die KV-Kopie schreibt der KERN mit der RLS des
--                 Aufrufers (derselbe Schreibkreis wie heute).
--   Daten         keine. Diese Migration meldet NUR die Domäne beim KERN an
--                 (eine Zeile in kv_zeilen_domaenen). Kein Rückfüllen, kein
--                 Schalter wird gesetzt (beides nur Deploy, Runbook im RENDU).
--   Eingespielte Migrationen : keine geändert.
--
-- ROLLBACK (Reihenfolge) :
--   update public.app_config set value = value - 'schreib_zeile.fuelwk' where key = 'read_from';
--   delete from public.kv_zeilen where domaene = 'fuelwk';
--   delete from public.kv_zeilen_domaenen where domaene = 'fuelwk';
-- =============================================================================

insert into public.kv_zeilen_domaenen (domaene, muster, spec, los)
values ('fuelwk', '^state:fuelwk$', '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'U5-kraftstoff')
on conflict (domaene) do update set muster = excluded.muster, spec = excluded.spec, los = excluded.los;
