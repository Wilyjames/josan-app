# Schalter `zwilling:rejeu_global_1204` — Eine Einstellung am ganzen Netz testen (Los G1)

04.12.2026, M10 (Los G1, Branche `m10/zw-rejeu-global-1204`, Basis Prod `3ae450df14`). **Nur Client**, keine Migration, kein
Serveraufruf neu, nichts wird geschrieben. Standard AUS (Schlüssel fehlt). Wirkt nur zusammen mit Los R
(`zwilling:rejeu_reglage_1203`, damit auch `tagesbericht:netz`), nur für die Leitung (wie Los R).

## Das Loch in Los R
« Simulieren » in « 🧪 Einstellung testen » spielt nur den **betroffenen Ablauf** nach (der alte Zwilling kostete ≈ 35 s je Lauf
beim echten Volumen). Obergrenzen, die **alle** Abläufe teilen — Gesten und Glocken je Lauf, Glocken je Empfänger und Tag — werden
dabei nicht neu gerechnet (die Karte sagt « nachgespielt wurde nur dieser Ablauf … nicht mitgerechnet »), und eine Eskalation ohne
Ablauf über 1 500 Zeilen antwortet « zu groß ».

## Was AN liefert
`zwillingRejeuGlobalAn()` (`src/modules/tagesbericht/rejeuGlobal.js`): « Simulieren » spielt **das ganze Netz** nach — alle Abläufe,
die letzten 4 echten Wochen (`netz_zwilling_verlauf(28)`, nur lesen) — mit der vorgeschlagenen Einstellung, über den **schnellen
Zwilling** von Los P (`src/lib/zwilling/reglerSimulationSchnell.js`, Byte für Byte gleich mit `reglerSimulation.js`):
- **« vorher »** = der Verlauf, dessen Fristen der Zwilling neu rechnet (R3 von Los R: Eröffnungstag + Frist des Modells, für
  **jeden** Schritt), und sein Nachspiel; **« nachher »** = derselbe Verlauf mit der Änderung (Frist / Träger im Modell und in den
  echten Schritten des Schritts) bzw. dieselbe Einstellung mit der Stufen-Zeile / den Werktagen je Stufe. « vorher » hängt nur am
  gelesenen Verlauf: **einmal** je Lesung gerechnet und im Speicher des Tabs gehalten (WeakMap am gelesenen Objekt) — ein zweites
  « Simulieren » rechnet nur noch « nachher ».
- **im eigenen Web Worker** (G1-bis, 04.12, M10-A2; `src/modules/zwillingRechner/rejeuGlobalRechner.worker.js`, eingebettet
  `?worker&inline` wie der Worker von Los R, keine Datei mehr in `assets/`, MAX_ASSETS bleibt 140): Der gelesene Verlauf geht
  **in Stücken** hinüber (≤ 200 Zeilen je Nachricht, ≤ 6 ms Senden je Aufgabe, einmal je Lesung — am Stück wäre die Kopie selbst
  eine lange Aufgabe), der Worker behält ihn und den Speicher von « vorher ». Der Faden macht nur noch: Klick, Senden, Leiste,
  Zeichnen des Ergebnisses. **Ursache der langen Aufgaben von G1** (Bank ③, CPU × 4, echtes Volumen): der Generator des schnellen
  Zwillings (Los P) hat **unteilbare** Stücke von 25–45 ms unter CPU × 4 (Geschichte ≈ 40 ms, Beginn des Nachspiels ≈ 42 ms,
  Vorbereitung ≈ 30 ms), je zweimal pro « Simulieren »; der Pilot von G1 füllte eine Scheibe bis 12 ms und startete dann das
  nächste Stück: 12 + 44 > 50 ms. Kein Pilot teilt einen Generatorschritt; der Zwilling selbst gehört nicht zu diesem Los.
  Ohne Worker (Node-Bänke, Worker verweigert, Panne, Änderung nicht kopierbar): dieselbe Rechnung auf dem Faden in Scheiben
  (`globalRechnen`, ≈ 12 ms, dann `setTimeout 0`; ein mit `yield 0` angekündigtes Stück startet nicht mehr am Ende einer
  Scheibe). Ergebnis Worker = Faden, Byte für Byte (Bänke `-rechner` und `-browser` ③). Die reine Rechnung steht in
  `src/modules/tagesbericht/rejeuGlobalKern.js` (aus `rejeuGlobal.js` verschoben, dort weiter exportiert). Neuer Einstieg im
  schnellen Zwilling (G1): `rejoueZerlegt` — **keine** Ausgabe geändert.
- **Gepfropft aus `m10/zw-rejeu-global-2-1204` @f20ec4792b** (zweite G1-bis-Fassung, Auftrag M10 04.12; diese Fassung = Basis):
  zweite Ursache dort gefunden — das **synchrone React-Zeichnen** der Karte (Klick und Ergebnis 18–30 ms unter CPU × 4). Unter dem
  Schlüssel: jede Zustandsänderung des globalen Laufs (Simulieren, Ergebnis, Abbrechen, Verwerfen, « Alle anzeigen ») läuft über
  `startTransition`; der Klick zeichnet nichts synchron (die Änderung wird in der nächsten Aufgabe gelesen); der Bericht besteht aus
  drei gemerkten Teilen (`GlobalKopf`, `GlobalAblaeufe`, `GlobalGrenzen`), gleiche Elemente, gleiche Reihenfolge. Für den Rückfall
  auf den Faden: Scheiben von 4 ms, Übergabe per `MessageChannel`, Leiste höchstens alle 100 ms; feinere Schritte im Kern
  (`verlaufMitSchritte` = `verlaufMit` Byte für Byte, 200 Zeilen, 250 Gesten, Last und Grenzen eigener Schritt).
  **Nicht gepfropft** (Dateien von Los T17 / A13, `reglerSimulation*.js`): `historie` / `summieren` als Generatoren und
  `vorbereitenFeinSchritte` — sie liegen weiter auf f20ec4792b; nur für den Rückfall ohne Worker von Nutzen.
- Fortschritt (`<progress>`, « Simulation läuft (ganzes Netz): N % », `role="status"`, eine eigene kleine Komponente: nur die Leiste
  wird neu gezeichnet) und **« Abbrechen »** (nichts gespeichert, nichts angezeigt, nichts gesendet).
  **Abweichung von der Prod (gewollt, Relecture M3):** unter AN steht während der Rechnung « Abbrechen » an der Stelle, wo Los R
  (Prod, AUS) « ✖ Verwerfen » zeigt. « Abbrechen » hält nur die Rechnung an (Worker beendet, Entwurf und Formular bleiben);
  « Verwerfen » ist nach dem Abbruch oder nach dem Ergebnis wieder da. Unter AUS unverändert « Verwerfen ».
- Der **vollständige Unterschied**:
  - Gesten, die sich ändern würden, **in allen Abläufen** (je Art); « Dieser Ablauf » (eine Zeile) und **« Nebenwirkungen in anderen
    Abläufen »** getrennt (je Ablauf: Gesten je Art, verspätete Schritte vorher → nachher; die ersten 8, « Alle anzeigen »).
    Werktage je Stufe (gelten für alle Abläufe): « Änderungen je Ablauf ». Stufe eines Signals: Gesten dieses Signals = direkt;
    die Abläufe, in denen sich nur sie ändern, stehen unter « Abläufe dieses Signals (N) », nie unter « Nebenwirkungen ».
    G1-bis (Relecture M3): Kopf « Nebenwirkungen … in N Abläufen » und die Liste kommen aus **einer** Regel (`andere`, `direkte`
    der Rechnung); vorher konnte eine Signal-Stufe einen Kopf mit 0 und trotzdem einen Ablauf in der Liste zeigen.
  - Verspätungen: der betroffene Schritt in der Geschichte (Frist / Träger, wie Los R: vermieden / neu entstanden) **und** im ganzen
    Netz die Schritte, die der Zwilling wegen Verspätung erinnert (eine Erinnerung entsteht erst nach überschrittener Frist),
    vorher → nachher, vermieden / neu entstanden; « Überfällig am Ende ».
  - Belastung je Funktion (Schritte, offen, Glocken) und **Glocken je Empfänger** (Rolle: Träger, Vertretung, Leitung, GF; Tage an
    der Grenze) vorher → nachher.
  - **Obergrenzen aller Abläufe (neu gerechnet)** — immer gezeigt, auch unverändert: zurückgehalten durch die Grenze je Lauf,
    durch die Grenze je Empfänger und Tag (je Lauf gezählt, wie der Zähler `gekappt` des Motors), Empfänger-Tage an der Grenze.
  - « Ganzes Netz nachgespielt: N Abläufe, vier Wochen · gerechnet in X s ».
  - Was der Zwilling nicht liefert, steht « nicht gelesen » (nie « in Ordnung »); ein unlesbarer Verlauf: keine Simulation.
- Kein « zu groß » und kein « nicht mitgerechnet » mehr unter diesem Schlüssel.
- **Übernehmen**: unverändert der Weg von Los R (Frist / Träger: `netz_reglage_anwenden`, 1 Aufruf; Stufe / Eskalation:
  `netz_steuerung_simulation_melden` + `netz_steuerung_anwenden`), Recht am Server; die Zusammenfassung trägt zusätzlich
  `rejeu: "global"`, die Zahl der geänderten Abläufe, die Gesten in anderen Abläufen, verspätete Schritte und `gekappt` vorher / nachher
  (Zahlen, < 4 000 Zeichen). Lohn / Geld: nie über Stufe 1 (Regeln von Los R und des Servers, unverändert). Keine Lohndaten gelesen.

Gemessen (Chromium, 390 px, CDP `Emulation.setCPUThrottlingRate` 4, Volumen von Los R: 48 Abläufe, ≈ 3 700 Schritte, 5 000 Gesten,
Entwicklungs-Server): **keine Aufgabe ≥ 50 ms** vom Klick bis zum gezeichneten Ergebnis (PerformanceObserver longtask: 0);
gesamt ≈ 1,5 s (angezeigt ≈ 1,2–1,4 s), mit « vorher » aus dem Speicher ≈ 1,0 s; « Abbrechen » → Meldung ≈ 0,15–0,2 s.
Zeuge: derselbe globale Nachspiel am Stück auf dem Faden = eine Aufgabe von ≈ 0,5 s.

## AUS
Schlüssel fehlt, « aus », « AN » (nur « an » schaltet; Los R aus: nichts): Los R von gestern **Byte für Byte** — md5 des
Server-Renderings (Cockpit Leitung / Büro, Steuerung, Karte offen mit 6 Entwürfen) und des DOM in Chromium (Karte zu, nach
« Simulieren » von Frist, Träger, Kette, Werktagen, Stufe, verworfen, Frist am echten Volumen), auf `3ae450df14` **vor** jeder
Änderung genommen (`src/modules/tagesbericht/__tests__/fixtures/zwilling-rejeu-global-1204-aus.json`, eigener Commit).
`reglerSimulation.js` unverändert.

## Zurück
Schlüssel AUS (sofort). Nichts am Server.

## Bänke
- `src/modules/tagesbericht/__tests__/zwilling-rejeu-global-1204-gleich.test.js` — **der Beweis**: was der Schirm rechnet
  (schneller Zwilling, Scheiben, Speicher von « vorher ») = der **alte** Zwilling (`rejoue`) am ganzen Netz mit der **von Hand**
  angewandten Einstellung (Frist / Träger ins Modell geschrieben, Fristen neu gerechnet; Stufen-Zeile; Werktage; Kette), **Byte für
  Byte** am Unterschied (`JSON.stringify`): Frist (länger, 0), Träger, Stufe (Ablauf, Schritt, Signal), Kette, Werktage — echter und
  Testbetrieb, 12 Abläufe des Volumens (`GLOBAL_VOLL=1`: alle 48); « vorher » in Scheiben = `verlaufBasis`; `rejoueZerlegt` = `rejoue`;
  2. Klick: ein Nachspiel; Eskalation ohne Ablauf: Los R « zu groß », global = alter Zwilling; Szene der Nebenwirkung (Stufe von A hält
  über die Grenze je Empfänger und Tag die Erinnerung von B zurück: global sichtbar, Los R nicht); « nicht gelesen »; der Schlüssel.
- `src/modules/tagesbericht/__tests__/zwilling-rejeu-global-1204.test.jsx` — die Karte unter AN: Simulieren 0 Aufrufe, Nebenwirkung,
  Obergrenzen, Übernehmen (Steuerung 2 Aufrufe; Frist 1 Aufruf, `rejeu: "global"`), Abbrechen, « nicht gelesen »; AUS = Los R.
- `src/modules/tagesbericht/__tests__/zwilling-rejeu-global-1204-aus.test.jsx` — AUS, Server-Rendering, md5.
- `src/modules/tagesbericht/__tests__/zwilling-rejeu-global-1204-browser.test.js` — ① AUS, DOM Chromium, md5; ② AN 390 / 1280 × hell /
  dunkel: kein Überlauf, Ziele ≥ 44 px, Kontrast AA, Simulieren 0 Aufrufe; ③ AN, CPU × 4, echtes Volumen: keine Aufgabe ≥ 50 ms,
  Fortschritt, Gesamtzeit angezeigt, Speicher, Abbrechen; G1-bis: gerechnet im Worker (`data-regel-rechner`), Worker = Faden
  Byte für Byte im Browser (vorher: « kein Worker »; die Grenze 50 ms ist unverändert); Zeugen.
- `src/modules/tagesbericht/__tests__/zwilling-rejeu-global-1204-rechner.test.js` (G1-bis) — der echte Worker-Code hinter einem
  Node-Worker mit `structuredClone`: Ergebnis = Faden, Senden in Stücken, Speicher von « vorher », Abbrechen (Senden / Rechnen),
  Rückfall auf den Faden, Fehler von `fortschritt` abgefangen, `yield 0`, eine Regel für Kopf und Listen. Bilder und Messung: `GLOBAL_BILDER=<Ordner>`.
- Szene `src/modules/tagesbericht/__tests__/browser/netz-rejeu-global.jsx` (`?global=…`, `?gross=1`, `?dark=1`).
