# Schalter `verwaltung:av12_board_monat_zu` (M2.zero-verwaltung, 11.11.2026 — AUDIT-1111 AV-12)

## Worum es geht
Board ✓ (`rueckmeldungValidieren` → `rueckRepository.validieren`) änderte die Bestätigung einer Schicht in einem
ABGESCHLOSSENEN Monat. Der Nachbarweg `ablehnungKorrigieren` (`src/modules/bestaetigung/befehle.js`) lehnt dasselbe mit
« Monat abgeschlossen: keine Änderung mehr möglich. » ab. Die Lohnabrechnung dieses Monats ist schon raus.

## Schalter
- `app_config.read_from["verwaltung:av12_board_monat_zu"] = "ein"` → EIN.
- fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : alles wie bisher, keine zusätzliche Lesung.
- Client : `src/modules/bestaetigung/boardMonatZu.js` (`AV12_SCHALTER`, `av12BoardMonatZuAn`, `boardMonatZuFehler`),
  gelesen mit `readFromKarte()` (`src/data/backendFlag.js`). Aufruf : `pruefen` von `rueckmeldungValidieren` (befehle.js).

## Was EIN ändert
- Eine offene Rückmeldung wird NICHT validiert, wenn eine der Schichten, die sie deckt (`gedeckteEinsaetze`), in einem
  geschlossenen Monat liegt (`abschlussRepository.istGeschlossen`). Text : « Monat abgeschlossen: keine Änderung mehr möglich. »
- Nichts wird geschrieben, kein Verlauf, keine Glocke. Die Rückmeldung bleibt « offen » (Verwerfen bleibt möglich :
  es ändert keine Bestätigung).
- Unverändert : offene Monate, `rueckmeldungErfassen`, `rueckmeldungVerwerfen`, die App-Antwort des Mitarbeiters.

## Wer bekommt dann weniger
Einsatzleitung / Dispo : kein ✓ mehr auf eine Schicht eines geschlossenen Monats. Zum Ändern muss der Monat
erst wieder geöffnet werden (Monatsabschluss, Geste der Lohnseite).

## Server
Kein Server-Teil : die Rückmeldung lebt im KV (`state:warueck`, `state:conf2`). Keine Migration.

## Einschalten / Zurück
- Ein : Eintrag `"verwaltung:av12_board_monat_zu": "ein"` in `app_config.read_from` (System-Health `setzeReadFrom`).
- Zurück : Wert entfernen. Der Cache liest alle 5 Minuten neu, kein Redeploy. Keine Daten werden geändert.

## Entscheidung
Fügt eine Ablehnung hinzu → Entscheidung des Inhabers. Standard AUS.
Bank : `src/__tests__/m2-audit-verwaltung/av-12-board-monat-zu-schalter.test.js` (EIN / AUS / anderer Wert / Monat offen).
Der Audit-Bank `av-12-board-monat-geschlossen.rouge.test.js` (VERW_ROUGE=1) bleibt bei AUS rot : er erwartet die Ablehnung ohne Schalter.
