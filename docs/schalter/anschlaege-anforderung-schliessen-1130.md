# Schalter `anschlaege:anforderung_schliessen_1130` — die Bestätigung am Brett beantwortet die verknüpfte Anforderung

30.11.2026, Lot L7 v2 (C48, Entscheid der Inhaberin, Welle 2). Nur Client, keine Migration. Standard AUS. Code : `src/modules/anschlaege/anforderungSchliessen.js` (aufgerufen von `hooks.js#alsGelesen`, nur beim Mitarbeiter). Bank : `src/__tests__/l7-1130/l7-v2-aushang-anforderung.test.js`.

Befund : Bestätigt der Mitarbeiter ein Aushang am Schwarzen Brett, blieb die Anforderung « Aushang lesen & bestätigen » mit `details.bezug.nachricht` = diesem Aushang offen ; die Dispo sah « offen » und die Server-Erinnerung lief weiter.

## Was der Schalter tut
- AUS : nichts wird gelesen oder geschrieben.
- EIN (`"an"`) : nach einer erfolgreichen Bestätigung beantwortet die App jede OFFENE Anforderung dieses Typs aus dem Brett, die DIESES Aushang nennt, mit `{ ja: true }` (dieselbe Antwort wie der Knopf « Gelesen & verstanden »). Im Hintergrund ; ein Fehler berührt die Bestätigung nie.

## Einschalten
```sql
update public.app_config set value = value || '{"anschlaege:anforderung_schliessen_1130": "an"}'::jsonb where key = 'read_from';
```

## Rücksprung
Eintrag entfernen.
