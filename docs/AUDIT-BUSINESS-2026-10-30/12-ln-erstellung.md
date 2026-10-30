# Business-Audit 2026-10-30 · Bereich 12 · LN-Erstellung (planFolger)

**Agent:** K3-AUDIT-12 · **Basis:** `ext/train-r363` @ `ad11ace5f` (Prod) · nur lesend, keine echten Daten.

## Kurzfassung

Leistungsnachweis (LN) und Checkliste entstehen in Prod ohne Geste aus dem Wochenplan (`planFolgen`, `src/lib/dokument/planFolger.js`). Das gilt für jede Disposition-Sitzung mit `plan.write` und `schreiben.dateien`. Beim Laden entstehen nur neue Dokumente. Eine neue Version entsteht nur, wenn diese Sitzung selbst den Plan schreibt. Der Bildschirm „LNW-Vorbereitung“ (LN-Management → LnwTab) benutzt dieselbe Fassung (`lnwPlanFassung`) und bietet Anlegen, Nachziehen, Quittieren, Senden und Öffnen. Die Grundaufgabe des LN-Managers geht also durch und ist schnell (Boot ≤ 4,4 s auf 390 px in der Bank).

Es gibt aber vier echte Lücken:

1. Beim Kunden ohne geregelten LNW-Typ widersprechen sich planFolger und Bildschirm. Der planFolger legt den Nachweis auf dem FWD-Vordruck an. Der Bildschirm sagt „Solange keine gewählt ist, entsteht kein Nachweis“ und zeigt weder „Öffnen“ noch einen Weg in die Stammdaten.
2. Was der planFolger überspringt oder was abgelehnt wird, sieht nur die Konsole. Die Disposition erfährt nichts.
3. Bei einem Netzfehler geht eine plan-ausgelöste neue Version verloren. Sie wird nicht nachgeholt, bis jemand den Plan wieder schreibt oder „Nachziehen“ drückt.
4. Ein Nachweis gilt für den ganzen Leistungszeitraum der Baustelle (Klausel 237). Jede spätere Planänderung dieser Baustelle erzeugt deshalb eine neue, **unsignierte** Version eines bereits signierten LN. Das muss geschäftlich geklärt werden.

## Urteil

**Mit Einschränkungen.** Der LN-Manager kann seine tägliche Arbeit erledigen. Bei Sonderfällen (ungeregelter Kunde, Kunde „mit Istzeiten“, Netzfehler, Änderung nach der Unterschrift) fehlen aber Rückmeldung oder Rückweg.

## Geschwindigkeit

Gemessen lokal mit `scripts/r355/boot-zeit.mjs` (Bank: RTT 150 ms, 1,5 MB/s, 390 = CPU ×4; erfundene Daten, 8,3 MB app_state; Median aus 3 Läufen, Vorlauf verworfen). Der Wrapper `scripts/k4/boot-messung.mjs` brach in diesem Container mit „BANK KAPUTT“ ab, weil ein ungültiger Rollenname übergeben wurde. Deshalb wurde die Bank direkt aufgerufen.

| Rolle | Gerät | Maske ms | Login→bedienbar ms | Boot ms | JS KB gz | SB Req | SB KB | Quelle |
|---|---|---|---|---|---|---|---|---|
| master (Dispo, planFolger läuft) | Desktop | 1075 | 1600 | 3955 | 1964 | 20 | 76 | gemessen |
| lnb (LN-Manager) | Desktop | 1086 | 1589 | 4091 | 1967 | 22 | 76 | gemessen |
| einsatzleiter | Desktop | 1115 | 1510 | 3968 | 1964 | 21 | 76 | gemessen |
| master | 390 px | 1217 | 2555 | 4377 | 1964 | 20 | 76 | gemessen |
| lnb | 390 px | 1244 | 2265 | 4316 | 1964 | 21 | 76 | gemessen |
| einsatzleiter | 390 px | 1226 | 2384 | 4374 | 1964 | 21 | 76 | gemessen |
| alle oben, warm (HTTP-Cache) | beide | – | – | ≈ 2,5–3,2 s | ≈ 0 | gleich | gleich | **Schätzung**: JS 1,96 MB gz entfällt (≈ 1,3 s bei 1,5 MB/s) |
| planFolger-Durchgang nach Boot | – | – | – | +0,3–1 s im Hintergrund, Rechte-Wartezeit bis 20 s | 7,6 KB roh (Chunk) | 1 Kopf-RPC (geteilt mit Menü) | Köpfe | **Schätzung** aus Code (`koepfe.js:94`, `planFolger.js:386-397`) |
| erste Interaktion LnwTab „Vorbereitung anlegen“ | – | – | – | 1 RPC `dokument_setzen` + Invalidierung | – | 1–2 | Fiche | **Schätzung** aus Code |

Alle gemessenen Mediane liegen unter der Schwelle von 5 s. Der planFolger blockiert die Bedienung nicht, weil er nach dem Boot asynchron läuft.

## Datenfluss (aus dem Code)

| Schirm / Lauf | liest | schreibt | Egress-Bemerkung |
|---|---|---|---|
| planFolger (Disposition-Boot, Plan-Schreiben) | `data.weeks`, Stammdaten (schon geladen); Köpfe `state:dokumente` über `kopfStandLesen` / `dokumente_koepfe_lesen` (`koepfe.js:68-82`); `sKopf("state:dokumente")` | `rpc/dokument_setzen[state:dokumente]` je Geburt oder neuer Version (`ablage.js:579/595`), Verlauf (`dokumentSpur`) | Pro Gerät gemerkt (`planFolger.js:402`): gleiche Eingaben bedeuten keine Lesung. **Fallback bei RPC-Fehler: ganzer Katalog `dokumentAblage.liste()` (≈ 8 MB)** (`koepfe.js:81`) |
| LnwTab / LnwVorbereitung | Plan, Stammdaten, Akten, Projekte, Dokumente der Gruppe (unter tables volle Fiche über `dokument_lesen`) | `nachfuehren` (Geste), `quittungSpeichern`, `versenden` (PDF und Glocke), `aktenRepository.konsolidieren` | eine Fiche je Öffnen |

## Befunde

| # | Schwere | Datei:Zeile | Beleg (ein Satz) | Vorschlag | Aufwand |
|---|---|---|---|---|---|
| 1 | **hoch** | `src/modules/ln/components/LnwVorbereitung.jsx:105-112, 303-310` gegen `src/lib/lnwPlanEingaben.js:68-80` | Für einen Kunden ohne geregelten LNW-Typ legt der planFolger den Nachweis auf dem FWD-Vordruck an (`kundeFuerPlan`). Der Bildschirm prüft mit `kundeEntscheidung`, zeigt „Solange keine gewählt ist, entsteht kein Nachweis“ und setzt `lage = null`. Der LN-Manager sieht den bereits geborenen Nachweis dort also weder mit „Öffnen“ noch mit „veraltet“. | Der Bildschirm sollte dieselbe Entscheidung wie `kundeFuerPlan` benutzen (Vorgabe „standard“ als gelber Chip, Pflichtangabe „LNW-Typ bestätigen“) und den Text anpassen. | 0,5–1 Tag |
| 2 | **hoch** | `src/modules/ln/components/LnManagementView.jsx:1273-1285` (Prop fehlt), `LnwVorbereitung.jsx:314` | `onZuStammdaten` wird von LnwTab nie übergeben. Der Knopf „In den Kundenstammdaten wählen“ erscheint deshalb nie, und der Hinweis aus Befund 1 ist eine Sackgasse ohne Rückweg. | Prop durchreichen (Navigation zu Stammdaten → Kunde, gefiltert auf den Namen). | 2–4 h |
| 3 | **hoch** (Klärung Inhaber) | `src/lib/lnw.js:890-929` (ein LN je Baustelle für den ganzen Zeitraum), `src/lib/dokument/objekt.js:1052`, `planFolger.js:241-243` | Ein Nachweis deckt den ganzen Leistungszeitraum ab. Jede spätere Planänderung derselben Baustelle (auch ein neuer Tag in einer späteren Woche) erzeugt in der schreibenden Dispo-Sitzung automatisch eine neue Version mit `unterschriften: []`. Ein bereits von der Sakra signierter LN steht damit wieder „zur Unterschrift“. | Vom Inhaber entscheiden lassen: eine signierte Fassung entweder einfrieren und neue Tage als Folge-LN führen, oder vor der Neufassung eine Rückfrage beziehungsweise einen Hinweis „bereits unterschrieben“ an Dispo und LN-Manager geben. | 1–2 Tage (je nach Entscheidung) |
| 4 | mittel | `src/legacy/App.jsx:1385`; `planFolger.js:85-96` | `uebersprungen` (`keine_tage`, `lnw_mit_istzeiten`, `checkliste_anr_*`), `refus` und `offen` stehen nur in `console.info`. Die Disposition erfährt nicht, für welche Baustelle kein LN entstand, und die Meldung erscheint nur, wenn etwas geboren wurde (`planFolgerSatz`). | Kurzbilanz „N Baustellen ohne Nachweis: …“ als Hinweis im LN-Management oder als Glocke an den LN-Manager. | 0,5 Tag |
| 5 | mittel | `src/lib/dokument/planFolger.js:177` mit `:250`; `src/lib/storage.js:866` | Eine plan-ausgelöste neue Version wird `ohneGeste` geschrieben. Bei einem Netzfehler wird sie verworfen und nicht in die Warteschlange gestellt. `planAnlassBleibt` behält den Anlass nur bei `nichtGemessen`, `geraetUebersprungen` oder `ohneRecht`, nicht bei `refus`. Der nächste Durchgang läuft dann als „laden“ und schreibt nie eine Version, sodass der LN still veraltet. | `planAnlassBleibt` auch bei `bilanz.ln.refus.length` oder `checkliste.refus.length` wahr setzen. Die LnwTab-Warnung „veraltet“ bleibt als Netz erhalten. | 1–2 h + Bank |
| 6 | mittel | `src/lib/dokument/planFolger.js:246` | `einmalJeTab("planfolger-geburt|…")` wird vor dem Schreiben verbraucht. Schlägt die Geburt fehl (offline, 5xx), versucht derselbe Tab es bis zum Neuladen nicht mehr, und niemand bekommt eine Meldung. | Marke erst nach erfolgreicher Geburt setzen, oder bei `refus.code` = Netz wieder freigeben. | 2 h |
| 7 | mittel | `src/lib/lnwPlanEingaben.js:278` | Für Kunden mit `lnwMitIstzeiten` entsteht nie automatisch ein LN. Die Sakra hat dann nichts zu unterschreiben, bis der LN-Manager im LnwTab „Vorbereitung anlegen“ drückt, und es gibt keinen Hinweis darauf (siehe Befund 4). | In die Kurzbilanz aus Befund 4 aufnehmen („wartet auf Ist-Zeiten“). Optional die Geburt erlauben, sobald die Ist-Zeiten bestätigt sind. | 0,5 Tag |
| 8 | mittel (Egress) | `src/lib/dokument/koepfe.js:81` | Fällt der Kopf-RPC aus (Netz oder alter Server), liest der planFolger beim Boot den ganzen Katalog `state:dokumente` (laut Code-Kommentar `planFolger.js:342` ≈ 8 MB) statt der Köpfe. | Im planFolger bei fehlgeschlagenem Kopf-RPC den Durchgang auslassen (`nichtGemessen`) statt auf den Vollkatalog zurückzufallen. Das Menü kann den Fallback behalten. | 1–2 h |
| 9 | klein | `src/legacy/App.jsx:1374` | Der planFolger läuft nur, wenn `session.role === "dispo"`. Ein Planschreiben aus anderen Wegen (z. B. Import oder Hintergrund-Sync ohne Dispo-Sitzung) löst keine Version aus, bis eine Dispo-Sitzung den Plan selbst schreibt (Laden schreibt nur Geburten). | Dokumentieren, oder serverseitige Ableitung prüfen (längerfristig). | – / groß |
| 10 | klein | `src/lib/dokument/planFolger.js:386-397` | Im Team-Modus wartet der Durchgang bis zu 20 s auf `role_permissions`. Kommt die Tabelle nicht, wird ohne Hinweis nichts geschrieben (`ohneRecht`, `nichtGemessen`). | Ist gewollt (Lesen schreibt nie). Optional eine Diagnose-Zeile ergänzen. | 1 h |
| 11 | klein (Text) | `LnwVorbereitung.jsx:310` | Der Satz „Solange keine gewählt ist, entsteht kein Nachweis.“ ist seit Wortlaut 516 sachlich falsch (siehe Befund 1). | Text ersetzen, z. B. „Der Nachweis wurde auf dem Standard-Vordruck angelegt; bitte den LNW-Typ beim Kunden bestätigen.“ | 15 min |

**Positiv geprüft:**
- Die Idempotenz (deterministische Geburts-ID, `unveraendert`, CAS-Wiederholung) ist gegeben.
- Laden legt nie eine neue Version an.
- Lesende Rollen (verwaltung, lohn, material) starten den Durchgang nicht (`darfPlanFolgen`).
- Bildschirm und planFolger benutzen eine gemeinsame Fassung (W2).
- Pflichtangaben blockieren nicht, sie werden in die Pflichtliste geschrieben (514/516).
- „Senden“ läuft über eine einzige Porte (`versenden`): erst die Glocke, dann der Zustand.
- Alle UI-Texte sind Deutsch.
- Die Tests `r355-planfolger-geburt-ausnahme`, `k4/planfolger-laden-keine-version`, `k4-lesen-schreibt-nie-dokumente` und `w2-die-vorbereitung-blockiert-nie` sind lokal grün (28/28).

**Zählung:** blockierend 0 · hoch 3 · mittel 5 · klein 3
