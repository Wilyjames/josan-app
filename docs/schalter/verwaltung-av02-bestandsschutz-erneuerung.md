# Schalter `verwaltung:av02_bestandsschutz_erneuerung` (M2.zero-verwaltung, 11.11.2026 — AUDIT-1111 AV-02, Entscheidung des Inhabers 11.11)

## Worum es geht
`dokumentPruefung` (`src/modules/verwaltung/logic.js`) gibt jedem Dokument, das VOR dem Stichtag 2026-08-04 erfasst wurde
und keine Prüfung trägt, « geprüft » (Bestandsschutz). Zwei Lücken :
- ein altes Dokument, das danach OHNE Prüfung erneuert wird (neue Datei oder neues Ablaufdatum ; S205-2 nimmt die Prüfung weg),
  wurde über sein altes `createdAt` wieder « geprüft » — das NEUE, nie geprüfte Dokument sperrte den Plan nicht ;
- ein leeres `createdAt` galt als « vor dem Stichtag ».

## Schalter
- `app_config.read_from["verwaltung:av02_bestandsschutz_erneuerung"] = "ein"` → EIN.
- fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : nichts ändert sich — weder die Bewertung
  noch was gespeichert wird.
- Client : `src/modules/verwaltung/bestandsschutzErneuerung.js` (`AV02_SCHALTER`, `av02BestandsschutzErneuerungAn`,
  `bestandsschutzBleibt`, Feld `erneuertOhnePruefungAm`), gelesen mit `readFromKarte()` (`src/data/backendFlag.js`).
  Aufrufe : `dokumentPruefung` (logic.js) und `dokumentSpeichern` (repository.js, Zeile `pruefungVerfaellt`).

## Was EIN ändert
- Eine Erneuerung ohne Prüfung setzt am Dokument `erneuertOhnePruefungAm` (Zeitpunkt). Ein solches Dokument und ein
  Dokument mit leerem `createdAt` sind « noch nicht kontrolliert » (sperrend) bis zur Prüfung durch die Verwaltung.
- Unverändert : nie erneuerte Bestandsdokumente (bleiben « geprüft ») ; Erneuerung MIT Haken « geprüft » ; jede erklärte Prüfung.
- GRENZE : die Marke wird nur unter EIN gesetzt. Erneuerungen aus der Zeit vor dem Einschalten tragen sie nicht und bleiben
  im Bestandsschutz (es gibt kein anderes sicheres Zeichen einer Erneuerung). Leere `createdAt` werden sofort erfasst.

## Wer bekommt dann weniger
Mitarbeiter mit erneuertem, ungeprüftem Dokument (oder ohne `createdAt`) : für die betroffenen Funktionen nicht planbar,
bis die Verwaltung das Dokument prüft. Die Verwaltung sieht sie unter « noch nicht kontrolliert ».

## Server
Der Server-Spiegel (Bestandsschutz in den Migrationen `planbar_medizinisch` / `ma_voraussetzung_offen`) wird NICHT geändert :
unter EIN urteilt der Client strenger als der Server. Ein Server-Gleichstand wäre eine eigene Migration (nicht Teil dieses Lots).

## Einschalten / Zurück
- Ein : Eintrag `"verwaltung:av02_bestandsschutz_erneuerung": "ein"` in `app_config.read_from` (System-Health `setzeReadFrom`).
- Zurück : Wert entfernen. Der Cache liest alle 5 Minuten neu, kein Redeploy. Gesetzte Marken bleiben am Dokument, werden aber
  unter AUS nicht gelesen.

## Entscheidung
Inhaber 11.11 : Korrektur hinter Schalter, Standard AUS.
Bank : `src/__tests__/m2-audit-verwaltung/av-02-bestandsschutz-schalter.test.js` (AUS / EIN / leeres createdAt / Erneuerung mit Prüfung / anderer Wert).
Der Audit-Bank `av-02-bestandsschutz-nach-erneuerung.rouge.test.js` (VERW_ROUGE=1) bleibt bei AUS rot : er erwartet das ohne Schalter.
