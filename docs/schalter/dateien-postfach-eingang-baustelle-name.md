# Runbook · Schalter `dateien:postfach_eingang_baustelle_name` — die Postfach-Glocke nennt die Baustelle

21.11.2026, M8.personal (Nacht 20→21.11, FILE n°156 c). Nur Client, keine Migration, keine Datenänderung. Neuer Schlüssel, Standard AUS (der Glockentext ändert sich).

Befund : Kommt ein Foto ins Baustellen-Postfach (neu, aus dem Papierkorb zurück, aus einem anderen Postfach verschoben), läutet bei der Einsatzleitung « Baustellen-Postfach — Foto hinzugefügt » mit dem Text « Baustelle 15.02-21.02.27 · 1 · Gleisbereich · … » — Woche und Rang des Kastens, nicht der Name der Baustelle.

Code : `src/modules/notifications/postfachBaustelleName.js` (`POSTFACH_BAUSTELLE_NAME`, `postfachBaustelleNameAn`, `postfachBaustelleName`) ; `notifications/repository.js` Import auf Zeile 32, `postfachEingangNotif` Zeilen 2423 und 2436 ersetzt ; `dateien/repository.js` Zeilen 441, 572, 621, 665, 703 ersetzt (der Name wird nur durchgereicht) ; `BaustellenPostfach.jsx` Zeilen 514, 1002, 1042 ersetzt (`kasten.title`, beim Verschieben `ziel.title`). Zeilenzahlen unverändert.
Bank : `src/__tests__/nuit-1121-personal/n156c-postfach-baustelle-name.test.js` (Ankunft, Rückweg, Umzug, ohne Namen, Bildschirm reicht den Namen, Zeuge AUS für fehlend / "" / "aus" / "ein" / true / "AN").

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — der durchgereichte Name wird nicht benutzt, die Glocke nennt Woche und Rang.
- EIN (`"an"`) : « Baustelle Gleis Nord · Gleisbereich · <wer> » ; beim Verschieben der Name des Ziel-Kastens. Ohne bekannten Namen (anderer Aufrufer) : der heutige Text.
- Das Ziel der Glocke (öffnet das Postfach des Kastens) bleibt gleich. Am Foto wird nichts zusätzlich gespeichert.

## Grenzen (erklärt)
- Schon gesendete Glocken behalten ihren Text.
- Der Name ist der Titel des Kastens zum Zeitpunkt der Geste.

## Einschalten
```sql
update public.app_config set value = value || '{"dateien:postfach_eingang_baustelle_name": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6).

## Rücksprung
Eintrag entfernen (oder ein anderer Wert als `"an"`). Nichts zu reparieren.
