# Business-Audit · Bereich 19 · Verwaltung und Stammdaten

K3-AUDIT-19 · 30.10.2026 · Basis `ext/train-r363` @ `ad11ace5f` (Prod) · nur lesend · keine echten Namen, keine Inhalte echter Daten.

## Kurzfassung

**Betroffene Rollen:**
- Verwaltung: sieben Reiter unter „PERSONAL & KOSTEN“ (Dokumente & Befähigungen, Schulungen, Urlaub, Bestätigungen, Kosten, PSA & Kleidung, Medizin. Unterlagen) und dazu die Stammdaten.
- Administrator und Geschäftsführung: alles davon.
- Teamleiter und Einsatzleiter: nur die Stammdaten (`src/lib/roles.js:222-339`).

**Was trägt:**
- Mitarbeiter anlegen, pflegen, suchen, entfernen (mit Austritts-Kaskade), einladen.
- Kunden-Stammdaten, Funktionen, Sperrregel, Konten.
- Dokumente, Schulungen, Kosten, PSA.
- Durchgängig sind Papierkorb, Begründungspflicht und Verlauf vorhanden.
- Die Rechte je Feldgruppe sind am Schirm sichtbar: gesperrte Felder sind ausgegraut und haben einen Titel.
- Alle Fehlermeldungen der Verwaltung sind deutsch.
- Schreiben ist versioniert und läuft in einer Warteschlange (`storage.js`). Ein Kollisionsschutz ist vorhanden.

**Was fehlt oder stört:**
1. Zehn Prod-Sicherungen mit Personen-Stammdaten liegen im Repository.
2. Die Spalte „Urlaub/J.“ der Stammdaten wird still wirkungslos, sobald das Urlaubskonto einmal gespeichert wurde.
3. Der Knopf „App-Datei mit Daten“ kann in Prod nie funktionieren.
4. Der Stammdaten-Schirm ist eine einzige lange Seite mit 15 Abschnitten. Am Telefon fehlt eine Sprungnavigation.
5. Egress: Jede Feldänderung schreibt den ganzen Blob, und alle verbundenen Dispo-Clients lesen ihn neu.

## Urteil

**Mit Einschränkungen.** Die tägliche Arbeit ist in Prod vollständig erledigbar: Es gibt keinen blockierenden Befund und keine Sackgasse. Die Grenzen liegen beim Datenschutz (Repository), bei einem still falschen Urlaubsanspruch und bei der Bedienung auf 390 px.

## Geschwindigkeit

Gemessen lokal mit `node scripts/k4/boot-messung.mjs --rollen verwaltung,master,chefin,teamleiter --geraete desktop,390 --laeufe 2 --bloecke vor`:
- Bank mit erfundenen Daten.
- RTT 150 ms, 1,5 MB/s.
- 390 px mit CPU ×4.
- Der erste Lauf je Rolle und Gerät ist verworfen. Gemessen ist kalt (neuer Kontext, kein Cache, kein Service Worker).
- Fremdlast höchstens 0,23 Kerne.

| Rolle | Gerät | Boot kalt (Median, min–max) | Login→bedienbar | JS gz | SB-Req | Warm (Schätzung*) | Schirm öffnen (Schätzung**) |
|---|---|---|---|---|---|---|---|
| verwaltung | Desktop | **3,92 s** (3,92–4,07) | 1,67 s | 1967 KB | 23 | ~1,5–2 s | Verwaltung ~0,6 s · Stammdaten ~0,8 s |
| verwaltung | 390 px | **4,05 s** (4,05–4,34) | 2,36 s | 1964 KB | 21 | ~2–2,5 s | Verwaltung ~1,2 s · Stammdaten ~1,5–2 s |
| master | Desktop | 3,68 s (3,68–3,92) | 1,49 s | 1964 KB | 20 | ~1,5–2 s | Stammdaten ~0,8 s |
| master | 390 px | 4,43 s (4,43–5,53) | 2,66 s | 1964 KB | 20 | ~2–2,5 s | Stammdaten ~1,5–2 s |
| chefin | Desktop | 3,89 s (3,89–4,20) | 1,49 s | 1964 KB | 20 | ~1,5–2 s | Stammdaten ~0,8 s |
| chefin | 390 px | 4,19 s (4,19–4,27) | 2,63 s | 1964 KB | 20 | ~2–2,5 s | Stammdaten ~1,5–2 s |
| teamleiter | Desktop | 3,91 s (3,91–4,07) | 1,49 s | 1967 KB | 23 | ~1,5–2 s | Stammdaten ~0,8 s |
| teamleiter | 390 px | **5,18 s** (5,18–6,11) | 2,67 s | 1964 KB | 21 | ~2–2,5 s | Stammdaten ~1,5–2 s |

\* **Warm ist nicht gemessen.** Die Hülle misst nur kalt. Die Schätzung nimmt an, dass die Bundles im HTTP-Cache liegen und dass nur Login und Datenwelle laufen; sie stützt sich auf „Login→bedienbar“ plus Netto-Anteil.

\*\* **Das Öffnen der Schirme ist nicht gemessen**, sondern aus dem Code geschätzt:
- Verwaltung lädt beim ersten Öffnen den Chunk `VerwaltungBereich` (121 KB, 28,8 KB gz) sowie `state:verwaltung` (rund 188 KB laut `docs/EXT-DOMAENEN-EF.md:145`) und `state:personalakte`.
- Stammdaten laden dieselbe Übersicht (`useVerwaltung`), die Kontenliste (`callAdmin list`) und die Chunks `KundenStammdaten` (3,1 KB gz) und `FunktionsListe` (3,6 KB gz). Danach wird die ganze Mitarbeitertabelle mit Eingabefeldern gerendert.

Die Bank-Schwelle von 5 s wird nur von teamleiter/390 überschritten (Median 5,18 s). Der Rest liegt bei 3,7–4,4 s.

## Datenfluss je Schirm (aus dem Code)

| Schirm | Liest | Schreibt | Egress-Bemerkung |
|---|---|---|---|
| Stammdaten | `app:stammdaten` (34 KB, beim Boot schon da), `state:verwaltung` + `state:personalakte` (Übersicht), Konten über die Edge-Funktion | `app:stammdaten` **als ganzer Blob** (`stammdatenSchreiben`, `App.jsx:2426-2451`), Verlauf | Jede Änderung löst bei allen verbundenen Dispo-Clients ein Neulesen von `app:stammdaten` aus (`App.jsx:1758`) |
| Verwaltung (7 Reiter) | `state:verwaltung` (versionsgeprüft, `storage.js:424`), `state:personalakte` (**nicht** versionsgeprüft) | `state:verwaltung` als ganzer Blob (Lesen-Ändern-Schreiben, `repository.js:116-127` und folgende), bei Dokumenten auch `state:personalakte` | Nach jeder Aktion `invalidateQueries(["verwaltung"])` (`hooks.js:30`), also neue Übersicht |
| Kunden-Stammdaten | `app:stammdaten.kundenStammdaten` | über `setStammdaten` (ganzer Blob) | wie Stammdaten |
| Funktionsliste | `app:stammdaten`, Zuordnung `state:verwaltung.maFunktionen` | über `funktionenRepository` (Fiche + Spiegel) | – |

## Befunde

### H1 · hoch · Prod-Sicherungen mit Personen-Stammdaten liegen im Repository
- **Datei:Zeile:**
  - `docs/AUTOPILOT/EMAIL-ENTFERNEN-app_stammdaten-prod-2026-10-16T14-35-32-174Z.json:1`
  - `docs/AUTOPILOT/EMAIL-ENTFERNEN-state_dispoprofiles-prod-2026-10-16T14-35-32-174Z.json`
  - acht weitere `docs/AUTOPILOT/*-SAUVEGARDE-prod-*.json`
- **Beleg:** Die Datei trägt `"welt":"prod","key":"app:stammdaten"` und enthält den vollständigen Mitarbeiter-Blob mit Name, Startadresse und Telefon. Den Inhalt zitiere ich hier nicht.
- **Vorschlag:**
  - Der Inhaber entscheidet über das Entfernen aus dem Baum und gegebenenfalls aus der Historie, und darüber, ob die Sicherungen außerhalb von Git abgelegt werden.
  - Künftige Sicherungsskripte schreiben nach `.gitignore`.
  - Die Sichtbarkeit des Repos sollte geprüft werden; ich habe sie nicht geprüft.
- **Aufwand:** 1 h für den Baum und `.gitignore`. Eine Bereinigung der Historie ist eine eigene Entscheidung (Force-Push, nicht von mir).

### H2 · hoch · „Urlaub/J.“ in den Stammdaten wirkt nach dem ersten Speichern des Urlaubskontos nicht mehr, und ein leerer Anspruch wird zu 0
- **Datei:Zeile:**
  - `src/legacy/App.jsx:19336` (die Spalte schreibt `ma.urlaubTage`)
  - `src/modules/verwaltung/components/VerwaltungBereich.jsx:1879` (Vorbelegung) und `:1897` (Speichern)
  - `src/modules/verwaltung/logic.js:905-915` (`urlaubRest`)
- **Beleg:**
  - Beim Öffnen füllt das Konto das Feld mit dem Standard (`urlaubTage` oder Vertrag) vor, und `speichern` schreibt diese Zahl fest in `urlaubKonto.anspruch`.
  - Ab dann gewinnt `k.anspruch` in `urlaubRest`. Eine spätere Änderung von „Urlaub/J.“ (zum Beispiel 24 → 30) ändert den Resturlaub still **nicht**.
  - Ein geleertes Anspruchsfeld wird als `?? 0` gespeichert und nicht als „aus Vertrag“. Der Rest wird dann negativ.
- **Vorschlag:**
  - Im Konto nur speichern, wenn der Anspruch vom Standard abweicht; sonst `""` speichern, also „aus Stammdaten/Vertrag“.
  - Ein leeres Feld als `""` speichern.
  - Neben dem Feld anzeigen, aus welcher Quelle der Wert stammt.
  - Bereich 18 (Urlaubskonten) sollte das gegenprüfen.
- **Aufwand:** 0,5 T inkl. Bank.

### M1 · mittel · Knopf „📲 App-Datei mit Daten (für Mitarbeiter)“ hat in Prod keine Wirkung
- **Datei:Zeile:** `src/legacy/App.jsx:18956` (Knopf, nur Admin) und `src/legacy/App.jsx:820-821`
- **Beleg:** `exportSeedApp` sucht `script[type="text/babel"]`. Das Vite-Build hat keines: `grep -c text/babel dist/index.html` ergibt 0. Jeder Klick endet daher in „Export fehlgeschlagen: Quelltext nicht gefunden“.
- **Vorschlag:** Den Knopf entfernen. Er würde außerdem alle Stammdaten in eine Datei für Mitarbeiter einbetten, was aus Datenschutzsicht unerwünscht ist.
- **Aufwand:** 15 min.

### M2 · mittel · Stammdaten: eine einzige Seite mit 15 Abschnitten, ohne Sprungnavigation; der Mitarbeiterteil steht weit unten
- **Datei:Zeile:** `src/legacy/App.jsx:18930-19509` (Funktion `Stammdaten`)
- **Beleg:**
  - Die Reihenfolge ist: Demo-Modus, Excel, Parameter, Soziale Medien, Pausenregel, Funktionen, Doppelfunktionen, Kombinationen, Kunden, Sperrregel, Vorschau, Funktion einordnen, Mitarbeitertabelle, Zugänge, Nachweise, PSA.
  - Alle Abschnitte werden gleichzeitig gerendert.
  - Auf 390 px heißt das: lange scrollen bis zur täglichen Arbeit (Mitarbeiter), und alle Eingabefelder werden auf einmal gerendert.
- **Vorschlag:**
  - Reiter oder Sprungleiste („Mitarbeiter · Kunden · Funktionen · Regeln · Zugänge · Export“).
  - Mitarbeiter zuerst.
  - Selten genutzte Abschnitte einklappen.
- **Aufwand:** 1 T.

### M3 · mittel · Egress: jede Stammdaten-Änderung schreibt den ganzen Blob, und alle verbundenen Dispo-Clients lesen ihn neu
- **Datei:Zeile:**
  - `src/legacy/App.jsx:2426-2436` (Schreibfolge)
  - `src/legacy/App.jsx:1758` (Neulesen bei Realtime)
  - `src/lib/storage.js:424` (`app:stammdaten` fehlt in `VERSIONS_GEPRUEFT`)
- **Beleg:** Eine Feldänderung schreibt 34 KB, und jeder verbundene Client liest 34 KB neu. Bei 20 offenen Dispo-Sitzungen sind das rund 0,7 MB je Feld. Das ist eine **Schätzung**, nicht gemessen.
- **Vorschlag:**
  - `app:stammdaten` in `VERSIONS_GEPRUEFT` aufnehmen.
  - Mittelfristig: Mitarbeiter als Tabelle mit Zeilen-Upsert. Das ist eine Entscheidung zur Tabellen-Umstellung.
- **Aufwand:** 0,5 T (Versionsprüfung) · mehrere T (Tabellen).

### M4 · mittel · Verwaltung: jede Aktion bedeutet Lesen-Ändern-Schreiben von `state:verwaltung` (rund 188 KB), danach eine neue Übersicht mit ungeprüftem `state:personalakte`
- **Datei:Zeile:**
  - `src/modules/verwaltung/repository.js:529-531` (Übersicht liest beide Schlüssel)
  - `:116-127` (Muster Lesen-Ändern-Schreiben, rund 30 Stellen)
  - `src/modules/verwaltung/hooks.js:30` (`refresh` nach jeder Aktion)
  - `src/lib/storage.js:424`
- **Beleg:** Das Lesen von `state:verwaltung` ist versionsgeprüft. Das Schreiben überträgt aber den ganzen Blob, und `state:personalakte` wird nach jeder Aktion voll gelesen.
- **Vorschlag:**
  - `state:personalakte` in `VERSIONS_GEPRUEFT` aufnehmen.
  - Die Tabellen-Umstellung `verwaltung` priorisieren. Der Schalter `backendFuer("verwaltung")` existiert bereits (`repository.js:339-342`).
- **Aufwand:** 1 h (Versionsprüfung) · Tabellen-Umstellung nach Runbook.

### K1 · klein · Parameterfelder schreiben bei jedem Tastendruck; ein leeres „Ziel-Stunden/Woche“ wird still zu 40
- **Datei:Zeile:** `src/legacy/App.jsx:18973` (Ziel-Stunden) sowie Chef-Telefon und Soziale Medien (direkt darunter)
- **Beleg:** `onChange={e=>setStammdaten({...sd,zielStunden:+e.target.value||40})}`:
  - Wer „38“ tippt, schreibt zuerst „3“.
  - Wer das Feld leert, schreibt sofort 40.
  - `letzteSchreibfolge` bündelt zwar, aber jeder Zwischenstand kann den ganzen Blob schreiben und das Neulesen bei allen auslösen (M3).
- **Vorschlag:** Auf `StammTextFeld` oder `GeduldigesFeld` umstellen, also beim Verlassen speichern, wie in der Mitarbeitertabelle.
- **Aufwand:** 1 h.

### K2 · klein · Der Abschnitt „Demo-Modus“ steht ganz oben im Prod-Stammdatenschirm
- **Datei:Zeile:** `src/legacy/App.jsx:18930-18939`
- **Beleg:** Für Admin und Geschäftsführung ist der erste Abschnitt der Stammdaten ein Demo-Schalter und nicht die tägliche Arbeit.
- **Vorschlag:** Ans Ende verschieben, zum Beispiel in den Bereich „Konto“ oder „Diagnose“.
- **Aufwand:** 15 min.

### K3 · klein · teamleiter/390 px über der Bank-Schwelle von 5 s
- **Datei:Zeile:** Messung oben (Median 5,18 s, max 6,11 s)
- **Beleg:** Es ist die einzige Kombination über 5 s. Desktop liegt bei 3,9 s.
- **Vorschlag:** An Bereich 32 und 34 (Boot und Ladewelle) zur Gegenmessung übergeben.
- **Aufwand:** –

### K4 · klein · Einsatzleiter sieht die Stammdaten mit gemischten Rechten; das ist nicht geklärt
- **Datei:Zeile:**
  - `src/lib/roles.js:279` (`"stamm"` in der Ansicht)
  - `src/lib/roles.js:966` (`MITARBEITER_WRITE_SERVER` ohne Einsatzleiter)
  - `src/legacy/App.jsx:18666` (`stammGruppeDarf`)
- **Beleg:** Ob die Gruppen „stamm“ und „mitarbeiter“ über `darfSchreiben("plan")` offen sind, hängt an der Rechte-Matrix. Am Schirm sieht der Nutzer gesperrte Felder ohne zusammenfassenden Hinweis. Die Feldtitel nennen das Recht.
- **Vorschlag:** Eine Zeile oben im Schirm: „Sie können hier X ändern, Y nur lesen“. Klärung zusammen mit Bereich 20.
- **Aufwand:** 1 h.

## Nicht geprüft / Grenzen

- **Offline-Verhalten** nur aus dem Code: Schreibungen gehen in die Warteschlange (`storage.js`). Einladen und Kontenliste brauchen die Edge-Funktion, offline sind sie also nicht möglich. Am Schirm nicht ausprobiert.
- Der Wechsel auf das Tabellen-Backend der Verwaltung ist nicht geprüft (Prod steht auf `kv`).
- Kein Prod-Zugriff. Alle Zahlen stammen aus der Bank mit erfundenen Daten oder sind als Schätzung gekennzeichnet.

**Zählung:** blockierend 0 · hoch 2 · mittel 4 · klein 4
