# 23 · Statistik — Business-Audit 30.10.2026 (K4-AUDIT-23)

- **Bereich:** Statistik (`StatistikBereich` mit Rentabilität, Kosten-Zuordnung, Kosten, Wirtschaft/Wirtschafts-Cockpit; Lohnkosten-Ablage `state:lohnkosten`; F2-Domänen `statistik*`/`projekte`/`nachtraege`)
- **Rollen:** Statistiker (Hauptrolle), Geschäftsführung (chefin), Administrator (master); am Rand Lohnbuchhaltung, Teamleiter und Projektmanager (Ansicht `rentab`)
- **Basis:** Prod-Commit `ad11ace5f` (`ext/train-r363`)
- **Methode:** Code gelesen (StatistikBereich.jsx, hooks.js, lohnkosten.js, firmenkosten.js, sammler.js, geld.js, roles.js, Migrationen). Rollenmatrix lokal aus `roles.js` ausgewertet. Auf `<Prod-Ref>` und `<Staging-Ref>` nur lesend gezählt: Management-API, ein `SELECT` je Abfrage in `begin transaction read only … rollback`, nur Zähler, Bytes und Schlüsselnamen, keine Inhalte.
- **Nur lesend.** Nichts geschrieben, nichts geschaltet.

## Urteil

**Nein (Rentabilität) / mit Einschränkungen (Kosten).** Mit den heutigen Prod-Daten bekommt weder der Statistiker noch die Geschäftsführung eine Marge. In Prod gibt es keinen einzigen Erlös: Rechnungsausgang 0 Zeilen, manuelle Rechnungen 0, Tabelle `rechnungen` 0. Der Statistiker sieht Lohnkosten außerdem nur für die Periode „Jahr 2026“, und seine Exporte schreiben fehlenden Lohn als 0,00 € hinein.

## Befunde

| Nr | Schwere | Datei:Zeile | Beleg (1 Satz) | Vorschlag | Aufwand |
|---|---|---|---|---|---|
| 1 | blockierend (Daten/Prozess) | `src/lib/geld.js:261` (Erlös nur aus `rechnreg`/`fin.rechnungen`), `StatistikBereich.jsx:1461` | Prod hat `state:rechnreg` mit 0 Zeilen, `finanzen.rechnungen` 0, `regZeit` 0 und die Tabelle `rechnungen` 0. Damit ist jede Baustelle „ohne erfassten Erlös“, jede Marge leer und das Wirtschafts-Cockpit durchgehend „unvollständig“ (`wirtschaft.js:166`). | Den Rechnungsausgang in Prod importieren (Finanzen › Daten) und eine verantwortliche Rolle benennen. Im Rentabilitäts-Hinweis einen Knopf „Rechnungsausgang importieren“ anbieten, statt nur Text zu zeigen. | S (Prozess) + 1 h (Link) |
| 2 | hoch | `StatistikBereich.jsx:355-369`, `firmenkosten.js:221-227`, `lohnkosten.js:218` | Lohnkosten erreichen den Statistiker nur als Ablage, und abgelegt wird nur, was master oder chefin gerade **in der Statistik** ansehen, je `ankerKey`. In Prod gibt es genau eine Periode (`2026` = Jahr; 36 Baustellen, 1 Topf). Für Monat, Quartal und Woche zeigt der Statistiker deshalb „Lohn ?“. Die Rolle `lohn` hat zwar das Recht `schreiben.lohnkosten_ablage`, aber keine Ansicht `rentab` und legt daher nie ab. | Beim Ablegen alle Perioden des Jahres ablegen (12 Monate, 4 Quartale, Jahr, KW), oder die Ablage an die Lohn-Freigabe bzw. den Lohn-Monat hängen, wo die Rolle `lohn` ohnehin rechnet. | M, 4–6 h |
| 3 | hoch | `StatistikBereich.jsx:987` (CSV), `:1122-1130` (PDF), `:1155-1158` (Excel) | Der Schirm zeigt bei fehlenden Lohndaten „?“ und `*` (`:1368`, `:1374`). CSV, PDF und Excel schreiben dagegen `r.lohn` = 0 sowie Kosten, Gewinn und Marge ohne Lohn, ohne jeden Hinweis. Ein Statistiker, der in Prod einen Monat exportiert, gibt also eine zu hohe Marge weiter. Dasselbe gilt für eine Teil-Ablage (`fehlend > 0`). | Bei `lohnUnbekannt` die Lohnzelle leer lassen bzw. „unbekannt“ schreiben, Gewinn und Marge leer lassen und einen Hinweisblock einfügen. Bei `fehlend > 0` die betroffenen Baustellen nennen. | S, 2 h |
| 4 | mittel | `sammler.js:366-381`, `logic.js:1176`, `StatistikBereich.jsx:680-684` | Abgeleitete Schulungskosten tragen den Text „Schulung: Thema (Name)“ samt Betrag. Sie haben keine Baustelle und stehen deshalb in der Zuordnungs-Liste und in „Kosten aus den Abteilungen“ des Statistikers. Das widerspricht der r33-Regel „Schulungskosten sind Beträge je Person“ (`verwaltung/schulungBetraege.js`) und der Linie ①. In Prod gibt es derzeit 0 Schulungen, das Problem ist also latent. | Den Namen nur bei `siehtLohnJePerson` in die Bezeichnung setzen, sonst „Schulung: Thema“ und Betrag. Alternativ die Schulungskosten je Monat zusammenfassen. | S, 1–2 h |
| 5 | mittel | `roles.js:269` (Teamleiter hat `rentab`), Prod-`role_permissions` | Der Teamleiter hat `rentabilitaet.select` und die Ansicht `rentab`, aber weder `lohn.saetze_lesen` noch `personalkosten.select`. Seine Lohnspalte bleibt deshalb **immer** „?“ und der Schirm ist für ihn dauerhaft unvollständig. | Inhaber-Entscheid: `personalkosten.select` für den Teamleiter geben oder `rentab` aus seinem Menü nehmen. | S, 0,5 h + Entscheid |
| 6 | mittel | `Wirtschaft.jsx:237`/`:536`, `WirtschaftCockpit.jsx:99`, `lib/demoWeltRest.js:270-281`, `modules/demo/global.js:774/828` | Budget, Prognose, Nachtrags-Erlös, Erlös-Stufen und Entscheidungscenter leben von `state:projekte`, `state:nachtraege`, Rechnungen und `statistik_entscheidungen`. Diese Daten füllt nur die Demo. In Prod fehlen die Schlüssel ganz, die Bereiche sind leer (Liste unten). | In jeden leeren Bereich einen Satz mit dem Weg setzen, etwa „Projekt mit Budget und Zeitraum anlegen → Projekte“ bzw. „Rechnungsausgang importieren“. | S, 2 h |
| 7 | mittel | `legacy/App.jsx:1517`, `:1642`, `lib/ladeplan.js:29`, `lib/archivAbruf.js:16` | Beim Start lädt die App die Wochen von −240 bis +420 Tagen, der Rest kommt später nach (mit `archive_auf_abruf` an: erst bei Abruf, spätestens nach 20 s). Die Statistik „Jahr“ (Standard) und „Vorjahr“ rechnen in dieser Zeit ohne Hinweis mit einem Teiljahr. Die Ablage durch master oder chefin kann dabei ein Teil-Aggregat speichern. Heute ohne Wirkung, weil der Prod-Plan erst am 31.08.2026 beginnt; ab Ende August 2027 trifft es die Jahresansicht. | Die Statistik soll `archivAbrufen()` aufrufen und „Archiv wird geladen“ zeigen. Die Ablage erst nach vollständiger Hydration erlauben. | M, 3 h |
| 8 | klein | `Wirtschaft.jsx:237` und `WirtschaftCockpit.jsx:99`; `hooks.js:176` und `firmenQuellen.js:12`; `hooks.js:181` | Egress: `state:projekte` wird unter zwei QueryKeys doppelt gelesen. `state:verwaltung` (196 KB in Prod) wird zweimal angefragt, das zweite Mal nur mit Versionsprüfung. `app:stammdaten` (31 KB) ist nicht versionsgeprüft und wird bei jeder `["statistik"]`-Invalidierung voll gelesen (Echtzeit-Karte: `app:stammdaten`, `state:hinweise`, `state:koordination` …). `state:buero` und `state:buerokonfig` liest der Statistiker vergeblich, weil der Server nur master, chefin, einsatzleiter und lohn lesen lässt. | Einen QueryKey für `projekte` verwenden, in `firmenQuellen` `fetchQuery(["verwaltung","uebersicht"])` nutzen, `app:stammdaten` aus `data.stammdaten` nehmen (es ist schon geladen) und `buero` nur lesen, wenn das Recht vorhanden ist. | S, 2 h |
| 9 | klein | `StatistikBereich.jsx:334` | `sortBy` steht in den Abhängigkeiten von `roh`: jeder Wechsel der Sortierung rechnet `buildGeld` und `rentabilitaetGesamt` über alle Wochen neu, und `ksAnfragen` löst ebenfalls eine Neuberechnung aus, obwohl `besondereKosten = 0`. | Nach der Berechnung sortieren (`sortiereRentabilitaet`) und `ksAnfragen` aus den Abhängigkeiten nehmen. | S, 1 h |
| 10 | klein | `StatistikBereich.jsx:1865-2037` | `DefizitTab` (rund 170 Zeilen, Abschnitte „Defizit — Gesamtübersicht/Analyse“) wird seit 27.10 nicht mehr gemountet und steckt als toter Code im 128-KB-Chunk. | Entfernen (die Inhalte leben in Wirtschaft ④ und im Cockpit). | S, 0,5 h |
| 11 | klein | `KostenInventar.jsx:104`, `:133`; `WirtschaftCockpit.jsx:282`, `:312`, `:562` | `toast(e.message, "err")` gibt Server- und Netzfehler roh aus, möglicherweise auf Englisch („Failed to fetch“, PostgREST-Texte). | Über die vorhandene deutsche Fehlerabbildung leiten. | S, 1 h |

Zählung: blockierend 1 · hoch 2 · mittel 4 · klein 4.

## Euro-Sichtbarkeit je Rolle (Abgleich mit Entscheid ① „Verdienst je Person nur master/chefin/lohn“)

- **Server (Prod-`role_permissions`, gezählt):**
  - `sonder.verdienst_je_person` haben nur administrator, geschaeftsfuehrung und lohn. Das entspricht ①.
  - `lohn.saetze_lesen` und `lohnsatz.select` haben nur administrator, geschaeftsfuehrung und lohn. Der Statistiker liest keine Sätze.
  - Der Statistiker hat nur `personalkosten.select` und liest damit ausschließlich `state:lohnkosten`: Summen je Baustelle und Periode, Töpfe „ohne Baustelle“, ohne Namen.
- **Schirm:**
  - Die Rentabilität zeigt Lohn nur je Baustelle.
  - Der Knopf „DATEV Lohn“ ist an `siehtLohnJePerson` gebunden (`StatistikBereich.jsx:1182`, `:1257`).
  - „Kosten je Mitarbeiterstunde“ (`WirtschaftCockpit.jsx:536`) ist eine Summe, keine Angabe je Person.
- **Abweichungen:**
  - Befund 4: Schulungskosten je Person mit Name stehen beim Statistiker. Das ist kein „Verdienst“ im engen Sinn, aber eine r33-Regel, die hier umgangen wird.
  - Unsicher: Eine Baustelle mit nur einer Person in der Periode „Woche“ verrät über „Lohn je Baustelle“ den Verdienst dieser Person. Das ist eine Frage der Grundsatzentscheidung, nicht des Codes.

## Fehlende Schirme (vollständige Liste für den Bereich)

1. **Lohnkosten einer Periode anfordern:** Der Statistiker sieht nur „Lohn ?“ oder „ohne hinterlegte Lohnkosten“, hat aber keinen Knopf und keine Aufgabe an GF oder Lohn, die Periode abzulegen (Befund 2).
2. **Recht ohne Schirm:** Die Rolle `lohn` hat `schreiben.lohnkosten_ablage`, aber keine Ansicht, in der abgelegt wird (Befund 2).
3. **Schirm ohne Datenrecht:** Der Teamleiter sieht „Rentabilität je Baustelle“, dauerhaft ohne Lohn (Befund 5).
4. **Kein Weg zum Erlös:** Der Hinweis „Baustelle(n) ohne erfassten Erlös“ (`:1462`) nennt keinen Weg zum Import des Rechnungsausgangs (Befund 1).
5. **Bereiche nur mit Demo-Daten:** In Prod sind folgende Bereiche leer (Befund 6):
   - Wirtschaft: „Erlöse in drei Stufen“, „Budget des Projekts“, Prognose im Baustellen-Pilotage;
   - Nachtrags-Erlös-Streifen;
   - Entscheidungscenter („Wirkung“);
   - Befunde (`state:statistik_befunde` ist leer);
   - Kosten-Zuordnung (0 Zuordnungen, 0 eigene Kosten).

   In der Demo füllen `demoWeltRest.js` und `demo/global.js` diese Bereiche.
6. **Exporte fehlen** für die Kosten-Liste (eigene Kosten und Kosten aus den Abteilungen), die Kosten-Zuordnung, Wirtschaft/Befunde und die Entscheidungen. Exportieren kann man nur die Rentabilität (CSV, PDF, Excel, DATEV-FiBu).
7. **DATEV-Buchungsstapel in Prod gesperrt:** `state:statistik.einstellungen` fehlt. Der Export sagt zwar „DATEV-Einstellungen ergänzen“, die Einstellungen stehen aber im selben Schirm (`DatevEinstellungen`). Das ist kein echter Dead End, aber ein Schritt, der vor dem ersten Monatsabschluss nötig ist.

## Messungen

**Prod, nur lesend gezählt am 30.10.2026 (keine Inhalte):**

- **Erlös:**
  - `state:rechnreg`: 0 Zeilen;
  - `state:finanzen`: rechnungen 0, regZeit 0, ausgaben 0;
  - Tabellen `rechnungen` 0 und `rechnung_register_zeilen` 0.
- **Statistik-Domänen:**
  - `state:statistik`: 0 Zuordnungen, 0 eigene Kosten, keine Einstellungen;
  - `state:statistik_befunde`: leer;
  - `state:statistik_entscheidungen`, `state:statistik_wirtschaftregeln`, `state:projekte`, `state:nachtraege`: Schlüssel nicht vorhanden;
  - `statistik_kv_eintraege`: 0 Zeilen. Der Spiegel steht für alle sechs Statistik/Projekt-Domänen auf „an“, `read_from["kvs:statistik"]` fehlt, gelesen wird also aus dem KV.
- **Lohnkosten:** `state:lohnkosten` hat 1 Periode (`2026`, 36 Baustellen, 1 Topf), Stand 30.10.
- **Plan:** `plan_wochen` hat 11 Wochen, erste am 31.08.2026, keine vor dem Startfenster. Auffälligkeit: eine Woche trägt den Montag im Jahr 2056.
- **Bytes, die der Statistik-Schirm beim Kalt-Öffnen liest:**
  - `state:verwaltung` 195,7 KB, `state:fuhrpark` 32,3 KB, `app:stammdaten` 31,5 KB, `state:ist` 14,0 KB, `state:fuelreq` 5,8 KB, `state:material` 5,7 KB, `state:antraege` 2,2 KB, `state:lohnkosten` 0,8 KB;
  - zusammen rund **290 KB**. Bei erneutem Lesen sind verwaltung, fuhrpark und fuelreq nur noch Versionsprüfungen.

**Staging zum Vergleich:** Rechnungsausgang 8 Zeilen (2026), 24 Projekte (alle mit Budget und Zeitraum), 28 Zuordnungen und 16 eigene Kosten, `state:lohnkosten` ebenfalls nur mit Periode `2026`. Auf Staging laufen die Wirtschaft-Bereiche also mit Daten, in Prod nicht.

**Bundle (lokal gemessen an `dist/` von `ad11ace5f`, kein Prod-Wert):**

- `StatistikBereich-*.js` 128 257 B roh / 33 999 B gzip, enthält Wirtschaft und Cockpit.
- `exceljs` (930 KB) und `jspdf` (392 KB) werden nur beim Klick auf Export geladen (`lib/export/excel.js:67`, `pdf.js:127`). Das ist in Ordnung.

**Rechenzeit:** Die lokale Messung mit `buildGeld` + `rentabilitaetGesamt` an der Demo-Welt (nur 3 Wochen) ergab rund 21 ms für das Jahr. Das ist nicht aussagekräftig, eine Messung an echtem Volumen fehlt. **Boot-Zeit pro Rolle wurde nicht gemessen** (kein Browserlauf).

## Nicht geprüft / unsicher

- Kein Browserlauf (390 px und Desktop, kalt und warm), nur Code gelesen. Die Leerzustände der Wirtschaft-Bereiche in Prod habe ich nicht am Schirm gesehen.
- Ob der Lohn je Baustelle für chefin und master (Satz-Rechnung über `buildGeld` + Töpfe) dem Brutto des Lohn-Monats entspricht, habe ich nicht nachgerechnet; laut `datevLohn`-Kommentar gab es Differenzen. Der Bank-Test `cockpit-und-statistik-ein-jahr-eine-rechnung` deckt nur Cockpit gegen Statistik ab.
- Wer `state:rechnreg` in Prod schreiben darf: Der Schlüssel hat keine Zeile in `app_state_schreibmatrix`, das habe ich nicht weiter verfolgt (Bereich Finanzen).
- Die Woche mit Montag im Jahr 2056 in `plan_wochen` (Prod) gehört zum Bereich Planung.
- Ob `read_from["kvs:lohnkosten"]` in Prod auf Tabellen steht: Ich habe nur den Schlüsselnamen gesehen, den Wert nicht ausgegeben.
- Das Risiko der Wiedererkennung einzelner Personen über „Lohn je Baustelle“ (Woche mit einer Person) ist eine Grundsatzfrage und nicht bewertet.
