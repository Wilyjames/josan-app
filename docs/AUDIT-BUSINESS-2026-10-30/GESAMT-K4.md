# GESAMT K4 · Business-Audit 30.10.2026, Bereiche 21–40

- **Bereiche:** 21–40 (Leitstand K4), alle 20 Berichte. Bereich 32 (Boot-Messung, 16 Rollen) wurde nachgetragen.
- **Basis:** `ad11ace5f` (`ext/train-r363`, Prod-Commit).
- **Methode:**
  - 20 Agenten, nur lesend, je ein Bereich, je ein Bericht auf eigenem Zweig.
  - Code gelesen, lokale Proben (Node, Vitest, PGlite über alle Migrationen), ein Playwright-Lauf (Bereich 36, erfundene Welt) und die Boot-Bank kalt und warm für alle 16 Rollen (Bereich 32, PGlite-Double, Netzmodell RTT 150 ms, 1,5 MB/s, 390 px mit CPU ×4).
  - Staging nur lesend über die Management-API, in `begin transaction read only … rollback`, nur Zähler (Bereiche 26, 28, 29, 33, 39).
  - Prod nur lesend und nur punktuell (Bereiche 23, 26, 30). In mehreren Sitzungen wurde die Prod-Lesung verweigert und nicht umgangen.
  - Diese Datei fasst 20 Berichte zusammen und dedupliziert sie. Sie enthält keine neue Messung.
- **Datum:** 30.10.2026.
- **Konsolidierung:** K4-AUDIT-GESAMT für die Koordination. K3 führt sie in `GESAMT.md` zusammen.

## 1. Gesamturteil

**Mit Einschränkungen.** Jede Rolle kann ihre Tagesarbeit in Prod erledigen. Kein Bereich ist gesperrt, und keine Rolle verliert ein Arbeitsmittel, das es nur in der Demo gibt (Bereich 40).

**Vollständig ist die Arbeit nicht überall:**
- Ohne Erlös in Prod gibt es keine Marge (23, blockierend).
- Es gibt keine Quartalsbilanz (27).
- Mehrere Abläufe enden in Sackgassen: abgelehntes Dokument (21), zweite NK-Meldung (24), Nachtrag ohne Storno (25), Fristerinnerungen (26).
- Offline sieht ein Mitarbeiter nach einem Kaltstart keinen Plan (35).

**Schnell ist die Arbeit nicht:**
- Jede Rolle lädt vor dem ersten Klick ≈ 2 MB gz JS (34). Am Desktop sind alle 16 Rollen im Ziel (kalt ≈ 4 s, warm ≤ 2,5 s). Bei 390 px reißt der Mitarbeiter kalt die 5-s-Grenze (5,26 s), und warm liegen 15 von 16 Rollen über 3 s. Die Ursache ist vor allem CPU (Parse/Eval von `geteilt`), beim MA zusätzlich die Wellen nach dem Menü (32; lokal gemessen, kein Prod-Wert).
- Jede Schreibung in `state:dokumente` lässt jeden Büro-Tab mehrere MB neu laden (33).
- Wo etwas schiefgeht, sieht der Nutzer oft rohe englische Texte oder eine leere Liste statt einer Fehlermeldung (37).

## 2. Urteile je Bereich

Zählung B/H/M/K = blockierend / hoch / mittel / klein, wie im jeweiligen Bericht (vor der Deduplizierung).

| Nr | Bereich | Urteil | B/H/M/K | Branch@SHA |
|---|---|---|---|---|
| 21 | Dokumentenablage und Versionen | mit Einschränkungen | 0/3/6/4 | `audit/business-21@351489bc9` |
| 22 | Datencenter | mit Einschränkungen | 0/2/6/6 | `audit/business-22@48df79782` |
| 23 | Statistik | **nein** (Rentabilität) / mit Einschränkungen (Kosten) | 1/2/4/4 | `audit/business-23@0212d2239` |
| 24 | QM und Nichtkonformitäten | mit Einschränkungen | 0/2/4/2 | `audit/business-24@9549f82ce` |
| 25 | Projektmanager | mit Einschränkungen | 0/5/4/6 | `audit/business-25@e43be448e` |
| 26 | Todos und Ziele | mit Einschränkungen | 0/2/5/4 | `audit/business-26@e92866d9a` |
| 27 | Quartal und Bilanz | **nein** | 0/2/4/4 | `audit/business-27@822a0f167` |
| 28 | Verlauf und Audit-Trail | mit Einschränkungen | 0/3/5/2 | `audit/business-28@3bfb173b1` |
| 29 | Benachrichtigungen und Glocke | mit Einschränkungen | 0/2/5/4 | `audit/business-29@176f319ce` |
| 30 | Diagnose (System-Health) | mit Einschränkungen | 0/1/6/6 | `audit/business-30@0c514b85a` |
| 31 | Login, Abmelden, Kontowechsel | mit Einschränkungen | 0/3/5/7 | `audit/business-31@332d7090d` |
| 32 | Boot-Messung (16 Rollen) | mit Einschränkungen | 0/3/2/3 | `audit/business-32@2655e3ab5` |
| 33 | Egress je Schirm | mit Einschränkungen | 0/3/3/6 | `audit/business-33@5de7f3774` |
| 34 | Ladewelle und Bundle | mit Einschränkungen | 0/2/3/4 | `audit/business-34@cd99ca7ee` |
| 35 | Offline und Rejeu | mit Einschränkungen | 0/3/5/3 | `audit/business-35@05de52e7c` |
| 36 | Mobile-Bedienung (390 px) | mit Einschränkungen | 0/1/5/5 | `audit/business-36@079867964` |
| 37 | Fehlermeldungen und leere Zustände | mit Einschränkungen | 0/2/4/3 | `audit/business-37@e3a55dbdd` |
| 38 | Sicherheit und RLS gegen Rechte | mit Einschränkungen | 0/5/4/6 | `audit/business-38@4b83a554e` |
| 39 | Datenqualität | mit Einschränkungen | 0/4/6/4 | `audit/business-39@501d907a8` |
| 40 | Demo gegen Prod | mit Einschränkungen | 0/1/3/7 | `audit/business-40@e0a839a7a` |
| | **Summe (20 Berichte)** | 2 × nein, 18 × mit Einschränkungen | **1/51/89/90** (231) | |

Nach der Deduplizierung bleiben **1 blockierender und 44 hohe Befunde** (Abschnitt 3). Mittlere und kleine Befunde werden hier nicht einzeln dedupliziert, sondern nur in den Querschnitt-Themen (Abschnitt 4) zusammengezogen.

## 3. Blockierende und hohe Befunde (dedupliziert)

Die Datei:Zeile-Angaben gelten für `ad11ace5f`. Die Spalte „Bereiche“ nennt den führenden Bericht zuerst, mit der Befundnummer des Berichts.

| Nr | Schwere | Datei:Zeile | Befund | Bereiche | Vorschlag | Aufwand | Owner-Entscheid nötig? |
|---|---|---|---|---|---|---|---|
| G1 | **blockierend** | `src/lib/geld.js:261`, `StatistikBereich.jsx:1461` | In Prod gibt es keinen Erlös: `state:rechnreg`, `finanzen.rechnungen` und die Tabelle `rechnungen` haben je 0 Zeilen. Jede Marge ist leer, und das Wirtschafts-Cockpit bleibt „unvollständig“. Auf Staging gibt es 8 Zeilen. | 23 #1; 23 #6 (Wirtschaft nur mit Demo-Daten) | Rechnungsausgang in Prod importieren und eine verantwortliche Rolle benennen. In den Leerzustand den Weg „Rechnungsausgang importieren“ setzen. | S (Prozess) + 1 h | j |
| G2 | hoch | `src/lib/echtzeitKarte.js:54`, `src/supabase.js:886-893`, `src/data/kvLeseQuellen.js:45` | `state:dokumente` wird ganz gelesen (Prod ≈ 3,7 MB, ≈ 4,4 MB auf dem Draht): bei jeder fremden Schreibung (≈ 187/Tag), bei jedem eigenen Speichern und bei jedem Öffnen eines Dokuments, in jedem sichtbaren Büro-Tab mit Listen-Leser. Das ist die Hauptursache des Egress. LN-Management und Zeiterfassung umgehen `listenLeser` und behalten den Vollzug auch unter `tables`. | 33 #1, #4, #5; 21 F8; 22 #1 (Teil) | D2 umlegen (`read_from["kvs:dokumente"]=tables`) und die `dual`-Phase kurz halten (dual ≈ 1,6 × kv). `useLnManagement` und die Zeiterfassung auf `dokumenteListeAbfrage()` umstellen. Eigene Fiche nach dem Speichern lokal einsetzen statt neu zu lesen. | S (Schalter) + M (6–10 h) | j |
| G3 | hoch | `src/legacy/App.jsx:4424`, `src/lib/dokument/kopfStand.js:67` | Die Menü-Köpfe sind für master, chefin, teamleiter, lnb und qm immer gemountet. Nach jeder Schreibung kommt die ganze Köpfe-Liste neu (Prod geschätzt ≈ 1,4 MB). Unter `tables` bleibt das der größte Posten. | 33 #2; 28 Frage 5 | Köpfe-Delta `dokumente_koepfe_seit(version)`. **Widerspruch beachten:** 33 will `verlauf` aus dem Kopf nehmen. 28 maß auf Staging, dass `verlauf` nur 4,6 % der Fiches wiegt und `zuErgaenzen` 52 %. Der Hebel ist also `zuErgaenzen`. | M, 6–8 h | n |
| G4 | hoch | – (Betrieb); `app_config.read_from` | Der Prod-Stand ist unbekannt: Für `read_from` je Domäne, `*:kv`-Kopien, `archive_auf_abruf`, `teil_scharf` und `scharf` der Lesematrix fehlt eine Lesung. Eine Prod-Tageszahl für Egress seit r358 gibt es nicht. Die 343 GB lassen sich keiner heutigen Ursache zuordnen. Mehrere hohe Befunde gelten deshalb nur bedingt (G13, G29, G41). | 33 #3, #12; offen in 22, 24, 25, 27, 29, 30, 35, 37, 38, 40 | Supabase-Usage je Tag ab 30.10. ablesen. `scripts/k4/egress-messung.mjs` (Zweig `fix/egress-messung-einzelliste`) mergen und je Rolle einmal nur lesend gegen `<Prod-Ref>` laufen lassen. `read_from` einmal vollständig ausgeben (Deploy-Agent). | S, 1–2 h | j |
| G5 | hoch | `src/modules/datencenter/hooks.js:141`, `repository.js:155-230`, `src/data/queryClient.js:13` | Jedes Öffnen des Datencenters lädt alle 16 Quellen, für jede Rolle, mit dem vollen `state:dokumente` und den vertraulichen Quellen (`state:lohn`, `lohnexporte`, `personalakte`), die der Schleier nur im Client verbirgt. Nach 30 s geschieht das erneut. | 22 #1, #4 | Mit `nur` je Rolle bzw. „Mein Bereich“ laden, `state:dokumente` nur als Köpfe, `staleTime` erhöhen. Vertrauliche Quellen nur bei `sichtbareKategorien` laden. | M, 6 h | n |
| G6 | hoch | `src/lib/storage.js:469-472`, `src/modules/datencenter/components/DatencenterView.jsx:607-620` | Lesefehler sehen aus wie „keine Einträge“: `sGet` wirft nie und gibt Spiegel oder `[]` zurück, und nur 8 von 242 `useQuery` zeigen einen Fehler. Das Datencenter zeigt bei ausgefallenen Quellen „Noch keine Dokumente vorhanden.“. Eine verweigerte Lesung liefert laut Migration 0 Zeilen ohne Fehler. | 37 #2; 22 #2, #3; 21 F11; 25 #12; 26 F10 | `quelleFehltMelden(key)` im `catch` von `sGet`. `<Empty>` bekommt die Variante „Konnte nicht geladen werden — erneut laden“. Im Datencenter `fehlendeQuellen` auch über der Hauptliste zeigen. | M, 4–6 h | n |
| G7 | hoch | `src/lib/storage.js:333`, `src/i18n.js:17`, `src/legacy/App.jsx:3688` (`toastText`) | Fehlertexte gehen roh durch: 489 Stellen reichen `.message` an Toasts weiter, und `tt()` ist eine Identität. Netzfehler erscheinen als `ln_einreichen: TypeError: Failed to fetch`. Weitere rohe Texte: Supabase-Fehler auf Englisch bei „Passwort ändern“, „E-Mail oder Passwort falsch.“ auf dem Schirm „Neues Passwort“, PostgREST-RLS-Text, 25 französische `RAISE`-Texte. | 37 #1, #6, #8; 35 #7; 31 #5, #6, #11; 22 #13; 23 #11; 24 #7; 30 #10 | Zentrale `fehlerKlartext(e)` vor jeder Anzeige: Netz, 408, 42501/403 mit lesbarem Rechtnamen und „wen fragen“. Funktionspräfix abschneiden, Fremdsprache durch einen deutschen Satz ersetzen, Original nur in die Diagnose. Eigene Texte für „Passwort setzen“. | M, 4–6 h | n |
| G8 | hoch | `supabase/migrations/20261027030300_glocke_ohne_konto_an_dispo.sql:82, :137-150`, `src/modules/notifications/repository.js:1846` | `glocke_senden` hat zwei Schwächen. Erstens kann jedes aktive Konto, auch ein Mitarbeiter, jede Adresse beschellen. Lokal gemessen: Ein MA macht über die deterministische `quelle_id` aus einer kritischen TÜV-Warnung eine `info`-Glocke „erledigt“. Zweitens setzt eine Reaktivierung Lesestand, Quittung und Push zurück. Das geschieht, wenn ein Wächter mit Teil-Sicht fegt und eine Rolle mit Voll-Sicht neu sendet. | 29 #2, #7; 38 #1 | Prüfung ergänzen (es wird kein Recht entzogen): Nicht-Dispo-Konten adressieren nur `dispo`/`dispo:<d>` und sich selbst. `on conflict` überschreibt nur bei gleichem `absender_id`. Bei unverändertem Inhalt bleiben Lesestand und Quittung erhalten. Je Präfix einen Feger-Eigentümer festlegen. | M, 3–4 h | j |
| G9 | hoch | `supabase/migrations/20260717100002_p2_notification_triggers.sql:118, :155, :163, :302` | Der Trigger `trg_70_benachrichtigung` legt je Zuweisung zusätzlich eine Server-Glocke „Neue Schicht am …“ an: ohne Ziel und mit Zufalls-`quelle_id`. Sie wird nie zurückgezogen (Staging 14 T: 246 Server- gegen 55 App-Glocken, alle 246 offen). `zuweisung_status` geht an die Einsatzleitung (Dublette) und an die Rolle `einsatzplaner`, die kein Profil trägt (0 Profile). Die Eskalation hat keinen Cron. | 29 #1, #3, #9 | Den Benachrichtigungsteil des Triggers abschalten, denn die App ist die Quelle. Bestehende Server-Glocken mit UUID-`quelle_id` zurückziehen. Klären, wer die Bestätigungs-Erinnerung trägt. | M, 2–3 h | j |
| G10 | hoch | `src/modules/verlauf/lohnMaske.js:12, :26`; `20261029180400_r35_verlauf_je_domaene.sql:155`; `20261027040200_verlauf_eigen.sql:80`; `src/modules/lohn/repository.js:868-872` | Die Euro-Maske im Verlauf wirkt nur im Browser. Bei leerer `drole` maskiert sie nichts. `verlauf_seite` liefert `vorher/nachher` ungefiltert, und die Lesezeile `state:eventlog*` ist unscharf. `lohn_kondition_gesetzt` (Stundensatz je Person) maskiert sie gar nicht: Teamleiter und QM sehen ihn. | 28 #2, #6; QCM-Liste (`fix/qcm-luecken`) | `!drole` → maskieren (Whitelist). Serverseitig in `verlauf_seite` die Beträge ohne `sonder.verdienst_je_person` auf „—“ setzen. `GEHALT_AKTIONEN` um `lohn_kondition_*` erweitern. Die Lesezeile nach dem Schalter scharf stellen. | S, 2–3 h | j |
| G11 | hoch | `src/lib/verlauf.js:957`, `src/legacy/App.jsx:4213`, `src/lib/verlaufTabelle.js:32` | Unter `read_from.verlauf=tables` liest jedes `verlaufListe()` ohne Spanne bis zu 5 000 Zeilen (Staging 3,07 MB). Das geschieht bei **jedem Öffnen des Menüs** und bleibt trotzdem abgeschnitten (16 703 Zeilen in 14 T, ohne „Weiter laden“). Heute (`dual`) kostet ein Klick auf „Archiv“ bei „alles“ 14,6 MB (Staging), in Prod laut Bericht ≈ 35 MB. | 28 #1, #7, #8, #9; 33 #10 | Vor dem Umlegen: Leser ohne Bedarf auf Domäne oder Spanne begrenzen und eine schmale RPC `verlauf_nutzung` einführen, mit Cache. Keyset „Weiter laden“. Archiv nur mit gewähltem Zeitraum. | M, 6–8 h | n |
| G12 | hoch | `src/lib/verlauf.js:885-955`; `20261026200700_p15_verlauf_append_only.sql:272` | Unter `dual` (Prod) zeigt der Verlauf als „wer“ den Namen, den der Client geschrieben hat. Der serverseitige Täter (`auth.uid()`) steht nur in der Tabelle, und die wird nicht gelesen. Auf Staging haben 92 % der Verlauf-Zeilen `akteur = null`. | 28 #3 | Nach G11 auf `tables` schalten. Bis dahin im Schirm „Name laut Gerät“ kennzeichnen. | M, 3–4 h | n |
| G13 | hoch | `src/lib/storage.js:246`, `src/data/repositories/planung.js:92-95, :853-858`, `src/data/backendFlag.js:134-137` | Die Globale Demo trennt nur KV-Schlüssel (`demo:`). Plan, Köpfe, Führerschein-RPC, LN-Prüf-RPC, Push und Verlauf-Tabelle laufen weiter gegen die **echten** Tabellen (32 von 39 Dateien mit Server-Aufruf prüfen `istGlobalDemo` nicht). Das Banner sagt „nichts zählt“. | 40 #1, #2; 30 #7 (Text im Diagnose-Schalter) | Unter Globaler Demo `planungBackend`/`backendFuer` auf `kv` zwingen. Eine zentrale Wache `echteWeltSchreibbar()` vor `rpc`, `insert/upsert` und `functions.invoke`. Das Versprechen erst danach wieder geben. | M, 4–8 h | j |
| G14 | hoch | `StatistikBereich.jsx:355-369`, `firmenkosten.js:221-227`, `lohnkosten.js:218`, `src/lib/roles.js:354` | Lohnkosten entstehen für den Statistiker nur, wenn master oder chefin die Periode **in der Statistik** öffnen. Prod hat genau eine Periode (`2026`). Monat, Quartal und Woche zeigen deshalb „Lohn ?“. Die Rolle `lohn` hat das Recht `schreiben.lohnkosten_ablage`, aber keinen Schirm dafür. | 23 #2; 27 #8, #7 | Beim Ablegen alle Perioden des Jahres ablegen oder die Ablage an den Lohn-Monat hängen. Das Recht der Rolle `lohn` bleibt; sie bekommt einen eigenen Ablage-Schirm. | M, 4–6 h | j |
| G15 | hoch | `StatistikBereich.jsx:987, :1122-1130, :1155-1158`; `GfCockpit.jsx:229, :513, :527`; `firmenkosten.js:166` | Unbekannter Lohn wird als 0 € gerechnet. CSV, PDF und Excel schreiben Lohn = 0 und eine zu hohe Marge, ohne Hinweis. Das GF-Cockpit zeigt „Lohn nicht gemessen“, rechnet Kosten, Gewinn und Marge aber mit 0 und zeigt einen grünen Chip. Fehlen Sätze nur bei einem Teil der MA, zählen deren Stunden still mit 0 €. | 23 #3; 27 #2, #4 | Bei `lohnUnbekannt`/`lohnFehlt` Gewinn und Marge als „nicht gemessen“ zeigen und in Exporten leer lassen, mit Hinweisblock. Im Cockpit „x MA ohne Lohnsatz“ zeigen. | S–M, 3–5 h | n |
| G16 | hoch | `src/modules/statistik/logic.js:59`, `src/legacy/App.jsx:12561, :12680`, `GfCockpit.jsx:206` | Eine Quartalsperiode gibt es nicht. `PERIODEN` kennt nur Tag, Woche, Monat und Jahr. Der Menüpunkt `quartal` ist eine Stundenmatrix ohne Euro („Gesamt“ = geladene Wochen). Das Cockpit rechnet fest mit „Jahr“. Die GF addiert drei Monate von Hand. | 27 #1, #6, #10 | `"quartal"` in `PERIODEN` aufnehmen, mit Schlüssel `AAAA-Qn`, und eine Periodenwahl im Cockpit anbieten. Dabei die Periodengrenzen auf Europe/Berlin stellen (27 #3). | M, 6–10 h | n |
| G17 | hoch | `src/lib/dokument/objekt.js:1142`, `src/lib/sakra-mappe.js:494`, `src/modules/ln/postfach.js:434`, `ablage.js:572`, `planFolger.js:234-243` | Wird die neueste Fassung archiviert, gilt die Vorgängerfassung wieder als aktuell und steht wieder in Mappe und LN-Postfach, obwohl der Dialog sagt „verlässt die Mappe“. Ändert sich der Plan danach, führt der planFolger die archivierte Kette mit einem neuen Entwurf weiter. | 21 F1, F5 | Entscheiden, ob Archivieren die ganze Kette oder nur die Fassung aus dem Umlauf nimmt. Archivierte Ketten nicht automatisch nachführen. Den Dialog ehrlich formulieren. | M, 4–6 h | j |
| G18 | hoch | `src/modules/dateien/components/DokumentAnsicht.jsx:1151, :1164` | Ein Dokument im Zustand `abgelehnt` ist eine Sackgasse. Die Ansicht bietet „Als gesendet markieren“ an, was das Modell verbietet. „Neue Version anlegen“ fehlt, obwohl `versionAnlegen` es erlaubt. | 21 F2 | Knöpfe an `uebergangPruefen` binden. „Neue Version“ auch bei `abgelehnt` zeigen. | S, 1,5 h | n |
| G19 | hoch | `src/modules/audit/mappeQuellen.js:135, :220-223` | Das Glied „Leistungsnachweis“ der Audit-Mappe liest nur `state:ln`. Digitale, unterschriebene LN in `state:dokumente` zählen nicht. Postfach und LN-Ansicht haben denselben Fehler schon behoben. | 21 F3; 21 F9 / 24 #6 (Wochen seriell gelesen) | `abgeleiteteLnIndex(dokumente)` in `mappeQuellenLaden` mitlesen. Nur die Wochen im Zeitraum der Mappe lesen, und zwar parallel. | M, 3–5 h | n |
| G20 | hoch | `src/lib/audit/nichtkonformitaeten.js:552-559`; `20261027050000_w4_rls_schreiben_teilrechte.sql:613-631` | Die „zweite Meldung ergänzt den Fall“ schreibt `ergaenzungen` in einen fremden Eintrag. Keine Teilregel erlaubt das (PGlite). QM, Einsatzleitung, alle anderen Profile und Mitarbeiter bekommen einen Server-Refus, der roh angezeigt wird (24 #7). | 24 #1, #7 | Teilregel „nur anhängen“ für `ergaenzungen` unter `nichtkonformitaet_melden` und der MA-Regel. Dazu ein PGlite-Test. | S, 2–3 h | n |
| G21 | hoch | `src/modules/audit/components/AuditMappe.jsx:279, :520-523`, `DatencenterNachweisPaket.jsx:37` | Die Audit-Mappe übergibt Umfang und Lücken nicht an das Nachweis-Paket, obwohl der Schirm es sagt. Die Mappe selbst lässt sich weder exportieren noch drucken. Das Paket im Datencenter gibt es nur als JSON. | 24 #2; 22 #5 | Knopf „Nachweis-Paket aus dieser Mappe“ oder Mappe als PDF; PDF-Download auch im Datencenter. Bis dahin den Satz auf dem Schirm korrigieren. | M, 6–10 h | n |
| G22 | hoch | `src/modules/projekte/components/ProjekteBereich.jsx:753`, `nachtrag.js:225` | „Marge gesichert“ rechnet genehmigte Nachträge minus Verkaufswert. Bei jedem Projekt ohne genehmigten Nachtrag ist sie rot negativ. `projekt.erloes` hat kein Eingabefeld. | 25 #1 | Kosten einspeisen oder den Chip entfernen. Erlös = Budget + genehmigte Nachträge. | M, 4 h | n |
| G23 | hoch | `src/modules/projekte/logic.js:159`, `src/lib/ladeplan.js:29` | `projektIst` zählt jede geplante Schicht ohne Datumsgrenze, auch künftige und unbestätigte. Das fließt ins Kunden-PDF. Während des Nachladens ist das Ist ohne Hinweis zu klein. | 25 #2, #15 | Ist nur bis heute und nur durchgeführt rechnen, Plan-Vorschau getrennt zeigen. Hinweis „Plan wird noch geladen“. | M, 6 h | n |
| G24 | hoch | `src/modules/projekte/repository.js:597`, `logic.js:34` | Ein Nachtrag lässt sich weder ändern noch stornieren. Den Status `storniert`, den der Kommentar verspricht, gibt es nicht. | 25 #3 | Status `storniert` und Bearbeiten in „erfasst/Prüfung“, mit Verlauf. | M, 4 h | n |
| G25 | hoch | `src/modules/projekte/repository.js:423-447`; `20261016090000_bugs947_001_….sql:452` | Der PM darf ein Projekt löschen und löscht dabei alle Nachträge mit, auch genehmigte und abgerechnete (GF-Entscheide), ohne Papierkorb. Den Status „genehmigt“ kann er per KV direkt schreiben, denn die GF-Grenze gilt nur im Client. | 25 #4, #6 | Das Löschrecht des PM bleibt. Genehmigte und abgerechnete Nachträge werden beim Löschen nicht mitgelöscht, sondern archiviert, mit Rückfrage und Papierkorb. Statuswechsel per RPC mit dem bestehenden Recht `nachtrag_entscheiden` prüfen (der PM hat es heute nicht). | S–M, 2–6 h | j |
| G26 | hoch | `ProjekteBereich.jsx:506, :589` | Die Projektliste rechnet `projektIst` bei jedem Rendern ohne Memo, auch bei jedem Tastendruck. Lokal synthetisch: ≈ 0,7 s je Rendern, im schweren Fall ≈ 8 s. | 25 #5 | `useMemo`, `weekEinsaetze` einmal je Woche. | S, 2 h | n |
| G27 | hoch | `src/modules/todo/repository.js:131` | Fristerinnerungen werden nie verschickt. `aufgabeErinnerungenSenden` hat keinen Aufrufer, und `state:aufgabenerinnerung` existiert weder in Prod noch auf Staging. | 26 F1 | Im `KoordinationWaechter` täglich aufrufen (idempotent) oder per Server-Cron. | S, 2–3 h | n |
| G28 | hoch | `supabase/migrations/20261027030500_planbar_folgt_sperrregel.sql:187` | Der Trigger `mitarbeiter_planbar_setzen` legt Aufgaben in `public.todos` an. Diese Tabelle liest kein Schirm. Die Aufgaben werden nie geschlossen, und bei jedem Wechsel kommt eine neue hinzu. | 26 F2 | `insert` streichen (Glocke und `dokAblauf` decken den Fall ab) oder `on conflict` und Schließen bei `planbar_frei`. Tabelle als tot vermerken. | M, 3 h | n |
| G29 | hoch | `src/modules/diagnose/components/DiagnoseView.jsx:1292, :1280-1289, :652-670`, `src/data/backendFlag.js:156`, `supabase/functions/konfig/index.ts:162` | Der Lese-Umschalter verspricht „Zurück auf KV = sofortiger Rollback“. Das ist falsch, wenn `notifications:kv = aus` gilt: Dann sieht das Team einen veralteten Glocken-Stand. Ein fehlender Wert und `dual` erscheinen als „✓ KV“, obwohl die Planung dann `tables` liest. | 30 #1, #2, #11 | KV sperren, wenn `<domain>:kv = aus`. Den wirksamen Wert anzeigen. Vor „tables“ die Bereitschaftsprüfung automatisch laufen lassen. | S, 3–5 h | n |
| G30 | hoch | `src/AuthGate.jsx:830`, `src/modules/notifications/push.js:183, :212-213` | Die automatische Abmeldung nach 25 min ruft `pushAbmelden()` auf. Danach bekommt der Mitarbeiter dauerhaft keine Plan-Benachrichtigungen mehr, bis er sie von Hand einschaltet. Niemand sagt es ihm. | 31 #1 | Bei `grund:"inaktiv"` kein `pushAbmelden`, oder nach dem Login neu abonnieren. Hinweis nach der Auto-Abmeldung. | S, 2 h | n |
| G31 | hoch | `src/components/SitzungsWache.jsx:49` | Die 25-min-Regel greift nach einem Kaltstart, nach Neuladen oder nach einem Deploy-Reload nicht, denn der Zeitpunkt lebt nur im Speicher. Auf einem geteilten Gerät bleibt die Sitzung des Vorgängers voll offen. | 31 #2 | Letzte Aktivität (Zeitstempel und Konto-ID) in `localStorage`. Ist sie älter als 25 min, sofort `signOut`. | S, 2–3 h | n |
| G32 | hoch | `src/AuthGate.jsx:412-420, :438-446`, `src/lib/storage.js:2639` | Nach einem erlittenen Abgang (Ablauf, Widerruf, 401) bleibt der `spiegel:*` liegen. Konto B liest dann offline den Wert von A (Sonde grün). Bei Schlüsseln, die die RLS je Konto zuschneidet, sieht ein MA so die Fassung einer Disposition. | 31 #3 | In beiden Zweigen `spiegelVergessen(); kontoWerteVergessen();`. Den Spiegel mit seinem Konto markieren. | S, 2 h | n |
| G33 | hoch | `src/supabase.js:608`, `vite.config.js:70` | `import("./lib/rechte.js")` im Einstieg zieht den ganzen `geteilt`-Chunk (1 138 KiB gz) vor die Maske. Die Rechte-Lesung wartet darauf (MA/390: Token 1,6 s → Rechte 2,66 s). | 34 #1, #6; 33 #7; 32 #6, #7 | `rechte.js`/`rechteKatalog.js` in den Start-Chunk (+≈ 6 KB gz). Doppelte Lesungen von `profiles` und `read_from` zusammenlegen, `app:demoglobal` ins KV-Bündel. Relevé beim Boot statt erster Filet-Tick „alles“. | S, 2–4 h | n |
| G34 | hoch | `src/legacy/App.jsx` (357 statische Modul-Importe), `vite.config.js:68-70` | Die statische App-Hülle wiegt ≈ 1,4 MB gz für jede Rolle. `geteilt` mischt Boot-Code mit 116 Modulen (≈ 200 KB gz), die nur faule Schirme brauchen. Jeder Deploy ändert die Hashes von `index`, `App` und `geteilt` (≈ 1,8 MB gz neu je Person). Gemessen (32): Warm bei 390 px liegen 14 von 15 Dispo-Rollen über 3 s (Median 3,1–3,6 s), obwohl nur ≈ 76 KB übers Netz gehen. Script-Zeit 0,85–1,46 s, Long Tasks 0,8–1,8 s. Kalt nimmt der Desktop den Anmelde-Klick erst nach 2,3–2,6 s an, die Maske steht nach ≈ 1,15 s. Kalt bei 390 px laufen 5 Dispo-Rollen einzeln über 5 s. | 34 #2, #3, #4, #7; 40 #8; 32 #3, #4, #5 | `geteilt-spaet` (≈ 200 KB), 15 Schirme faul (≈ 118 KB), LN-Postfachlage (≈ 50 KB), Demo-Module (≈ 8 KB), `vendor-start` und eigener `styles`-Chunk (warm ≈ 140–280 KB). Die SW-Grenze `MAX_ASSETS = 120` mitziehen. Vorher einen CPU-Trace unter ×4, danach mit 3+ Läufen und Brotli nachmessen (32). | L, 16–24 h | n |
| G35 | hoch | `src/data/repositories/planung.js:520-524, :890-899, :1292-1304` | Unter `read_from.planung = tables` (Team-Standard) wirft `plan_woche_lesen` bei einem Netzfehler. Ein MA, der die App ohne Netz neu startet, sieht keine Woche, obwohl die KV-Kopie auf dem Gerät liegt, und kann nichts bestätigen. Die Bank `urgence-1410` ③ legt dieses Werfen fest. | 35 #1 | Beim **Lesen** Netz- und Fristfehler wie 42501 behandeln: KV-Spiegel mit „Stand vom …“ zeigen. Schreiben bleibt streng. Bank ③ anpassen. | S–M, 3–4 h | n |
| G36 | hoch | `src/data/repositories/planung.js:1360-1373`, `src/lib/storage.js:1473, :1278, :2354` | Der Plan-Rejeu hat drei Lücken. Er meldet `planGeschriebenMelden` nicht, also entsteht keine neue Dokumentfassung. Der Eintrag verlässt die Schlange **vor** dem Tabellen-Schreiben, und ein Fehler landet nur in `console.warn`. Bei `h.durch` gibt es gar keinen Tabellen-Rejeu. Die Woche steht dann nur im KV. | 35 #2, #3, #4, #5 | Signal nach `tabellenSchreiben`. Den Eintrag erst danach entfernen oder den Fehler als Banner zeigen. `rejeuMelden` auch bei `h.durch`. Fingerabdrücke aus der Erfassungszeit mitgeben. | M, 4–6 h | n |
| G37 | hoch | `src/legacy/App.jsx:930-935` → `src/lib/ui-schrift.js:130`, `src/styles/tokens.js:42` gegen `src/styles.js:4585-4589` | Die Telefon-Schriftstufe ist wirkungslos, weil `applyUi` die Schriftvariablen inline setzt. Gemessen bei 390 px: MA-Reiter 9 px. 49–65 % der Textknoten liegen unter 12 px (MA-Chat, MA-Profil, TL-Bestätigungen, TL-Durchführung). Das Tablet bekommt größere Schrift als das Telefon. | 36 #1 | Die Telefonstufe in `fsVariablen` einrechnen (`matchMedia`). Bank: Anteil Text < 12 px je Ansicht bei 390 px. | S, 2–3 h | n |
| G38 | hoch | `supabase/functions/admin-accounts/index.ts:234-328`; `20261027040100_app_state_eigen.sql:70` | `invite` prüft nicht, ob eine Fiche schon ein Konto hat. Ein zweites Konto auf dieselbe Fiche liest deren Lohn-PDFs und Eigen-Teile. Aus dem Code hergeleitet, nicht live gemessen. | 38 #2, #13 | Entscheiden, ob eine Fiche mehrere Konten tragen darf. Wenn nein: Serverprüfung und Eindeutigkeit auf `profiles.mitarbeiter_id`. `drole = null` bei MA-Konten. | S, 2–3 h | j |
| G39 | hoch | `supabase/migrations/20261029180700_r35_ma_fahrgemeinschaft_nachzug.sql:157` (`app_state_lesbar … else true`) | Der MA liest ganz (PGlite gemessen): `state:dispomsgs`, `state:notifv2`, `state:koordination`, `state:statistik`, `state:dokumente`, `file:dokp-*` (nicht-medizinische Personalakte) und weitere. Das ist teilweise als W4-Phase 2 bekannt. | 38 #3 | Reihenfolge der Phase 2 entscheiden, zuerst `state:dispomsgs`, `state:notifv2` und `file:dokp-*`. Kein Recht wird entzogen, das eine MA-Funktion braucht. | L, 16 h | j |
| G40 | hoch | `supabase/migrations/20260902190000_q23_lohn_lesen_einsatzleitung.sql:43` | Das Einsatzleiter-Profil liest mit `lohn.select` neun Lohn- und Büroschlüssel ganz, darunter `lohnfreigabe`, `azkkorrektur` und `lohnkosten`. Die €-Maske wirkt nur im Client; dass die EL Euro sieht, ist gewollt (Q23). | 38 #4 | Bewusst so durch Inhaber-Entscheid Q23 (02.09; Kopf der Migration: Der Suivi zeigt Euro, „c'est le sens de sa décision“). Keine Verengung vorschlagen. Offen ist nur die Kenntnisnahme, dass der Umfang neun Schlüssel ganz umfasst (auch `lohnfreigabe`, `azkkorrektur`), und ein Hinweis im Schirm. | M, 6 h | j |
| G41 | hoch | `supabase/migrations/20261029140000_r33_lohnkosten_ablage_recht.sql:100`; Absicht in `20261027110000_w4_schreibmatrix_luecken.sql:24-28` | Ein Schlüssel ohne Zeile in der Schreibmatrix ist für jedes Profil schreibbar, das ihn lesen kann. QM, Statistik, Lohn, Verwaltung, PM, Unterkunft und Fahrgemeinschaft schreiben so `plan:week:*` ohne `plan.write`. Alle Dispo-Profile schreiben die Audit-Journale `state:admin_reset_audit` und `state:kaskade_journal`. Der Server prüft für `state:koordination` nur `schreiben.koordination` (26 F9). | 38 #5; 26 F9 | Entscheiden: Zeilen für `plan:week:*` (`plan.write`) und für die Journale (nur anhängen), oder den Standard „erlaubt“ für 3.x bewusst belassen. Die Wirkung auf den Plan hängt an `read_from` (G4). | M, 4 h | j |
| G42 | hoch | `supabase/migrations/20260925090100_push_kette_die_uhr.sql:37` | Es gibt keinen regelmäßigen Datenqualitäts-Lauf: Auf Staging laufen nur Push-Crons. `kv_spiegel_fehler` (21 Einträge in 7 T) meldet niemand. Die Paritätsprüfung rauscht (leer gegen `NULL`). `kv-spiegel.mjs` deckt 51 von 113 Domänen ab, mit Prod als Standardziel und ohne `read only`-Rahmen. | 39 #1, #5, #6, #9 | Täglicher Lauf, nur lesend, nur Zähler, mit Alarm (Abfragen in 39 §3). Parität je Feld mit `nullif(btrim())`. `kv-spiegel.mjs` mit `read only`-Rahmen und ohne Standardziel. | M, 6–8 h | j |
| G43 | hoch | `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:129-133`; `20260912140000_m1_….sql:369` | Die Personen-Identität hängt am Namen. `lohn_ma_uuid` löst über `lower(name)` auf und ignoriert `aktiv`: Auf Staging gibt es 25 Paare aus aktiver und ausgetretener Fiche. `wochen_bestaetigungen` ist eindeutig auf den Namensschlüssel, also teilen sich zwei aktive Namensgleiche eine Bestätigung. 44 Personen-Spalten haben keinen FK. | 39 #2, #4, #7, #8 | Tie-Break `aktiv desc, eintritt desc`. Den Namenszweig nur bei genau einem Treffer nutzen. Die Bestätigung zusätzlich an `mitarbeiter_id` binden. Beim Anlegen einer Fiche vor Namensgleichheit warnen. | M, 6–8 h | n |
| G44 | hoch | `supabase/migrations/20261027030500_planbar_folgt_sperrregel.sql:68, :94` | Die Sperrregel liest `mitarbeiter.funktionen`. Auf Staging ist die Spalte bei 117 von 136 Fichen leer, während der KV Funktionen trägt. Eine an Funktionen gebundene Dokument-Sperre greift für diese Personen nicht (Compliance). | 39 #3 | Zuerst auf Prod zählen. Dann `funktionen` in `getragene_felder` aufnehmen oder aus `ma_funktionen` lesen. | M, 4 h | n |
| G45 | hoch | `src/supabase.js:210-214, :233, :241, :288` | Die MA-Ladewelle ist zu lang. Kalt bei 390 px wird der MA nach 5262 ms (5075–5448) bedienbar, beide Läufe über 5 s, keine Verbesserung gegenüber r362. Warm sind es 3944 ms bei 36 Anfragen in 9–10 Wellen. Nach dem Menü laufen noch 3 Wellen (≈ 0,7–0,8 s). Eine davon entsteht nur, weil `state:material`/`fuhrpark`/`verwaltung` erst per leerem GET (RLS) und dann per `app_state_eigen_lesen` gelesen werden. | 32 #1, #2; 34 #5 | Für `mitarbeiter` die Eigen-Schlüssel direkt über `app_state_eigen_viele_lesen` lesen. `dokumente_ketten_lesen` und die Anschlag-Lesungen in die erste KV-Welle ziehen. Erwartet (nicht gemessen): kalt ≈ 4,4–4,6 s, warm ≈ 3,1 s. | M, 6–10 h | n |

**Zählung nach Deduplizierung:** 1 blockierend, 44 hoch (aus 52 Einzelbefunden B+H). 15 davon brauchen einen Inhaber-Entscheid.

## 4. Querschnitt-Themen

Hinweis zu den Perf-Zweigen (Stand `git ls-remote` am 30.10.):
- Auf `origin` liegen:
  - `perf/boot-ladewelle` @ `44e287076`. Inhalt laut Commit: Profil und `read_from` je einmal lesen (32 #6, 34 #6), Köpfe-Delta nach eigener Fiche (33 #5, Teil von G2/G3), Ablauf-Glocken mit Typfilter (29 #6).
  - `fix/glocke-senden-ausnahme` @ `62dec7379`: nur die benannte Bank-Ausnahme `glocken_waechter_senden` für die Start-Wächter.
- Noch **nicht** auf `origin`: `perf/d2-dokumente-tables`, `perf/bundle-geteilt` und `fix/qcm-luecken`. Ihre Zuordnung folgt dem Auftrag, ihr Inhalt ist nicht geprüft.
- **Nachtrag 30.10. ~12:00Z (Zweigstand):** `perf/boot-ladewelle` steht inzwischen auf `0d4b17514` und ist **ROT** (#43 6521578784, #36 6521588391); er fährt vorerst nicht. `perf/d2-dokumente-tables` (`833257424`), `perf/bundle-geteilt` (`0fef5bb15`) und `fix/qcm-luecken` (`6ad868bab`) liegen auf `origin`, jeweils mit zwei GRÜN. Der übrige Abschnitt beschreibt den Stand 09:19Z.
- Bei keinem Zweig ist geprüft, ob er die zugeordneten Befunde vollständig schließt.

### 4.1 Egress / D2
- **Hauptursache (70–80 %):** Echo der ganzen Zeile `state:dokumente` und der Menü-Köpfe in jedem sichtbaren Büro-Tab (G2, G3). Basis-Hochrechnung nach r363: ≈ 85 GB/Monat, im hohen Fall ≈ 190 GB/Monat. Mit den Rängen 1–3 umgesetzt: ≈ 20 GB/Monat (33). Die 343 GB passen eher zum Stand vor r358, das ist aber unbelegt (G4).
- **Weitere Posten:**
  - Datencenter mit 16 Quellen (G5);
  - Verlauf-Archiv mit 14,6–35 MB je Klick (G11);
  - Glocke ohne Ablaufregel: Volllesung bis ≈ 1,35 MB je Master-Lesung, die Ablauf-Prüfung liest das ganze Haus mit 1,28 MB (29 #4–#6, 33 #8);
  - Deploy-Reload mit ≈ 6,6 MB je Büro-Tab (33 #6);
  - „Meine Aufgaben“ lädt ≈ 290 kB fremde Daten (26 F3);
  - `getViele` ohne `neq`-Puffer (33 #9).
- **`dual` ist teurer als `kv`** (≈ 1,6 ×). Die dual-Phasen von `dokumente`, `verlauf` und `dateien*` kurz halten.
- **Hebel in den Köpfen:** `zuErgaenzen`, nicht `verlauf` (28 gegen 33).
- **D2 ist kein Boot-Hebel (32):** Keine Rolle liest `state:dokumente` vor „bedienbar“. Supabase-Volumen bis bedienbar: 75–77 KB (Dispo), 53–54 KB (MA). D2 wirkt auf Echo, Listen und Öffnen, nicht auf den Start. Ob die Listen-Leser die ganze Zeile direkt **nach** dem Boot ziehen, ist nicht gemessen (Nachlauf ausgefallen).
- **Zweige:**
  - `perf/d2-dokumente-tables` (noch nicht auf `origin`): G2, also Schalter, LN-Management und Zeiterfassung auf `listenLeser`.
  - `perf/boot-ladewelle` @ `44e287076`: Köpfe-Delta nach eigener Fiche (33 #5, Teil von G2/G3) und Ablauf-Glocken mit Typfilter (29 #6).
  - Ohne Zweig: Köpfe-Delta bei **fremder** Schreibung (G3, 33 #2), Glocken-Ablaufregel (29 #4, #5, 33 #8), Deploy-Reload (33 #6), `getViele` ohne Puffer (33 #9).

### 4.2 Boot / Bundle / Wellen
- **Ladegröße:** Jede Rolle lädt vor dem ersten Klick ≈ 2,0–2,1 MB gz, davon `geteilt` 1142 KB gz (≈ 56 %; 32, 34).
- **Zeiten auf `ad11ace5f` (32, lokal, kein Prod-Wert, 2 Läufe je Zelle):**
  - Desktop: alle 16 Rollen im Ziel, kalt 3,8–4,2 s, warm 1,8–1,9 s (MA warm 2,5 s).
  - 390 px kalt: Dispo-Mediane 3,9–4,9 s, aber 5 Rollen mit Einzelläufen über 5 s, also ohne Reserve. MA 5,26 s, über dem Ziel.
  - 390 px warm: 15 von 16 Rollen über 3 s (Dispo 3,1–3,6 s, nur `qm` mit 2,95 s darunter, MA 3,94 s).
  - Anfragen: Dispo 20–23 Supabase-Anfragen in 5–6 Wellen, MA 37 in 7–9 (kalt).
- **Ursache:** Bei 390 px vor allem CPU. Warm gehen nur ≈ 76 KB übers Netz, die Zeit steckt in Parse/Eval von `geteilt` und `App` (G34). Beim MA kommt die Wellenkette nach dem Menü hinzu (G45).
- **Wartekette:** `rechte.js` zieht `geteilt` vor die Maske (G33). Die App-Hülle ist statisch ≈ 1,4 MB gz (G34). Der MA bekommt 4 Lesungen extra (GET, dann Eigen-RPC; G45). Warm werden Logo, Favicon, `sw.js` und `index.html` per 304 revalidiert (32 #8, unkritisch).
- **Gesamtpotenzial B–F:** ≈ 16–18 % gz. Dazu nach jedem Deploy ≈ 140–280 KB weniger (warm).
- **Risiken:**
  - Ausführungsreihenfolge und TDZ;
  - SW-Grenze `MAX_ASSETS = 120` bei schon 106 Dateien;
  - Zeilenzitat-Bänke.
- **Diagnose-Chunk:** 4,2 MB roh mit öffentlichem Prüfstand-JSON (30 #9). Er betrifft nur master und qm.
- **Zweige:**
  - `perf/boot-ladewelle` @ `44e287076`: nur der Teil „Profil und `read_from` je einmal“ aus G33 (32 #6, 34 #6).
  - `perf/bundle-geteilt` (noch nicht auf `origin`): `rechte.js` in den Start-Chunk (G33, Kern), G34 (mit 32 #3–#5), 34 #3, #4, #7, 40 #8. Abstimmung nötig, weil `vite.config.js` betroffen ist.
  - Ohne Zweig: G45 (MA-Eigen-Lesung und Wellen nach dem Menü), 33 #7 (erster Filet-Tick „alles“), 32 #7 (`app:demoglobal` im Bündel).
- **Erwartung ohne Messung:** Halbiert sich die Wirkung von `geteilt`, liegt Dispo warm bei 390 px unter 3 s (32). Der Umbau der MA-Welle bringt den MA kalt auf ≈ 4,4–4,6 s.

### 4.3 Rechte gegen RLS (nur Entscheidungen, kein Entzug)
- **Server liefert mehr, als der Client zeigt:**
  - MA liest Dispo-Interna und `file:dokp-*` (G39);
  - EL liest Lohn ganz (G40; gewollt nach Inhaber-Entscheid Q23, nur Kenntnisnahme);
  - Schreibmatrix-Standard „erlaubt“ (G41);
  - Abteilungs-Postfächer im Chat für alle Dispo-Profile (38 #6);
  - `state:finanzen` für 8 Profile ohne Rentabilitätsrecht (38 #8).
- **Masken nur im Client:** `lohnMaske` (G10), Vertraulichkeitsschleier im Datencenter (G5), GF-Grenze für Nachträge (G25).
- **Rechte ohne Serverprüfung:** 36 von 44 Sonderrechten prüft der Server nie. Ein Entzug versteckt nur den Knopf (38 #9). Werksreset: Client `sonder.werksreset`, Server `config.write` (38 #7).
- **Glocke:** `glocke_senden` (G8) und Server-Dubletten (G9).
- **Zweige:**
  - `fix/glocke-senden-ausnahme` @ `62dec7379` enthält nur die benannte Bank-Ausnahme `glocken_waechter_senden` für die Start-Wächter (vgl. 29 #11). Sie behebt **weder** G8 noch G9.
  - `fix/qcm-luecken` adressiert `lohnMaske` (G10).
  - Alle anderen Punkte stehen unter Abschnitt 6.

### 4.4 Fehlertexte englisch oder roh
- **Rohe Fehler:** 489 Stellen reichen `.message` roh weiter (G7). Typisch sind `fn: TypeError: Failed to fetch`, unter iOS `Load failed`, PostgREST-RLS-Text, 25 französische `RAISE`-Texte und die französischen Gründe der Divergenzmarken (30 #8).
- **Falsche Meldungen:** auf „Neues Passwort“ (31 #6), beim deaktivierten Konto (31 #10) und bei einem abgelaufenen Einladungslink, für den es gar keine Meldung gibt (31 #7).
- **Rendern:** Die einzige Fehlergrenze zeigt den rohen JS-Text und ersetzt die ganze App (37 #5).
- **Sprache:** Das PM-Handbuch ist französisch und wird vom Assistenten zitiert (25 #8). Der Gate-Sweep zeigt französische Katalogtexte (34 #9).
- **Positiv:** 7 650 UI-Literale sind deutsch. Login, Glocke, Audit und Verlauf haben keine Fremdsprache.
- **Zweig:** keiner. G7 ist ein Querschnitt-Fix (`fehlerKlartext`) und sollte eigens vergeben werden.

### 4.5 Offline
- **In einer offenen Sitzung:** kein Verlust, keine Dubletten (CAS, ein Wert pro Schlüssel, Kontotrennung).
- **Lücken:**
  - Kaltstart ohne Netz → kein Wochenplan (G35);
  - Plan-Rejeu ohne Signal und „fire and forget“ (G36);
  - volle Platte: Die Schlange liegt dann nur im Speicher, das Banner sagt trotzdem „nichts geht verloren“ (35 #6);
  - Lazy-Chunks nicht vorab im SW (35 #8);
  - Mappe nur für heute (35 #9);
  - „Jüngster gewinnt“ nach Geräteuhr (35 #10).
- **Verlauf:** `verlaufNachholen` wird nie aufgerufen. Offline geschriebene Verlauf-Zeilen kommen nie an (31 #4).
- **Glocke:** Glocken nach Krank- oder Urlaubsmeldung werden bei schwachem Netz verschluckt (37 #4).
- **Zweig:** keiner.

### 4.6 Demo gegen Prod
- **Arbeitsmittel:** Keine Rolle verliert in Prod ein Arbeitsmittel. Alle 13 `*.demodata.js` und 20 `seedeDemo*` laufen über echte Türen mit Prod-Schirm (40).
- **Globale Demo:** Sie ist nicht dicht und schreibt echte Plantabellen und RPCs (G13).
- **Saat-Panel `?saat=1`:** Es schreibt `P-`-Testdaten in Prod (40 #3). Der Werksreset steht ohne Umgebungssperre oben in der Diagnose (30 #7).
- **Demo-Pfad:** Demo und Tutorial spielen nur den KV-Pfad, ohne RLS. Was das Tutorial zeigt, kann Prod verweigern (40 #4).
- **Bereiche nur mit Demo-Daten:** In Prod sind sie leer, aber bedienbar (Wirtschaft, Budget, Entscheidungscenter, Register-Saat im Datencenter; 22, 23).
- **Zweig:** keiner.

### 4.7 Datenqualität
- **Identität:** Personen hängen an Namen und Text-IDs, ohne FK (G43). `mitarbeiter.funktionen` ist bei 117 von 136 Fichen leer (G44).
- **Laufende Prüfung:** Es gibt keinen regelmäßigen Lauf (G42).
- **Waisen auf Staging:**
  - Bestätigungen ohne Fiche: 175 von 352;
  - Plan-Zellen: 16 mit `maId` ohne Fiche, 20 mit mehrdeutigem Namen;
  - `konversationen`: 6.
- **Spiegel aus:** Lohn- und Büro-Domänen haben dann leere Tabellen. Ein `read_from`-Wechsel ohne `anwenden` zeigt leere Listen (39 #9).
- **Prod-Daten:**
  - eine Planwoche mit Montag im Jahr 2056 (23);
  - Bereich Todos ungenutzt: 0 Aufgaben, 0 Ziele (26);
  - Rettungsketten mit doppelter Versionsnummer, deren Zustand unbekannt ist (21 F4, F6, F7).
- **Zweig:** keiner. Die Abfragen für den Lauf liegen fertig in 39 §3.

## 5. Fehlende Schirme (Top 15, priorisiert)

| Rang | Schirm / Funktion | Bereiche | Wer wartet |
|---|---|---|---|
| 1 | Fehlerzustand mit „Erneut laden“ statt leerer Liste (Listen, Datencenter, Aufgaben, Projekte) | 37, 22, 26, 25, 21 | alle |
| 2 | Wochenplan offline aus der Gerätekopie (MA) | 35 | Mitarbeiter |
| 3 | Quartalsbilanz und Periodenwahl im Zahlen-Cockpit | 27 | GF, Statistik |
| 4 | Lohnkosten einer Periode anfordern bzw. Ablage-Auslöser für die Lohnbuchhaltung | 23, 27 | Statistik, Lohn |
| 5 | Nachtrag bearbeiten/stornieren, Papierkorb für Projekte, Erlös-Feld am Projekt | 25 | PM, GF |
| 6 | „Neue Version“ für abgelehnte Dokumente | 21 | Disposition, LNB, TL |
| 7 | Hinweis nach Auto-Abmeldung, Push wieder einschalten, Meldung bei abgelaufenem Einladungslink | 31 | Mitarbeiter, Eingeladene |
| 8 | Plan-Rejeu-Status und „Woche wartet auf Netz“ für Planer | 35 | Disposition |
| 9 | Liste „Bereit zum Schließen“, Nachfassen auf Abweichungen, Eintrag „neue Abweichung zu bewerten“ | 24 | QM, GF, TL |
| 10 | Nachweis-Paket aus der Audit-Mappe bzw. Mappe als PDF; Paket-PDF im Datencenter | 24, 22 | QM |
| 11 | Archivliste der Ausgangsdokumente (Grund, wer, wann, Sprung in die Kette) | 21, 22 | GF, LNB |
| 12 | Fristerinnerung für Aufgaben (Glocke bei „heute fällig / überfällig“) | 26 | alle Leitungsrollen |
| 13 | Datenqualitäts-Übersicht mit `kv_spiegel_fehler` und Klärliste „Person nicht zuordenbar“ | 39 | Admin, GF |
| 14 | Egress- und Verbrauchsanzeige sowie wirksamer `read_from` je Domäne (Diagnose/Datencenter) | 33, 30 | Inhaber, Admin |
| 15 | Rechte-Editor mit Kennzeichnung „nur Bildschirm / Server prüft“ und Schirm für Lese- und Schreibmatrix | 38 | Inhaber, Admin |

**Weitere, nicht in den Top 15:**
- Datencenter: Listen-Export (CSV), ZIP-Download, Filter nach Zeitraum und Stand, Sammelaktionen (22).
- Glocke: Liste „kritisch, nicht quittiert“, Archiv und Ablauf (29).
- Divergenzmarke aufheben, Backfill-Trockenlauf (30).
- Datenänderungen der Tabellen (`event_log`) und Geschichte einer Zeile (28).
- TL-Tagesschirme in der Fußleiste, Leseansicht des Wochenplans für Leserollen am Telefon (36).
- „Gerät für den nächsten Nutzer freigeben“ (31).
- „Archivierung vorschlagen“ für TL, LNB und QM (21).
- Ist-Kosten je Projekt (25).
- Einsatzleitung: Aufgabe zuweisen (26, Entscheid 14).

## 6. Entscheidungen für den Inhaber

1. **Erlös in Prod (G1):** Wer importiert den Rechnungsausgang, und ab wann? — a) Lohn/Büro monatlich · b) GF selbst · c) erst nach dem Finanzen-Umbau.
2. **D2 umlegen (G2):** Wann geht `kvs:dokumente` auf `tables`? — a) sofort, mit kurzer dual-Phase · b) dual überspringen · c) erst nach dem Köpfe-Delta.
3. **Prod lesen (G4, G42):** Darf der Deploy-Agent Prod täglich nur lesend abfragen (`read_from`, Usage, DQ-Zähler)? — a) ja, täglich · b) nur einmalig jetzt · c) nein.
4. **`glocke_senden` (G8):** Wie streng wird die Adressierung? — a) MA nur an `dispo` und sich selbst, `on conflict` nur gleicher Absender · b) nur Absenderprüfung · c) belassen.
5. **Server-Schichtglocke (G9):** Wer ist die Quelle der Schicht- und Bestätigungsglocken? — a) nur die App, Trigger-Teil abschalten · b) nur der Server · c) beide, mit Dublettensperre.
6. **Lohn im Verlauf (G10):** Werden Stundensätze je Person im Verlauf serverseitig maskiert wie heute schon im Client? Maßstab bleibt `sonder.verdienst_je_person`, wie bei der bestehenden Client-Maske; das ist kein Entzug, sondern schließt eine Lücke der bestehenden Maske (`GEHALT_AKTIONEN` erfasst `lohn_kondition_*` nicht). — a) ja, auch serverseitig · b) nur im Client · c) nein.
7. **Globale Demo (G13):** Wie geht es mit ihr weiter? — a) Backends unter Demo auf `kv` zwingen · b) Einschalten sperren, solange ein Bereich `tables` liest · c) in Prod abschaffen.
8. **Werksreset und Saat-Panel in Prod (30 #7, 38 #7, 40 #3):** Wie werden sie gesichert? — a) Umgebungssperre (zusätzliche Bestätigung in Prod) und Text „Betriebsdaten“; der Knopf folgt dem Serverrecht `config.write`, sodass die GF ihn ebenfalls sieht · b) nur Text und Position ändern · c) belassen.
9. **Archivieren (G17):** Was nimmt Archivieren aus dem Umlauf, und führt der planFolger weiter nach? — a) die ganze Kette, ohne Nachführen · b) nur die Fassung, ohne Nachführen · c) nur die Fassung, mit Nachführen (heute).
10. **Lohnkosten-Ablage (G14):** Wie entsteht sie? Das Recht der Rolle `lohn` bleibt in jedem Fall. — a) automatisch für alle Perioden beim Lohn-Monat · b) beim Öffnen durch GF/Admin für alle Perioden · c) eigener Ablage-Schirm für die Rolle `lohn`.
11. **Teamleiter und Rentabilität (23 #5):** Was gilt für den Teamleiter? Die Ansicht `rentab` bleibt in jedem Fall. — a) `personalkosten.select` ergänzen · b) Lohnsummen je Baustelle über ein neues, engeres Recht anbieten · c) „Lohn ?“ im Schirm erklären.
12. **Lohn je Baustelle bei einer Person (23):** Wie wird mit möglicher Wiedererkennung umgegangen? Die Sicht der Rollen bleibt. — a) Hinweis „kleine Gruppe, Rückschluss auf eine Person möglich“ im Schirm · b) nichts tun.
13. **Projekt löschen und Nachtrag-Status (G25):** Wie wird das Löschen abgesichert? Das Löschrecht des PM bleibt. — a) genehmigte und abgerechnete Nachträge archivieren statt löschen, Statuswechsel per RPC mit `nachtrag_entscheiden` · b) nur Rückfrage und Papierkorb · c) belassen.
14. **Einsatzleitung und Aufgaben (26 F6):** Darf die EL direkt zuweisen und Ziele setzen? — a) beides · b) nur zuweisen · c) nein (heute).
15. **Mehrere Konten auf einer Fiche (G38):** Ist das erlaubt? — a) nein, Serverprüfung und Eindeutigkeit · b) ja, mit Warnung · c) belassen.
16. **MA-Lesematrix Phase 2 (G39):** In welcher Reihenfolge? — a) zuerst `dispomsgs`, `notifv2`, `file:dokp-*` · b) alles auf einmal · c) später.
17. **Einsatzleitung und Lohnschlüssel (G40):** Die EL liest Lohn mit `lohn.select`; das hat der Inhaber am 02.09. entschieden (Q23). Keine Option verengt dieses Recht. — a) bleibt wie entschieden, nur dokumentieren · b) zusätzlich Hinweis im Schirm, dass die EL Euro sieht.
18. **Schreibmatrix-Lücken (G41):** Werden sie geschlossen? — a) `plan:week:*` an `plan.write`, Journale nur anhängen · b) nur die Journale · c) Standard „erlaubt“ für 3.x belassen.
19. **Chat-Abteilungspostfächer (38 #6):** Werden sie serverseitig nach `chatAbteilungenFuer` getrennt? — a) ja · b) nein.
20. **`state:finanzen` (38 #8):** Wird es nur mit `rentabilitaet.select` lesbar? — a) ja · b) nein.
21. **Sonderrechte ohne Serverprüfung (38 #9):** Was passiert damit? — a) Kennzeichnung „nur Bildschirm“ im Editor plus Serverprüfung für Anträge und Woche abrechnen · b) nur die Kennzeichnung · c) belassen.
22. **Wochenbilanz-Block 04 für Statistik und Fuhrpark (38 #11):** Was gilt? Der Block bleibt. — a) Leserecht für die Kraftstoff-€ ergänzen · b) Hinweis „keine Berechtigung“ statt leerem Block.
23. **Glocken-Ablauf (29 #4):** Was geschieht mit alten Glocken? — a) Info-Glocken nach 30 T archivieren, kritische nach 7 T eskalieren · b) nur archivieren · c) belassen.
24. **QM-Arbeitsliste vor A10 (24 #5):** Der Entscheid A10 (QM-Glocke) ist offen und wird hier nicht vorweggenommen. Soll QM vorher eine eigene Regel `nk_bewertung_offen` bekommen, damit neue Abweichungen nicht allein an der Glocke hängen? — a) ja · b) nein.
25. **Deploy-Reload (33 #6, Wortlaut 371):** Wie oft wird nach einem Deploy neu geladen? — a) nur im Leerlauf · b) höchstens 1× je Stunde gebündelt · c) sofort (heute).

**25 Entscheidungen.** Keine Option entzieht ein Recht. Alle 25 sind darauf geprüft.
- 16 und 18–21 betreffen nur, was der Server heute **ohne** ein vergebenes Recht liefert oder erlaubt. Jedes Profil behält alle Rechte aus `role_permissions`.
- 17 betrifft ein vergebenes Recht (`lohn.select` der EL, Inhaber-Entscheid Q23) und bietet deshalb nur Dokumentieren bzw. einen Hinweis an, keine Verengung.
- 8, 10, 11, 13 und 22 nennen ausdrücklich, dass das bestehende Recht bzw. die Ansicht bleibt.
- Option „ergänzen“ heißt immer, ein Recht hinzuzufügen.

### 6a. Technische Aufgaben (ohne Inhaber-Wahl)

1. **Kleine Server-Prüfungen nachziehen (38 #10, #12, #14, #15).** Kein Recht wird dabei entzogen, jedes Konto mit dem Recht behält den Zugang.
   - `tankbeleg_doppel_sha`: `revoke execute` für `public`, `anon` und `authenticated`. Der Trigger ruft sie als Eigentümer.
   - KI-Assistent: `ansicht.assistent` auch am Server prüfen.
   - `notify`: `drole` gegen `ALLOWED` prüfen statt den Filter als String zu bauen.
   - `using (true)`-Policies (`role_permissions`, `rechte_katalog` u. a.) dokumentieren.

## 7. Nicht geprüft / offen

- **Boot-Zeiten (32):**
  - Nur 2 gezählte Läufe je Zelle, auf einer geteilten Maschine.
  - Die Warm-Bank hat keinen Lastwächter. Ein erster Warm-Block brach durch einen OOM-Kill ab, seine Werte für `material` und `lnb` sind verworfen.
  - Kalt mit gzip statt Brotli. Kein echtes Telefon, kein DNS/TLS, erfundene Welt.
  - Nicht gemessen: Nachladen nach „bedienbar“ (D2-Nachlauf, Lock) und die Antwortzeit des ersten Klicks in der App.
  - Die anderen Bereiche haben keinen Browser-Zeitlauf gemacht. Die Wellenzahlen in 34 stammen von `a87aea4a3`.
- **Prod-Schalter:** `read_from` je Domäne, `*:kv`, `archive_auf_abruf`, `teil_scharf`, `scharf` der Lesematrix, `app:demoglobal`, `ma_schlank`, `outbox_idb` und `schreib_quittung` sind nicht gelesen. Bedingt gelten deshalb G13, G29, G41 und 27 #5.
- **Verweigerte Prod-Lesungen:** In den Sitzungen 27, 29, 30 und 33 wurde die Prod-Lesung verweigert (Sicherheitsfilter oder anon `42501`). Sie wurde nicht umgangen. 21, 22, 24, 25, 28, 31, 34, 35, 36, 37, 38, 39 und 40 lasen Prod nicht. Nur 23, 26 und 30 (Edge-Function-Metadaten) lasen Prod punktuell.
- **Prod-Egress:** Es gibt keine Tageszahl seit r358. Die Hochrechnung in 33 beruht auf Annahmen (12 Büro-Konten, 187 Schreibungen/Tag ± 30 %). Storage-Downloads sind nicht modelliert.
- **Prod-Volumen:**
  - Glocken je Konto, Server-Schichtglocken, Verlauf je Tag (Staging: bis 7 155 Einträge an einem Tag), No-op-Trigger-Updates (Staging 56 %; 28 #4);
  - Waisen und Namensgleiche (39);
  - Rettungsketten (21);
  - Zahl der Wochen in `plan:index` (24 #6).
- **Supabase-Auth in Prod:** Passwort-Mindestlänge, `secure_password_change`, Token-Lebensdauer und Redirect-Allowlist (31, 38).
- **Nicht live gespielt:**
  - G38 (zweites Konto) und Befund 38 #1 nur in PGlite;
  - Globale Demo im Plan (G13);
  - echte Tastatur und Unterschriftsfläche am Telefon (36);
  - Offline-Kaltstart im Browser (35);
  - Push-Zustellung (29).
- **Staging-Daten** enthalten Prüf-Bots und VT2609-Spuren. Die Größenordnungen gelten, die Prod-Werte können abweichen.
- **Perf-Zweige:**
  - `perf/boot-ladewelle` (`44e287076`) und `fix/glocke-senden-ausnahme` (`62dec7379`) liegen auf `origin`. Nur ihre Commit-Beschreibung ist gelesen, keine Bank lief.
  - `perf/d2-dokumente-tables`, `perf/bundle-geteilt` und `fix/qcm-luecken` lagen am 30.10. um 09:19Z nicht auf `origin`; inzwischen liegen sie dort (Nachtrag in Abschnitt 4).
  - Ob ein Zweig die zugeordneten Befunde wirklich schließt, ist nicht geprüft.
