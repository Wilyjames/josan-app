-- =============================================================================
-- 20261031560200 · K1-BAU-U4E · Hotfix r363.7.1 — state:material : DIE ANMELDUNG
-- AM KERN AUF DIE 4 ZEILEN-TEILE EINGEENGT (Auflage R27 A1, #43 6543933798).
-- =============================================================================
-- BEFUND. 20261031180000_u4_material_schreib_zeile.sql meldet `material` in
-- kv_zeilen_domaenen mit ALLEN 10 Teilen an, auch den 6 Regel-Teilen. Die
-- Write-Skew-Sperre sitzt nur im Client (src/modules/material/schreibZeile.js :
-- regelTeilGeaendert → ZEILE_BLOB, MATERIAL_REGEL_TEILE). Ein direkter Aufruf
-- von kv_zeilen_setzen mit z. B. `bewegungen` wird bei Schalter EIN angenommen —
-- je Zeile gewännen zwei Geräte, die beide die letzte Einheit ausgeben.
--
-- MANIFEST
--   Domäne        material (Schlüssel ^state:material$) — Anmeldung aus
--                 20261031180000 (wird NICHT geändert) hier ENGER gestellt,
--                 wie U5 es für fuelreq tat (20261031190300).
--   Je Zeile      nur noch die 4 Teile, die der Client wirklich als Zeile
--                 schreibt (schreibZeile.js : alle 10 minus MATERIAL_REGEL_TEILE) :
--                   audit (liste), vorschlagEntscheidungen (objekt),
--                   qrEinzelKategorien (objekt), geloeschteStammdaten (wert)
--                 — Pfad und Form Zeichen für Zeichen wie in 180000.
--   Ganzer Wert   inventar, bewegungen, rueckgaben, verbrauch, nichtErhalten,
--                 baustellenQr : nicht mehr in der Spezifikation. Ein direkter
--                 Aufruf der Tür mit einem dieser Teile endet mit 22023
--                 « Teil … unbekannt » und schreibt nichts ; der Client schickt
--                 sie ohnehin nie (ZEILE_BLOB, heutiger Weg mit dem CAS des
--                 Schlüssels) — er bleibt unverändert.
--   WARUM         Regeln über MEHRERE Einträge (Bestand über bewegungen/verbrauch,
--                 Rückgabe-Obergrenze, Einheit an einem Ort, « schon erfasst »,
--                 Storno/Transfer, Code je Artikel eindeutig, Baustellen-QR-Jeton
--                 eindeutig, offene Nicht-erhalten-Meldung je Schicht) — Liste
--                 mit Fundstelle im Kommentar zu MATERIAL_REGEL_TEILE.
--   Daten         NUR die Anmeldezeile (spec, los). KEINE Zeile in kv_zeilen wird
--                 gelöscht oder geändert : vorhandene Zeilen der 6 entfernten
--                 Teile bleiben als Spur stehen (kein Leseweg liest kv_zeilen ;
--                 gelesen wird über den KV). Der Nachzieh-Auslöser
--                 (kv_zeilen_blob_nachziehen) bucht ab jetzt nur noch die 4 Teile.
--   Schalter      unverändert read_from["schreib_zeile.material"] (auf Prod EIN
--                 seit 31.10. 21:42Z) ; diese Migration setzt keinen Schalter.
--   Rechte        unverändert : keine Policy, kein GRANT, keine Rolle, kein
--                 role_permissions. Die Tür ist weiter SECURITY INVOKER.
--   REJOUABLE     ein zweiter Lauf setzt dieselbe Spezifikation (idempotent) ;
--                 fehlt die Anmeldung (180000 nicht eingespielt), tut er nichts.
--   Bank          src/__tests__/k1/r3637-u4-material-anmeldung-eng-pglite.test.js
--
-- RÜCKWEG (ROLLBACK) — die Spezifikation aus 20261031180000 wieder setzen :
--   update public.kv_zeilen_domaenen set spec = '[{"teil": "inventar", "pfad": ["inventar"], "form": "liste"},
--     {"teil": "bewegungen", "pfad": ["bewegungen"], "form": "liste"}, {"teil": "rueckgaben", "pfad": ["rueckgaben"], "form": "liste"},
--     {"teil": "verbrauch", "pfad": ["verbrauch"], "form": "liste"}, {"teil": "nichtErhalten", "pfad": ["nichtErhalten"], "form": "liste"},
--     {"teil": "audit", "pfad": ["audit"], "form": "liste"}, {"teil": "vorschlagEntscheidungen", "pfad": ["vorschlagEntscheidungen"], "form": "objekt"},
--     {"teil": "qrEinzelKategorien", "pfad": ["qrEinzelKategorien"], "form": "objekt"}, {"teil": "baustellenQr", "pfad": ["baustellenQr"], "form": "objekt"},
--     {"teil": "geloeschteStammdaten", "pfad": ["geloeschteStammdaten"], "form": "wert"}]'::jsonb, los = 'U4'
--    where domaene = 'material';
--   Danach sind die Zeilen der 6 Teile in kv_zeilen ALT (der Auslöser hat sie
--   nicht mehr nachgezogen) : vor einem erneuten Weiten erst Schalter AUS, die
--   Zeilen dieser 6 Teile neu rückfüllen (kv_zeilen_rueckfuellen('material', true)
--   füllt nur fehlende) — das fährt nur Deploy. Der Rückweg öffnet die
--   Write-Skew-Lücke R27 A1 wieder.
-- =============================================================================

update public.kv_zeilen_domaenen
   set spec = '[{"teil": "audit", "pfad": ["audit"], "form": "liste"},
                {"teil": "vorschlagEntscheidungen", "pfad": ["vorschlagEntscheidungen"], "form": "objekt"},
                {"teil": "qrEinzelKategorien", "pfad": ["qrEinzelKategorien"], "form": "objekt"},
                {"teil": "geloeschteStammdaten", "pfad": ["geloeschteStammdaten"], "form": "wert"}]'::jsonb,
       los = 'U4 (write-skew, r363.7.1)'
 where domaene = 'material';
