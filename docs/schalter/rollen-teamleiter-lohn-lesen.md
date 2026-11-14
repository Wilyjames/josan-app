# Schalter `read_from["rollen:teamleiter_lohn_lesen"]` — Teamleiter sieht die Lohn-Ansichten, nur lesend

P47 (42) · M2.a2-droits, 14.11.2026. Entscheidung des Inhabers (07:01Z) : « Teamleiter und Lohn : NUR LESEN ».
Nur Client (`src/lib/roles.js`, `ansichtenLive`, eine ersetzte Zeile l.570). Wert : `"ein"` (wie die anderen `rollen:`-Schalter).

| Zustand | Menü des Teamleiters | Schreiben in Lohn-Bereichen (abschluss, buero, lohn, lohn_abzuege, lohn_export) |
|---|---|---|
| AUS (Standard) | wie heute (keine Lohn-Ansicht) | nein (unverändert) |
| EIN | + `lohnauto`, `lohnmonat`, `lohn`, `loehne` — außer die Matrix verweigert `ansicht.<ansicht>` ausdrücklich | **nein** (unverändert) |

- `loehne` bleibt unter lohn-04 (`rollen:loehne_nur_saetze_lesen`) : ohne das Recht `lohn.saetze_lesen` keine Ansicht « loehne ».
- `DISPO_ALLOW` und der Standard des Rechte-Katalogs bleiben unverändert (keine Migration nötig für den Client).
- Die Server-Seite (role_permissions / app_state_bereich, Lesen) ist Sache von A.mig ; ohne sie zeigen die Ansichten, was die RLS erlaubt.
- Ausschalten : Schlüssel entfernen → sofort das Menü von heute.

Bank : `src/__tests__/p47-1114/teamleiter-lohn-lesen.test.js` (5 Fälle).
