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
- **in Scheiben auf dem Faden** (`src/modules/zwillingRechner/rejeuGlobalRechner.js`, ≈ 12 ms, dann `setTimeout 0`): Vorbereitung,
  jeder 15-Minuten-Lauf, die Neuberechnung der Fristen (400 Zeilen) und der Vergleich (1 000 Gesten) sind eigene Schritte. Neuer
  Einstieg im schnellen Zwilling: `rejoueZerlegt` (Vorbereitung + Nachspiel als ein Generator) — **keine** Ausgabe geändert. Der
  Web Worker von Los R wird hier nicht benutzt: den ganzen Verlauf (≈ 12 000 Zeilen) hinüberzukopieren wäre selbst eine lange
  Aufgabe des Hauptfadens.
- Fortschritt (`<progress>`, « Simulation läuft (ganzes Netz): N % », `role="status"`, eine eigene kleine Komponente: nur die Leiste
  wird neu gezeichnet) und **« Abbrechen »** (nichts gespeichert, nichts angezeigt, nichts gesendet).
- Der **vollständige Unterschied**:
  - Gesten, die sich ändern würden, **in allen Abläufen** (je Art); « Dieser Ablauf » (eine Zeile) und **« Nebenwirkungen in anderen
    Abläufen »** getrennt (je Ablauf: Gesten je Art, verspätete Schritte vorher → nachher; die ersten 8, « Alle anzeigen »).
    Werktage je Stufe (gelten für alle Abläufe): « Änderungen je Ablauf ». Stufe eines Signals: Gesten dieses Signals = direkt.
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

### G1-bis (04.12, Rücksendung durch M3: ③ rot, 1–2 Aufgaben ≥ 50 ms, max 77–86 ms)
Ursachen (CPU-Profil und Chromium-Trace, CPU × 4): (1) einzelne Schritte des Generators zu grob — `historie` des Modells
(≈ 25–36 ms), die Einrichtung von `rejoueSchritte` vor dem ersten Lauf (≈ 24–39 ms und ≈ 14–24 ms), die Sortierung der
beobachtbaren Schritte, `summieren` (≈ 10–15 ms), `verlaufMit` — und eine Scheibe von 12 ms + ein solcher Schritt + eine
Speicherbereinigung lag über 50 ms; (2) der Klick und das Ergebnis wurden von React **synchron** gezeichnet (die ganze Karte in
einer Aufgabe, ≈ 18–30 ms bei × 4, dazu Stil/Layout).
Korrektur: `historie` und `summieren` als Generator (dieselben Zeilen; `historie()` / `summieren()` laufen ihn am Stück durch);
neuer Einstieg `vorbereitenFeinSchritte` nur für `rejoueZerlegt` (Filter je 200 Zeilen, jede Sortierung für sich) und die Marke
`fein`, mit der `rejoueSchritte` auch Einrichtung und Ausgabe je 200 Zeilen abgibt (ohne Marke: die Folge von gestern);
`verlaufMitSchritte` (= `verlaufMit`, in Scheiben), Fristen neu je 200 Zeilen, Vergleich je 250 Gesten; Scheibe 4 ms, Abgabe per
`MessageChannel` (kein 4-ms-Boden verschachtelter `setTimeout`), Fortschritt höchstens alle 100 ms; jeder Zustandswechsel des
globalen Wegs ist eine `startTransition` (React zeichnet in 5-ms-Stücken), der Klick zeichnet nichts synchron und liest die Änderung
erst in der nächsten Aufgabe; der Bericht besteht aus drei gemerkten Komponenten (`GlobalKopf`, `GlobalAblaeufe`, `GlobalGrenzen`,
dieselben Elemente in derselben Reihenfolge). Ergebnis Byte für Byte unverändert (`-gleich`, tempo-gleich grün).
Gemessen (③, CPU × 4, echtes Volumen, 5 Läufe nacheinander): **0 Aufgaben ≥ 50 ms** in allen Messungen (vorher, gleiche Maschine:
max 58 ms, 1–2 Aufgaben ≥ 50 ms); Frist ≈ 1,1–1,6 s angezeigt, Stufe mit « vorher » im Speicher ≈ 0,6–0,9 s, Abbrechen → Meldung
≈ 0,12–0,19 s. Zusätzlich (Probe, nicht im Banc) CPU × 6 und × 8: ebenfalls 0 Aufgaben ≥ 50 ms. Was bleibt, ist die
Speicherbereinigung von V8 (Scavenge 10–40 ms bei × 4, je nach Last der Maschine), die in eine Scheibe fallen kann — darum 4 ms.

## AUS
Schlüssel fehlt, « aus », « AN » (nur « an » schaltet; Los R aus: nichts): Los R von gestern **Byte für Byte** — md5 des
Server-Renderings (Cockpit Leitung / Büro, Steuerung, Karte offen mit 6 Entwürfen) und des DOM in Chromium (Karte zu, nach
« Simulieren » von Frist, Träger, Kette, Werktagen, Stufe, verworfen, Frist am echten Volumen), auf `3ae450df14` **vor** jeder
Änderung genommen (`src/modules/tagesbericht/__tests__/fixtures/zwilling-rejeu-global-1204-aus.json`, eigener Commit).
`reglerSimulation.js`: nur `historie` und `summieren` als Generator geschrieben (G1-bis, unten) — dieselben Zeilen, dasselbe Ergebnis,
`historie()` / `summieren()` laufen ihn am Stück durch.
Nachtrag M3 (train13, `50bfd8518`): die Abdrücke `traeger` und `stufe` stammen von der Prod `354690de8c` — dort trägt der deaktivierte
« Übernehmen » seit S38 (`70da93a8d`, nach `3ae450df14` in die Prod gekommen) ein `title` (« Erst simulieren … » / « Bitte einen Grund
angeben »). G1-bis hat das an der heutigen Prod `5a569445d` (m3/train14-1204, ohne G1) nachgeprüft: ① AUS dort grün mit genau diesen
8 Abdrücken — die Karte unter AUS ist die der Prod, Byte für Byte; kein Abdruck neu genommen.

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
  Fortschritt, Gesamtzeit angezeigt, Speicher, Abbrechen, kein Worker; Zeugen. Bilder und Messung: `GLOBAL_BILDER=<Ordner>`.
- Szene `src/modules/tagesbericht/__tests__/browser/netz-rejeu-global.jsx` (`?global=…`, `?gross=1`, `?dark=1`).
