# Runbook · Schalter `verwaltung:anforderung_erledigt_1121` — das eingetragene Dokument nimmt seine Anforderung mit

21.11.2026, M8.personal (Nacht 20→21.11, Kreis Verwaltung → Mitarbeiter). Nur Client, keine Migration. Urteil M6 (x54z) : neuer Schlüssel, Standard AUS.

Befund : Die Verwaltung fordert bei einem Mitarbeiter ein Dokument an (`dokumentAnfordern`). Bei ihm läutet « Dokument angefordert » (wichtig, Glocke `dokument-angefordert:<Mitarbeiter>:<Typ>`), und sein Profil zeigt die Karte « Dokument angefordert … · von der Verwaltung ». Trägt die Verwaltung das Dokument ein (`dokumentSpeichern`), blieb beides stehen, bis der Mitarbeiter die Glocke selbst als gelesen markierte.

Code : `src/modules/verwaltung/anforderungGlocke.js` (`ANFORDERUNG_ERLEDIGT`, `anforderungErledigtAn`, `erledigteAnforderung`, `anforderungErledigen`) ; in `src/modules/verwaltung/repository.js` ein Aufruf am Ende einer bestehenden Zeile von `dokumentSpeichern` und ein Import (4121 Zeilen wie vorher).
Bank : `src/__tests__/nuit-1121-personal/dokument-angefordert-erledigt.test.js` (beide Stellungen, anderer Typ, anderer Mitarbeiter, offline).

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — `dokumentSpeichern` ruft `anforderungErledigen` nicht auf, keine Glocke wird angefasst.
- EIN (`"an"`) : ein NEUES Dokument dieses Typs für diesen Mitarbeiter, oder dasselbe Dokument mit neuem Ausstellungs-/Ablaufdatum, zieht die Glocke der Anforderung zurück — im HINTERGRUND : das Speichern wartet nie auf die Glocken-Tür (offline, totes Netz), ein Fehler dort bleibt in der Konsole. Eine Notiz oder ein Prüfhaken erledigt nichts.
- Kein neues Recht, kein neuer Text. Beim Mitarbeiter verschwinden eine Glockenzeile und die Karte im Profil.

## Grenzen (erklärt)
- Ein schon gesendeter Push wird nicht zurückgerufen.
- Die Karte im Profil schließt sich heute auch, wenn der Mitarbeiter die Glocke nur als gelesen markiert (eigenes Los).

## Einschalten
```sql
update public.app_config set value = value || '{"verwaltung:anforderung_erledigt_1121": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6).

## Rücksprung
Eintrag entfernen (oder ein anderer Wert als `"an"`). Nichts ist zu reparieren : eine zurückgezogene Glocke gehörte zu einer Anforderung, deren Dokument eingetragen ist.
