# Schalter `ln:monat_je_blatt_1223` — der LN-Kopf nennt den Monat seines Blattes

23.12.2026 · A6-LEITUNG. Client `src/lib/lnw.js` (`monatJeBlatt`). Keine Migration, keine Zeile, keine Stunde anders.

- AUS (Standard, kein Eintrag): „Monat / Jahr der Ausführung“ trägt auf jedem Blatt den ganzen Leistungszeitraum. Bei sieben Monaten
  steht „07080910111201…“ in sechs Kästchen übereinander und ist nicht lesbar.
- EIN: jedes Blatt trägt den Monat seiner eigenen Tage (FWD und FSG: sechs Kästchen MMJJJJ, der Monat des ersten Tages wie im Feld
  „Datum“; InfraGO: über einen Monatswechsel beide Monate).
- Wirkung beim Einschalten: eine noch offene Vorbereitung über mehrere Monate bekommt beim nächsten Nachführen eine neue Version,
  weil ihr Kopf sich ändert. Ein Zeitraum in einem Monat bleibt gleich.

Ein: `update public.app_config set value = value || '{"ln:monat_je_blatt_1223": "an"}'::jsonb where key = 'read_from';`
Zurück: `update public.app_config set value = value - 'ln:monat_je_blatt_1223' where key = 'read_from';`

Beweis: `npx vitest run src/__tests__/a6-leitung-1223/lot8-ln-monat.test.js`
