# `josan:oeffnung_spaet_1226` — Öffnung an schwacher Leitung: das Bündel wird nicht noch einmal gefragt (26.12.2026, A5)

Ort: `public.app_config`, `key = 'read_from'`, Eintrag `"josan:oeffnung_spaet_1226"`. Nur `"an"` schaltet ein; **geliefert: aus** (fehlt). Keine Migration.
Wirkt nur mit `josan:oeffnung_buendel_1223`. Nur Büro-Konten.

**Warum** (gemessen, 400 kbit/s, erster Besuch): das Tor holt die Daten der Öffnung in einer Anfrage (86 KB), der Code der App braucht aber rund 45 s. Nach 10 s galt die Antwort als alt: dieselben 86 KB gingen zwei- bis dreimal über die Leitung.

| aus (heute) | `"an"` |
|---|---|
| älter als 10 s seit der Anfrage: weggeworfen, noch einmal gefragt | bis drei Minuten nach der Ankunft brauchbar; noch unterwegs: es wird erwartet |
| — | sobald die App steht und zuhört, fragt sie einmal, was sich seit der Anfrage geändert hat (mit zehn Minuten Rand), und liest nur diese Schlüssel neu |

Dieselben Rechte, nichts wird geschrieben, nichts auf dem Gerät aufgehoben. Ein anderes Konto wirft alles weg, wie bisher. Scheitert die Nachfrage, kommt sie wieder.

**Zu wissen**: die Antwort kann beim ersten Bild bis drei Minuten alt sein; was sich geändert hat, erscheint einen Augenblick später.

**Rückweg**: Schlüssel entfernen, wirkt beim nächsten Öffnen.

**Empfehlung: an**, zuerst am Teststand.

**Probe**: `src/modules/zwillingNeu/kern/__tests__/oeffnungsFenster.test.js`; Messung `scripts/netz-schwach-1225/messen.mjs --an josan:oeffnung_spaet_1226`.
