# Runbook · Schalter `ma:anforderung_karte_bis_dokument_1121` — die Karte « Dokument angefordert » bleibt, bis das Dokument da ist

21.11.2026, M8.personal (Nacht 20→21.11, Kreis Verwaltung → Mitarbeiter). Nur Client, keine Migration. Standard AUS.

Befund : Profil des Mitarbeiters › MEINE NACHWEISE. Fordert die Verwaltung ein Dokument an, steht dort die rote Karte « Dokument angefordert … · von der Verwaltung ». Seit P006-F4 (11.11.) verschwindet sie, sobald der Mitarbeiter seine Glocke gelesen hat — auch mit « Alle als gelesen markieren », ohne dass ein Dokument eingetragen wurde.

Code : `src/modules/ma-profil/anforderungKarte.js` (`KARTE_BIS_DOKUMENT`, `karteBisDokumentAn`, `angeforderteKarten`) ; in `src/modules/ma-profil/ProfilMaquette.jsx` eine ersetzte Zeile und ein Import am Ende einer bestehenden Zeile (929 Zeilen wie vorher).
Bank : `src/__tests__/nuit-1121-personal/anforderung-karte-bleibt.test.js`.

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute — die Karte zeigt nur Anforderungen, deren Glocke der Mitarbeiter noch nicht gelesen hat.
- EIN (`"an"`) UND `verwaltung:anforderung_erledigt_1121` = `"an"` : die Karte zeigt jede Anforderung, deren Glocke noch existiert — gelesen oder nicht. Sie verschwindet, wenn die Verwaltung das Dokument einträgt (dann wird die Glocke zurückgezogen).
- Der Schlüssel ALLEIN tut nichts : ohne das Zurückziehen durch das Dokument würde die Karte nie mehr verschwinden.
- Kein neues Recht, kein neuer Text, keine Schreibung.

## Reihenfolge
Erst `verwaltung:anforderung_erledigt_1121` einschalten und prüfen, dann diesen.

## Einschalten
```sql
update public.app_config set value = value || '{"ma:anforderung_karte_bis_dokument_1121": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6).

## Rücksprung
Eintrag entfernen (oder ein anderer Wert als `"an"`). Nichts ist zu reparieren.

**Profil** : nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:20045` (`ProfilMaquette`).
