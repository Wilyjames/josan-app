# 40 · Demo gegen Prod: Was gibt es nur in der Demo?

- **Bereich:** alle Stellen, an denen sich die App in der Demo anders verhält als in Prod (lokaler Demo-Modus `DEMO`, Globale Demo `istGlobalDemo`, Tutorial-Welt, Saat-Panel, Dev-Harnisch, `*.demodata.js`, `demoWeltOktober`/`demoWeltRest`, fest eingebaute Beispieldaten).
- **Betroffene Rollen:** alle 16 Profile und der Mitarbeiter (Demo und Tutorial); Master/Administrator (Schalter Demo-Modus, Globale Demo, Saat-Panel).
- **Basis:** Prod-Commit `ad11ace5f` (`ext/train-r363`).
- **Methode:** `git grep` über `src/` (ohne Tests) nach `DEMO`, `istGlobalDemo`, `demoOn`, `setDemo`, `istTeamModus`, `seedeDemo*`, `*.demodata.js`; für jede Saat die aufgerufenen Repository-Türen ermittelt und geprüft, ob es in Prod einen UI-Aufrufer gibt; Build in `/home/user/wt/audit-basis/dist` nach Demo-Inhalten durchsucht. Keine Laufzeitmessung, kein Zugriff auf Staging oder Prod.
- **Nur lesend.**

## Urteil

**Mit Einschränkungen.** Keine Rolle verliert in Prod ein Arbeitsmittel, das nur die Demo hat: alle 13 `*.demodata.js`-Saaten laufen über echte Repository-Türen, und für jede gibt es in Prod einen Bildschirm. Die **Globale Demo** des Masters ist aber nicht dicht. Sie trennt nur KV-Schlüssel ab. Prod liest und schreibt den Wochenplan jedoch aus Tabellen. Wer die Globale Demo einschaltet, lässt alle Nutzer im echten Plan arbeiten, während das Banner sagt: „nichts zählt“.

## Befunde

| Nr | Schwere | Datei:Zeile | Beleg (1 Satz) | Vorschlag | Aufwand |
|---|---|---|---|---|---|
| 1 | hoch | `src/lib/storage.js:246`, `src/data/repositories/planung.js:92-95`, `:853-858`, `src/data/backendFlag.js:134-137` | Die Globale Demo setzt nur vor KV-Schlüssel (`state:`, `plan:`, …) das Präfix `demo:`. `planungBackend()` gibt in der Globalen Demo weiter `tables` zurück (Prod: `read_from.planung = tables`, laut `supabase/migrations/20261026231300_kvs_plan_paritaet.sql:4`). Damit schreibt `tabellenSchreiben` jede Demo-Änderung am Wochenplan in die **echten** Plantabellen. | Solange die Globale Demo an ist, `backendFuer`/`planungBackend` auf `kv` zwingen (wie bei `DEMO`). Alternativ das Einschalten verweigern, solange ein Bereich auf `tables` steht. Dazu ein Banc, der unter Globaler Demo jede Tabellen- und RPC-Schreibung zählt. | M, 4–6 h |
| 2 | mittel | `src/lib/dokument/koepfe.js:69`, `supabase/migrations/20261030350100_ext27_dokument_kopf_ohne_bild.sql:77`, `src/modules/fuhrpark/repository.js:1809`, `src/modules/ln/managementRepository.js:331`, `src/modules/notifications/repository.js:44-46`, `src/lib/verlaufTabelle.js:43` | Gleiche Lücke in beide Richtungen. Unter Globaler Demo liest das Dokument-Menü die Köpfe des **echten** `state:dokumente`, geschrieben wird aber nach `demo:state:dokumente`. Führerschein-RPC, LN-Prüf-RPC, Push (`pushBackend` = `tables`) und Verlauf-Tabelle laufen ungebremst gegen Prod. 32 von 39 Dateien mit direktem Server-Aufruf prüfen `istGlobalDemo` nicht. | Mit Befund 1 lösen: eine zentrale Wache `echteWeltSchreibbar()` vor jedem `rpc`, `from().insert/upsert` und `functions.invoke`. Den Text in `DiagnoseView.jsx:1001` erst danach wieder versprechen. | M, 4–8 h |
| 3 | mittel | `src/modules/einsatzsteuerung/saat.js:693-701`, `src/legacy/App.jsx:11315`, `src/modules/einsatzsteuerung/components/SaatPanel.jsx:1-10` | Das Panel „🌱 SAAT“ (nur Master, nur mit `?saat=1`) schreibt nach eigener Aussage „dans la base de production“ Testpersonen, eine Baustelle, eine Unterkunft, Fahrzeuge, Distanzen und eine Personalakte (alle mit `P-` im Namen). Sie zählen dann in Lohn, Statistik und Abrechnung mit, bis jemand sie gezielt entfernt. | Für Prod hinter einen Server-Schalter in `app_config` legen (Standard aus) oder aus dem Prod-Build nehmen. Die Purge-Bilanz im Diagnose-Cockpit zeigen. | S, 1–2 h |
| 4 | mittel | `src/modules/*/repository.js` (`if (DEMO) return "kv"`, z. B. `kraftstoff/repository.js:75`, `ln/repository.js:43`, `planung.js:95`), `src/lib/dokument/planFolger.js:395`, `src/modules/statistik/lohnkosten.js:256`, `src/modules/lohn/buero.js:748` | Demo und Tutorial laufen immer über den KV-Pfad im Speicher, ohne RLS und ohne Warten auf die Rechte vom Server. Prod läuft (mindestens beim Plan) über Tabellen mit RLS. Beispiel: In der Demo lässt sich ein leerer Büro-Monat schließen, in Prod nicht. Was das Tutorial zeigt, kann Prod also verweigern. | In der Demo einen Hinweis „Rechte werden in der Demo nicht vom Server geprüft“ zeigen. Mittelfristig ein Demo-Backend, das dieselben Rechte-Türen spielt. | M, 3–5 h (Hinweis S, 1 h) |
| 5 | klein | `src/legacy/App.jsx:2974-3030`, `:3263`, `:3393` | `useDemo` („Demo laden“ auf der Login-Seite) schreibt mit `DEMO = false` alle Demo-Saaten direkt in den Mandanten. In Prod ist das nicht erreichbar, weil `Login` nur ohne Konto erscheint und `main.jsx:99` immer `AuthGate` vorschaltet. Der Code liegt aber im App-Chunk. | Totcode entfernen, oder `useDemo` auf `setDemoMode(true)` umstellen. | S, 1 h |
| 6 | klein | `src/modules/kraftstoff/repository.js:2895-2909`, `src/modules/ln/repository.js:440-447`, `src/modules/ln/managementRepository.js:1402-1416`, `src/modules/dateien/repository.js:721-725`, `src/modules/notifications/repository.js:183` | Die `seedeDemo*`-Funktionen in den Prod-Repositories schreiben mit `sSet` direkt (Fuhrpark, Pläne, Dateien, Glocke) und haben **keine eigene** `DEMO`-Wache. Schutz gibt nur der Aufrufer (`App.jsx:1439`). | In jede `seedeDemo*` als erste Zeile `if (!DEMO) throw` setzen. | S, 1 h |
| 7 | klein | `src/modules/assistent/ki.js:7-8`, `:23-26` | Laut Kopfkommentar gibt die KI „en démo“ `null` zurück. Eine `DEMO`-Prüfung fehlt aber. Demo- und Tutorial-Fragen gehen an die echte Edge-Funktion `assistent-ki`, pseudonymisiert, aber mit Kosten. | `if (DEMO) return null` ergänzen. | S, 0,5 h |
| 8 | klein | `src/legacy/App.jsx:99`, `src/lib/demoData.js:39` | `demoData()` ist statisch importiert und liegt im App-Chunk, den jede Dispo-Sitzung lädt (ohne Kommentare ca. 18,7 KB, gzip ca. 6,4 KB). Die 15 übrigen Demo-Module sind korrekt lazy (46,5 KB). | Als `import()` im Demo-Effekt laden. | S, 0,5 h |
| 9 | klein | `src/lib/demoWeltOktober.js:112`, `:97-100`, `src/legacy/App.jsx:1491-1495` | Ein Saat-Fehler erscheint als Toast. Der Fehlername kann französisch sein („demoData sans Mitarbeiter ou sans semaine“), und in „Demo-Saat fehlgeschlagen: …“ werden rohe Fehlermeldungen durchgereicht. Damit ist nicht-deutscher UI-Text möglich. | Den Fehlertext deutsch fassen; Toasts nur mit Modulname. | S, 0,5 h |
| 10 | klein | `src/lib/demoData.js:261-267` | Die Demo-Dispoprofile tragen Vornamen, die auch im Projekt-Wortlaut als reale Beteiligte auftauchen, dazu Telefonnummern (fiktiv) und `@josan.app`-Adressen. In Vorführungen ist das verwechselbar. | Neutrale Demo-Namen wie bei den Mitarbeitern verwenden. | S, 0,5 h |
| 11 | klein | `src/legacy/App.jsx:18035` | Konto → „BENACHRICHTIGUNGEN“ ist in Demo und Tutorial ausgeblendet (`!demoOn`). Das Tutorial kann die Push-Einrichtung also nicht zeigen, obwohl sie für jeden Mitarbeiter der erste Schritt ist. | Den Bereich in der Demo mit simuliertem Push zeigen (`push.js` simuliert schon). | S, 1 h |

Zählung: blockierend 0 · hoch 1 · mittel 3 · klein 7.

## Vollständige Tabelle: Demo gegen Prod

Bewertung: **fehlt in Prod** = Bildschirm oder Funktion fehlt in Prod · **Füllung** = harmlose Demo-Füllung · **Risiko** = Demo-Daten oder Demo-Verhalten können nach Prod gelangen · **gewollt** = bewusste Abweichung ohne Risiko.

### A. Schalter und Welten

| Bereich | Datei:Zeile | Demo zeigt | Prod zeigt | Bewertung |
|---|---|---|---|---|
| Lokaler Demo-Modus, Schalter | `src/legacy/App.jsx:1049`, `:1069`, `:1077`, `:18931-18938` | Admin/GF startet „Demo-Modus“, `sessionStorage josan_demo=1`, neu laden, `setDemo(true)` | Bereich „DEMO-MODUS“ in den Stammdaten nur für den Admin | gewollt |
| Speicher im Demo-Modus | `src/lib/storage.js:53-67`, `:445`, `:791-794` | Lesen und Schreiben nur im Speicher `MEM`, beim Verlassen gelöscht | Server-KV oder Tabellen | gewollt (dicht) |
| Boot | `src/legacy/App.jsx:1498` | kein Laden vom Server, `setLoaded` sofort | Laden von Flagge, Wochenindex und Stammdaten | gewollt |
| Echtzeit | `src/legacy/App.jsx:1659`, `src/data/broadcast.js:26` | keine Echtzeit-Synchronisierung | Echtzeit | gewollt |
| Team-Konfig | `src/data/backendFlag.js:54` | `app_config` wird nicht gelesen, alles `kv` | `read_from` je Bereich | Risiko (Befund 4: Demo spielt nur den KV-Pfad) |
| Globale Demo | `src/modules/demo/global.js:80-135`, `src/lib/storage.js:227-248`, `src/legacy/App.jsx:3043-3045` | Kopie der echten KV-Daten unter `demo:`, oranges Banner für alle | echte Daten | **Risiko** (Befunde 1 und 2) |
| Globale Demo, Schalter | `src/modules/diagnose/components/DiagnoseView.jsx:970-1010` | „nichts zählt im echten Betrieb“ | — | Risiko (Versprechen nicht gehalten, Befund 1) |
| Tutorial-Welt | `src/lib/tutorial/welt.js:19`, `:52`, `src/modules/tutorial/TutorialHost.jsx:75`, `src/legacy/App.jsx:1431-1436` | Jedes Profil übt im lokalen Demo-Modus mit Demo-Rolle | Kapitelliste; die Übung läuft immer in der Demo | gewollt |
| Rollen-Umschalter | `src/legacy/App.jsx:1070-1075`, `:3240-3261`, `:3582` | Leiste „🎭 Demo“ mit Wechsel zu jeder Dispo-Rolle, jedem Mitarbeiter, Onboarding „neu“ | nur „Profil wählen“ (eigene Profile) und `MaViewSwitch` | gewollt (in Prod absichtlich nicht vorhanden) |
| Dev-Harnisch `?dev=` / `?demo=` | `src/lib/dev-harnisch.js:94-103`, `src/main.jsx:69`, `:99` | Konto ohne Sitzung, `__devDemo` | im Build `ZC(location.search,!1)`, also aus | gewollt (im Build geprüft) |
| Login „Demo laden“ | `src/legacy/App.jsx:2974-3030`, `:3393` | überschreibt den Mandanten mit Demo (mit `DEMO = false`) | nicht erreichbar | Risiko, latent (Befund 5) |
| Saat-Panel `?saat=1` | `src/modules/einsatzsteuerung/saat.js:693`, `src/legacy/App.jsx:11315` | — | Master: schreibt `P-`-Testdaten in Prod | **Risiko** (Befund 3) |

### B. Abweichendes Verhalten einzelner Funktionen

| Bereich | Datei:Zeile | Demo zeigt | Prod zeigt | Bewertung |
|---|---|---|---|---|
| Repositories (Anträge, Bestätigung, Chat, Fuhrpark, Koordination, Kraftstoff, LN, Lohn, Material, Notation, Statistik, Verwaltung, Lohnsätze, Planung) | z. B. `src/modules/antraege/repository.js:135`, `bestaetigung/repository.js:95`, `chat/repository.js:58`, `fuhrpark/repository.js:161`, `lohn/repository.js:73`, `material/repository.js:86`, `verwaltung/repository.js:340`, `src/lib/lohnsaetze.js:200`, `src/data/repositories/planung.js:95` | immer `kv` (Speicher) | `backendFuer(domain)`; Plan ist `tables` | Risiko (Befund 4) |
| Glocke | `src/modules/notifications/repository.js:38`, `:183` | Backend `demo`, 12+ Saat-Meldungen | `kv` oder `tables` | Füllung |
| Push | `src/modules/notifications/push.js:117`, `:147`, `:175`, `:206`, `:227`, `:256`, `:276` | simuliert („ok“, Zustand „demo“) | echter Web-Push | gewollt |
| Konto: Benachrichtigungen | `src/legacy/App.jsx:18035` | ausgeblendet | sichtbar | klein (Befund 11) |
| Passwort ändern | `src/legacy/App.jsx:3604` | simuliert, Toast | echte Änderung | gewollt |
| Kontenverwaltung, Einladungen | `src/legacy/App.jsx:17668-17700`, `:17795`, `:18740` | `demoAdmin`: 4 erfundene Konten, Versandlimit 6 | Edge-Funktion `admin-accounts` | gewollt |
| Diagnose: Backfill, read_from | `src/modules/diagnose/components/DiagnoseView.jsx:582`, `:612` | „Im Demo-Modus nicht verfügbar“ | aktiv | gewollt |
| Diagnose: Speicher-Snapshot | `DiagnoseView.jsx:128` | `MEM` | `localStorage` | gewollt |
| Fehlerjournal | `src/modules/diagnose/errorLog.js:35`, `:52`, `:113`, `:154` | eigener Puffer mit 3 Saat-Fehlern | echtes Journal | Füllung |
| Sicherung | `src/lib/backup.js:544`, `:969`, `:991`, `:1006`, `:1521` | Welt „demo“, keine Tabellen-Sicherung; Demo-Sicherung darf nicht ins Echte zurück | Tabellen-Sicherung | gewollt (dicht) |
| Baustellen-Kaskade | `src/lib/baustelleCascade.js:839`, `:891`, `:911`, `:1840` | Server-Aufräumen übersprungen | Server-Aufräumen | gewollt |
| Umbenennen am Server | `src/lib/bugs947/umbenennenServer.js:33` | übersprungen | RPC | gewollt |
| Meine Lohnabrechnungen (MA) | `src/modules/lohn/meineAbrechnungen.js:46` | keine Server-Abrechnungen (auch nicht in der Globalen Demo) | RPC `meine_lohnabrechnungen` | gewollt (dicht) |
| Dokument-Köpfe, MA-Katalog | `src/lib/dokument/koepfe.js:69`, `src/lib/dokument/maKatalog.js:86`, `:95` | lokale Liste | Server-Köpfe (RPC) | Risiko nur in der Globalen Demo (Befund 2) |
| Plan → Dokumente (planFolger) | `src/lib/dokument/planFolger.js:395` | ohne Warten auf die Rechte | wartet auf die Rechte vom Server | Risiko (Befund 4) |
| Lohnkosten-Statistik | `src/modules/statistik/lohnkosten.js:256` | ohne Warten auf die Rechte | wartet auf die Rechte | Risiko (Befund 4) |
| Büro-Monat schließen | `src/modules/lohn/buero.js:748` | leerer Monat schließbar | verweigert | Risiko (Befund 4) |
| Führerschein setzen | `src/modules/fuhrpark/repository.js:1809` | lokal in `state:verwaltung` | RPC `befaehigung_fuehrerschein_setzen`, auch in der Globalen Demo | Risiko (Befund 2) |
| KI-Assistent | `src/modules/assistent/ki.js:23-26` | ruft die echte Edge-Funktion | echte Edge-Funktion | klein (Befund 7) |

### C. Saaten (Demo-Füllung)

| Bereich | Datei:Zeile | Demo zeigt | Prod zeigt | Bewertung |
|---|---|---|---|---|
| Grunddaten (5 MA, 3 Wochen, Anträge, Ist, LN, Lohn …) | `src/lib/demoData.js:39`, `src/legacy/App.jsx:1438-1495` | volle Woche, alle Zustände | echte Daten | Füllung (Befunde 8 und 10) |
| Host-Magazin (ist/anwesen/psaq, Stammdaten) | `src/lib/demo/hostMagazine.demodata.js:32-33`, `:85` | in den Speicher gelegt | nichts (Wache `!demo`) | Füllung (dicht) |
| 20 Modul-Saaten `seedeDemo*` | `src/legacy/App.jsx:1455-1481` | Bestätigung, Kraftstoff+Fuhrpark, LN, Sakra-Kanal, Chat, Aushänge, Dateien, Verwaltung, Statistik, Lohn, Material, Koordination, Notation, Anträge, Diagnose, Unterkunft, Fahrgemeinschaft, Büro, LN-Klärung, Glocke | leer bis zur echten Eingabe; für jede gibt es einen Prod-Bildschirm | Füllung (Befund 6) |
| Saat des Rests | `src/lib/demoWeltRest.js:302` | Lohnsätze, Fahrgemeinschaften, Unterkunft, Durchführung, Personalakte, Projekte, Freigaben, Statistik | echte Eingabe | Füllung |
| `dokumente` | `src/lib/demo/dokumente.demodata.js:55-80`, `:98-134` | 3 AKTEN mit Checkliste, 1 freigegebener InfraGO-LN zum Unterschreiben | planFolger leitet LN und Checkliste aus dem Plan ab (`App.jsx:1355-1393`); Freigabe in `LnPostfach.jsx:676` und `PhaseCSchirme.jsx:713` | Füllung |
| `erfahrung` | `src/lib/demo/erfahrung.demodata.js` | eine Lehre je Bereich | `ErfahrungAbschnitt.jsx:411` | Füllung |
| `unterkunftPruefung` | `src/lib/demo/unterkunftPruefung.demodata.js` | 3 Fälle (offen, entschieden, neu bewerten), 2 Tankanträge, 2 Distanzen | `UnterkunftEntscheidung.jsx:398`, `:452`, `UnterkunftWaechter.jsx`, `DistanzKorrektur.jsx:91` | Füllung |
| `qualitaet` | `src/lib/demo/qualitaet.demodata.js` | ein NK-Dossier je Zustand, QM-Freigabe | `MaAbweichungMelden.jsx:116`, `PhaseCSchirme.jsx:801`, `kontrolleErfassungSpeichern.js:50` | Füllung |
| `kontrolle` | `src/lib/demo/kontrolle.demodata.js` | eine Baustellenkontrolle zum Unterschreiben | `KontrolleVorbereiten.jsx:110`, `PhaseCSchirme.jsx:533` | Füllung |
| `schichtDetail` | `src/lib/demo/schichtDetail.demodata.js` | schreibt nichts, prüft nur `demoData` | — | Füllung (nur Prüfung) |
| `datencenter` | `src/lib/demo/datencenter.demodata.js` | Register aus den Demo-Belegen | `registerNachfuehrung.js:72` (automatisch) | Füllung |
| `datencenterVorschlaege` | `src/lib/demo/datencenterVorschlaege.demodata.js` | „Zu klären“ mit Vorschlägen | `DatencenterSituationen.jsx:76`, `registerNachfuehrung.js:83` | Füllung |
| `smart` | `src/lib/demo/smart.demodata.js` | 5 Dossiers (offen, vertagt, entschieden, gelöst, verschwunden), 2 Wochenbilder, Wörterbuch | `modules/smart/hooks.js:30-32`, `:52`, `:85-92` | Füllung |
| `auditMappe` | `src/lib/demo/auditMappe.demodata.js` | 2 Mappen (1 zurückgezogen), Befunde, Gleissicherung | `modules/audit/components/AuditMappe.jsx:296-484` | Füllung |
| `altSchirme` | `src/lib/demo/altSchirme.demodata.js:80-81` | Abteilungs-Chat in beide Richtungen, 2 Kfz-Versicherungen (`KH-DEMO-…`) | Chat und `FuhrparkBereich.jsx:2025` | Füllung |
| `zwillingKette` | `src/lib/demo/zwillingKette.demodata.js` | Ersatzkette vorbereitet, Zwillingsvariante gespeichert | `ErsatzKetteHost.jsx:162`, `MachbarkeitPanel.jsx:222` | Füllung |
| Demo-Führerscheine | `src/modules/fuhrpark/repository.js:1777`, `:1831-1840` | 5 Führerscheine `DEMO-…` | echte Pflege | Füllung (Befund 6) |
| Demo-Vorschaubilder | `src/lib/files.js:148`, `:157` | SVG „JOSAN COCKPIT · DEMO“ | echte Dateien | Füllung (nur von Saaten aufgerufen) |
| Saat-Meldungen | `src/legacy/App.jsx:1491-1495`, `src/lib/demoWeltOktober.js:97-100`, `:112` | Toast bei Saat-Fehler | — | klein (Befund 9) |

## Fehlende Bildschirme

**Keine.** Jede der 13 `*.demodata.js`-Saaten und der 20 `seedeDemo*`-Saaten befüllt einen Bildschirm, den es in Prod gibt, über dieselbe Tür, die dort ein Nutzer oder ein Automat aufruft (Aufrufer in Tabelle C). Die frühere Klage, die Unterschriftsbildschirme gebe es nur in der Demo (`App.jsx:1355-1358`), ist mit `planFolger` erledigt.

Nur in der Demo und **in Prod bewusst nicht vorhanden**:
1. Der Rollen-Umschalter „🎭 Demo“ (jede Rolle, jeder MA, Onboarding „neu“).
2. Die simulierte Kontenverwaltung.
3. Die Übungswelt des Tutorials.

## Messungen

Lokal gemessen, kein Prod-Wert. Grundlage ist der Build in `/home/user/wt/audit-basis/dist/assets` bei `ad11ace5f`.
- Lazy Demo-Chunks (13 `*.demodata` + `demoWeltOktober` + `demoWeltRest`): zusammen **46,5 KB**, nur in der Demo geladen.
- `demoData()` liegt im App-Chunk (1 340 751 B). Der Quelltext ohne Kommentare hat ca. **18,7 KB**, gzip ca. **6,4 KB**. Er wird bei jedem Dispo-Boot geladen.
- Server-Aufrufe: **39** Quelldateien rufen den Server direkt auf (`rpc`, `from`, `functions.invoke`). **32** davon prüfen `istGlobalDemo` nicht.

## Nicht geprüft / unsicher

- Ob die Globale Demo in Prod gerade eingeschaltet ist (`app:demoglobal`). Für Prod wurde nichts gelesen.
- `read_from` in Prod für andere Bereiche als `planung`. Für `planung = tables` gibt es nur den Beleg aus dem Migrationskommentar vom 26.10. Ob Kraftstoff, LN, Glocke oder Verlauf ebenfalls auf `tables` stehen, ist offen. Das bestimmt, wie groß Befund 2 tatsächlich ist.
- Kein Browserlauf: Ob die Globale Demo im Plan wirklich echte Kästen ändert, ist aus dem Code geschlossen, nicht gemessen.
- Push in der Globalen Demo (echter Versand an echte Geräte mit Demo-Inhalt) wurde nur bis `pushBackend()` verfolgt.
- Was `seedeDemoRest` im Einzelnen schreibt (7 direkte `sSet`): nur grob gelesen.
- Die 390-px- und Desktop-Darstellung der Demo-Leiste und des Globalen Banners wurde nicht geprüft.
