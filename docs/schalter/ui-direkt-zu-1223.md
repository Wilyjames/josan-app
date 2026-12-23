# Schalter `ui:direkt_zu_1223` (Z0-SOCLE, 23.12.2026)

## Worum es geht
In « Abläufe » (Digitaler Zwilling) lagen 48 Funktionen und in Qualität 21 bei drei Klicks: Menü, Reiter, geschlossener
Teil. Ziel aus INFO-STANDARD: höchstens zwei Klicks.

## Was AN ändert (nur Anzeige; keine Daten, kein Recht, keine Lesung mehr als beim selben Weg von Hand)
- In « Digitaler Zwilling », Qualität, Controlling, Disposition, Kraftstoff, Material, Leistungsnachweise, Projekte, Personal und Lohn steht unter den Reitern eine Reihe « Direkt zu »: Ziel anlegen, Belege zuordnen, Audit wählen …
- Ein Klick öffnet den Reiter UND den geschlossenen Teil und zeigt die Stelle. Nichts wird entfernt oder verschoben.
- Die Reihe drückt nur Reiter, Klappen und Listen, nie eine Handlung (« Speichern », « Senden »).
- Sie zeigt nur Wege, deren Reiter die Person schon hat.
- Kraftstoff, Material und Fuhrpark (A4-RESSOURCEN, 23.12.2026) haben ihre Wege: Belege zuordnen, an eine Baustelle ausgeben, Fahrer wechseln …
  Im Fuhrpark führt der Klick zu einer Stelle weiter unten auf der Seite: Sie wird gezeigt, nie gedrückt.

## Schalter
- `app_config.read_from["ui:direkt_zu_1223"] = "an"` → AN. Fehlt oder anderer Wert → AUS (Standard): keine Reihe.
- Ein Leser: `src/modules/gemeinsam/direkt/DirektZu.jsx`, aufgerufen in `ZentraleBand.jsx`. Wege: `direktZu.js`.
- Tests: `src/modules/gemeinsam/direkt/__tests__/direktZu.test.js`.

## Rückweg
`update public.app_config set value = value - 'ui:direkt_zu_1223' where key='read_from'` (kein Deploy).
