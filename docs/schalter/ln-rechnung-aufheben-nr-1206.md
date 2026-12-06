# Schalter `ln:rechnung_aufheben_nr_1206` (Client) — „Rechnungs-Zuordnung entfernen“ im Baustellen-Postfach mit Nr.

06.12.2026, M10-L (Mission 21 Punkt 4; Audit der Kreisläufe vom 04.12, Team B, weitergegebener Befund B2 T1).
Branche `m10/b-transmis-lexoffice-1206`. **Standard AUS** (fehlt in `read_from`). Keine Migration, keine Edge.

## Befund
Ein Kasten, dessen Rechnungs-Nr. aus dem **Plan** kommt (Wochenplan, Import — kein Eintrag in `state:rechnungzuordnung`):
„Rechnungs-Zuordnung entfernen“ im Baustellen-Postfach rief `rechnungRepository.aufheben` **ohne** `nr` auf. Die Pforte
kehrt dann stumm zurück (nichts zu lösen) — kein Verlauf, der eingegebene Grund geht verloren —, während der Bildschirm
`rechnr` und die RE-Haken löscht. Der LN-Hook (`src/modules/ln/hooks.js`) übergibt `nr: e.rechnr` schon (MOD-LN 1111 · 15).

## Was der Schalter tut
- **AUS:** der Aufruf von gestern, Schlüssel für Schlüssel (`key`, `akteur`, `baustelle`, `grund`).
- **AN:** zusätzlich `nr` = die Nr. des Kastens (bereinigt). Die Pforte schreibt ihre Verlaufszeile
  `rechnung_zuordnung_aufgehoben` mit Grund und Nr. Ein Kasten ohne Nr.: der Aufruf von gestern.

Gelesen von: `src/modules/dateien/components/BaustellenPostfach.jsx` (`delRechnung`) über
`src/modules/dateien/postfachRechnungAufheben.js` (`postfachAufhebenArgs`, `RECHNUNG_AUFHEBEN_NR_SCHALTER`).

Auch gelesen von `src/legacy/App.jsx` (Statistik, Kaskade von `auditZuordnung`, l. 17071; `setKasten` liest die alte Nr.
vor `updateWeek`, l. 17347/17353) — Schicht RECHNUNGNR (`docs/tagesbericht/RECHNUNGNR-APP-PATCH.md`), „oui de principe“ von
M3 (06.12 06:00Z), endgültiges Ja Hunk für Hunk bei der Pose. AUS: das Objekt von gestern; AN: `nr` = die entfernte Nr.

## Bank
`src/__tests__/m10-b-transmis-1206/app-rechnung-aufheben-nr.test.js` (die Zeile aus App.jsx wird gelesen und ausgewertet) —
rot auf 4673161e5a, grün danach.
`src/modules/dateien/__tests__/m10-b-transmis-1206-rechnung-aufheben-nr.test.js` — rot auf 4673161e5a, grün danach
(UTC und Europe/Berlin). AUS = die Argumente von gestern (JSON identisch) → 0 Verlaufszeilen; AN → 1 Zeile mit Grund und Nr.

## Einschalten / Zurück
`read_from["ln:rechnung_aufheben_nr_1206"] = "an"` (M3, nach GO). Zurück: Schlüssel entfernen oder `"aus"`.
