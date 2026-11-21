# Runbook · Schalter `anschlaege:version_signiert_1121` — die Lesebestätigung trägt die gesehene Fassung

21.11.2026, M8.personal (Nacht 20→21.11, FILE n°94, M6 17bu Weg (b)). Nur Client, keine Migration. Neuer Schlüssel, Standard AUS.

Befund : « gelesen & verstanden ✓ » zählte nur, wenn die Uhrzeit der Unterschrift (Uhr des Telefons) nach der letzten inhaltlichen Änderung lag (`inhaltGeaendertAm`, Uhr des Büro-Geräts). Zwei Uhren : geht das Büro vor, wurde die Unterschrift geschrieben, aber nicht gezählt, und der Knopf kam ohne ein Wort zurück. Die Uhrzeit zu verschieben (Weg a) ist abgelehnt : eine Bestätigung trägt keine falsche Zeit.

Code : `src/modules/anschlaege/versionSigniert.js` (`VERSION_SIGNIERT`, `versionSigniertAn`, `lesungZeit`, `gesehenGueltig`, `signaturWert`, `gesehenerStand`) ; `logic.js` Zeile 236 (`lesungGueltig` liest auch die Objektform), Import Zeile 14 ; `repository.js` Zeilen 303, 420, 433, Import Zeile 19 ; `hooks.js` Zeilen 127 (angezeigte Liste im ref), 199 (die gesehene Fassung geht mit), Import Zeile 17. Zeilenzahlen unverändert.
Bank : `src/__tests__/nuit-1121-personal/brett-version-signiert-n94.test.js` (Büro geht 3 Min vor, alte Fassung unterschrieben, Änderung nach der Unterschrift, Rücknahme und Mitarbeiter-Brett, beide Formen, Zeuge AUS für fehlend / "" / "aus" / "ein" / true / "AN").

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — die Unterschrift ist ein ISO-Zeitstempel.
- EIN (`"an"`) : die Unterschrift wird als `{ wann, stand }` geschrieben — `wann` die echte Uhrzeit des Geräts, `stand` die Fassung (`inhaltGeaendertAm`), die der Bildschirm zeigte. Sie zählt, solange diese Fassung gilt ; eine inhaltliche Änderung lässt sie fallen wie heute (« Bitte erneut lesen »). Wer noch die alte Fassung sieht und unterschreibt, unterschreibt die alte : sie zählt nicht.
- Lesen beider Formen ist vom Schalter unabhängig : Zeichenketten wie heute, Objekte nach ihrer Fassung.
- Kein neuer Text, kein neues Recht. Die Serverregel (eigene Marke je Aushang) prüft den Schlüssel, nicht die Form ; der Spiegel `anschlag_kv_eintraege` ist jsonb.

## Grenzen (erklärt)
- Ein Bildschirm, der das Aushang nicht in seiner Liste hat, schreibt die heutige Form.
- Der Verlauf der Rücknahme trägt weiter die Uhrzeit (`lesungZeit`).

## Einschalten
```sql
update public.app_config set value = value || '{"anschlaege:version_signiert_1121": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6).

## Rücksprung
Eintrag entfernen. Schon geschriebene Objekt-Unterschriften bleiben gültig, solange ihre Fassung gilt (der Leser kennt beide Formen) ; neue Unterschriften sind wieder Zeitstempel.
