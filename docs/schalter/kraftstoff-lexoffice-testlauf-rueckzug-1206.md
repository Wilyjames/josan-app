# Schalter `kraftstoff:lexoffice_testlauf_rueckzug_1206` (Client) — zurückgezogener Testlauf sagt nicht mehr „in Lexoffice prüfen“

06.12.2026, M10-L (Mission 21 Punkt 7; Audit der Kreisläufe vom 04.12, Team B, weitergegebener Befund B2 T4).
Branche `m10/b-transmis-lexoffice-1206`. **Standard AUS** (fehlt in `read_from`). Wirkt nur zusammen mit
`kraftstoff:lexoffice_status_1201`. Keine Migration, keine Edge.

## Befund
Ein Testlauf (`trocken`: nichts wurde gesendet) wird zurückgezogen (Prüfung wieder geöffnet, abgelehnt …):
`kraftstoff_lexoffice_zurueckziehen` (20261201005130) behält den Status `trocken` und setzt `zurueckgezogen_am`. Die
Plakette zeigte „Testlauf (nicht gesendet)“ **und** „Nicht mehr angenommen — in Lexoffice prüfen“, obwohl in Lexoffice
nichts zu prüfen ist.

## Was der Schalter tut
- **AUS:** die Anzeige von gestern.
- **AN:** `trocken` + `zurueckgezogen_am` + kein POST versucht (`post_versucht` falsch) + kein Voucher → eine graue Plakette
  „Nicht mehr angenommen — wird nicht gesendet“ (wie eine vor dem Versand verworfene Zeile), ohne „in Lexoffice prüfen“.
  Wurde ein POST versucht oder ist ein Voucher bekannt, bleibt „in Lexoffice prüfen“. Alle anderen Zeilen unverändert.

Gelesen von: `src/modules/kraftstoff/lexofficeStatus.js` (`lexofficeTestlaufRueckzugAn`, in `lexofficeAnzeige`).

## Bank
`src/modules/kraftstoff/__tests__/m10-b-transmis-1206-lexoffice-testlauf-rueckzug.test.jsx` — rot auf 4673161e5a, grün danach
(UTC und Europe/Berlin). AUS: Anzeige von gestern (auch über die ganze Matrix Status × Rückzug × POST × Voucher); AN: nur die
Zielzeilen ändern sich.

## Einschalten / Zurück
`read_from["kraftstoff:lexoffice_testlauf_rueckzug_1206"] = "an"` (M3, nach GO). Zurück: Schlüssel entfernen oder `"aus"`.

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „fuel“ (Standard: Administrator, Geschäftsführung, Teamleiter, Kraftstoff, Lohnbuchhaltung, Qualitätsmanagement; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:5734` (`view==="fuel"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
