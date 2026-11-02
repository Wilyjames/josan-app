-- =============================================================================
-- K1-UMZUG-U5 (31.10.2026) — fuelreq : WRITE-SKEW. Die Teile mit einer Regel
-- über MEHRERE Einträge bleiben beim CAS des Schlüssels (Deploy-Review KERN v2
-- 31.10. 11:07Z « WRITE-SKEW », Auftrag des Koordinators an U5).
-- =============================================================================
-- MANIFEST
--   Domäne        fuelreq (Schlüssel state:fuelreq) — Anmeldung aus
--                 20261031190000 (wird NICHT geändert) hier ENGER gestellt
--   Je Zeile      nur noch chats (Liste mit id) und verbrauchRegeln (Wert)
--   Ganzer Wert   anfragen, transaktionen, belege, bewegungen, konten,
--                 lohnabzuege, rueckzahlungen, belegverluste, doppelFreigaben,
--                 doppelVersuche : nicht mehr in der Spezifikation. Eine Geste,
--                 die einen davon ändert, ist für kv_zeilen_setzen nicht
--                 ausdrückbar (der Client rechnet null → ZEILE_BLOB, heutiger
--                 Weg mit dem CAS des Schlüssels) ; ein direkter Aufruf der Tür
--                 mit einem dieser Teile endet mit 22023 « Teil unbekannt ».
--   WARUM         je Zeile kollidieren nur GEMEINSAME Zeilen ; diese Regeln
--                 lesen andere Einträge als die, die sie schreiben :
--                 Schuld/Saldo = Summe über bewegungen (lohnabzugVorschlagen /
--                 -Bestaetigen, annehmen, vorschussFehlend), ein « vorgeschlagen »
--                 je Mitarbeiter, eine offene Rückzahlung je Anfrage, Storno je
--                 refId einmal, Doppelbeleg-Sperre über alle belege,
--                 clientRequestId einmal je Anfrage. Inventar : DELTA #36.
--   Schalter      unverändert schreib_zeile.fuelreq (Standard AUS)
--   Rechte        unverändert. Daten : keine (nur die Anmeldezeile).
--   Zurück auf Zeilen erst mit Prüfzeilen des KERNS (pruefen [{teil,id,alt}])
--   oder einer Wächter-Zeile je Regel — neue Migration.
--
-- ROLLBACK : die Spezifikation aus 20261031190000 wieder setzen
--   update public.kv_zeilen_domaenen set spec = <spec aus 20261031190000> where domaene = 'fuelreq';
--   (Zeilen der entfernten Teile in kv_zeilen bleiben stehen ; vor einem EIN :
--    delete from public.kv_zeilen where domaene = 'fuelreq', dann Rückfüllen)
-- =============================================================================

update public.kv_zeilen_domaenen
   set spec = '[{"teil": "chats", "pfad": ["chats"], "form": "liste"}, {"teil": "verbrauchRegeln", "pfad": ["verbrauchRegeln"], "form": "wert"}]'::jsonb,
       los = 'U5-kraftstoff (write-skew)'
 where domaene = 'fuelreq';
