# Schalter `zwilling:steuerung_tempo_1204` — Steuerung schnell (Los P)

04.12.2026, M10 (Los P, Branche `m10/zw-steuerung-tempo-1204`, Basis Prod `35e5c3b641`). **Nur Client**, keine Migration,
kein Serveraufruf neu, nichts wird geschrieben. Standard AUS (Schlüssel fehlt).

## Das Problem
« Simulieren » in « Steuerung des Netzes » spielt die letzten 4 Wochen im Browser nach (`reglerSimulation.js`): Testmodus
(bisher + neu) und Echtbetrieb (keiner / jeder angenommen, je bisher + neu) = **6 Nachspiele** zu je 2 784 Durchläufen
(alle 15 Minuten). Beim echten Volumen (48 Abläufe, ~3 800 Schritte, ~5 000 Gesten, ~3 000 Vorschläge) las jeder Durchlauf
**alles** neu: jeder Dossier-Schritt mit `[...steps].some` und `aktionen.some`, die offenen Schritte voll sortiert (Vergleich
mit regulärem Ausdruck) und je Schritt `aktionen.filter` über alle Gesten, `Date.parse` je Vorschlag. Gemessen (Banc-Volumen
des Loses R, dieser Rechner): **≈ 539 s** für ein « Simulieren » (Testmodus 92 s, Echtbetrieb 447 s) — die Seite stand still.

## Was AN liefert
`steuerungTempoAn()` (`src/modules/tagesbericht/steuerungTempo.js`, zusätzlich zu `tagesbericht:netz`): « Simulieren » und
« Zurücksetzen simulieren » nutzen `src/lib/zwilling/reglerSimulationSchnell.js`:
- **dieselben Ergebnisse Byte für Byte** (`JSON.stringify` gleich): dieselbe Reihenfolge, dieselben Entscheidungen, über
  Indizes (Schritte je Ablauf × Anlass und je id, Gesten je Schritt, Mengen « wartet » / « vorgeschlagen » in
  Erstellungsreihenfolge), sortierte Listen durch Einfügen (bei Gleichstand die Einfügereihenfolge = stabile Sortierung des
  Modells), ein Schritt / Vorschlag ohne mögliche Wirkung « schläft », bis sich eine seiner Eingaben ändert (Geste des
  Schritts, Beobachtungszeitpunkt, Tag, Verschwinden des Fakts). Historie, Kalender, Summen und Berichte kommen aus dem
  Modell selbst (`_intern`);
- **in Scheiben** (≈ 16 ms, dann `setTimeout 0`; auch Vorbereitung, Aufbau und Ausgabe sind eigene Scheiben): die Seite
  bleibt bedienbar; Fortschritt (`<progress>`, « Simulation läuft: N % », `role="status"`, eigene kleine Komponente: je
  Prozentpunkt wird nur die Leiste neu gezeichnet, nie der ganze Schirm) und « Abbrechen » — abgebrochen wird **nichts**
  gespeichert und **nichts** an den Server gemeldet;
- das Nachspiel der geltenden Einstellung wird für denselben Verlauf (Objekt) und dieselbe Einstellung (JSON) gemerkt
  (Speicher der Seite): ein zweites « Simulieren » rechnet nur noch das Neue.

Gemessen (gleicher Rechner, Volumen des Loses R, Last anderer Fenster):
- Node, die 6 Nachspiele am Stück: **≈ 0,7–1,4 s** statt ≈ 539 s (Ergebnisse md5-gleich mit dem alten Zwilling);
- Chromium ohne Drossel, vom Klick bis zur Meldung: **≈ 0,8–0,9 s**; ein zweites « Simulieren » (geltende Einstellung
  gemerkt) ≈ 0,3–0,4 s;
- Chromium, CPU × 4 (`Emulation.setCPUThrottlingRate 4`): ≈ 4,5 s; **keine lange Aufgabe (> 50 ms) während der Rechnung**
  (Scheiben laut Trace 20–50 ms); die einzigen langen Aufgaben sind der Klick (Neuzeichnen des Schirms, ≈ 60–90 ms) und das
  Zeichnen des Ergebnisses (≈ 50–75 ms) — beide wie gestern; ein Klick während der Rechnung wird nach ≤ 30 ms verarbeitet.

## AUS
Schlüssel fehlt, « aus », « AN » (nur « an » schaltet): das Bild von gestern Byte für Byte (md5-Paare, auf `35e5c3b641` vor
jeder Änderung genommen) und der **alte** Zwilling (`reglerSimulation.js`, unverändert bis auf eine angehängte Zeile `_intern`).

## Zurück
Schlüssel AUS (sofort). Nichts am Server.

## Bancs
- `src/modules/tagesbericht/__tests__/netz-steuerung-tempo-1204-aus.test.jsx` und `…-aus-klick.test.jsx` — AUS = Bild und
  Gesten von gestern (md5, `fixtures/netz-steuerung-tempo-1204-aus.json`, eigener Commit vor jeder Änderung).
- `src/modules/tagesbericht/__tests__/netz-steuerung-tempo-1204.test.jsx` — AUS ruft den alten, AN den schnellen Zwilling;
  AN: Bild nach « Simulieren », drei Ansichten, « Zurücksetzen simulieren » und Meldungen an den Server = dieselben md5;
  Fortschritt, « Abbrechen ».
- `src/lib/zwilling/__tests__/zwilling-steuerung-tempo-1204-gleich-pglite.test.js` — Gleichheit alt = schnell am Volumen
  (mehrere Einstellungen, Testmodus / echt, keiner / jeder angenommen, Scheiben, Merkspeicher, Abbruch); `TEMPO_VOLL=1`:
  das volle Volumen des Loses R.
- `src/lib/zwilling/__tests__/tempo-gleich.config.mjs` + `_tempo-gleich-shim.js` — spielt die **bestehenden** Bancs des
  Zwillings (u. a. `netz-zwilling-gleichlauf-1201-pglite`, `netz-regler-simulation`, `netz-simulationsbericht*`) mit beiden
  Zwillingen: jeder Aufruf wird verglichen.
- `src/modules/tagesbericht/__tests__/netz-steuerung-tempo-1204-browser.test.js` — Chromium, Volumen des Loses R: CPU × 4
  keine Aufgabe > 100 ms (Klick, Scheiben, Ergebnis), Klicks während der Rechnung < 100 ms; ohne Drossel ein « Simulieren »
  < 2 s (in der Seite gemessen, Klick → Meldung); 390 / 1280 × hell / dunkel: Fortschritt, « Abbrechen », Ergebnis, kein
  Überlauf, Ziele ≥ 44 px (Bilder und Messwerte: `TEMPO_BILDER=<Ordner>`, `tempo-messung.txt`).
  Hinweis: ein 10-ms-Taktgeber (setInterval) sieht Lücken bis ≈ 120–180 ms — Zeitgeber kommen nach den Scheiben an die Reihe;
  Eingaben haben Vorrang (gemessen ≤ 30 ms). Die Messung läuft gegen den Entwicklungs-Server (React-Entwicklungsbuild): das
  ausgelieferte Bündel ist schneller.
