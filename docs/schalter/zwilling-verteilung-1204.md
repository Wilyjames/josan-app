# Schalter `zwilling:verteilung_1204` — Karte « Verteilung übernehmen » (Client, Los T16)

04.12.2026, M10-A4 (Branche `m10/a-t16-verteilung-1204`, Basis Prod `ecb654f141`). `read_from`, nur der Client liest ihn
(`src/modules/tagesbericht/zwillingVerteilung.js`, `verteilungAn`, über `schalterAn`, zusätzlich zu `tagesbericht:netz`).
Standard **AUS** (Schlüssel fehlt). Server-Zwilling: `netz:verteilung_1204` (Fiche `netz-verteilung-1204.md`).

## AUS (fehlt, « aus », « AN », « true », leer, Leser defekt)
Keine Karte, kein Aufruf. Cockpit, Abläufe-Tab, Büro: **gestern, Byte für Byte** (md5-Paare gegen `ecb654f141`,
`zwilling-verteilung-1204-aus.test.jsx`). In `NetzCockpit.jsx`: 1 Import + 1 Montagezeile, beide nur unter
`verteilungHier(an, drole)`.

## AN (« an »)
Nur **Leitung** (gleicher Richter wie « Was wäre »), nur mit dem Recht der Steuerung im Cockpit. Karte am Ende der
Leitungszone, zugeklappt: Titel, ein Satz, « Vorschlag lesen » — **kein Aufruf vor diesem Klick**.
- « Vorschlag lesen »: 1 Aufruf `netz_verteilung_lesen`; unlesbar / Server AUS / 42501 → « nicht gelesen », nie « in Ordnung ».
- Ankreuzbar ist nur, was der **Server** « anwendbar » nennt; alles andere steht da mit seinem Grund (Lohn, Vier-Augen,
  schon übernommen, geändert). Der Client urteilt nicht.
- « Durchspielen »: 0 Aufruf; reine Rechnung im Speicher (`verteilungSimulation`): Schritte je Funktion vorher → nachher,
  Einsatzleitung (bei allen 18 Schritten 38 → 27), Hinweise « frei » / « neu ». Auswahl ändern löscht die Simulation.
- « Übernehmen »: genau 1 Aufruf `netz_verteilung_uebernehmen` (Auswahl, Grund, gelesener `stand`, Zusammenfassung der
  Simulation, Bestätigung « frei »), danach 1 Neu-Lesen. « Verwerfen »: 0 Aufruf. « Zurücksetzen » (Version, die gilt):
  1 Aufruf `netz_verteilung_zurueck`.
- Demo: kein Aufruf.

## Kontrolle nach dem Einschalten (M3, nach `netz:verteilung_1204`)
Leitung: Karte sichtbar, zugeklappt, Netzwerk-Tab ohne Aufruf bis « Vorschlag lesen ». EL / Büro: keine Karte.

## Zurück
Schlüssel AUS: Karte weg, gestern Byte für Byte.

## Bänke
`zwilling-verteilung-1204-aus.test.jsx` (md5), `zwilling-verteilung-1204.test.jsx` (Schlüssel, Simulation, Karte, Dienst).
