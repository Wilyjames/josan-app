-- =============================================================================
-- K1-UMZUG-U5 (31.10.2026) — UMZUG DOMÄNE FÜR DOMÄNE, Los U5 (kraftstoff),
-- Domäne fuelreq : SCHREIB-TÜR JE ZEILE auf dem KERN von K1-UMZUG-U1
-- (#43 6542012254, 20261031161100). Koordinator #43 6541726201, Deploy-Messung
-- #43 6541757205, KV-PLAN « Étape 6 ».
-- =============================================================================
-- MANIFEST
--   Domäne        fuelreq (Schlüssel state:fuelreq, kein demo:)
--   Zeilen        public.kv_zeilen (KERN, eine Zeile je teil/id, mit Version) ;
--                 der Spiegel kraftstoff_kv_eintraege folgt wie heute über trg_95 aus der
--                 KV-Kopie, die kv_zeilen_setzen in DERSELBEN Transaktion schreibt
--   Form          die zehn Teile des Spiegels (kvs_fuelreq, 20261027020600) und dazu doppelFreigaben / doppelVersuche (Listen mit id, Doppelbeleg-Sperre 20261027120000) ; jede andere Wurzel-Änderung bleibt beim heutigen Weg
--   Tür           public.kv_zeilen_setzen(p_key, p_aenderungen) (KERN, INVOKER)
--   Schalter      app_config.read_from["schreib_zeile.fuelreq"] = "ein" ;
--                 fehlt / anderer Wert = AUS = heutiger Weg (die Tür antwortet
--                 grund 'aus', der Browser schreibt den ganzen Wert wie heute)
--   Schreiber     kraftstoff/repository.js (alle Gesten über sSet), ln/managementRepository.js:1084/1446, modules/demo/global.js:836 (demo: nie) ; der Mitarbeiter liest « en part » und schreibt wie heute über app_state_eigen_schreiben (Client : modules/kraftstoff/schreibZeile.js)
--   Rechte        unverändert : keine Policy, kein GRANT, role_permissions
--                 unberührt. Die KV-Kopie schreibt der KERN mit der RLS des
--                 Aufrufers (derselbe Schreibkreis wie heute).
--   Daten         keine. Diese Migration meldet NUR die Domäne beim KERN an
--                 (eine Zeile in kv_zeilen_domaenen). Kein Rückfüllen, kein
--                 Schalter wird gesetzt (beides nur Deploy, Runbook im RENDU).
--   Eingespielte Migrationen : keine geändert.
--
-- ROLLBACK (Reihenfolge) :
--   update public.app_config set value = value - 'schreib_zeile.fuelreq' where key = 'read_from';
--   delete from public.kv_zeilen where domaene = 'fuelreq';
--   delete from public.kv_zeilen_domaenen where domaene = 'fuelreq';
-- =============================================================================

insert into public.kv_zeilen_domaenen (domaene, muster, spec, los)
values ('fuelreq', '^state:fuelreq$', '[{"teil": "anfragen", "pfad": ["anfragen"], "form": "liste"}, {"teil": "transaktionen", "pfad": ["transaktionen"], "form": "liste"}, {"teil": "belege", "pfad": ["belege"], "form": "liste"}, {"teil": "bewegungen", "pfad": ["bewegungen"], "form": "liste"}, {"teil": "konten", "pfad": ["konten"], "form": "objekt"}, {"teil": "chats", "pfad": ["chats"], "form": "liste"}, {"teil": "rueckzahlungen", "pfad": ["rueckzahlungen"], "form": "liste"}, {"teil": "lohnabzuege", "pfad": ["lohnabzuege"], "form": "liste"}, {"teil": "belegverluste", "pfad": ["belegverluste"], "form": "liste"}, {"teil": "verbrauchRegeln", "pfad": ["verbrauchRegeln"], "form": "wert"}, {"teil": "doppelFreigaben", "pfad": ["doppelFreigaben"], "form": "liste"}, {"teil": "doppelVersuche", "pfad": ["doppelVersuche"], "form": "liste"}]'::jsonb, 'U5-kraftstoff')
on conflict (domaene) do update set muster = excluded.muster, spec = excluded.spec, los = excluded.los;
