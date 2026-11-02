-- =============================================================================
-- K1-UMZUG-U3 (31.10.2026) — UMZUG DOMÄNE FÜR DOMÄNE, Los U3, Domäne 1 :
-- state:lohnsaetze AM KERN (K1-UMZUG-U1, 20261031160000, #43 6542012254).
-- =============================================================================
-- MANIFEST
--   Domäne     lohnsaetze — Schlüssel ^state:lohnsaetze$ (demo: nie, Kern)
--   Zeilen     public.kv_zeilen (Kern) : loehne = eine Zeile je Person ;
--              funktionsZusaetze, zuschlaege, vma = je eine Zeile (id '')
--              Spezifikation = kv_eintrag_spec('state:lohnsaetze')
--              (20261031070100) = lib/kvEintraege.js SPEC = Spiegel
--              lohnsatz_kv_eintraege (20261031070000).
--   Tür        public.kv_zeilen_setzen (Kern), CAS je Zeile, KV-Kopie im
--              selben Statement mit den Rechten des Aufrufers ; die Spiegel
--              (kvs_lohnsaetze_voll : lohn_stundensaetze + lohnsatz_kv_eintraege)
--              folgen über trg_95 wie heute.
--   Schalter   app_config.read_from["schreib_zeile.lohnsaetze"] = "ein".
--              Fehlt = AUS = heutiger Weg (diese Migration setzt ihn NICHT).
--   Rechte     unverändert : keine Policy, kein GRANT, role_permissions
--              unberührt. Schreibkreis = RLS von app_state (lohn.write bzw.
--              lohn.saetze_pflegen, wie heute).
--   Daten      keine. Rückfüllen kv_zeilen nur durch Deploy
--              (kv_zeilen_rueckfuellen('lohnsaetze', false) = Vorschau).
--   Objekte    keine neuen (nur eine Zeile in kv_zeilen_domaenen) : kein
--              Eintrag in supabase/baseline/manifest-abweichungen.json nötig.
--
-- ROLLBACK :
--   update public.app_config set value = value - 'schreib_zeile.lohnsaetze' where key = 'read_from';
--   delete from public.kv_zeilen where domaene = 'lohnsaetze';
--   delete from public.kv_zeilen_domaenen where domaene = 'lohnsaetze';
-- =============================================================================

insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values
  ('lohnsaetze', '^state:lohnsaetze$',
   '[{"teil": "loehne", "pfad": ["loehne"], "form": "objekt"}, {"teil": "funktionsZusaetze", "pfad": ["funktionsZusaetze"], "form": "wert"}, {"teil": "zuschlaege", "pfad": ["zuschlaege"], "form": "wert"}, {"teil": "vma", "pfad": ["vma"], "form": "wert"}]',
   'U3')
on conflict (domaene) do update
  set muster = excluded.muster, spec = excluded.spec, los = excluded.los;
