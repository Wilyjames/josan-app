# Runbook · Schalter `verwaltung:wiederhergestellt_glocke_1121` — das wiederhergestellte Dokument nimmt die Glocke « aus deiner Personalakte entfernt » mit

21.11.2026, M8.personal (Nacht 20→21.11, Kreis Verwaltung → Mitarbeiter). Nur Client, keine Migration. Standard AUS.

Befund : Personal › Verwaltung. Entfernt die Verwaltung ein Dokument aus der Personalakte (Grund Pflicht), läutet beim Mitarbeiter « Dokument aus deiner Personalakte entfernt · <Typ> · durch <wer> · <Grund> » (wichtig, Glocke `dokument-geloescht:<Dokument>`). Stellt sie das Dokument aus dem Papierkorb wieder her, erfährt das nur `dispo:verwaltung` — beim Mitarbeiter blieb die Glocke « entfernt » stehen : er hält sein Dokument für weg.

Code : `src/modules/verwaltung/wiederhergestelltGlocke.js` (`WIEDERHERGESTELLT_GLOCKE`, `wiederhergestelltGlockeAn`, `entferntGlockeId`, `entferntGlockeErledigen`) ; in `src/modules/verwaltung/repository.js` ein Aufruf am Ende einer bestehenden Zeile von `dokumentWiederherstellen` und ein Import (4121 Zeilen wie vorher).
Bank : `src/__tests__/nuit-1121-personal/dok-wiederhergestellt-glocke.test.js` (beide Stellungen, offline).

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — `dokumentWiederherstellen` ruft `entferntGlockeErledigen` nicht auf, keine Glocke wird angefasst.
- EIN (`"an"`) : nach der geschriebenen Wiederherstellung wird die Glocke `dokument-geloescht:<Dokument>` zurückgezogen — im HINTERGRUND : die Wiederherstellung wartet nie auf die Glocken-Tür (offline, totes Netz), ein Fehler dort bleibt in der Konsole.
- Kein neues Recht, kein neuer Text, kein Bildschirm ändert sich. Beim Mitarbeiter verschwindet eine Glockenzeile, das Abzeichen sinkt.

## Grenzen (erklärt)
- Ein schon gesendeter Push wird nicht zurückgerufen.
- Der Mitarbeiter bekommt keine eigene Glocke « wiederhergestellt » (nicht Teil dieses Loses).

## Einschalten
```sql
update public.app_config set value = value || '{"verwaltung:wiederhergestellt_glocke_1121": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6).

## Rücksprung
Eintrag entfernen (oder ein anderer Wert als `"an"`). Nichts ist zu reparieren : eine zurückgezogene Glocke gehörte zu einer Entfernung, die zurückgenommen ist.
