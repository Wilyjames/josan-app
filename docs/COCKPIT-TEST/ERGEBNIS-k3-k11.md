# Cockpit-Test · Kapitel 11 — Kommunikation, Aufgaben und Assistent

Agent K3-COCKPIT-11 · Auftrag #20 6524717732 · Quelle `docs/cockpit-test` @ `d199b2bca`
(`beschreibung.txt`, S. 11; Quellen Q2, Q9, Q16) · Testzweig `test/cockpit-k3-k11`, Basis r363 `ad11ace5f`.

- **Bank:** `src/__tests__/cockpit-k11/k11-kommunikation.test.js`, ein `it` je Punkt.
- **Schirm:** Staging `josan-app-staging…` (Paket `index-Br921Cer.js`), Playwright/Chromium, 390 px und 1440 px.
  - Testkonten der Kampagne: `p-rolle-*`, `p-vt2609-m01`.
  - Testeinträge tragen den Präfix „TEST-COCKPIT“. Gelöscht oder überschrieben wurde nichts.
  - Bildschirmfotos liegen nur lokal. Staging trägt prod-nahe Vornamen, deshalb wird kein Foto veröffentlicht.

Legende: **GRÜN** · **ROT** (Befund Datei:Zeile) · **FRAGE** (an den Koordinator).

## Prüfkatalog

| Punkt | Rolle | Bildschirm | Handlung | Erwartet | Bank | Schirm | Ergebnis | Befund | Fix-Zweig | Lücke |
|---|---|---|---|---|---|---|---|---|---|---|
| K11.1 | Mitarbeiter (m01) | MA-App › Chat | Chat öffnen | Ein Faden je Schicht bzw. Baustelle, nur das eingeplante Team | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: grün: Baustellen-Fäden mit „Nur du auf dieser Baustelle“, aktiv/archiviert |  |  |
| K11.2 | MA → Lohn, Gegenprobe Kraftstoff | MA › Chat › „An eine Abteilung schreiben“; Büro › Mitteilungen › Posteingang | MA schreibt „TEST-COCKPIT K11.2 …“ an die Lohnbuchhaltung | Lohn sieht und kann antworten, Kraftstoff sieht nichts, Glocke nur beim Büro | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: grün: Lohn 1, Kraftstoff 0. Die Abteilungskarten erscheinen erst nach 5–6 s |  |  |
| K11.3 | Chefin | Mitteilungen › Schwarzes Brett | Aushang „TEST-COCKPIT K11 Aushang an Disposition“, Zielgruppe „Disposition (alle Profile)“ | Nur die Zielgruppe sieht ihn | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: grün: MA m01 sieht ihn nicht (390/desk), Lohn sieht ihn |  |  |
| K11.4 | Lohn | Mitteilungen › Schwarzes Brett; Glocke | „gelesen & verstanden ✓“ | Bestätigung je Person; offen, bis bestätigt; nach Inhaltsänderung wieder offen | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: grün: Karte springt auf „GELESEN ✓“; Glocke „Neuer Aushang am Schwarzen Brett“ an `dispo:*` |  |  |
| K11.5 | Chefin → alle Rollen | Glocke (Tabelle `notifications`) | wie K11.3 | Glocke nur an `dispo:<drole>`, kein `ma:` | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: grün: Empfänger alle `dispo:*` |  |  |
| K11.6 | Mitarbeiter | MA › Glocke | Glocke öffnen | Neue/geänderte Schicht erscheint mit Ziel im Plan | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: grün: „34× Neue Schicht am 24.09.2026“ unter ZU ERLEDIGEN |  |  |
| K11.7 | Mitarbeiter | MA › Glocke | Schicht-Glocke | „Bestätigen/Ablehnen“ angeboten, bleibt offen bis entschieden | GRÜN | ROT | ROT | Befund 2: Schirm m01 (390/desk) „Neue Schicht am 24.09.2026 … ✓ Bestätigen ✕ Ablehnen“ auf vergangener Schicht. Server-Trigger `20260717100002_p2_notification_triggers.sql:117` schreibt `schicht_zuweisung` ohne `ziel` (m01: 21 Stück, alle 29.10. 22:10, neben 20 Client-Glocken mit ziel). `App.jsx:19848` quittiert dann nur die Glocke, keine echte Bestätigung; `logic.js:340` kann nicht entschärfen | — (Entscheid Leitstand-3: Variante c, Inhaber-Entscheid K4-E05; Beleg-Zweig `fix/cockpit-k11-schichtglocke` @ `1db3e476b`, nicht im Train) | 29-1, 29-3, 29-9 (K4-E05) |
| K11.8 | Mitarbeiter (nach „Erinnern“ durch Kraftstoff) | MA › Glocke › „Tankbeleg fehlt — bitte einreichen“ | Haupt-Knopf drücken | Führt zu Anträge › Kraftstoff (Beleg hochladen) | ROT | offen | ROT | Befund 1: `notifications/logic.js:292/376` (Register der Disposition für `ma:`-Avis); Bank rot auf `ad11ace5f`. Schirm: `tankbeleg_mahnung` führt richtig zu Anträge › Kraftstoff. `tankbeleg_fehlt` gibt es auf Staging noch nicht (0 von 2309) | `fix/cockpit-k11-belegziel` @ `d387eac48` (K3-Urteile GRÜN: PRÜFER-E 6526030681, PRÜFER-W1H 6527159806, Ausnahme 2×K3; wartet auf Train und Staging, dann Schirm-Nachspiel) | verwandt 10-M4 |
| K11.9 | Mitarbeiter | MA › Glocke | Rückgabe fällig | Glocke an den Träger, Ziel Material | GRÜN | GRÜN | GRÜN | Schirm m01 (390/desk): „Material-Rückgabe fällig · VT2609 Absperrmaterial · 1 · … bitte ins Lager zurückbringen · Öffnen“ |  |  |
| K11.10 | Mitarbeiter, Lohn | Glocke | Glocke öffnen | „Als Nächstes“ und ZU ERLEDIGEN nach Priorität (kritisch vor wichtig), Infos getrennt | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: grün: „Tankbeleg seit zwei Wochen offen · kritisch“ oben |  |  |
| K11.11 | Mitarbeiter | MA › Glocke › „Öffnen“ | Klick | Landet im Vorgang, nicht auf der Startseite | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: grün: „Tankbeleg seit zwei Wochen offen“ → „Zurück zu den Anträgen · Meine Anfragen · Kraftstoff-Konto“ |  |  |
| K11.12 | Lohn | SMART › Lage › KOMPASS | ansehen | Auffälligkeiten (Tankbeleg fehlt, Anfrage offen, Schicht unbestätigt) mit Verantwortlich/Frist/Abschluss | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: grün: KOMPASS 3 Karten, „Öffnen/Vertagen“ |  |  |
| K11.13 | Büro | Meine Aufgaben › Vorschläge | „＋ Übernehmen“ | Erst die Übernahme macht daraus eine Aufgabe, mit Termin am Ereignis | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: grün (Kraftstoff): „SYSTEM-VORSCHLÄGE (11)“, je „＋ Übernehmen“ und „📅 bis 08.10.26 · ÜBERFÄLLIG“ (Termin am Ereignis). Auf Staging nicht übernommen, weil der Titel keinen Präfix trägt |  |  |
| K11.14 | Teamleiter | Koordination › Überwachung | ansehen | Zugewiesene Aufgaben mit offen/überfällig/Organisation offen | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: grün (390/desk): „ÜBERWACHUNG — ZUGEWIESENE AUFGABEN (34)“ mit Status, „ÜBERFÄLLIG“, „Organisation noch nicht vorgeschlagen / akzeptieren“ |  |  |
| K11.15 | alle | Assistent | Satz, den der lokale Motor nicht kennt | Erkennung lokal; Schirm sagt „ohne externes Sprachmodell“ | GRÜN | FRAGE | FRAGE | FRAGE 1: `AssistentFrage.jsx:821` gegen `modules/assistent/ki.js`; Bank grün (lib/assistent ohne Netz); Schirm: Einsatzleiter, „Erzähl mir bitte einen Witz über Gleisbau“: Aufruf `/functions/v1/assistent-ki`, Antwort „Quelle: KI“, darunter derselbe Satz „…ohne externes Sprachmodell“ |  |  |
| K11.16 | Einsatzleiter | Josan-Assistent | „Wo finde ich die Tankbelege?“ | Verstehen und Finden: Hinweis bzw. Weg zum Schirmbild | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: grün: „Öffnen und zeigen · Das passiert nach deinem Ja: Den Schirm öffnen, der das zeigt“ |  |  |
| K11.17 | Einsatzleiter | Josan-Assistent | „Plane … am … auf …“ | Vorschau; ohne ausdrückliches Ja wird nichts geschrieben | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: grün: „Im Plan schreiben · nach deinem Ja: Die Person in die freie Zeile der Schicht schreiben · Ja, ausführen · Nein“ (auf Staging kein Ja gedrückt) |  |  |
| K11.18 | Einsatzleiter | Josan-Assistent | Planungsauftrag ohne Voraussetzung | Ablehnung mit Grund (Qualifikation, doppelt) | GRÜN | GRÜN | GRÜN | Schirm Lohn (ohne Schreibrecht Plan) und Einsatzleiter: „Plane … auf TEST-COCKPIT Nirgendwo“ → Ja → „Nicht vollständig ausgeführt … nicht durchgeführt“, keine Konsolenfehler, nichts geschrieben. Nebenbefund: Die Vorschau mit „Ja, ausführen“ wird auch einem Profil ohne Planrecht angeboten; abgelehnt wird erst beim Ja |  |  |
| K11.19 | Einsatzleiter | Josan-Assistent | Auftrag ohne Schicht bzw. ohne freie Zeile | „neuer Kasten wird nicht angelegt“ / „neue Zeilen legt Josan nicht an“ | GRÜN | GRÜN | GRÜN | Schirm Einsatzleiter: „Plane … auf TEST-COCKPIT Nirgendwo“ → Ja → „Nicht vollständig ausgeführt … nicht durchgeführt“, nichts geschrieben (Verlauf ohne `schicht_zugewiesen` von Josan). Nebenbefund: der Grund lautet „Es fehlt der Name des Kastens“ statt „keine Schicht“ |  |  |
| K11.20 | Mitarbeiter | Heute › „Frage an Josan“ 🎤 | Diktat | Nur mit Browser-API und Mikrofonfreigabe; verweigertes Mikrofon wird benannt | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: grün: 🎤 „Frage einsprechen“ sichtbar |  |  |

## Befunde

**Befund 1 · K11.8 · ROT**
- **Was passiert:** Die Kraftstoff-Erinnerung an den Mitarbeiter führt auf das Büro-Schirmbild.
- **Quelle:** `kraftstoffRepository.erinnern` sendet an `ma:<id>` den Typ `tankbeleg_fehlt` mit `ziel {tab:"antr"}` (`src/modules/kraftstoff/repository.js:2305`).
- **Ursache:** `aktionenFuer` nimmt dafür den Registereintrag der Disposition (`src/modules/notifications/logic.js:292`). Der Haupt-Knopf heißt dann „Mitarbeiter erinnern“, und sein Ziel `{view:"fuel"}` ersetzt das Ziel der Nachricht (`NotificationBell.jsx:152`).
- **Folge:** Ein Mitarbeiter ohne Büro-Ansicht landet nicht beim Beleg. Das widerspricht „Eine Nachricht soll in den betreffenden fachlichen Vorgang führen“.
- **Fix:** `fix/cockpit-k11-belegziel`. Der Eintrag wird nach dem Empfänger gewählt; die MA-Glocke nimmt `beleg_fehlt` („Tankbeleg hochladen“ → `{tab:"antr", bereich:"kraftstoff"}`).

## Fragen

**FRAGE 1 · K11.15 · Assistent „lokal“ oder mit KI?**
- **Beschreibung (29.10.):** „Der untersuchte Assistent verwendet lokale Erkennungsmuster und Formulierungen.“ Auf dem Schirm steht unter jeder Frage „Die Antwort entsteht aus den Daten der App, ohne externes Sprachmodell“ (`AssistentFrage.jsx:821`).
- **Code seit 27.10. (Entscheid des Inhabers „Cloudflare Workers AI“, „Répondre + proposer“):** Versteht der lokale Motor einen Satz nicht, formuliert eine KI ihn um (`src/modules/assistent/ki.js`, `kiFluss.js`, Edge-Funktion `assistent-ki`, Namen pseudonymisiert). Angeschlossen ist sie an allen vier Assistenten-Toren (`App.jsx` `ki={kiUmschreiben}`).
- **Am Schirm gemessen (Staging, Einsatzleiter, 30.10.):** Bei einem unbekannten Satz ruft die App `assistent-ki` auf und zeigt „Josan denkt nach … · Quelle: KI“. Darunter steht weiter „ohne externes Sprachmodell“. Der Schirm widerspricht sich also selbst.
- **Frage an den Koordinator:** Welche Aussage gilt?
  - (a) Die KI-Umformulierung bleibt. Dann sind Beschreibung und Schirmsatz anzupassen.
  - (b) Der Assistent bleibt rein lokal. Dann ist die KI-Brücke abzuschalten.

**Befund 2 · K11.7 · ROT** (Schirm, Staging, nur gelesen)
- **Was passiert:** Der Server-Trigger `trg_70_benachrichtigung` → `zuweisung_benachrichtigen()` in `supabase/migrations/20260717100002_p2_notification_triggers.sql:117` (`benachrichtige_mitarbeiter`) schreibt bei jeder Zuweisung `offen` eine Glocke `schicht_zuweisung` „Neue Schicht am …“ **ohne `ziel`**. Für m01 sind es 21 Stück, alle am 29.10. um 22:10 entstanden, auch für vergangene Schichten (24.09., 14.10.). Daneben stehen 20 Client-Glocken „Neue Schicht zugewiesen“ mit `ziel`.
- **Folge 1:** `App.jsx:19848` (`if(z.block==null||z.tag==null)return true`) quittiert bei „✓ Bestätigen“ nur die Glocke. Die echte Bestätigung wird nicht geschrieben; das Büro sieht die Schicht weiter offen. Einen Server-Weg von `notifications.bestaetigt_am` zu `zuweisungen` gibt es nicht.
- **Folge 2:** `schichtVergangen` (`notifications/logic.js:340`) braucht `ziel.weekTag/tag` und lässt deshalb die Knöpfe auch auf vergangenen Schichten stehen (n°191).
- **Folge 3:** Ein Klick auf die Zeile führt nirgendwohin.
- **Ursache bereits erfasst:** LUECKEN-STAND 29-1, 29-3, 29-9. Sie warten auf den Inhaber-Entscheid **K4-E05** „Quelle der Schicht-/Bestätigungsglocken“ (Empfehlung a: nur die App, Trigger-Teil abschalten, alte Server-Glocken zurückziehen). Beleg von Staging: 21 Server-Glocken für m01, Massen-INSERT 29.10. 22:10.
- **Client-Abwehr** `fix/cockpit-k11-schichtglocke` @ `1db3e476b` (gestapelt auf `d387eac48`): eigene Bank grün. Im Nachbarlauf werden aber 12 Tests in 8 Fremd-Bänken rot, auf der Basis sind sie grün: n191 ①⑥, S180-8, notifications/logic (3), 27b C1, szenario 17C, sim5-postfach ⑥ (2), lauf500 familie12/20. Sie schreiben die Hausregel fest: Eine Schicht-Glocke ohne ziel behält Bestätigen. Kein RENDU.
- **Optionen, die ich Leitstand-3 vorgelegt habe:**
  - (a) Die Hausregel ändern und die 12 Fremd-Bänke anpassen (Fachentscheid).
  - (b) Den Fix eng fassen und nur Server-Zeilen entschärfen (`quelle_id == id`, ohne `ziel`). Das hängt an der Zeilenform und ist brüchig.
  - (c) Kein Client-Fix; die Ursache über K4-E05 beheben.
- **Entscheid Leitstand-3 (30.10.):** Variante (c). K11.7 bleibt ROT mit Verweis auf K4-E05. Der Zweig bleibt als Beleg stehen und geht nicht in den Train.

## Fragen an den Inhaber

- K11.7 : Le serveur crée en double les alertes « nouvelle mission » sans lien ; « Bestätigen » n'y confirme rien (Staging : 21 alertes serveur pour m01, créées en masse le 29.10 à 22:10). → décision K4-E05 (recommandation a : seule l'app crée ces alertes, le déclencheur serveur est coupé, les anciennes alertes serveur retirées).
- K11.15 : L'assistant appelle l'IA (`assistent-ki`, « Quelle: KI ») quand il ne comprend pas une phrase, alors que l'écran affiche « ohne externes Sprachmodell » et que la description dit « lokale Erkennungsmuster » — garde-t-on la reformulation IA (et on corrige description et phrase) ou l'assistant reste-t-il purement local ? (recommandation : garder l'IA, décision du 27.10, et corriger la phrase d'écran en « Erkennung in der App; unverstandene Sätze formuliert eine KI um »)

## Stand

20 Punkte · Bank grün 19, Schirm grün 17 · Ergebnis: GRÜN 17 · ROT 2 (K11.7 → K4-E05, K11.8 Fix im Review) · FRAGE 1 (K11.15) · offen 0 · Fix-Zweige: `fix/cockpit-k11-belegziel` @ `d387eac48` (Bank 20/20; kontrollen --pruefen, lauf4 kontrollen/liens, leser-anker-poser, w4-rechte, Präfix-Bänke 118/118, db-manifest vergleich, eslint, Nachbarn notifications 553/553: alle EXIT 0). Nach dem Staging-Deploy wird K11.8 am Schirm nachgespielt.
