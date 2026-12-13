# Schalter `zwilling:impakt_mehr_1213` (J2, 13.12.2026 — Tabelle C, Zeile 201, Konzept M4.5)

## Worum es geht
Die Wirkungs-Vorschau („Vorschau · Wirkung ansehen“) hing an etwa sechs Formularen (`IMPAKT_FORMULARE`).
Mit dem Schalter AN hängt sie an drei weiteren:
- Unterkunft · Bedarf „N zuweisen“: wer ein Bett bekommt, ob das Haus genug freie Betten hat, was in der Liste zugeht;
- Fahrgemeinschaft · Fahrt bearbeiten „Speichern“: Plätze gegen Besatzung, wer informiert werden muss, Fahrzeug;
- Schicht-Detail · Einweisung (Pflicht / Status): wird die Schicht rot, wie viele Stunden laut Plan im Spiel sind.

Nur Vorschau: nichts wird geschrieben, nichts veröffentlicht. Keine Beträge, keine Gesundheitsdaten.
Eine unbekannte Zahl bleibt unbekannt („nicht bekannt“), nie 0.
„Präsenz feststellen“ ist nicht dabei: außerhalb des Umfangs (führt zur Lohnabrechnung, Entscheidung Z1).

## Schalter
- `app_config.read_from["zwilling:impakt_mehr_1213"] = "an"` → AN.
- fehlt / jeder andere Wert → AUS (Standard, Prod): die drei Formulare wie bisher, Zeichen für Zeichen.
- Keine Migration. Client: `src/modules/zwillingRegler/impaktMehr/impaktMehr.js`, `etape5/ImpaktVorschau.jsx`,
  je eine bestehende Zeile in `UnterkunftBedarf.jsx`, `FahrgemeinschaftBereich.jsx`, `SchichtDetail.jsx`.

## Bank
`src/modules/zwillingRegler/__tests__/impakt-mehr-1213.test.jsx`, `impakt-1213.test.jsx` (Register).
Szene: `zwillingRegler/__tests__/browser/impakt-mehr.html` (`?dark`, `?auf`).
