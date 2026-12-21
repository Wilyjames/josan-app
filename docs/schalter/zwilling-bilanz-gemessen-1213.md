# Schalter `zwilling:bilanz_gemessen_1213` (Z1, 13.12.2026 — Tabelle C, Zeile 150, Konzept 7)

## Worum es geht
Konzept 7: „Die Bilanz zählt die geretteten Stunden.“ Bisher zählte die Karte „Gerettete Stunden“ (unter
`zwilling:raccord_36_1213`) **Fälle**, weil die erledigten Fälle keine Stunden trugen.

Mit dem Schalter AN misst die Karte die Stunden:
- Jeder Fall „angenommen und erledigt“ wird **seiner Schicht** zugeordnet (Kennung des Falls: Regel und Schicht-ID).
- Gezählt werden nur **erfasste und bestätigte Ist-Zeiten** dieser Schicht (`state:ist`, Kennzeichen „ok“, Beginn und
  Ende), abzüglich der **gesetzlichen Mindestpause** (ArbZG, `arbzgArbeitsMinuten` — dieselbe Regel wie der Server).
  Zusammengefasst je Fall, ohne Personennamen.
- **Zeile für Zeile** sagt die Karte, was nicht messbar ist, statt zu schätzen: Ist-Zeit noch nicht bestätigt, keine
  Ist-Zeit erfasst, Schicht liegt noch vor uns, Fall keiner Schicht zugeordnet, Schicht im gelesenen Plan nicht
  gefunden, **nur über die Lohnabrechnung messbar** (Dauer nur aus der Abrechnung — nicht gezählt).
- Plan oder Ist-Zeiten nicht gelesen: „nicht gemessen“, nie null Stunden.

Kein Lohnmodul gelesen oder importiert, keine Berechnung geändert, kein Betrag. Nichts wird geschrieben.

## Schalter
- `app_config.read_from["zwilling:bilanz_gemessen_1213"] = "an"` → AN (wirkt nur, wenn `zwilling:raccord_36_1213` AN ist).
- fehlt / jeder andere Wert → AUS: die Karte von gestern (Fälle), nichts zusätzlich gelesen.
- Keine Migration. Client: `src/modules/zwillingRegler/r36/bilanzGemessen.js` (rein), `BilanzGemessen.jsx`
  (liest den Plan der Periode bis 28 Tage danach über `wochenImFenster` und `state:ist`), eine Zeile in
  `BilanzStunden.jsx`; `stundenKetteLaden.js`: `wochenImFenster` exportiert.

## Bank
`src/__tests__/l150-bilanz-gemessen-1213/bilanz-gemessen.test.jsx`; Szene
`src/modules/zwillingRegler/__tests__/browser/bilanz-gemessen.html` (`?dark=1`, `?an=0`, `?leer=1`).
