# Business-Audit 09 · Fuhrpark und TÜV

Stand: `ext/train-r363` @ `ad11ace5f` (Prod) · Prüfer: K3-AUDIT-09 · 30.10.2026 · nur lesend, nur Code und lokale Bank (keine Prod-Daten).

## Kurzfassung

Der Fuhrpark ist in Prod **vollständig bedienbar** für die Rolle `fuhrpark` (und `chefin`, `master`): Fahrzeugliste, Zuordnung mit Perioden und Pflicht-Grund, Übergabe/Rückgabe-Protokoll mit Unterschrift und QR, Fahrzeugpostfach, Führerscheine, ADAC, TÜV & Wartung, Ereignisse mit Pannen-Zyklus, Fahrten, Versicherungen, Kfz-Kosten. Alle Schreibwege prüfen das Recht im Repository, nicht nur am Knopf. Die TÜV-Sperre greift bei der Übernahme und in der Kraftstoff-Anfrage. Das RLS (`app_state_lesematrix`, 20261027040300) hält den Mitarbeiter vom ganzen Fuhrpark-Blob fern.

Die Lücken liegen in den Rändern:
1. **Nur-Lese-Rollen** (`einsatzleiter`, `kraftstoff`, `fahrgemeinschaft`) stecken unter einem `<fieldset disabled>`. Er sperrt auch reine Lese-Gesten: das Planungs-Werkzeug „Welches Fahrzeug“, „Historie“, die Mitarbeiter-Suche, „Rechnung ansehen“ und das Postfach in der Zuordnung.
2. Die **„Reparatur-Rechnung zur Freigabe“** geht an die Leitung, aber es gibt keinen Freigabe-Knopf. Der Fuhrpark schließt die Panne selbst mit „Erledigt“. Die Freigabe ist nur ein Wort in der Glocke.
3. Die **TÜV-Glocken stapeln sich**: Bei ≤ 7 Tagen stehen drei Stufen gleichzeitig in der Glocke, also 6 Glocken je Fahrzeug, und die älteste sagt noch „in weniger als 2 Monaten“. Der **Fahrer selbst** bekommt keine TÜV-Glocke.
4. Ein **Lesefehler** sieht aus wie ein leerer Fuhrpark: Dann steht „Noch keine Fahrzeuge — lege das erste an.“ bzw. beim MA „kein Fahrzeug zugeordnet“.

**Urteil: ja, mit Einschränkungen.** Die tägliche Arbeit des Fuhrpark-Managers geht vollständig. Einsatzleitung und Kraftstoff können die Lese-Werkzeuge nur teilweise nutzen. Die Freigabe der Reparaturkosten durch die Leitung fehlt als Vorgang.

Befunde: **blockierend 0 · hoch 2 · mittel 6 · klein 7**

## Geschwindigkeit

Messung lokal mit `scripts/k4/boot-messung.mjs` (Bank-Welt, erfundene Daten, `localhost`, kein Prod). Siehe Abschnitt „Messprotokoll“ unten. Die Startansicht der Rolle `fuhrpark` ist `fzliste`, also misst der Boot dieser Rolle direkt den Fuhrpark-Schirm.

| Rolle | Gerät | kalt (Vorlauf) ms | warm (Median, Spanne) ms | Login→bedienbar ms | JS gz KB | SB-Anfragen | lange Tasks ms |
|---|---|---|---|---|---|---|---|
| fuhrpark | Desktop | 3689 | 3840 (3840–4096) | 1478 | 1967 | 22 | 195 |
| fuhrpark | 390 px | 3984 | 4008 (4008–4188) | 2379 | 1964 | 21 | 1182 |
| kraftstoff (liest Fuhrpark) | Desktop | 3897 | 3765 (3765–3849) | 1478 | 1964 | 21 | 252 |
| kraftstoff | 390 px | 4025 | 3818 (3818–4033) | 2392 | 1964 | 21 | 1117 |
| einsatzleiter (liest Fuhrpark) | Desktop | 3787 | 3542 (3542–3624) | 1469 | 1967 | 23 | 171 |
| einsatzleiter | 390 px | 4214 | 4084 (4084–4164) | 2486 | 1964 | 21 | 1250 |
| chefin (schreibt Fuhrpark) | Desktop | 3899 | 3755 (3755–4009) | 1536 | 1964 | 20 | 281 |
| chefin | 390 px | 5033 | 4107 (4107–4502) | 2386 | 1964 | 20 | 1529 |
| mitarbeiter (Mein Fahrzeug) | Desktop | 3772 | 3950 (3950–4085) | 2532 | 2044 | 37 | 117 |
| mitarbeiter | 390 px | 4937 | 4951 (4951–5217) | 3508 | 2044 | 37 | 893 |

Alle warmen Mediane liegen unter der Bank-Schwelle von 5000 ms. Am Rand sind **MA 390 px** (4951 ms, ein Lauf mit 5217 ms) und **chefin 390 px kalt** (5033 ms). Der Fuhrpark-Anteil daran ist klein: Er kommt in einem geteilten Lesen dazu (`["fuhrpark","uebersicht"]`, dazu `state:verwaltung`). Den Hauptteil machen die 1,96 MB JS gz (Bereich 34).

Erste Interaktion im Fuhrpark (Schätzung, aus dem Code, **nicht gemessen**): `FuhrparkBereich` ist ein eigener, faul geladener Chunk (87 KB roh). Er lädt beim ersten Öffnen einer `fz*`-Ansicht aus einer anderen Startansicht nach, warm aus dem Cache. Die Daten (`["fuhrpark","uebersicht"]`) sind dann schon im Query-Cache, weil der `FuhrparkWaechter` und die Schale sie beim Boot lesen. Wechsel zwischen den elf `fz*`-Ansichten: kein Netz, nur Rendern (geschätzt < 150 ms Desktop, < 300 ms 390 px). Ein Schreibvorgang besteht aus einem Lesen und einem Schreiben des ganzen Blobs `state:fuhrpark` (serialisiert). Danach liest er den Blob neu und dazu `fuhrpark`, `kraftstoff` und `statistik` (`hooks.js:29-31`). Geschätzt 0,4–1,2 s bis zur Rückmeldung, je nach Netz.

## Datenfluss

| Schirm / Teil | liest | schreibt | Egress (aus dem Code, Schätzung) |
|---|---|---|---|
| alle 11 `fz*`-Ansichten | KV `state:fuhrpark` (ganzer Blob) + `state:verwaltung` (Führerscheine, `repository.js:1795-1799`) | KV `state:fuhrpark`; Führerschein per RPC `befaehigung_fuehrerschein_setzen` (Team) | Blob wächst unbegrenzt (Protokolle, Zuordnungs-Historie, Ereignisse, Kosten, Dokument-Metadaten; keine Archivierung). Wiederholtes Lesen spart `VERSIONS_GEPRUEFT` (`storage.js:424`): unveränderte Version heißt kein neuer Download. |
| Spiegel `public.fahrzeuge`, `app_config` | — | best-effort, nur bei `dualSchreiben()` (`repository.js:1571`, `1590`) | klein |
| `FuhrparkWaechter` (Schale **jeder** Dispo-Rolle, `App.jsx:5557`) | `state:fuhrpark`, `state:verwaltung`, Glocken | Glocken `fz-tuev:*` an `dispo:fuhrpark`, `dispo:chefin` | jede Dispo-Sitzung liest den Fuhrpark-Blob beim Boot, auch Lohn, LNB, QM |
| Schale / Vorschau (`App.jsx:4432`, `4493`) | dieselbe Query | — | geteilt, kein Zusatz |
| MA `MaFahrzeugPanel` (`App.jsx:20339`) | eigener Teil über `app_state_eigen_lesen` (RLS scharf) | Protokoll, Panne, Anfrage über `app_state_eigen_schreiben` | klein |
| Dateien (Postfach, Unterschrift, Rechnung, Foto) | nur `dateiId` im Blob | Datei-Ablage | Bilder nur bei Öffnen |

Den Blob in Prod habe ich nicht gemessen (keine Prod-Lesung erlaubt). Schätzung bei 30 Fahrzeugen und 2 Jahren Betrieb: 100–300 KB. Ein Dispo-Boot ohne Version-Treffer lädt ihn einmal ganz.

## Befunde

### Hoch

**H1 · Nur-Lese-Rollen: der `<fieldset disabled>` sperrt auch Lese-Gesten.**
- Datei: `src/modules/fuhrpark/components/FuhrparkBereich.jsx:2337-2345` (der Fieldset), betroffen `:646` („Welches Fahrzeug“ → Öffnen), `:881` (🕓 Historie), `:976` (Suchfeld „Mitarbeiter suchen …“ in den Führerscheinen), `:1502` (📮 Fahrzeugpostfach in der Zuordnung), `:1881` und `:1886` (👁 Rechnung öffnen/ansehen).
- Beleg: Nur das Postfach-Tab hat den Ausweg `LeseKnopf` (`:1036-1068`, `:1410`). Die übrigen Lese-Knöpfe sind echte `<button>`/`<input>` und damit für `einsatzleiter`, `kraftstoff` und `fahrgemeinschaft` grau. Gerade die Einsatzleitung braucht das Werkzeug „Welches Fahrzeug für welchen Einsatz?“.
- Vorschlag: Diese sechs Gesten auf `LeseKnopf` umstellen. Das Suchfeld bekommt eine eigene Hülle außerhalb des Fieldsets, oder `readOnly` statt `disabled`. Ein Banktest „Nur-Lese-Rolle öffnet jede Lese-Geste“ dazu.
- Aufwand: S (½ Tag).

**H2 · „Reparatur-Rechnung zur Freigabe“ ohne Freigabe.**
- Datei: `src/modules/fuhrpark/repository.js:1532-1535` (Glocke an `dispo:chefin`, Ziel `fzereignis`), `FuhrparkBereich.jsx:1884-1887` (bei `an_leitung` nur „Rechnung ansehen“ und „✓ Erledigt“).
- Beleg: Die Leitung sieht denselben „Erledigt“-Knopf wie der Fuhrpark. Wer freigibt, und ob überhaupt jemand freigibt, wird nicht festgehalten. Der Fuhrpark-Manager kann eine selbst geschätzte Rechnung selbst schließen.
- Vorschlag: Status `freigegeben` (nur GF/master, mit Name und Datum) vor `erledigt`. Für den Fuhrpark bleibt „Erledigt“ erst nach der Freigabe offen. Die Glocke führt auf diesen Knopf.
- Aufwand: M (1–2 Tage inkl. Bank und Wortlaut).

### Mittel

**M1 · TÜV-Glocken stapeln sich (bis 6 je Fahrzeug).**
- Datei: `src/modules/fuhrpark/logic.js:1133`, `components/FuhrparkWaechter.jsx:65-66`.
- Beleg: Lokal nachgerechnet: `tuevMeldungStufen` liefert bei 5 Tagen Rest `[60, 30, 7]`. Alle drei Schlüssel stehen im Soll, also bleiben 3 Stufen × 2 Empfänger = 6 Glocken stehen, darunter „TÜV läuft in weniger als 2 Monaten ab“ bei 5 Tagen Rest. Die Untergrenze aus Q59 gilt nur für schon abgelaufene TÜV.
- Vorschlag: Nur die tiefste erreichte Stufe ins Soll nehmen (`stufen.slice(-1)`). Die höheren räumt `raeumeAuf` dann selbst ab.
- Aufwand: XS (+ Banktest).

**M2 · Der Fahrer erfährt nicht, dass sein TÜV abläuft.**
- Datei: `components/FuhrparkWaechter.jsx:66`; MA-Seite `src/legacy/App.jsx:20436-20441`.
- Beleg: Die Glocken gehen nur an `dispo:fuhrpark` und `dispo:chefin`. Die Karte „MEIN FAHRZEUG“ zeigt weder das TÜV-Datum noch eine Ampel. Nach Ablauf ist die Übernahme gesperrt, aber der Fahrer, der das Auto schon hat, fährt weiter, ohne es zu sehen.
- Vorschlag: TÜV-Chip (`tuevInfo`) auf der MA-Karte. Bei `abgelaufen` zusätzlich eine Glocke an `ma:<mitarbeiterId>`.
- Aufwand: S.

**M3 · Lesefehler sieht aus wie ein leerer Fuhrpark.**
- Datei: `src/modules/fuhrpark/hooks.js:17-21` (kein `isError`), `FuhrparkBereich.jsx:539-540`, `App.jsx:20442-20444`.
- Beleg: Scheitert `uebersicht()` ohne Spiegel, ist `laedt` false und `fahrzeuge` leer. Der Schirm sagt dann „Noch keine Fahrzeuge — lege das erste an.“, der MA liest „Aktuell ist dir kein Fahrzeug zugeordnet“. Den Fall „nicht gelesen“ kennt nur der Wächter (`geladen`).
- Vorschlag: `fehler: q.isError` im Hook ausgeben. In beiden Schirmen „Fuhrpark konnte nicht geladen werden — erneut versuchen“ mit Knopf `refresh`.
- Aufwand: S.

**M4 · Kein Führerschein-Pflegerecht für die GF, aber eine offene Maske.** *(am Server zu bestätigen)*
- Datei: `src/lib/rechteKatalog.js:103-105` (Standard `master`, `fuhrpark`, mit Vermerk „GF ajoutée à tort“), `src/modules/fuhrpark/repository.js:1035-1036` (Client prüft nur `schreiben.fuhrpark`, das die GF hat), `:1809-1813` (RPC prüft `sonder.fuehrerschein_pflegen`).
- Beleg: Hat die GF in Prod die Zeile `sonder.fuehrerschein_pflegen` nicht, sieht sie im Schirm `fzfuehrerschein` ein aktives Formular. Beim Speichern kommt dann „Führerschein nicht gespeichert (Dokumente & Befähigungen): Keine Berechtigung …“. Ob 20261028010000 die GF über `fuhrpark.write` mitgegeben hat, lässt sich nur am Server klären (Bereich 20/38).
- Vorschlag: Die Maske fragt `hatRecht('sonder.fuehrerschein_pflegen')` und ist ohne dieses Recht nur lesbar, mit Hinweis.
- Aufwand: XS.

**M5 · TÜV & Wartung ist eine Sackgasse.**
- Datei: `FuhrparkBereich.jsx:1549-1557`, Glocken-Ziel `FuhrparkWaechter.jsx` (`ziel: { view: "fzwartung" }`).
- Beleg: Die Glocke führt auf `fzwartung`. Dort öffnet die Kachel nur eine Lesebox mit dem Satz „Das TÜV-Datum wird im Menü ‚Fahrzeugliste‘ am Fahrzeug geändert.“ Für den häufigsten Vorgang (neuer TÜV) braucht man also drei Schritte und einen Menüwechsel.
- Vorschlag: In der Lesebox einen Knopf „Neues TÜV-Datum eintragen“ (Fahrzeugformular oder ein kleiner Datumsdialog), der außerdem ein Ereignis vom Typ `tuev` anlegt, optional mit HU-Bericht.
- Aufwand: S.

**M6 · Die Panne kennt die ADAC-Nummer nicht.**
- Datei: `src/legacy/App.jsx:20362-20390` (`panneMelden`), `:20436-20441`.
- Beleg: Die ADAC-Daten (`adac`, `adacNummer`, `adacBis`) stehen nur in der Dispo (`fzadac`). Der Fahrer, der eine Panne meldet, sieht weder die ADAC-Nummer noch die Versicherungskarte. Genau dann bräuchte er sie.
- Vorschlag: Auf der MA-Karte und im Panne-Dialog „🛟 ADAC-Nr. … · gültig bis …“ anzeigen, dazu ein Link auf ADAC-Ausweis und Versicherung im Postfach (nur lesen).
- Aufwand: S.

### Klein

**K1 · Zwei Ampeln für denselben TÜV.** `logic.js:77-85` (Liste: orange ≤ 30, rot ≤ 7) gegen `logic.js:561-571` (TÜV & Wartung: orange ≤ 60, rot ≤ 30). Bei 21 Tagen Rest ist die Karte orange und der Radar rot (lokal nachgerechnet). Vorschlag: eine Skala, oder die Legende auf beiden Schirmen nennen. Aufwand: XS.

**K2 · Hinweistext nennt zwei Stufen, der Wächter hat drei.** `FuhrparkBereich.jsx:1577` sagt „Erinnerung J-60 / J-30“, `logic.js:1110` hat `TUEV_STUFEN = [60, 30, 7]`. Vorschlag: Text auf „J-60 / J-30 / J-7“ ändern. Aufwand: XS.

**K3 · Die TÜV-Sperre der Zuordnung gilt nur am Schirm.** `repository.js:313-327` (`kv.zuordnen`) prüft Führerschein und Zweitwagen, aber nicht `fahrzeugNutzungssperre`. Gesperrt wird nur in `ZuordnungKarte` (`FuhrparkBereich.jsx:719`). Bei der Übernahme (`repository.js:1234`) prüft die Porte selbst. Vorschlag: dieselbe Zeile in `zuordnen` und `zuordnungPeriodeSpeichern`. Aufwand: XS.

**K4 · Prüfungen ohne Plausibilität.** `logic.js:675` (`kfzKostenFehler`) nimmt 0 € und 1 000 000 000 € an, `logic.js:629` (`ereignisFehler`) nimmt Daten in der Zukunft (2099) an, `logic.js:266` (`fahrzeugFehler`) nimmt das TÜV-Datum „2026-02-30“ an. `tuevInfo` liest es als 242 Tage überfällig (lokal nachgerechnet). Vorschlag: Betrag > 0 und eine Obergrenze mit Rückfrage, Ereignisdatum ≤ heute, ISO-Datum streng prüfen. Aufwand: XS.

**K5 · Anfrage beantworten heißt nicht zuordnen.** `FuhrparkBereich.jsx:1272-1286`: „Beantworten“ schließt die Anfrage nur mit einem Text. Das Fahrzeug weist man danach in einem zweiten Menü zu. Vorschlag: in der Antwort-Box optional ein Fahrzeug wählen, das dann `zuordnen` aufruft. Aufwand: S.

**K6 · Führerschein-Ablauf hat keine Glocke.** `src/lib/smart/katalog.js:185` und `hooks.js:124-143`: Der Ablauf erscheint nur in der Vorschau/Lage, nicht als Glocke wie beim TÜV. Die Zuordnung sperrt erst nach dem Ablauf. Vorschlag: denselben Wächter wie beim TÜV (60/30/7) an `dispo:fuhrpark` und an den MA. Aufwand: S.

**K7 · Texte.** `FuhrparkBereich.jsx:422`: „… die Felder sind dann fort, und ob die Schreibung ankommt, sagt dir erst die Liste.“ („Schreibung“ heißt Rechtschreibung.) Vorschlag: „Du kannst schließen — deine Eingaben gehen verloren. Ob das Speichern geklappt hat, siehst du in der Liste.“ `FahrzeugProtokollSheet.jsx:153`: „Zustand des Fahrzeugs (wird zugestimmt)“ ist kein Deutsch. Vorschlag: „Zustand des Fahrzeugs (wird bestätigt)“. `FuhrparkBereich.jsx:1279`: Das Label „Antwort an den Mitarbeiter“ steht ohne `tt()`. Aufwand: XS.

## Was gut ist (kein Handlungsbedarf)

- Das Recht wird an der Porte geprüft und reist bis dorthin mit (`FuhrparkBereich.jsx:2219-2279`, `repository.js:112-116`). Ein entzogenes Recht wirkt ohne neue Anmeldung.
- Eine abgelaufene TÜV sperrt die Übernahme (`repository.js:1233-1235`) und die Kraftstoff-Anfrage. Der Führerschein sperrt Zuordnung, Periode und Übernahme. Die Rückgabe dürfen nur der aktuelle Fahrer oder der Fuhrpark unterschreiben (`repository.js:1250-1254`).
- Schreibvorgänge laufen nacheinander (`seriellesRepository`), mit CAS-Schutz bei der Zuordnung (`erwartetMaId`, `repository.js:305-311`) und Verlauf (`spure`) bei jedem Schreiben.
- Offline liefert `sGet` den letzten Spiegel. Schreibvorgänge warten in der Ausstand-Liste (`storage.js:446-470`).
- Ein Austritt gibt das Fahrzeug frei (`verwaltung/repository.js:1173`).
- Der MA sieht über RLS nur seinen Teil (`20261027040300_app_state_lesen_mitarbeiter_scharf.sql`).

## Messprotokoll

`node scripts/k4/boot-messung.mjs --laeufe 2 --rollen fuhrpark,kraftstoff,einsatzleiter,chefin,mitarbeiter --geraete desktop,390 --bloecke vor`. Die Bank misst `scripts/r355/boot-zeit.mjs`: RTT 150 ms, 1,5 MB/s, 6 Verbindungen, 390 px = CPU ×4. Dauer 173 s, fremde Last 0,08 Kerne, kein Lauf unter Last, keine Anfrage nach außen (Exit 0, „GRÜN: alle Mediane ≤ 5000 ms“). „Kalt“ ist der verworfene Vorlauf je (Rolle, Gerät), „warm“ der Median der gezählten Läufe. Nur ein Block (vorwärts); die Gegenprobe rückwärts habe ich aus Zeitgründen nicht gemacht. Daten erfunden (Bank-Welt), kein Prod, kein Staging.
