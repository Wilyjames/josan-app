# Business-Audit 15 · Lohn Baustelle

Stand `ext/train-r363` @ `ad11ace5f` (Prod) · K3-AUDIT-15 · 30.10.2026 · nur lesend, keine echten Daten.

**Umfang:** Ansicht `lohnauto` („Lohn (automatisch)“), Reiter **Lohn-Monat**, **Mitarbeiter-Verlauf**, **Nachweis**, **Abzüge** und **Klärung**, dazu Freigabe und die vier Exporte (PDF, Excel, CSV, DATEV, Gesamt). Büro (Bereich 16) sowie Konditionen und Monatsabschluss (Bereich 17) zählen nur dort mit, wo der Baustellen-Lohn durch sie geht.
**Rollen:** `lohn` (Hauptnutzer), `chefin`, `master` (Schreibrecht `lohn` und `lohn_export`), `einsatzleiter` und `qm` (nur Büro-Suivi, `NUR_SUIVI_ROLLEN`).

## Kurzfassung

Die Lohnbuchhaltung kann den Baustellen-Monat in Prod **vollständig** erledigen. Der Monat wird gerechnet (Grundlohn, Zuschläge, bezahlte Abwesenheiten, VMA, 8-h-Aufstockung, Abzüge), geprüft (Prüfassistent, Klärung), je Mitarbeiter freigegeben und als DATEV/CSV ausgegeben. Die Sperren schließen sicher (Monat geschlossen, Dokumente, Klärung, fehlender Satz, unbestätigte Stunden), und jeder Refus nennt seinen Grund. Funktionen, die es nur in der Demo gibt, und Knöpfe ohne Wirkung habe ich auf Desktop nicht gefunden.

Am **Monatsende ist die Arbeit aber nicht schnell**:
- Es gibt keine Sammel-Freigabe. Jeder Mitarbeiter braucht einen eigenen Dialog und mindestens sieben Netz-Schritte nacheinander.
- Ein einziger offener Klärungsfall sperrt die Freigabe, und damit den DATEV-Export, für **alle** Mitarbeiter des Monats.
- Stundenzettel (Nachweis) gibt es nur einzeln je Mitarbeiter.

Dazu wächst die Rechen- und Leselast mit der Historie, weil alle Wochen und alle Anträge geladen werden, nicht nur der Monat.

## Urteil

**Mit Einschränkungen.** Vollständig ja. Schnell nein, sobald mehr als etwa 15 Mitarbeiter je Monat freigegeben werden oder ein Klärungsfall offen ist.

| Schwere | Anzahl |
|---|---|
| blockierend | 0 |
| hoch | 2 |
| mittel | 6 |
| klein | 4 |

## Geschwindigkeit

Lokal gemessen mit `scripts/k4/boot-messung.mjs --laeufe 2 --rollen lohn,chefin,master --geraete desktop,390 --bloecke vor` auf `ad11ace5f`.
- Bank: RTT 150 ms, 1,5 MB/s, 6 Verbindungen; 390 px mit CPU ×4; erfundene Daten; Last fremd < 0,25 Kerne.
- **Kalt** = Vorlauf (erster Lauf je Rolle und Gerät, wird sonst verworfen).
- **Warm** = Median der gezählten Läufe (Spanne in Klammern).
- „Bedienbar“ = Boot bis zur ersten bedienbaren Startansicht; Ziel ≤ 5000 ms.

| Rolle | Gerät | Kalt (ms) | Warm (ms) | JS gz | SB-Anfragen | Lange Tasks | Ziel ≤ 5 s |
|---|---|---:|---:|---:|---:|---:|---|
| lohn | Desktop | 4271 | 3960 (3960–4045) | 1967 KB | 22 | 528 ms | ja |
| lohn | 390 px | 4660 | 4106 (4106–5437) | 1964 KB | 21 | 1655 ms | knapp, Ausreißer 5,4 s |
| chefin | Desktop | 4024 | 4227 (4227–4416) | 1964 KB | 20 | 477 ms | ja |
| chefin | 390 px | 4435 | **5390** (5390–6346) | 1964 KB | 20 | 1697 ms | **nein** |
| master | Desktop | 4407 | 4213 (4213–4230) | 1964 KB | 20 | 372 ms | ja |
| master | 390 px | 4516 | 4292 (4292–5294) | 1964 KB | 20 | 1635 ms | knapp |

**Erste Interaktion „Lohn-Monat“ öffnen:** nicht gemessen, die Bank misst nur den Boot. Die folgende Schätzung stammt aus dem Code:
- Der lazy Chunk `LohnBereich` ist 171 KB roh (etwa 45 KB gz); bei 1,5 MB/s sind das rund 0,2 s.
- Zuerst kommt die Lohn-Konfig mit Skelett, danach zwei Lesewellen mit 8 bis 10 KV-Schlüsseln (siehe M3). Bei RTT 150 ms und 6 Verbindungen sind das etwa 0,5–0,8 s, plus Größe von `conf`, `conf2` und `antraege`.
- Danach rechnet `berechneLohnMonat` für Monat und Vormonat über alle Einsätze.
- **Geschätzt:** Desktop etwa 1–1,5 s; 390 px (CPU ×4) etwa 2–3 s, mit der Historie steigend.
- Warm (Cache, `staleTime` 30 s) beim Reiterwechsel unter 0,3 s.

**Freigabe je Mitarbeiter (geschätzt):** mindestens 7 Netz-Schritte nacheinander (H1), etwa 1–2 s je Person ohne Lesezeit.

## Befunde

### H1 · hoch · Keine Sammel-Freigabe: n Mitarbeiter = n Dialoge und n Ketten von mindestens 7 Netz-Schritten
- **Ort:** `src/modules/lohn/components/LohnBereich.jsx:794` (`freigeben(name)`, Knopf je Zeile `:1394`), `src/modules/lohn/repository.js:563-617`.
- **Beleg:** Jede Freigabe öffnet eine eigene Rückfrage. Danach läuft nacheinander: `monatZu` → `dokumentSperre` (lädt `verwaltungRepository.uebersicht()` neu, `:503`) → `klaerungSperre` (liest `state:lohnklaerung`) → `freigaben()` → `sSet(state:lohnfreigabe)` → Verlauf → Glocke. Einen Knopf „alle freigeben“ gibt es im ganzen Modul nicht (`grep` ohne Treffer).
- **Wirkung:** Bei 40 Mitarbeitern sind das 40 Bestätigungen. Geschätzt (nicht gemessen) dauert das bei 1–2 s je Kette, plus Klick- und Lesezeit, 3–5 min reine Klickarbeit, und das jeden Monat.
- **Vorschlag:** Einen Knopf „Alle prüfbaren freigeben (n · Summe €)“ mit **einer** Rückfrage. Er prüft jede Person über dieselben fünf Sperren (eine Autorität), schreibt das Ergebnis mit **einem** `sSet` und listet die Abgewiesenen samt Grund. Die gemeinsamen Lesungen (Monat zu, Verwaltung, Klärung) laufen einmal je Lauf, nicht je Person.
- **Aufwand:** M (1–2 Tage einschließlich Tests).

### H2 · hoch · Ein offener Klärungsfall sperrt die Freigabe des ganzen Monats, für alle
- **Ort:** `src/modules/lohn/repository.js:531-536` (`klaerungSperre({ monat })`), `src/modules/lohn/klaerung.js:91` (`offeneFaelleImMonat` filtert nur nach `monat`).
- **Beleg:** Ein Fall trägt die Person (`klaerung.js:496`, `name`), die Sperre fragt aber nur den Monat und bekommt `mitarbeiterId` nicht einmal übergeben. Weil DATEV, CSV, PDF und Excel nur Freigegebenes ausgeben (`LohnBereich.jsx:884ff`, `freigabeAuswahl`), hält ein Streitfall bei **einem** Mitarbeiter die Datei für **alle** an den Steuerberater zurück.
- **Hintergrund:** Die Sperre ist die Korrektur von LNS-L01 („ein roter Text ist kein Riegel“). Der Riegel ist richtig, seine Reichweite ist zu groß.
- **Vorschlag:** Hat der Fall eine Person, sperrt er nur deren Freigabe (Abgleich über `lohnFreigabeId`). Nur Fälle ohne Person sperren den ganzen Monat. Die Klärungs-Zeile im Monat nennt dann, wen sie sperrt.
- **Aufwand:** S (½ Tag, Banc `vt-lns-lohn-klaerung-freigabe` erweitern).

### M1 · mittel · Konflikt beim gleichzeitigen Freigeben zeigt einen technischen KV-Schlüssel
- **Ort:** `src/lib/storage.js:788` (`"Kollision (veraltet): " + key`), angezeigt über `LohnBereich.jsx:822` (`toast(e.message)`).
- **Beleg:** `state:lohnfreigabe` ist **eine** Karte für alle Monate und Personen (`repository.js:606`, die ganze Karte wird neu geschrieben). Geben zwei Berechtigte (zum Beispiel `lohn` und `chefin`) kurz nacheinander frei, sieht der zweite „Kollision (veraltet): state:lohnfreigabe“.
- **Vorschlag:** `e.kollision` abfangen und eine deutsche Meldung zeigen („Inzwischen hat jemand anderes freigegeben — die Liste wurde neu geladen, bitte erneut versuchen.“), dazu `freigabeInvalidiere()`.
- **Aufwand:** S.

### M2 · mittel · Jede Freigabe lädt die gesamte Verwaltungs-Übersicht neu
- **Ort:** `src/modules/lohn/repository.js:500-504` (`dokumentSperre` → `verwaltungRepository.uebersicht()`).
- **Beleg:** Das Schirm hat dieselben Daten schon im Cache (`Q_VERWALTUNG`, `LohnBereich.jsx:308`), die Sperre liest sie trotzdem bei jedem Klick direkt neu. Das kostet Egress je Freigabe und verlängert die Kette aus H1.
- **Vorschlag:** `queryClient.fetchQuery(Q_VERWALTUNG)` mit `staleTime` verwenden oder die Übersicht vom Schirm übergeben (so wie heute schon `stammdaten` und `lohnRes`).
- **Aufwand:** S.

### M3 · mittel · Egress und Rechenlast wachsen mit der ganzen Historie statt mit dem Monat
- **Ort:**
  - `LohnBereich.jsx:2626` (`allEinsaetze(data)` über alle Wochen);
  - `:2689-2697` (`state:conf` und `state:conf2` ganz, `statusMapAlle` über alle Wochen, `logic.js:159`);
  - `:309` (`state:antraege` ganz);
  - `logic.js:277ff` (`berechneLohnMonat` läuft über alle Einsätze und filtert erst im Inneren nach Monat, dazu der Vormonat für den Prüfassistenten);
  - `repository.js:606` (`state:lohnfreigabe` wächst mit Monat × Mitarbeiter und wird nie beschnitten, bei jeder Freigabe ganz geschrieben).
- **Beleg (aus dem Code, Größen geschätzt):** Wer „Lohn-Monat“ öffnet, liest 8 bis 10 KV-Schlüssel ganz: Konfig, Sonderfälle, conf, conf2, antraege, Verwaltung, sonstige Anträge, Klärung, Freigaben, Abschluss sowie die Kraftstoff-Wochen. Nur Klärung, Freigaben und Abschluss betreffen den Monat. Auf 390-px-Geräten mit wenig Leistung wird das Rendern mit jedem Monat Historie länger.
- **Vorschlag:**
  - `einsaetze` vor der Übergabe auf Monat plus Vormonat zuschneiden;
  - `statusMap` nur für die Wochen des Monats bauen;
  - Anträge über den Monatsschnitt lesen (Tabellen-Pfad, sobald `antraege → tables` kommt);
  - Freigaben je Monat schlüsseln (`state:lohnfreigabe:<YYYY-MM>`) oder als Tabelle führen.
  - Abstimmen mit K4-33 (Egress) und K4-34 (Ladewelle).
- **Aufwand:** M.

### M4 · mittel · Stundenzettel (Nachweis) nur einzeln, kein Monats-Sammel-PDF
- **Ort:** `src/modules/lohn/components/NachweisTab.jsx:259-279` (ein PDF für den gewählten Mitarbeiter), Auswahl `:290ff`.
- **Beleg:** Für den Monat muss die Lohnbuchhaltung jeden Mitarbeiter einzeln wählen und ein PDF erzeugen. Jede Erzeugung schreibt Verlauf und Glocke (`nachweisErzeugt`).
- **Vorschlag:** „Alle Nachweise des Monats“ als ein mehrseitiges PDF oder ZIP, nur für bestätigte und freigegebene Zeilen. Die Glocke geht dann gebündelt hinaus.
- **Aufwand:** M.

### M5 · mittel · QM und Einsatzleitung sehen den Baustellen-Lohn gar nicht, nur den Büro-Suivi
- **Ort:** `src/modules/lohn/components/LohnBereich.jsx:2610-2611`, `src/modules/lohn/rechte.js:91` (`NUR_SUIVI_ROLLEN = ["einsatzleiter","qm"]`).
- **Beleg:** QM hat die Paie lesend bekommen, „um zu melden, wenn eine Info fehlt“ (Kommentar `rechte.js` zu Wortlaut 309). Ein fehlender **Baustellen**-Satz zeigt sich aber nur im Lohn-Monat und im Prüfassistenten („ohne Satz“), und genau dieser Reiter ist für QM ausgeblendet. Die Rolle kann ihren Zweck hier also nicht erfüllen. Das ist keine Sackgasse, es ist eine fehlende Ansicht.
- **Vorschlag:** Für `NUR_SUIVI_ROLLEN` eine Liste „Baustelle: fehlende Sätze und Dokumente“ ohne Beträge, aus `lohnBlocker`. Ob das gewollt ist, entscheidet der Inhaber.
- **Aufwand:** S–M.

### M6 · mittel · Offene Durchführungs-Konstate fallen aus der Summe; die Zahl steht nur im Prüfassistenten
- **Ort:** `src/modules/lohn/logic.js` in `berechneLohnMonat` (`if (konstatOffen(...)) continue;`), Anzeige `LohnBereich.jsx:468` und `:1054`.
- **Beleg:** Schichten mit offenem Konstat werden ohne Zeile in der Mitarbeiter-Tabelle übersprungen. Die Zahl steht nur gesammelt im Prüfassistenten. Am Monatsende sieht die Lohnbuchhaltung beim einzelnen Mitarbeiter also eine niedrigere Summe, ohne Hinweis, dass dort Stunden warten. Das Risiko ist eine Freigabe mit zu wenig Stunden; die Korrektur kommt dann als Nachtrag.
- **Vorschlag:** In der Mitarbeiter-Zeile einen Zähler „n Schichten warten auf Konstat“ mit Sprung zur Durchführung. Freigeben nur nach einer zweiten Rückfrage, solange n > 0.
- **Aufwand:** S.

### K1 · klein · Die Export-Absage nennt eine Rolle statt des Rechts
- **Ort:** `LohnBereich.jsx:1129` („Export nur für die Lohnbuchhaltung“).
- **Beleg:** Das Recht heißt `lohn_export` und steht standardmäßig bei master, chefin und lohn. Wem es entzogen wurde, der liest einen falschen Satz. Für genau diesen Fall gibt es schon `rechtEntzogenText` (`rechte.js:56`), die Regel S19.
- **Vorschlag:** `rechtEntzogenText("lohn_export", schreibRechte)` verwenden.
- **Aufwand:** XS.

### K2 · klein · Interne Entwicklungsvermerke in Tooltips
- **Ort:** `NachweisTab.jsx:259` („Bloc 15b: das PDF auf DER Vorlage …“), `LohnBereich.jsx:1786` („Bloc 29: …“), dazu `BueroTab.jsx:556` („Cahier §6 + Bloc 15“, gehört zu Bereich 16).
- **Beleg:** Nutzer lesen Projektjargon („Bloc“, „Cahier“, „Premium-PDF (Navy/Gold …)“).
- **Vorschlag:** Durch fachliche Sätze ersetzen.
- **Aufwand:** XS.

### K3 · klein · „Drucken“ im Nachweis ohne Wirkung in der App-Hülle (Capacitor)
- **Ort:** `NachweisTab.jsx:280` (`window.print()`). Eine native Druckbrücke gibt es nicht (`grep` ohne Treffer).
- **Beleg:** In iOS-WKWebView löst `window.print()` keinen Druck aus. Auf Desktop und im mobilen Browser geht es.
- **Vorschlag:** Den Knopf in der Hülle ausblenden oder dort auf „PDF (Vorlage)“ umleiten.
- **Aufwand:** XS.

### K4 · klein · Nachtschicht über das Monatsende zählt ganz zum Startmonat
- **Ort:** `logic.js` in `berechneLohnMonat` (`monthKey(e.date) !== monat`, `e.date` = Starttag).
- **Beleg:** Eine Schicht vom 31. auf den 1. landet mit allen Stunden und Zuschlägen im alten Monat. Das ist üblich und für den Lohn vertretbar, aber nirgends dokumentiert; Monatsstunden und Arbeitszeitkonto können deshalb an der Grenze vom Kalender abweichen.
- **Vorschlag:** Die Regel als Hinweis im Nachweis oder in den Konditionen festhalten und einen Banc für die Grenze anlegen.
- **Aufwand:** XS.

## Geprüft und in Ordnung

- **Sperren schließen sicher:**
  - „nur bestätigt“ ist standardmäßig an, und ohne geladene Bestätigungen wird nichts bezahlt (`LohnBereich.jsx:2689ff`, S011);
  - Monat zu, Dokumente, Klärung und „ohne Satz“ prüfen vor dem Schreiben (`repository.js:563-590`).
- **Freigabe ist umkehrbar:** Die Rücknahme verlangt einen Grund, steht im Verlauf, und der Mitarbeiter bekommt eine Glocke (`repository.js:620ff`).
- **DATEV gibt nur Freigegebenes aus,** nennt die Zahl der fehlenden Freigaben vor dem Export und prüft die Personalnummern (`LohnBereich.jsx:894ff`).
- **Export-Fehler:** Alle fünf Exporte fangen Fehler ab und zeigen eine Meldung („Export fehlgeschlagen“, `:864`).
- **Mobil:** Die Tabelle wird unter 640 px zu Karten (`styles.js:8115ff`). Die Knöpfe sind 44 px hoch, die Suche geht über die volle Breite.
- **Texte:** Die geprüften Texte sind durchgehend deutsch; die Ausnahmen stehen unter K2.
- **Offline:** KV-Schreiben geht zuerst in die Outbox (IndexedDB, `storage.js:798`); eine Kollision wird abgelehnt statt blind überschrieben (Text siehe M1).

## Methode

Code-Lektüre auf `ad11ace5f`: `LohnBereich.jsx`, `NachweisTab.jsx`, `repository.js`, `logic.js`, `klaerung.js`, `rechte.js`, `hooks.js`, `roles.js` und `storage.js`. Boot-Messung lokal mit `scripts/k4/boot-messung.mjs`, Daten der boot-bank (erfunden). Keine Anfrage an Prod oder Staging.
