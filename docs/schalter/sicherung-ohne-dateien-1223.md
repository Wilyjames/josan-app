# `sicherung:ohne_dateien_1223` — Automatische Fotos kopieren die Dateien nicht mehr (23.12.2026, SRV2-SCHNELL)

Ort: `public.app_config`, `key = 'read_from'`, Eintrag `"sicherung:ohne_dateien_1223"`. Nur `"an"` schaltet ein; **geliefert: aus** (fehlt). Keine Migration.

**Warum**: vor dem Öffnen eines geschlossenen Monats, dem Zurücksetzen der Tafeln und dem Löschen der Protokolle legt die App ein Foto des ganzen Hauses in einen einzigen Wert (`backup:vor_monat_oeffnen:latest`, `backup:admin_reset:latest`). Darin lag jede Datei noch einmal, als Text.

| aus (heute) | `"an"` |
|---|---|
| das Foto enthält jede Datei (`file:…`) | das Foto enthält den Index der Dateien und ihre Zahl (`ohneDateien`), nicht ihren Inhalt; alles andere gleich |
| ein Foto mit weniger Inhalt ersetzt nie ein volleres | dieselbe Regel, gewogen werden nur die Daten |

**Zurückholen**: jede Datei, die noch da ist, bleibt; eine nach dem Foto geborene geht, wie heute. **Der Unterschied**: eine Datei, die jemand NACH dem Foto gelöscht hat, kommt aus diesem Foto nicht mehr zurück. Sie liegt in der nächtlichen Sicherung (Migration `20261223650000`, SRV3).

Unverändert, mit Dateien: das heruntergeladene Backup, der Werksreset, das Foto vor einer Wiederherstellung. Vorhandene Fotos werden nicht angefasst; das nächste Foto derselben Art ersetzt das alte, wie heute.

**Rückweg**: Schlüssel entfernen; das nächste Foto enthält die Dateien wieder. Ein leichtes Foto bleibt in beiden Fällen lesbar.

**Empfehlung: an**, nachdem die nächtliche Sicherung `20261223650000` läuft.

**Probe**: `src/lib/__tests__/sicherung-ohne-dateien-1223.test.js`.
