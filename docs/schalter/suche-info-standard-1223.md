# Schalter `suche:info_standard_1223` — die Lupe zählt ihre Treffer

23.12.2026 · A6-LEITUNG. Client `src/lib/sucheStand.js`, `src/components/GlobalSearch.jsx`. Keine Migration, kein Schreiben.

- AUS (Standard, kein Eintrag): die Trefferliste wie bisher.
- EIN: darüber eine Zeile, wie viele Treffer und von welcher Art („8 Treffer: 5 × Baustelle, 3 × Mitarbeiter“).
- Ohne Schlüssel, weil sicherer Fehler: nicht lesbare Akten oder Dokumente und eine bei 50 abgeschnittene Liste werden gesagt.

Ein: `update public.app_config set value = value || '{"suche:info_standard_1223": "an"}'::jsonb where key = 'read_from';`
Zurück: `update public.app_config set value = value - 'suche:info_standard_1223' where key = 'read_from';`

Beweis: `npx vitest run src/lib/__tests__/a6-suche-stand-1223.test.js`
