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
- Ausschalten : Schlüssel entfernen → sofort das Menü von heute.

Bank : `src/__tests__/p47-1114/teamleiter-lohn-lesen.test.js` (6 Fälle).
