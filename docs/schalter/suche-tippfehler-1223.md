# Schalter `suche:tippfehler_1223` — die Lupe verzeiht einen Tippfehler

23.12.2026 · A6-LEITUNG. Client `src/lib/sucheNah.js`, `src/components/GlobalSearch.jsx`. Keine Migration, kein Schreiben.

- AUS (Standard, kein Eintrag): wie bisher, „Nichts gefunden.“ bei einem Tippfehler.
- EIN: findet die Suche nichts, wird das getippte Wort mit den vorhandenen Wörtern verglichen (Personen, Baustellen, Artikel,
  Bildschirme): ab 4 Buchstaben ein Fehler, ab 8 zwei; zwei Wörter auch in umgekehrter Reihenfolge. Die Lupe sagt es:
  „Nichts zu „…“. Gefunden zu „…“:“. Wörter mit Ziffern (A-Nr., Telefon, Rechnung) werden nie geraten.
- Rechte: unverändert. Gezeigt wird genau das, was dasselbe Profil mit dem richtigen Wort fände.

Ein: `update public.app_config set value = value || '{"suche:tippfehler_1223": "an"}'::jsonb where key = 'read_from';`
Zurück: `update public.app_config set value = value - 'suche:tippfehler_1223' where key = 'read_from';`

Beweis: `npx vitest run src/lib/__tests__/a6-suche-nah-1223.test.js`
