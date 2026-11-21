# Runbook · Schalter `mitteilungen:loeschen_glocke_1121` — eine gelöschte Mitteilung nimmt ihre Glocke mit

21.11.2026, M8.personal (Nacht 20→21.11, Kreis Disposition → Mitarbeiter). Nur Client, keine Migration.

Befund : Kommunikation › Mitteilungen. Die Disposition schreibt einem Mitarbeiter ; bei ihm läutet « Neue Mitteilung · <Thema> / <Name>: <Text> » (`mitteilungNotif`, wichtig). Löscht die Disposition die Nachricht innerhalb von 30 Minuten (🗑 « löschen »), verschwindet sie aus dem Faden auf beiden Seiten — die Glocke blieb aber beim Mitarbeiter stehen, MIT dem gelöschten Text, und ihr Klick öffnete einen Faden, in dem die Nachricht nicht mehr steht.

Code : `src/modules/mitteilungen/loeschenGlocke.js` (`LOESCHEN_GLOCKE`, `loeschenGlockeAn`, `mitteilungLoeschen`, `mitteilungGlockeZurueck`, `mitteilungGlockeId`), eine ersetzte Zeile und ein Import in `src/modules/mitteilungen/MsgsView.jsx` (225 Zeilen wie vorher).
Bank : `src/__tests__/nuit-1121-personal/mitteilung-loeschen-glocke.test.js` (beide Stellungen, Ablehnung der Schreibung, offline) ; Browser offline : `src/__tests__/nuit-1121-personal/mitteilung-loeschen-offline-browser.test.js`. Die Wortlaut-Garde `src/__tests__/t36/e1-msgs-gleicher-text.test.js` nennt die Zeile in `RUECKBAU`.

## Was der Schalter tut
- AUS (Standard, kein Eintrag) : das 🗑 von heute, Geste für Geste — `setMsgs` wird aufgerufen und NICHT abgewartet, keine Glocke wird angefasst.
- EIN (`"an"`) : das Urteil der Schreibung wird abgewartet (eine abgelehnte Schreibung nimmt nichts zurück), danach wird die Glocke `mitteilung:<Nachricht>:ma:<Mitarbeiter>` zurückgezogen — im HINTERGRUND : die Geste wartet nie auf die Glocken-Tür (offline, totes Netz), und ein Fehler dort bleibt in der Konsole.
- Kein neues Recht, kein neuer Text, kein Bildschirm ändert sich. Beim Mitarbeiter verschwindet eine Glockenzeile, das Abzeichen sinkt.

## Grenzen (erklärt)
- ✎ « bearbeiten » lässt die alte Vorschau in der Glocke (eigenes Los).
- Ein schon gesendeter Push auf dem Telefon wird nicht zurückgerufen.
- Offline : die Löschung geht in die Warteschlange wie jede Schreibung von `state:msgs` ; die Glocke wird nachgezogen, wenn ihre eigene Schreibung durchgeht.

## Einschalten
```sql
update public.app_config set value = value || '{"mitteilungen:loeschen_glocke_1121": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6).

## Rücksprung
Eintrag entfernen (oder ein anderer Wert als `"an"`). Nichts ist zu reparieren : eine zurückgezogene Glocke gehörte zu einer Nachricht, die es nicht mehr gibt.
