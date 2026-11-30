# Schalter `qm:massnahme_ma_glocke_1130` — der verantwortliche Mitarbeiter erfährt von seiner Maßnahme

30.11.2026, Lot L7 v2 (C38, Entscheid der Inhaberin, Welle 2). Nur Client, keine Migration. Standard AUS. Code : `src/lib/audit/nkMassnahmeMa.js` (aufgerufen von `nichtkonformitaeten.js#massnahmeHinzufuegen` und `NkRegister.jsx`). Bank : `src/__tests__/l7-1130/l7-v2-nk-massnahme-ma.test.js`.

Befund : Der Verantwortliche einer Maßnahme wird aus dem Mitarbeiter-Verzeichnis gewählt (per Name). Die Glocke « Maßnahme eingetragen » ging nur an das Büro ; der Mitarbeiter erfuhr nichts.

## Was der Schalter tut
- AUS (Standard, jeder andere Wert als `"an"`) : wie heute, Byte für Byte.
- EIN (`"an"`) : trägt GENAU EIN Mitarbeiter den gewählten Namen, bekommt er eine reine Info-Glocke `nk-massnahme-ma:<NK>:<Maßnahme>` an `ma:<id>` : « Dir wurde eine Maßnahme übertragen » mit Maßnahmentext und Frist — ohne Titel, Ursache oder Namen des Dossiers. Namensgleiche : niemand. Die Erledigung meldet weiterhin das QM (`korrekturMelden` unverändert).

## Einschalten
```sql
update public.app_config set value = value || '{"qm:massnahme_ma_glocke_1130": "an"}'::jsonb where key = 'read_from';
```

## Rücksprung
Eintrag entfernen.
