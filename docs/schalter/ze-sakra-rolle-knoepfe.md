# Schalter `ze:sakra_rolle_knoepfe_aus` (18.11.2026)

## Worum es geht
MA › Plan › Schicht-Blatt des Sakra, Karte „Zeiterfassung — mein Team“ (`Zeiterfassung`, `sicht="sakra"`).
Knöpfe, die die **Rolle** Sakra hier nie benutzen kann, werden ausgeblendet statt blass (deaktiviert) gezeigt:
„An den Nachweis“, „An die LNW-Vorbereitung“, „Monat abschließen“, „Stunden abrechnen“, „Alle anwesend“,
„Planzeiten übernehmen“, „Kasten durchgeführt“, „Freigeben“, „Korrektur“, die Durchführungs-Auswahl,
„Abwesenheit über einen Zeitraum“, „Letzten Schritt zurücknehmen“.

Ausgeblendet wird nur, wenn der Grund die **Rolle** ist (Sitzung eines Mitarbeiters, „nur Ist-Zeiten“) — nie wegen einer Sperre.
Werte bleiben lesbar: die Durchführung steht als Text (Stand — Grund) statt der Auswahl, „✓ Freigegeben“ als Text.

Ein Knopf, der aus einem **anderen** Grund gesperrt ist (z. B. „Speichern“ ohne Änderung, Monat abgeschlossen,
Zeile ohne Schicht), bleibt sichtbar. Ist-Zeit, Präsenz, Verlauf und Klärung bleiben wie heute.

- 23.12.2026 : auch die Sätze zu diesen Knöpfen (« Der Nachweis wird im Lohn-Monat übergeben. », « … LN-Management. », « Der Monat wird im Lohn-Monat abgeschlossen. ») sind mit ihnen weg.

## Schalter
- `app_config.read_from["ze:sakra_rolle_knoepfe_aus"] = "an"` → ausblenden.
- Fehlt / anderer Wert → AUS (Standard): wie heute, Wort für Wort.
- Nur Anzeige: kein Server, keine Lohndaten, keine Rechte geändert.

## Einschalten / Zurück
Ein: Wert setzen, beim nächsten Laden wirksam. Aus: Wert entfernen.

Bank: `src/__tests__/ma-sakra-rolle-knoepfe-1118/`.
