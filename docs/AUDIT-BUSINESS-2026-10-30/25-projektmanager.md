# 25 · Projektmanager — Business-Audit 30.10.2026

- **Bereich:** Projektmanager (`projektmanager`), `ProjekteBereich` (Projekte & Nachträge), Baustellen-Register, Leistungszeitraum, Budget/Kosten, Nachweise, Machbarkeit
- **Betroffene Rollen:** `projektmanager` (Hauptrolle); mittelbar `chefin`/`master` (entscheiden Nachträge), `statistiker`, `lnb` (Glocken „eingereicht“/„abrechenbar“)
- **Basis:** Prod-Commit `ad11ace5f` (`ext/train-r363`)
- **Methode:** Code gelesen (`git show ad11ace5f:…`), Rollenmatrix und Logik mit kleinen Node-Proben gegen den Checkout `/home/user/wt/audit-basis` ausgewertet (synthetische Daten, keine echten Daten), Migrationen auf Server-Rechte geprüft.
- **nur lesend** — nichts in Prod oder Staging geschrieben.

## Urteil

**Mit Einschränkungen.** Projekte anlegen, Soll/Budget/Zeitraum pflegen, Baustellen zuordnen und Nachträge erfassen und einreichen funktioniert in Prod über denselben Code wie in der Demo. Die **Auswertung ist aber irreführend**: „Marge gesichert“ ist bei jedem Projekt ohne genehmigten Nachtrag rot negativ, das „Ist“ zählt auch künftige und unbestätigte Schichten, und ein falsch erfasster Nachtrag lässt sich weder ändern noch stornieren.

## Antworten auf die vier Fragen

**1. Menü (Ergebnis von `DISPO_ALLOW.projektmanager`, gefiltert über `NAVG`, App.jsx:3426–3500, 4040):**

| Gruppe | Einträge |
|---|---|
| SMART | Lage (Startschirm, `startAnsicht`), Josan-Assistent |
| STEUERUNG | Monat & Statistik |
| STATISTIK | Rentabilität je Baustelle |
| PLANUNG | Wochenplan, Wochen-Übersicht, Wochenbilanz (Abschnitte 01/02/03/05/09), Baustellen-Postfach, Datencenter |
| KOMMUNIKATION | Mitteilungen (Themen: Allgemein, Problem) |
| MEINE AUFGABEN | Meine Aufgaben |
| PROJEKTMANAGEMENT | Projekte & Nachträge (Fachschirm, `metierAnsicht`) |
| QUALITÄT | Abweichungen & Maßnahmen |
| PROTOKOLL | Dokumentation |
| TEAM | Mein Konto, Showroom |

Nicht im Menü: Leistungsnachweise (`ln`), Kosten & Erlöse (`finanzen`), Kosten-Zuordnung, Kostenmodell, Wirtschaft, Verlauf, Entscheidungen.

**2. Anlegen, verfolgen und auswerten in Prod:** Anlegen und Verfolgen ja: `projekteRepository` schreibt KV `state:projekte` / `state:nachtraege` / `state:kundenkataloge`, abgesichert über `torWache("projekte")`. Kein `read_from`-Domänenschalter, nur KV. Auswerten nur eingeschränkt (Befunde 1, 2, 5).

**3. Nur in der Demo verdrahtet:** Im Projekte-Modul gibt es **keinen** `DEMO`-Zweig und keine `*.demodata.js`. Die Demo **sät nur Daten** (`src/lib/demoWeltRest.js:203–232`: 2 Projekte, 2 Nachträge, 3 Katalogpreise). In Prod startet der Schirm leer; die Knöpfe sind dieselben. Kein Knopf ist nur in der Demo wirksam.

**4. Grenzen bei Euro und Rechten:**
- **Schreibt (Client, 13 Bereiche):**
  - `nachtrag`, `projekte` (Projekte und Kundenkataloge);
  - `checkliste_abzeichnen`, `akte`;
  - `dokumentation`, `dokument-senden`;
  - `anschlaege`, `nachrichten`, `koordination`;
  - `nichtkonformitaet_melden`, `dossier`, `meldungen`, `lesequittung`.
- **Schreibt nicht:**
  - `nachtrag_entscheiden`: genehmigen und ablehnen darf nur die GF;
  - Variante „unter Bedingungen annehmen“;
  - `plan`, `lohn`, `kosten`, `abschluss`, `ln`.
- **Server (Migrationen):**
  - darf: `projekte.select/write`, `nachtrag.write`, `katalog.write`, `plan.select`, `mitarbeiter.select`, `rentabilitaet.select`, `personalkosten.select`, `statistik.select`, `mitteilungen.select`, `dokumentation.select/write`;
  - kein `lohn.select` (am 09.10. entzogen), kein Fuhrpark, keine Anwesenheit.
- **Euro-Grenzen: keine.**
  - Kein Höchstbetrag und keine Plausibilitätsprüfung für Nachtrag, Budget oder Katalogpreis; auch negative Beträge sind möglich.
  - Ein Katalogpreis wirkt sofort auf alle Projekte des Kunden.
  - Die einzige Geldgrenze ist der Status: „genehmigt“ und „abgelehnt“ setzt nur die GF, und diese Grenze gilt nur im Client (Befund 6).

## Befunde

| Nr | Schwere | Datei:Zeile | Beleg (1 Satz) | Vorschlag | Aufwand |
|---|---|---|---|---|---|
| 1 | hoch | `src/modules/projekte/components/ProjekteBereich.jsx:753`, `src/modules/projekte/nachtrag.js:225` | „Marge gesichert“ = genehmigte Nachträge − „Verbraucht“. Verbraucht ist der **Verkaufswert** (h × Preis), und `projekt.erloes` hat kein Eingabefeld. Lokal geprüft: 80 % Budget verbraucht → Anzeige „−800,00 € Marge gesichert“, rot. | Kosten aus Lohnkosten/Rentabilität einspeisen oder Chip entfernen; Erlös = Budget + genehmigte Nachträge. | M, 4 h |
| 2 | hoch | `src/modules/projekte/logic.js:159` | `projektIst` zählt jede geplante Schicht (`wirk.zaehlt \|\| unbestaetigt`) ohne Datumsgrenze. Lokal geprüft: eine Schicht im Juni 2027 ergibt 450 € „Verbraucht“ und einen Nachtrag-Kandidaten über 150 €. Das fließt auch in das Kunden-PDF. | „Ist“ nur bis heute und nur durchgeführt (Durchführung/LN); Künftiges als „Plan-Vorschau“ getrennt zeigen. | M, 6 h |
| 3 | hoch | `src/modules/projekte/repository.js:597`, `src/modules/projekte/logic.js:34` | Der Kommentar verspricht als Rückweg „storniert“, den Status gibt es aber nicht; es gibt auch kein Ändern oder Löschen eines Nachtrags. Ein falscher Betrag bleibt dauerhaft und pendelt zwischen „erfasst“ und „Prüfung“. | Status `storniert` und Bearbeiten in „erfasst/Prüfung“ (mit Verlauf). | M, 4 h |
| 4 | hoch | `src/modules/projekte/repository.js:423–447`, `ProjekteBereich.jsx:697` | Der PM darf ein Projekt löschen. Dabei werden **alle** Nachträge mitgelöscht, auch genehmigte und abgerechnete (GF-Entscheidungen), ohne Papierkorb. Er löscht damit Entscheidungen, die er selbst nicht treffen darf. | Löschen sperren, solange genehmigte oder abgerechnete Nachträge bestehen, oder nur GF; Papierkorb. | S, 2 h |
| 5 | hoch | `ProjekteBereich.jsx:506`, `:589` | Die Projektliste berechnet `projektIst` je Projekt bei **jedem** Rendern, ohne Memo, auch bei jedem Tastendruck im Register-Suchfeld. Lokal gemessen (Node, synthetisch, 80 Wochen × 12 Kästen × 2 Personen, 10 Projekte): ca. 0,7 s je Rendern; bei 100 Wochen × 30 Kästen × 4 Personen, 20 Projekte: ca. 8 s. | `useMemo` über `[weeks, projekte, kataloge, nachtraege]`; `weekEinsaetze` einmal je Woche. | S, 2 h |
| 6 | mittel | `supabase/migrations/20261016090000_bugs947_001_app_state_rechte_serverseitig.sql:452` | `state:nachtraege` ist serverseitig nur an den Bereich `projekte` gebunden. Eine PM-Sitzung kann „genehmigt“ also direkt in den KV-Schlüssel schreiben; die GF-Grenze (`nachtrag.js:161`) gilt nur im Client. | Statuswechsel über RPC mit `authorize('nachtrag_entscheiden')`. | M, 4 h |
| 7 | mittel | `src/modules/projekte/export.js:48`, `repository.js:599` | Das Kunden-PDF behauptet „dokumentiert Menge, Zeitraum und Nachweis lückenlos“. Am Nachtrag gibt es aber **keinen** Anhang und keinen LN-Bezug: `dateien` wird angenommen, hat aber keine Oberfläche. | Anhänge oder LN-Verweis am Nachtrag, sonst den Satz streichen. | M, 4 h |
| 8 | mittel | `docs/handbuch/projektmanager.html:2`, `src/lib/assistent/handbuchIndex.js:15` | Das PM-Handbuch ist französisch (`lang="fr"`, „Notice d'utilisation“, Abschnitte wie „Acceptation d'un avenant“), und der Josan-Assistent zitiert diese Abschnitte. | Handbuch auf Deutsch, Titel im Index deutsch. | M, 4 h |
| 9 | mittel | `ProjekteBereich.jsx:154`, `repository.js:698`, `MachbarkeitPanel.jsx:96` | Projektbearbeitung ist in der Oberfläche an `nachtrag` gebunden, die Tür prüft aber `projekte`. Wird nur eines der beiden Rechte in der Schreibrechte-Tabelle entzogen, entstehen tote Knöpfe (Fehler-Toast) oder die Projektpflege fällt still weg. | Oberfläche auf `projekte` für Projekt/Katalog, `nachtrag` nur für Nachträge. | S, 1 h |
| 10 | klein | `src/modules/projekte/logic.js:375`, `:377` | Material-Kandidaten haben immer 0 €, und „Als Nachtrag erfassen“ legt einen Nachtrag ohne Betrag an. | Materialpreis aus Katalog/Soll oder Betragsfeld am Kandidaten. | S, 2 h |
| 11 | klein | `repository.js:623`, `ProjekteBereich.jsx:843` | Für Budget, Nachtrag und Katalogpreis gibt es keine Plausibilität: negative oder absurde Beträge werden gespeichert. | Grenzen ≥ 0 plus Rückfrage über einem Schwellwert. | S, 1 h |
| 12 | klein | `ProjekteBereich.jsx:159`, `:442`, `:486` | Es gibt keinen Lade- oder Fehlerzustand: beim Laden oder ohne Cache steht „(0)“ und „Noch kein Projekt“. | `q.isLoading`/`q.isError` mit deutschem Hinweis. | S, 1 h |
| 13 | klein | `src/modules/projekte/export.js:30` | Das Kunden-PDF druckt den internen Statusschlüssel (`eingereicht`, `pruefung`) statt des Statusworts. | `NACHTRAG_STATUS_WORT` verwenden. | S, 0,5 h |
| 14 | klein | `ProjekteBereich.jsx:1128`, `nachtrag.js:148` | Der PM setzt „abgerechnet“ (endgültig) ohne Bezug zu einer Rechnung. | Rechnungsnummer verlangen oder Schritt dem LN/Büro zuordnen. | S, 2 h |
| 15 | klein | `src/lib/ladeplan.js:29` | Das „Ist“ hängt an den geladenen Wochen (Fenster −240/+420 Tage, Rest wird nachgeladen). Während des Nachladens ist das Ist zu klein, ohne Hinweis. | Hinweis „Plan wird noch geladen“ im Projektkopf. | S, 1 h |

Zählung: blockierend 0 · hoch 5 · mittel 4 · klein 6.

## Fehlende Schirme (Bereich Projektmanager)

1. **Ist-Kosten je Projekt** (Lohn, Material, Fahrten, Unterkunft): Kosten gibt es nur je Baustelle unter „Rentabilität“, im Projekt selbst nur Verkaufswerte.
2. **Nachtrag bearbeiten / stornieren** (Befund 3).
3. **Nachweise am Nachtrag** (Fotos, Stundenzettel, LN-Verweis) und **LN-Stand je Projekt**: der PM hat kein `ln` im Menü.
4. **Auftragswert/Erlös am Projekt**: `projekt.erloes` wird gelesen, ist aber nirgends eingebbar.
5. **Rechnungsbezug** für „abgerechnet“.
6. **Papierkorb** für gelöschte Projekte und mitgelöschte Nachträge.
7. **Trennung erbracht / geplant** im Projekt-Ist (Befund 2).
8. **Lade- und Fehlerzustand** des Projekte-Schirms (Befund 12).

## Messungen

- Proben-Skripte (Node, synthetische Daten, **lokal gemessen, kein Prod-Wert**, Rechner von ca. 25 Agenten geteilt):
  - `forecast`/`budgetStand`: 1000 € Budget, 800 € verbraucht → `margeSicherCt = −80000`, Stufe „warnung“ (Befund 1).
  - `projektIst` mit einer Woche im Juni 2027: 1 Schicht, 7,5 h, 450 € „Verbraucht“; Kandidaten `stunden:150`, `material:0` (Befunde 2, 10).
  - Rendern der Projektliste (Befund 5): realistisch ca. 0,7 s, schwer ca. 8 s; je `projektIst` ca. 60–520 ms.
- Bundle (`dist` von `ad11ace5f`): `ProjekteBereich-*.js` 57,4 KB, gzip 14,8 KB, lazy geladen (`faul`).
- **Boot-Zeit nicht gemessen:** `scripts/k4/boot-messung.mjs` verweigert den gemeinsamen `dist` (nicht für die Bank gebaut, Exit 2). Ein eigener Build in `audit-basis` ist verboten, und der Stand des vorhandenen `/home/user/perfmess-dist` ist nicht als `ad11ace5f` belegbar.

## Nicht geprüft / unsicher

- Boot und erste Interaktion bei 390 px und Desktop, kalt und warm (siehe oben).
- Staging-Lesen: übersprungen, keine echten Datenmengen (Anzahl Projekte/Wochen in Prod unbekannt); die Zeiten in Befund 5 sind daher hochgerechnet.
- Layout bei 390 px nur im Code geprüft (Klassen `kf-lt-akt` 44-px-Regel), nicht im Browser.
- Lage-Kompass des PM, Baustellen-Postfach (Akte, Checkliste, Kontrolle vorbereiten) und Rentabilität-Zahlen mit `personalkosten.select` nur gelesen, nicht durchgespielt.
- Machbarkeit: ohne `verf`/Qualis-Daten in der PM-Sitzung zeigt die Simulation „nicht gelesen“. Nicht geprüft, wie oft das in Prod eintritt.
- Ob Migration `20261031093000_ext_f2_statistik_qm_form.sql` (Projekte nach `statistik_kv_eintraege`) in Prod angewendet ist: unklar.
