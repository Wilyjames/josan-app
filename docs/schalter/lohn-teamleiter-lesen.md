# Schalter `read_from["lohn:teamleiter_lesen"]` (Client-Teil) — Teamleiter sieht die Lohn-Ansichten, nur lesend

P47 (42) · M2.a2-droits, 14.11.2026. Entscheidung des Inhabers (07:01Z) : « Teamleiter und Lohn : NUR LESEN ».
Nur Client (`src/lib/roles.js`, `ansichtenLive`, eine ersetzte Zeile l.570). Wert : `"an"` — **derselbe Schlüssel wie A11** (Migration 20261113433690, A.mig) : ein Einschalten für Server (Lese-Rechte lohn.select, lohnsatz.select, lohn.saetze_lesen) und Menü.

| Zustand | Menü des Teamleiters | Schreiben in Lohn-Bereichen (abschluss, buero, lohn, lohn_abzuege, lohn_export) |
|---|---|---|
| AUS (Standard) | wie heute (keine Lohn-Ansicht) | nein (unverändert) |
| EIN (`"an"`) | + `lohnauto`, `lohnmonat`, `lohn`, `loehne` (A11 sät keine `ansicht.*`-Zeile : die Matrix schließt sie nicht ; schließen = AUS) | **nein** (unverändert) |

- `loehne` bleibt unter lohn-04 (`rollen:loehne_nur_saetze_lesen`) : ohne das Recht `lohn.saetze_lesen` keine Ansicht « loehne ».
- `DISPO_ALLOW` und der Standard des Rechte-Katalogs bleiben unverändert (keine Migration nötig für den Client).
- Server : A11 (433690) gibt unter demselben Schlüssel die drei Lese-Rechte ; `lohn.betraege_lesen` bleibt ausgeschlossen.
- Ausschalten (n°1065) : **zwei Gesten, nie den Schlüssel entfernen.**
  1. `update public.app_config set value = value || '{"lohn:teamleiter_lesen": "aus"}'::jsonb where key = 'read_from';` → sofort das Menü von heute (`roles.js` prüft `=== "an"`).
  2. Die drei Server-Rechte (lohn.select, lohnsatz.select, lohn.saetze_lesen) bleiben nach "aus" bestehen : sie werden über die Rechte-Seite (`rechte_setzen`, im Journal) für teamleiter entzogen — **nur durch einen Administrator** (das Recht „Rechte ändern“ hat nur der Administrator, fest). Festgestellt am 24.11.2026 in staging : unter geschaeftsfuehrung lehnt `rechte_setzen` mit 42501 ab (« Rechte ändern darf nur, wer das Recht „Rechte ändern“ hat »). In production : der Inhaber (Administrator). Nie ein DELETE von Hand.
- Einschalten (n°1065) : ebenfalls zwei Gesten : Schlüssel auf "an" (`value || …`), dann A11 (20261113433690, `on conflict do nothing`) erneut ausführen.

Bank : `src/__tests__/p47-1114/teamleiter-lohn-lesen.test.js` (6 Fälle).
