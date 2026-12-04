# Schalter `zwilling:rejeu_reglage_1203` — Eine Einstellung testen, bevor sie gilt (Los R)

03.12.2026, M10 (Los R, Branche `m10/zw-rejeu-1203`); Revue M3 (04.12): R1, R2, R3, R6 eingearbeitet. Migration `20261203100000_netz_reglage.sql`, Inverse
`supabase/rollback/20261203100000_netz_reglage_inverse.sql` (nie automatisch). Standard AUS (Schlüssel fehlt).
Schlüssel **Server und Client** (`read_from`), zusätzlich zu `tagesbericht:netz`.

## Was AN liefert — nur die Leitung
Im Cockpit (unter « Was wäre, wenn? ») die Karte **« 🧪 Einstellung testen »**, zugeklappt. Sie existiert nur, wenn
`zwillingRejeuReglageAn()` (`src/modules/tagesbericht/rejeuReglageDienst.js`) **und** das Profil Leitung
(`rejeuReglageDarf`, wie die Steuerung; Server: `tagesbericht_ablauf_konto() = 'leitung'`, sonst 42501) **und** die
Steuerung (`zwilling:steuerung_1201`) an sind.

1. **Ändern** — Frist eines Schritts (0–30 Werktage), Träger eines Schritts (Funktion), Stufe (Ablauf / Schritt / Signal),
   Eskalation (Werktage je Stufe, global: `["erinnerung:1","vertretung:2","leitung:3"]`; oder die Kette eines Schritts aus
   Los L, siehe unten).
2. **Simulieren** — beim Klick, im Browser: die letzten 4 echten Wochen (`netz_zwilling_verlauf(28)`, nur lesen) werden
   zweimal nachgespielt (alt / neu, `rejoue` des Zwillings) — **kein Aufruf, nichts geschrieben**. Gezeigt: Gesten des Netzes,
   die sich ändern würden (je Art), verspätete Schritte vorher → nachher (vermieden / neu entstanden), überfällig am Ende,
   Glocken, Belastung je Funktion vorher → nachher, Hinweise (Träger neu ⇒ Schritt « geändert », höchstens Stufe 1 bis zur
   Einstufung; Lohn: nur Vorschlag).
   Nachgespielt wird **nur der betroffene Ablauf** (bzw. das Signal): ein voller Lauf kostet beim realen Volumen ≈ 35 s
   (48 Abläufe, 5 000 Gesten); begrenzt ≈ 0,2–1,2 s. Obergrenzen, die alle Abläufe teilen, werden dabei nicht gerechnet — die
   Karte sagt es. Eine Eskalation ohne Ablauf über 1 500 Zeilen: « zu groß ».
   **Gleiche Rechnung auf beiden Seiten (R3):** auch « vorher » rechnet der Zwilling neu — die Frist jedes echten Schritts des
   Ablaufs = Eröffnungstag + Frist des Modells (Werktage RP, Feiertage des Verlaufs; `verlaufBasis`), wie « nachher »; nie die
   Frist des Servers gegen die des Clients.
   **Ohne den Bildschirm zu blockieren (R2):** der Zwilling (`rejoue`) läuft in einem eigenen Web Worker
   (`src/modules/zwillingRechner/rejeuRechner.worker.js`, gestartet von `rejeuRechner.js`; im Build **eingebettet** — Vite
   `?worker&inline`, eine `blob:`-URL, von `worker-src 'self' blob:` in `public/_headers` erlaubt —, also **keine** Datei mehr in
   `assets/`: die Grenze `MAX_ASSETS` 140 des Service Workers bleibt gehalten): beim Klick geboren, nach der Antwort,
   bei « Verwerfen » und beim Verschwinden der Karte beendet; er rechnet nur (kein Netz, kein Speicher, kein Timer). Er liegt
   **außerhalb** des Moduls `tagesbericht`, dessen Bank « kein Senden ohne offenen Bildschirm » (schnell-ansicht, Fall 13)
   dort jeden Worker verbietet. Plan und Vergleich (Hauptfaden) laufen in Scheiben von höchstens 400 Zeilen (`yield`, Generatoren
   `rejeuPlanSchritte` / `rejeuHistorieSchritte`); die Geschichte wird gerechnet, während der Worker läuft. « vorher » wird
   **einmal** je Ablauf + Fingerabdruck des Verlaufs + Version der Einstellung gerechnet und im Speicher des Tabs gehalten
   (höchstens 6). Der Knopf zeigt « ⏳ Simuliere … 1/2 »; « Verwerfen » bricht ab (Worker beendet, nichts angezeigt). Ohne
   Worker (Node-Bänke, Browser, der ihn verweigert): dieselbe Rechnung im Faden.
   Gemessen (Chromium, 390 px, CDP `Emulation.setCPUThrottlingRate` 4, reales Volumen): keine Aufgabe des Hauptfadens ≥ 100 ms
   (meist keine ≥ 50 ms) vom Klick bis zum Ergebnis; gesamt ≈ 1,8 s, mit « vorher » aus dem Speicher ≈ 0,9 s. Zeuge: dieselbe
   Simulation in einem Stück im Faden = eine Aufgabe von ≈ 3,1 s.
3. **Übernehmen** — der einzige schreibende Geste.
   - Frist / Träger: `netz_reglage_anwenden(p_entwurf, p_grund, p_ablauf_version, p_ergebnis)` — **1 Aufruf**. Schreibt das
     Ablaufmodell über `tagesbericht_ablauf_schreiben` (Version + 1, PT409 wenn der Ablauf sich inzwischen geändert hat) und
     eine Version in `netz_reglage_versionen` (vorher / nachher, Grund, Zusammenfassung der Simulation, wer, wann).
     Ohne Simulation (`p_ergebnis` mit `art`, `von`, `stichtag`): 55000. Ein neuer Träger löst die Aufgabe (`aufgabe_id`) des
     Schritts; sie steht in « vorher » und kommt mit « Zurücksetzen » zurück.
   - **Träger eines Lohn- oder Geld-Schritts: nie (R1, harte Regel).** Der Server urteilt (`netz_reglage_schutz`: dieselbe
     Einstufung wie der Motor — `netz_motor_schutz`, und `netz_schutz_klasse_von` unter `netz:schutz_erweitert_1202`): Lohn,
     Geld, nicht eingestuft (« neu ») oder Urteil gescheitert (im Zweifel nein) → **22023**, nichts geschrieben; auch nicht
     **zu** einer Lohn- / Geld-Funktion (nach dem Schreiben erneut geurteilt, die Ausnahme macht es rückgängig). Die Karte sagt
     es vorher (« Lohn oder Geld: dieser Schritt wird nicht verschoben — darüber entscheidet ein Mensch. », kein Übernehmen).
     Die Frist eines Lohn-Schritts bleibt einstellbar. **Seit 20261204100010 (F1, siehe unten): jede Schutzklasse sperrt den
     Träger** — auch « Kunde » (Rechnung, Mahnung …) und « extra »; nur « frei » (oder keine Klasse) lässt verschieben.
   - Stufe / Eskalation: der Weg der Steuerung des Netzes, unverändert (`netz_steuerung_simulation_melden` mit dem
     Fingerabdruck des Verlaufs, dann `netz_steuerung_anwenden`) — 2 Aufrufe, Versionen in der Steuerung.
4. **Verwerfen** — nichts wird gesendet.
5. **Zurücksetzen** — ein Klick je geltender Version: `netz_reglage_zurueck(p_version, p_grund)` stellt « vorher » wieder her,
   als **neue** Version (PT409, wenn der Schritt inzwischen anders ist). Ein Träger-Zurück verschiebt den Schritt auch:
   Lohn / Geld / Urteil gescheitert → 22023 (seit 20261204100010: jede Schutzklasse außer « neu », siehe F1).
   « gilt » (R6) = die Version ist die **letzte ihres Schritts** (Frist und Träger zusammen), der Schritt steht **noch genau** in
   ihrem « nachher », der Ablauf ist nicht archiviert — genau dort bietet die Karte « Zurücksetzen » an.

Lohn / Geld: nie über Stufe 1 (Schutz der Steuerung, 22023 am Server; die Simulation verweigert es schon). Keine Lohndaten
gelesen. Keine Namen: Ids und Zahlen.

## Entwürfe anderer Lose (Vertrag `src/modules/tagesbericht/zwillingEntwurf.js`)
Die Karte hört `entwurfAbonnieren` — nur wenn sie montiert ist (Schlüssel AN + Leitung + Cockpit `netz:cockpit_1202`).
`entwurfOeffnen(entwurfNeu({ art, ablaufId, nr, wert, quelle, beleg }))` öffnet sie, scrollt zu ihr, füllt sie, zeigt den
Beleg (« Median gemessen: … ») und schlägt den Grund vor. Nach Übernehmen / Verwerfen: `entwurfLeeren()`. Ohne Hörer
(Schlüssel AUS): `entwurfOeffnen` gibt `false` zurück.
- `signal_schwelle`: **nicht verfügbar** — das Netz kennt keinen Schwellenwert für Signale.
- `eskalation` **mit Schritt und nur Namen** (Los L: `["erinnerung","vertretung","leitung"]`, für einen Lohn- / Geld-Schritt
  `["erinnerung"]`) — **Entscheidung M10 (03.12)**: das Netz hat keine eigene Kette je Schritt; der Entwurf stellt die Geste
  **« erinnern » dieses Schritts** über den Weg der Steuerung ein (Stufenzeile `art: "schritt"`, `element: "<ablauf>#<nr>"`,
  `aktion: "erinnern"`):
  - nur ein Name (`["erinnerung"]`) → **Stufe 1** (vorgeschlagen, ein Mensch bestätigt);
  - eine Liste bis `leitung` (oder `gf`) → **Stufe 2** (automatisch mit Einspruch); jede andere Liste → Stufe 1;
  - geschützter Schritt (Schutz der Steuerung) → höchstens **1** (die Karte sagt es);
  - **Lohn**: Regel des Servers (`netz_motor_stufe_setzen`, 20261202000520): Stufe **0**, solange « alle Abläufe » nicht
    entschieden ist — Stufe 1 würde mit 22023 abgelehnt. Die Karte sagt « Lohn: das Netz bleibt bei diesem Schritt auf Stufe 0
    (Aus) … Erinnerungen hier nur von Hand », 0 Schreiben. Unter der Entscheidung « alle Abläufe »: höchstens 1;
  - ist die Ziel-Stufe schon die wirksame Stufe (`stufeVon`, wie der Motor): **« Schon so eingestellt »**, 0 Schreiben;
  - die Werktage je Stufe (`werte.paliers`, global) **ändern sich nicht**; sie werden gelesen angezeigt (« Erinnerung nach X,
    Vertretung nach Y, Leitung nach Z Werktagen — gilt für alle Abläufe »);
  - Nachspielen + Unterschied wie bei einer Stufe; Übernehmen = `netz_steuerung_simulation_melden` + `netz_steuerung_anwenden`.
- `eskalation` mit Namen **ohne Schritt**: nicht verfügbar (eine Kette gilt für einen Schritt).
- `eskalation` mit `name:WT` (z. B. `["erinnerung:2","vertretung:3","leitung:5"]`): Einstellung der **globalen** Werktage je
  Stufe (Steuerung), wie bisher.

## Revue M3 (04.12) — F1, F2, F3 (Migration `20261204100010_netz_reglage_schutz_2.sql`)
Inverse `supabase/rollback/20261204100010_netz_reglage_schutz_2_inverse.sql` (nie automatisch; 55000 unter dem Schlüssel;
stellt die drei Körper von `20261203100000` Byte für Byte wieder her). `20261203100000` selbst wird **nicht** umgeschrieben.

- **F1 — ein geschützter Schritt wird nicht verschoben, welche Klasse auch immer.** Befund (nachgeprüft, auch am Körper von
  gestern ausgeführt): `netz_reglage_schutz` sperrte nur paie / geld / neu; `netz_motor_schutz` (20261202000520) gibt aber eine
  **andere** Klasse vorher zurück — « extra » vor dem Lohn-Test, wenn `netz:echt_alles` AUS ist (`schutz_extra` der Einstellung,
  unter `netz:schutz_erweitert` auch die Lose `rechnung_verfolgung` / `steuer_finanzamt` / `ust_bwa` …), « kunde » vor « geld »
  (« Rechnung bezahlen », « Mahnung … Zahlung »), auch plan / person / signatur / irreversibel. Ergebnis gestern: `null`, der
  Träger wurde verschoben (gemessen: zwei « Kunde »-Schritte verschoben, Version 1 und 2). Korrektur, beides:
  1. `netz_reglage_schutz` gibt **jede** Klasse ungleich null zurück; nur ein ausdrückliches « frei » (oder nichts) lässt durch.
     Reihenfolge: paie, geld, jede andere Klasse, « neu » zuletzt (eine Klasse versteckt sich nicht hinter dem neuen
     Fingerabdruck eines verschobenen Schritts).
  2. Zusätzlich der **direkte Wort-Test** am Schritt selbst (Ablauf-Id + Name, Funktion-Id + Name, Titel):
     `netz_echt_alles_lohnwort` (Lohn), dann `netz_schutz_wortliste` (volle Liste von 000480), dazu `schutz_extra` und die
     Lose — ohne Schlüssel und ohne die Reihenfolge des Motors. Warum: der Motor hängt an drei Schlüsseln; unter der
     Entscheidung « alle Abläufe » gibt er « neu » vor allem anderen zurück, sobald ein Schritt verschoben oder ein Ablauf
     umbenannt ist — die Prüfung **nach** dem Schreiben und beim Zurücksetzen sähe dann weder « Kunde » noch « Geld ».
     Folge (gewollt, « im Zweifel nein »): ein Schritt mit « Skonto », « Prämie », « Arbeitszeit » … ist nicht verschiebbar,
     auch wenn der Motor von gestern ihn frei ließ.
  - Übernehmen: **vor** dem Schreiben jede Klasse → 22023; **nach** dem Schreiben jede Klasse außer « neu » (der neue
    Fingerabdruck des verschobenen Schritts) → 22023, die Ausnahme macht das Schreiben rückgängig (z. B. **zu** einer Lohn- oder
    Rechnungs-Funktion). Zurücksetzen: vor und nach dem Schreiben jede Klasse außer « neu » → 22023, nichts geschrieben.
  - **Die Frist bleibt auf einem geschützten Schritt einstellbar** (wie gestern): sie verschiebt nichts, hebt keine Stufe,
    die Leitung entscheidet mit Grund und Simulation.
  - Client (`rejeuReglage.js`, `aenderungAus`): jede Klasse aus `verlauf.schutz` (auch « extra » aus `schutz_extra`) und
    Kunden-Wörter in der alten / neuen Funktion (Rechnung, Mahnung, Angebot, Kunde …) → nicht verfügbar; die Karte sagt
    « Abgelehnt: geschützter Schritt … — er wird nicht verschoben, darüber entscheidet ein Mensch. » (`data-regel-abgelehnt`),
    kein Übernehmen, 0 Aufrufe. Lohn / Geld behalten ihren Text. Unter AUS: nichts geändert (keine Karte).
- **F3** — ein riesiges `nr` (99999999999) ergab 22003 (Cast nach int); jetzt **vor** dem Cast auf 1–8 begrenzt (die Tabelle:
  `check (nr between 1 and 8)`) → 22023.
- **F2 — « Simulation verlangt » ist ein Schutz gegen Versehen, keine Garantie des Servers.** `p_ergebnis` (die Zusammenfassung
  des Nachspielens) wird **vom Client geschickt**; der Server prüft nur seine Form (Objekt ≤ 4 000 Zeichen, `art` = die des
  Entwurfs, `von` / `stichtag` als Datum) und die Version des Ablaufs (PT409). Er spielt **nicht** selbst nach und kann nicht
  beweisen, dass eine Simulation stattfand oder dass ihre Zahlen stimmen: ein Konto der Leitung, das die RPC direkt ruft,
  kann eine erfundene Zusammenfassung senden. Was der Server **garantiert**: Leitung allein (42501), Grund 3–300 Zeichen, Form
  des Entwurfs, Schutz (F1), Version (PT409), jede Änderung versioniert und mit einem Klick zurücksetzbar.

## AUS
Keine Karte, keine Lesung, kein Hörer; das Cockpit und die Steuerung sind Byte für Byte die von gestern (md5-Bänke).
Server: die drei RPC antworten 55000 vor jedem Lesen; nichts wird geschrieben.

## Zurück
Schlüssel AUS (sofort). Inverse: verweigert 55000 unter dem Schlüssel oder solange Versionen existieren (erst
« Zurücksetzen »); entfernt die 9 Funktionen; die (leere) Tabelle bleibt. 0 DELETE.

## Bänke
- `src/modules/tagesbericht/__tests__/netz-reglage-schutz-1204-pglite.test.js` (F1 / F3, 20261204100010) — Schlüssel AUS:
  55000 zuerst (auch mit riesigem `nr`, auch Mitarbeiter), nichts geschrieben; « Rechnung bezahlen », « Mahnung … Zahlung »,
  Lohn, Geld, `schutz_extra` (neutraler und Lohn-Ablauf) → 22023, nichts geschrieben, und der Körper von gestern (Inverse in
  einer zurückgerollten Transaktion) gab `null`; « Skonto » / « Prämie » (Motor von gestern frei) → 22023; **zu** Lohn / Rechnung
  → 22023 (rückgängig); frei → geschrieben; Zurück eines Kunde gewordenen Schritts → 22023; Frist eines geschützten Schritts
  → geschrieben; unter `netz:echt_alles` + `netz:schutz_erweitert` AN: extra eines « frei » eingestuften Schritts, Lohn als
  « frei » eingestuft, nicht eingestuft → 22023, « frei » → geschrieben und zurück; `nr` 0, 9, −1, 1.5, 99999999999, 1e30
  → 22023; Körper = 100000 + nur Zeilen « -- F1 » / « -- F3 », gleiche Rechte, Inverse Byte für Byte, Migration erneut gespielt
  = ihr Körper; Zeit (48 Abläufe): anwenden Träger ≈ 20–50 ms, < 1 s.
- `src/modules/tagesbericht/__tests__/netz-reglage-1203-pglite.test.js` — AUS 55000 und nichts schreibt; Inverse hin / zurück /
  wieder hin; Rechte (Leitung ja; Büro, Abteilungen, Lohn, Mitarbeiter, ohne Profil 42501); Übernehmen (55000 ohne Simulation,
  PT409, 22023); Zurücksetzen; R1 (Träger Lohn / Geld / zu Lohn → 22023, nichts geschrieben; frei → geschrieben; Urteil
  gescheitert → « unbekannt »; Zurück eines Lohn gewordenen Schritts → 22023); Zeit: jede RPC < 1 s bei 48 Abläufen / 4 Wochen.
- `src/modules/tagesbericht/__tests__/zwilling-rejeu-reglage-1203.test.jsx` — Nachspielen auf erfundenen Daten (Frist, Träger,
  Stufe, Eskalation), R3 (gleiche Rechnung), R2 (Worker, Speicher für « vorher », Abbruch), R1 im Client, Karte (Simulieren
  0 Aufrufe, Übernehmen 1, Verwerfen 0 — auch während der Rechnung —, nicht gelesen, 42501, PT409), Cockpit AUS.
- `src/modules/tagesbericht/__tests__/zwilling-rejeu-reglage-1203-entwuerfe.test.jsx` — die Entwürfe von Los L (Frist,
  Eskalation in beiden Formen, Träger, Frist 0) und QV-2 (Träger, « entlastung ») wörtlich: Lohn, Geld, « Schon so
  eingestellt », Träger Lohn / Geld nicht verfügbar.
- `src/modules/tagesbericht/__tests__/zwilling-rejeu-reglage-1203-aus.test.jsx` — AUS Byte für Byte (md5 der Basis fc3f77f57a).
- `src/modules/tagesbericht/__tests__/zwilling-rejeu-reglage-1203-browser.test.js` — Chromium 390 / 1280 × hell / dunkel;
  R2 am simulierten Telefon (CPU × 4, Volumen `browser/_regel-volumen.js`): jede Aufgabe < 100 ms (longtask), Worker,
  « vorher » aus dem Speicher, Fortschritt, Abbruch; Zeuge (Schleife 150 ms und Rechnung in einem Stück werden gesehen).
