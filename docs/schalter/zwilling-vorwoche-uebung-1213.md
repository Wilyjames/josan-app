# Schalter `zwilling:vorwoche_uebung_1213` (J2, 13.12.2026 — Tabelle C, Zeile 82, Konzept 5.12)

## Worum es geht
Konzept 5.12 „Antworten und anlernen: die Vertretung übt an der vergangenen Woche“. Bisher speicherte der
Übungsmodus nur ein Szenario („Als Übung speichern“), keine nachspielbare Kopie der Vorwoche.

Mit dem Schalter AN steht unter dem Leitstand die Karte **„Übung mit der Vorwoche“**:
- Fragen aus der **gemessenen** Kette der abgeschlossenen Woche (gleiche Rechnung wie der Leitstand-Cursor
  „Vorwoche (rejouée)“: `ketteVoll` auf dem Plan der Woche, `bedingungenMessen`):
  wo die Kette am meisten verloren hat, welche Bedingung die meisten Stunden blockiert hat, wie viel bis zum Ende
  der Kette kam;
- nach jeder Antwort die gemessene Zahl; am Ende „n von m richtig“; „Noch einmal üben“ beginnt von vorn.
- Eine Frage, deren Antwort nicht gemessen ist, wird nicht gestellt. Ist die Vorwoche nicht gemessen:
  „Keine Übung möglich“.
- Die App hält keine einzelnen Entscheidungen der Vorwoche fest — die Übung erfindet keine.

Nichts wird geschrieben (keine RPC, kein Speicher, kein Verlauf). Keine Lohn- oder Stundenberechnung geändert.

## Schalter
- `app_config.read_from["zwilling:vorwoche_uebung_1213"] = "an"` → AN.
- fehlt / jeder andere Wert → AUS (Standard, Prod): der Leitstand wie bisher, keine Karte.
- Keine Migration. Client: `src/modules/zwillingRegler/uebung/` (`vorwocheUebung.js` rein, `VorwocheUebung.jsx`),
  eine bestehende Zeile in `leitstand/Leitstand.jsx` (Einhängen unter dem Leitstand).

## Bank
`src/modules/zwillingRegler/__tests__/vorwoche-uebung-1213.test.jsx`.
