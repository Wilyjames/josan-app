# Schalter `zwilling:gleichlauf_signal_weg_1204` — Der Zwilling schließt wie der Motor (Los G3)

04.12.2026, M10 (Los G3, Branche `m10/zw-gleichlauf-signal-weg-1204`, auf der Prod `3ae450df14` = `m3/train5-1204`).
Schlüssel **nur Client** (`read_from`), Standard AUS (Schlüssel fehlt). **Keine Migration**: der Motor ändert sich nicht
(er macht die Regel), es wird der Zwilling angeglichen. Keine Zeile in `ETAT-CIBLE.json` (kein Server liest den Schlüssel).

## Die Abweichung (gefunden von Los S-2, älter als S-2, gilt auch unter AUS)
Ein Vorschlag wird **gestartet**, danach verschwindet sein Signal (die Glocke wird zurückgezogen):
- **Motor** (geltende Definition: `netz_motor_ticken` und `netz_motor_ausfuehren` aus 20261202000400, `netz_motor_fakt_da` aus
  20261202000310, die Pforte `netz_motor_aktion_anlegen` aus 20261204100000): `netz_motor_ausfuehren` « starten » öffnet
  Schritt 1 und **lässt den Stand des Vorschlags `offen`**. Phase ⓓ geht bei jedem Lauf über alle offenen Vorschläge
  (`stand = 'offen' and erstellt_am >= v_start`); ist der Fakt weg (`netz_motor_fakt_da … is false`), legt sie
  `schliessen:vorschlag:<id>` mit Grund `signal_weg` an (einmal: der Schlüssel sperrt die Wiederholung). Auf Stufe ≥ 2 wird
  dieses Schließen ausgeführt (`p.stand = 'offen'` → `ausgefuehrt`).
- **Zwilling von gestern** (`reglerSimulation.js` und `reglerSimulationSchnell.js`, gleiche Ergebnisse): das Ausführen des Starts
  legt die Id in `vorschlagZu`; `vorschlagOffen` ist danach falsch — ⓓ sieht den Vorschlag nie wieder, **kein Schließen**.

**Beweis** (Bank `zwilling-gleichlauf-signal-weg-1204-pglite`, ① ; PGlite, alle Migrationen, ein Lauf pro Stunde, drei Tage):
der Motor schlägt für a1, a4, a6 « schliessen:vorschlag … vorgeschlagen » vor und führt es für a3 (Schließen Stufe 3) aus — alle
vier nach dem Start, Grund `signal_weg`, alle Vorschläge bleiben `offen`. Der Zwilling von gestern (Code von 3ae450df14, per
`git show` gelesen, alt **und** schnell) und der heutige ohne Marke: **genau diese vier Gesten fehlen**, sonst nichts (Motor −
Zwilling = die vier Zeilen, Zwilling − Motor = leer). Gleiche Abweichung mit dem Schlüssel der Schwelle (S-2) AUS und AN.
Vor dem Code gemessen (Sonde, ein Vorschlag, Glocke 3,5 h nach dem Start weg):
`MOTEUR … schliessen:vorschlag:<id>|vorgeschlagen|signal_weg|2026-11-02 06:00` — `ANCIEN` / `RAPIDE`: keine solche Zeile.

## Die Korrektur (nur unter dem Schlüssel)
- **Client** (`src/modules/tagesbericht/zwillingGleichlaufSignalWeg.js`, NEU): `gleichlaufSignalWegAn()` = `schalterAn`
  (`lib/schalterKarte.js`), nur « an » schaltet ein; `mitGleichlaufSignalWeg(verlauf)` gibt eine **Kopie** mit
  `gleichlauf_signal_weg: true` zurück (eine Fehlerantwort `{ fehler }` bleibt, wie sie ist).
- **Einziger Eingang** (`netzVorschlaege.js`, `steuerungRepository.verlauf`, eine markierte Zeile): AN → der gelesene Verlauf wird
  markiert; AUS → **dieselbe Promise wie gestern** (dasselbe Objekt). Die Marke reist mit dem Verlauf (Kopien `{ ...verlauf }` in
  rejeuReglage / zwillingLernen, Worker des Loses R, Cache `altCacheNeu` nach Identität): **kein Aufrufer wird angefasst**.
- **Zwilling** (beide, je zwei markierte Zeilen « lot G3 »): `signalWegNachStart(verlauf)` (im Modell, vom schnellen importiert,
  ein Code) ist nur bei `=== true` wahr; dann legt das Ausführen eines Starts die Id **nicht** in `vorschlagZu` — der Vorschlag
  bleibt offen wie im Motor. Folge, ohne weitere Codezeile: ⓓ sieht ihn bei jedem Lauf; Signal weg → `schliessen:vorschlag:<id>`,
  `signal_weg`, im **selben Lauf** wie der Motor, mit derselben Kappung (`max_aktionen_pro_lauf`, n_neu); Ausführen des Schließens
  → `ausgefuehrt` (wie `p.stand = 'offen'` im Motor). Im schnellen schläft der gestartete Vorschlag bis zum Verschwinden seines
  Fakts (`vInfo.weg`, wie jeder Vorschlag ohne Geste) — keine neue Schleife, kein zusätzlicher Durchlauf.
- **Testmodus**: kein Start wird ausgeführt (`vorschlagZu` wurde dort nie gesetzt) — die Marke ändert nichts (Bank ③).

## AUS
Schlüssel fehlt, « aus », « AN », jedes andere Wort, Lesefehler: der Verlauf wird nicht angefasst, `signalWegNachStart` → false,
`vorschlagZu.add` wie gestern — **die App von gestern Byte für Byte**. Bank ②: md5 der Ausgaben (rejoue alt und schnell, Takt 60 und
15, Testmodus einstellung / aus, simuliereEinstellung, simuliereEchtbetrieb, alt und schnell) = md5 der Ausgaben des Codes von
3ae450df14 auf demselben Verlauf, in beiden Welten. Alle bestehenden Bänke grün ohne Änderung (Tabelle unten).

## Zurück
Schlüssel AUS (sofort beim nächsten Lesen des Verlaufs: die Steuerung liest ihn beim Öffnen). Code-Rückkehr: die zwei Zeilen « lot
G3 » je Zwilling, die Zeile in `netzVorschlaege.js` und die neue Datei entfernen. Nichts in der Datenbank.

## Was nicht geändert ist
Motor, `netz_motor_*`, `netz_reglage_*`, jede Migration; die Pforte der Schwelle (S-2); das Verhalten der Prod. Lohn / Geld: keine
Zeile berührt, keine Lohndaten gelesen. Der Zwilling schreibt nie. Kein Name einer Person.

## Bänke
- **Neu** `src/lib/zwilling/__tests__/zwilling-gleichlauf-signal-weg-1204-pglite.test.js` (12 Tests, zwei Welten: Schwelle-Schlüssel
  fehlt / AN): Motor (Starts, Schließen `signal_weg`, Stand bleibt `offen`); ① die Abweichung gegen den Code von gestern;
  ② AUS = gestern (md5); ③ AN: Motor = alt = schnell Geste für Geste (Schlüssel, Zustand, Stunde), AN − AUS = genau die vier
  Schließen; alt = schnell Byte für Byte (Takt 60/15, Testmodus einstellung/aus, Einstellung, Echtbetrieb keine/alle); Testmodus:
  Marke ohne Wirkung; nichts geschrieben. Nur Stufe 3 im Szenario (Takt der Pässe und `now()` von ⓖ sind in einer Bank nicht
  dieselbe Uhr — ein Start der Stufe 2 liefe dort im selben Lauf; der Wartepfad ist nicht der dieses Loses und unverändert).
- **Neu** `src/modules/tagesbericht/__tests__/zwilling-gleichlauf-signal-weg-1204-schalter.test.js`: nur « an » schaltet ein;
  Kopie, Original unberührt; `steuerungRepository.verlauf` AUS = dasselbe Objekt, AN = markierte Kopie, Fehler unverändert, ein
  Aufruf mit denselben Argumenten.
- **Shim erweitert** `_tempo-gleich-shim.js`: jeder Aufruf wird zusätzlich mit markiertem Verlauf verglichen (alt = schnell unter AN,
  Zeile « …+signal_weg » im Zähler); `TEMPO_GLEICH_SIGNAL_WEG=an` gibt das Ergebnis unter AN zurück — damit läuft
  `netz-zwilling-gleichlauf-1201-pglite` ganz unter AN (Motor = alt = schnell; dort ändert die Marke nichts: kein gestarteter
  Vorschlag verliert sein Signal, gleiche Länge AN und AUS in allen 5 Rejeux).
