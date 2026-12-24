# `ma:oeffnung_buendel_1224` — App des Mitarbeiters öffnen: eine Anfrage statt vieler (24.12.2026, Z1)

Ort: `public.app_config`, `key = 'read_from'`, Eintrag `"ma:oeffnung_buendel_1224"`. Nur `"an"` schaltet ein; **geliefert: aus** (fehlt). Nur Mitarbeiter-Konten; das Büro hat `josan:oeffnung_buendel_1223`.

**Warum**: beim Öffnen liest das Telefon rund 40 Mal, in fünf Wellen hintereinander, manches doppelt. Unterwegs kostet jeder Weg 0,1 bis 0,3 Sekunden.

| aus (heute) | `"an"` |
|---|---|
| jede Lesung einzeln, eine Welle nach der anderen | nach dem gelesenen Profil EINE Anfrage (`src/lib/oeffnungMa1224.js`, `oeffnung_buendel_lesen`); das Lesefenster (`oeffnungsFenster.js`) gibt jeder Lesung ihren Teil |

Dieselben Rechte: der Server ruft dieselben Lesungen mit den Rechten des Kontos. Nichts wird geschrieben, nichts auf dem Gerät aufgehoben.
Funktion oder Teil fehlt, länger als 4 Sekunden, eine Schreibung oder ein Echtzeit-Ereignis dazwischen, älter als 15 Sekunden: die App liest wie heute.

**Reihenfolge**: Migrationen `20261224010900` und `20261224011200`, App, Schlüssel. Jede Reihenfolge ist sicher.

**Rückweg**: Schlüssel entfernen, wirkt beim nächsten Öffnen.

**Empfehlung: an.**

**Probe**: `src/__tests__/serveur-1224/oeffnung-telefon-pglite.test.js`, `src/modules/zwillingNeu/kern/__tests__/oeffnung-telefon-1224.test.js`.
