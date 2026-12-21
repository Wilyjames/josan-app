# Runbook · Schalter `einreichen:krank_datum_de_1121` — die Krankmeldung schreibt ihre Daten deutsch

21.11.2026, M8.personal (Nacht 20→21.11, FILE n°156 b, OUI M3 7d1p). Nur Client, keine Migration, keine Datenänderung. Neuer Schlüssel, Standard AUS (die Anzeige ändert sich).

Befund : Die Krankmeldung aus der Palette (`MaC2Antrag.jsx:78`) schrieb ihren Text als « Krank 2026-12-07 – 2026-12-09 · Arzt » (ISO). Die Anträge-Schirme, die Palette und die Warteschlange zeigen ihn schon deutsch ; die Suche des Mitarbeiters (`MaSearch.jsx:86`) zeigte ihn roh.

Code : `src/modules/ma-einreichen/krankDatumDe.js` (`KRANK_DATUM_DE`, `krankDatumDeAn`, `krankDetail`, `detailMitDeDatum`) ; `MaC2Antrag.jsx` Zeile 78 ersetzt, Import auf Zeile 17 ; `MaSearch.jsx` Zeile 86 ersetzt, Import auf Zeile 16 (Zeilenzahl unverändert).
Bank : `src/__tests__/nuit-1121-personal/n156b-krank-datum-de.test.jsx` (Anlage, ein Tag, alte Meldung in der Suche, Warteschlange ISO und DE gleich, Zeuge AUS für fehlend / "" / "aus" / "ein" / true / "AN").

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte.
- EIN (`"an"`) : eine neue Krankmeldung trägt « Krank 07.12.2026 – 09.12.2026 · Arzt » ; in der Suche des Mitarbeiters erscheinen auch alte Meldungen mit deutschem Datum. `von` / `bis` bleiben ISO, gespeicherte Texte werden nicht umgeschrieben.
- Die Warteschlange (`warteschlange.js:216`) erkennt den Zeitraum im ISO- wie im DE-Text und wiederholt ihn nicht.

## Grenzen (erklärt)
- Die Suche findet eine alte Meldung weiter über das ISO-Datum im Text, eine neue über das deutsche.
- Der alte `AntragModal` (App.jsx) ist für Krank nicht mehr montiert (`MQ_EINR.antrag` = true) und bleibt unberührt.

## Einschalten
```sql
update public.app_config set value = value || '{"einreichen:krank_datum_de_1121": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6).

## Rücksprung
Eintrag entfernen (oder ein anderer Wert als `"an"`). Mit deutschem Datum angelegte Meldungen behalten ihren Text ; alle Anzeigen lesen beide Formen.

**Profil** : Sichtbar für: nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:20066` (`MaC2Antrag`).
