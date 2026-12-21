# Runbook · Schalter `chat:ruecknahme_glocke_1121` — eine zurückgenommene Nachricht nimmt ihre Glocken mit

21.11.2026, M8.personal (Nacht 20→21.11, Kreis Mitarbeiter ↔ Disposition). Nur Client, keine Migration. Forderung M6 / CTRL (arce) : neuer Schlüssel, Standard AUS.

Befund : Chat (Baustellen-Faden, Abteilung, privat). Nimmt jemand seine Nachricht zurück (« zurücknehmen », 30 Minuten), wird die Blase für alle geleert. Die Glocke « Neue Nachricht: … » beim Empfänger blieb stehen — mit der Vorschau des zurückgenommenen Textes, und ihr Klick führte zu einer leeren Blase.

Code : `src/modules/chat/ruecknahmeGlocken.js` (`RUECKNAHME_GLOCKE`, `ruecknahmeGlockeAn`, `nachrichtGlockenIds`, `raeumeNachrichtGlocken`) ; in `src/modules/chat/repository.js` ein Aufruf am Ende einer bestehenden Zeile von `nachrichtZuruecknehmen` und ein Import (1842 Zeilen wie vorher).
Bank : `src/__tests__/nuit-1121-personal/chat-ruecknahme-glocke.test.js` (beide Stellungen, abgelehnte Rücknahme, anderer Beitrag, offline).

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — die Rücknahme ruft `raeumeNachrichtGlocken` nicht auf, keine Glocke wird gelesen oder angefasst.
- EIN (`"an"`) : nach einer geschriebenen Rücknahme werden die Glocken DIESER Nachricht zurückgezogen (die lesbaren und die beim Senden gesetzten, über dieselbe Fabrik `chatNachrichtNotifs`) — im HINTERGRUND : die Rücknahme wartet nie auf die Glocken-Tür (offline, totes Netz), ein Fehler dort bleibt in der Konsole.
- Kein neues Recht (der Server lässt eine Faden-Glocke nur von ihrem Absender oder Leser zurückziehen), kein neuer Text, kein Bildschirm ändert sich. Beim Empfänger verschwindet eine Glockenzeile, das Abzeichen sinkt.

## Grenzen (erklärt)
- ✎ « bearbeiten » lässt die alte Vorschau in der Glocke.
- Ein schon gesendeter Push auf dem Telefon wird nicht zurückgerufen.

## Einschalten
```sql
update public.app_config set value = value || '{"chat:ruecknahme_glocke_1121": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6).

## Rücksprung
Eintrag entfernen (oder ein anderer Wert als `"an"`). Nichts ist zu reparieren : eine zurückgezogene Glocke gehörte zu einer Nachricht, die zurückgenommen ist.
