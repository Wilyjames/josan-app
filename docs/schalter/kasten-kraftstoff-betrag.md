# Schalter `kasten_kraftstoff_betrag` — die €-Beträge im Baustellenkasten des Wochenplans („⛽ Kraftstoff & Tankbelege“)

A.u-app2 · 11.11.2026 · P043-1 · keine Migration.

## Worum es geht

Im Baustellen-Postfach lesen nur die Geld-Profile die €-Beträge (Entscheidung des Inhabers vom 10.11.2026, `src/modules/dateien/postfachGeld.js`) ; alle anderen lesen „•••“. Der Baustellenkasten des Wochenplans zeigt dieselben Beträge derselben Baustelle bisher jedem Profil, das den Plan liest (Parcours 043 : Verwaltung liest „87,40 €“ im Kasten und „•••“ im Postfach).

## Zwei Stellungen

`app_config.read_from["kasten_kraftstoff_betrag"] = "ein"`

| Zustand | Baustellenkasten, Abschnitt „⛽ Kraftstoff & Tankbelege“ |
|---|---|
| fehlt / anderer Wert (**Standard, AUS**) | wie heute, bytegleich : jeder Leser des Plans sieht die Beträge |
| `"ein"` | dieselbe Regel wie im Baustellen-Postfach (`betragFormat`) : Geld-Profile sehen die Beträge, alle anderen „•••“ ; km und Liter bleiben für alle |

Betroffen sind vier Beträge : Σ Verbrauch, Σ Pauschal (Besondere Fahrten), Belegbetrag und gesendeter Betrag je Tankbeleg. Es ändert sich **keine Rechnung** und **kein gespeicherter Wert**.

## Einschalten / Zurück

- Einschalten (Geste von A, nach Beweis im Staging) : den Wert `"ein"` setzen. EIN **verringert**, was Profile ohne Bilanz-Abschnitt 04 (z. B. Verwaltung, Einsatzleitung) im Kasten sehen.
- Zurück : den Wert entfernen — sofort wieder der heutige Bildschirm.

Bank : `src/__tests__/u-app2-1111/p043-1-kasten-kraftstoff-betrag-schalter.test.js` (beide Stellungen).

## Auch P023-D1 (Entscheidung von M1, 11.11.2026, bus 20261111T035556Z-M1-A-rpz0)

Die Entscheidung „€-Beträge Kraftstoff im Wochenplan für die Einsatzleitung verdecken, hinter einem AUS-Schalter“ betrifft genau diese Zeilen (App.jsx 11099, 11104) und dieselbe Regel (`betragFormat`). Sie läuft über **diesen** Schalter — kein zweiter Schalter auf denselben Zeilen. Einsatzleitung sieht bei `"ein"` „•••“, Kraftstoff und Geld-Profile sehen die Beträge. Bank : `src/__tests__/u-app2-1111/p023-d1-einsatzleitung-kraftstoff-geld.test.js`. Legt A.inter einen gemeinsamen Namen mit dem Fuhrpark-Teil fest : eine Zeile (App.jsx 11089) und diese Fiche.
