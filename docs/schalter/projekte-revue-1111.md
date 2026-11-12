# Schalter der Revue projekte (11.11.2026)

Regel (le propriétaire, 11.11.2026, 00:25Z): Was das, was ein Profil sieht oder tun kann, VERRINGERT, wird hinter einem Schalter ausgeliefert, der standardmäßig AUS ist.
Beide Schalter liegen im Client (`schalterAn`, `src/data/backendFlag.js`), im Mechanismus `app_config.read_from`. Es gibt keine Migration, und Geldbeträge ändern sich nicht.

| Schalter | Wirkung bei „an“ | Bei AUS (Standard) |
|---|---|---|
| `projekte:marge-ohne-erloes` (P-15) | Hat ein Projekt kein erfasstes Erlös, zeigt das Projekt „Marge nicht messbar — kein Erlös erfasst“ statt „Marge gesichert: −… €“ und kein „möglich bis“. | Die Anzeige bleibt wie bisher. |
| `projekte:pdf-ohne-namen` (P-16) | Im Kunden-PDF eines Nachtrags vom Typ Zeitraum oder Ausfall steht „03.11.2026 · Baustelle“, ohne den Namen des Mitarbeiters. Der gespeicherte Betreff bleibt gleich. | Das PDF bleibt wie bisher. |

## Einschalten (zuerst Staging, dann Prod)
System-Health, Karte `read_from`: Schlüssel setzen, Wert `an`. Der Weg dahin ist `setzeReadFrom(<Schlüssel>, "an")` über die Edge-Funktion `konfig`. Im eigenen Browser wirkt das sofort, die anderen Browser lesen den Cache spätestens nach 5 Minuten neu.

## Zurück
Den Wert entfernen oder auf einen anderen Wert setzen. Ein Redeploy ist nicht nötig, und es geht nichts verloren.

## Bänke
- `src/modules/projekte/__tests__/rev-projekte-1111-p15-marge-ohne-erloes.test.jsx`
- `src/modules/projekte/__tests__/rev-projekte-1111-p16-pdf-betreff-ohne-namen.test.js`

Beide Bänke prüfen jeweils AN und AUS.
