# Schalter `verwaltung:av17_schulung_monat_zu` (M2.zero-verwaltung, 11.11.2026 — AUDIT-1111 AV-17)

## Worum es geht
`schulungSpeichern` (`src/modules/verwaltung/repository.js`) prüfte nur den Monat von `von` und den Monat von `bis`
gegen den Monatsabschluss. Eine Schulung vom 28.09. bis 02.11. lief so durch einen GESCHLOSSENEN Oktober, ohne Ablehnung,
und legte dort nicht planbare Tage und Lohnstunden an.

## Schalter
- `app_config.read_from["verwaltung:av17_schulung_monat_zu"] = "ein"` → EIN.
- fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : alles wie bisher (die Liste der Zwischenmonate ist leer).
- Client : `src/modules/verwaltung/schulungMonatZu.js` (`AV17_SCHALTER`, `av17SchulungMonatZuAn`, `schulungZwischenMonate`),
  gelesen mit `readFromKarte()` (`src/data/backendFlag.js`). Aufruf : `schulungSpeichern` (repository.js, Zeilen der Monatswache).

## Was EIN ändert
- Jeder Monat ZWISCHEN `von` und `bis` (Grenzmonate ausgenommen, die sind schon geprüft) geht durch dieselbe `monatsWache` :
  bei geschlossenem Monat wird die Schulung NICHT gespeichert (gleicher Text wie bisher an den Grenzen).
- Gilt für die neue Periode UND für die alte Periode einer bestehenden Schulung (eine Schulung verlässt einen geschlossenen
  Monat in ihrer Mitte nicht mehr ohne Ablehnung).
- Nichts wird geschrieben, kein Verlauf. Unverändert : Schulungen innerhalb eines Monats oder über zwei angrenzende Monate.

## Wer bekommt dann weniger
Verwaltung : keine Schulung mehr, die einen geschlossenen Monat überspannt. Zum Ändern muss der Monat erst wieder
geöffnet werden (Monatsabschluss).

## Server
Kein Server-Teil : die Schulung lebt im KV (`state:verwaltung`, Spiegel `schulungen`). Keine Migration.

## Einschalten / Zurück
- Ein : Eintrag `"verwaltung:av17_schulung_monat_zu": "ein"` in `app_config.read_from` (System-Health `setzeReadFrom`).
- Zurück : Wert entfernen. Der Cache liest alle 5 Minuten neu, kein Redeploy. Keine Daten werden geändert.

## Entscheidung
Fügt eine Ablehnung hinzu → Entscheidung des Inhabers. Standard AUS.
Bank : `src/__tests__/m2-audit-verwaltung/av-17-schulung-monat-zu-schalter.test.js` (EIN / AUS / anderer Wert / alte Periode / Monat offen).
Der Audit-Bank `av-17-schulung-mittelmonat-geschlossen.rouge.test.js` (VERW_ROUGE=1) bleibt bei AUS rot : er erwartet die Ablehnung ohne Schalter.
