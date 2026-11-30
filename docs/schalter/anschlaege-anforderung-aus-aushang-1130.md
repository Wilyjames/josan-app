# Schalter `anschlaege:anforderung_aus_aushang_1130` — die Anforderung aus einem Aushang trägt ihren Aushang

30.11.2026, Welle 3, Lot F3 (C48). Nur Client, keine Migration. Standard AUS (Schlüssel fehlt). Code : `src/modules/anschlaege/anforderungAusAushang.js` (Knopf in `SchwarzesBrett.jsx`, verdrahtet in `KommTeam.jsx`, Typ vorgewählt in `DispoAnforderungen.jsx`). Bank : `src/__tests__/v3-f3/c48-aushang-bezug.test.jsx`.

Befund : `anschlaege:anforderung_schliessen_1130` (AN) schließt eine Anforderung « Aushang lesen & bestätigen », sobald der Mitarbeiter das Aushang am Brett bestätigt — aber nur, wenn die Anforderung `details.bezug.nachricht` = dieses Aushang trägt. Kein Bildschirm setzte `nachricht` : C48 lief ins Leere.

## Was der Schalter tut
- AUS : kein Knopf, nichts ändert sich.
- EIN (`"an"`) : am Schwarzen Brett in Team sieht die Disposition, die das Brett verwaltet (und nicht nur liest), an jedem Aushang « Anforderung an Mitarbeiter ». Das Formular « Neue Anforderung » öffnet sich mit dem Typ « Aushang mit Lesebestätigung » und der Quelle `{ konv: "brett", nachricht: <Aushang-Id> }`. Der Server (20261108270500) prüft, dass die Absenderin das Brett lesen darf. Bestätigt der Mitarbeiter danach das Aushang, schließt `anschlaege:anforderung_schliessen_1130` die Anforderung.

## Einschalten
```sql
update public.app_config set value = value || '{"anschlaege:anforderung_aus_aushang_1130": "an"}'::jsonb where key = 'read_from';
```

## Rücksprung
Eintrag entfernen. Schon gestellte Anforderungen behalten ihre Quelle (sie werden weiter beim Bestätigen geschlossen).
