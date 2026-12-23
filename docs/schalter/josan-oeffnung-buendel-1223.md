# `josan:oeffnung_buendel_1223` — Öffnung der App: eine Anfrage statt vieler (23.12.2026, SRV2-SCHNELL)

Ort: `public.app_config`, `key = 'read_from'`, Eintrag `"josan:oeffnung_buendel_1223"`. Nur `"an"` schaltet ein; **geliefert: aus** (fehlt).
Wirkt nur zusammen mit `josan:zwilling_eins_1223` und `zwilling:nach_planspiel_1223`. Nur Büro-Konten, nie ein Mitarbeiter-Konto.

**Warum**: beim Öffnen liest die App rund 60 Mal, meist eins nach dem anderen. Auf dem Telefon kostet der Weg, nicht die Datenbank.

| aus (heute) | `"an"` |
|---|---|
| jede Lesung einzeln, sobald der Code der App da ist | das Tor (`src/lib/oeffnungVorab.js`) schickt nach dem gelesenen Profil EINE Anfrage, `oeffnung_buendel_lesen` (Migration `20261223632000`). `oeffnungsFenster.js` gibt jeder Lesung der App ihren Teil |

Dieselben Rechte: der Server ruft dieselben Lesungen mit den Rechten des Kontos (SECURITY INVOKER). Nichts wird geschrieben, nichts auf dem Gerät aufgehoben.
Funktion fehlt, Teil abgelehnt, länger als 4 Sekunden, Schreibung oder Echtzeit-Ereignis dazwischen, älter als 15 Sekunden: die App liest wie heute.

**Reihenfolge**: Migration, App, Schlüssel. Jede Reihenfolge ist sicher.

**Rückweg**: Schlüssel entfernen, wirkt beim nächsten Öffnen; ganz: `supabase/rollback/20261223632000_oeffnung_buendel_lesen_1223_inverse.sql`.

**Empfehlung: an**, nach der Lage (`josan:zwilling_eins_1223`).

**Probe**: `src/__tests__/srv2-schnell2-1223/oeffnung-buendel.test.js`, `src/modules/zwillingNeu/kern/__tests__/oeffnungsFenster.test.js`; Messung `scripts/smart-lage-1223/srv2-aufnahme.mjs`, `scripts/srv2-schnell/oeffnung17.mjs`.
