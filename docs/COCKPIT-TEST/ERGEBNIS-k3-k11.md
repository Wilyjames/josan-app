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
| K11.7 | Mitarbeiter | MA › Glocke | Schicht-Glocke | „Bestätigen/Ablehnen“ angeboten, bleibt offen bis entschieden | GRÜN | offen | offen | Bank grün; Schirm: grün |  |  |
| K11.8 | Mitarbeiter (nach „Erinnern“ durch Kraftstoff) | MA › Glocke › „Tankbeleg fehlt — bitte einreichen“ | Haupt-Knopf drücken | Führt zu Anträge › Kraftstoff (Beleg hochladen) | ROT | offen | ROT | Befund 1: `notifications/logic.js:292/376` (Register der Disposition für `ma:`-Avis); Bank rot auf `ad11ace5f`. Schirm: `tankbeleg_mahnung` führt richtig zu Anträge › Kraftstoff. `tankbeleg_fehlt` gibt es auf Staging noch nicht (0 von 2309) | `fix/cockpit-k11-belegziel` @ `d387eac48` | verwandt 10-M4 |
| K11.9 | Mitarbeiter | MA › Glocke | Rückgabe fällig | Glocke an den Träger, Ziel Material | GRÜN | offen | offen | Bank grün; Schirm: (Staging: `material_rueckgabe_faellig` an `dispo:material` gesehen) |  |  |
| K11.10 | Mitarbeiter, Lohn | Glocke | Glocke öffnen | „Als Nächstes“ und ZU ERLEDIGEN nach Priorität (kritisch vor wichtig), Infos getrennt | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: grün: „Tankbeleg seit zwei Wochen offen · kritisch“ oben |  |  |
| K11.11 | Mitarbeiter | MA › Glocke › „Öffnen“ | Klick | Landet im Vorgang, nicht auf der Startseite | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: grün: „Tankbeleg seit zwei Wochen offen“ → „Zurück zu den Anträgen · Meine Anfragen · Kraftstoff-Konto“ |  |  |
| K11.12 | Lohn | SMART › Lage › KOMPASS | ansehen | Auffälligkeiten (Tankbeleg fehlt, Anfrage offen, Schicht unbestätigt) mit Verantwortlich/Frist/Abschluss | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: grün: KOMPASS 3 Karten, „Öffnen/Vertagen“ |  |  |
| K11.13 | Büro | Meine Aufgaben › Vorschläge | „＋ Übernehmen“ | Erst die Übernahme macht daraus eine Aufgabe, mit Termin am Ereignis | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: grün (Kraftstoff): „SYSTEM-VORSCHLÄGE (11)“, je „＋ Übernehmen“ und „📅 bis 08.10.26 · ÜBERFÄLLIG“ (Termin am Ereignis). Auf Staging nicht übernommen, weil der Titel keinen Präfix trägt |  |  |
| K11.14 | Teamleiter | Koordination › Überwachung | ansehen | Zugewiesene Aufgaben mit offen/überfällig/Organisation offen | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: grün (390/desk): „ÜBERWACHUNG — ZUGEWIESENE AUFGABEN (34)“ mit Status, „ÜBERFÄLLIG“, „Organisation noch nicht vorgeschlagen / akzeptieren“ |  |  |
| K11.15 | alle | Assistent | Satz, den der lokale Motor nicht kennt | Erkennung lokal; Schirm sagt „ohne externes Sprachmodell“ | GRÜN | FRAGE | FRAGE | FRAGE 1: `AssistentFrage.jsx:821` gegen `modules/assistent/ki.js`; Bank grün (lib/assistent ohne Netz); Schirm: Einsatzleiter, „Erzähl mir bitte einen Witz über Gleisbau“: Aufruf `/functions/v1/assistent-ki`, Antwort „Quelle: KI“, darunter derselbe Satz „…ohne externes Sprachmodell“ |  |  |
| K11.16 | Einsatzleiter | Josan-Assistent | „Wo finde ich die Tankbelege?“ | Verstehen und Finden: Hinweis bzw. Weg zum Schirmbild | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: grün: „Öffnen und zeigen · Das passiert nach deinem Ja: Den Schirm öffnen, der das zeigt“ |  |  |
| K11.17 | Einsatzleiter | Josan-Assistent | „Plane … am … auf …“ | Vorschau; ohne ausdrückliches Ja wird nichts geschrieben | GRÜN | GRÜN | GRÜN | Bank grün; Schirm: grün: „Im Plan schreiben · nach deinem Ja: Die Person in die freie Zeile der Schicht schreiben · Ja, ausführen · Nein“ (auf Staging kein Ja gedrückt) |  |  |
| K11.18 | Einsatzleiter | Josan-Assistent | Planungsauftrag ohne Voraussetzung | Ablehnung mit Grund (Qualifikation, doppelt) | GRÜN | offen | offen | Bank grün; Schirm: — |  |  |
| K11.19 | Einsatzleiter | Josan-Assistent | Auftrag ohne Schicht bzw. ohne freie Zeile | „neuer Kasten wird nicht angelegt“ / „neue Zeilen legt Josan nicht an“ | GRÜN | offen | offen | Bank grün; Schirm: — |  |  |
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

## Fragen an den Inhaber

- K11.15 : L'assistant appelle l'IA (`assistent-ki`, « Quelle: KI ») quand il ne comprend pas une phrase, alors que l'écran affiche « ohne externes Sprachmodell » et que la description dit « lokale Erkennungsmuster » — garde-t-on la reformulation IA (et on corrige description et phrase) ou l'assistant reste-t-il purement local ? (recommandation : garder l'IA, décision du 27.10, et corriger la phrase d'écran en « Erkennung in der App; unverstandene Sätze formuliert eine KI um »)

## Stand

20 Punkte · Bank grün 19, Schirm grün 14 · Ergebnis: GRÜN 14 · ROT 1 · FRAGE 1 · offen 4 (Schirm: K11.7, K11.9, K11.18, K11.19) · Fix-Zweige: `fix/cockpit-k11-belegziel` @ `d387eac48` (Bank 20/20; kontrollen --pruefen, lauf4 kontrollen/liens, leser-anker-poser, w4-rechte, Präfix-Bänke 118/118, db-manifest vergleich, eslint, Nachbarn notifications 553/553: alle EXIT 0). Nach dem Staging-Deploy wird K11.8 am Schirm nachgespielt.
