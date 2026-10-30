# ERGEBNIS · K1-COCKPIT-24 · Kapitel 24 „Geräte, Installation und Bedienung“ (Schirm-Teil)

- **Basis:** r363 `ad11ace5f`. **Staging:** `josan-app-staging.josan-cockpit.workers.dev`, gespielt am 30.10.2026 19:40–20:15Z.
- **Katalog und Bank übernommen** aus `test/cockpit-k4-k24` @ `aef598176` (K4 Phase A, `docs/COCKPIT-TEST/K4-K24-KATALOG.md`).
- **Bank:** `src/__tests__/cockpit-k24/k24-geraete.test.js` (Kopie der K4-Bank), **21/21 grün** (`--pool=forks --maxWorkers=1`).
- **Schirm:** Playwright, `chromium_headless_shell-1248`, ein Browser. 1440 px und 390 px.
  - Konten: `p-rolle-chefin`, `p-rolle-einsatzleiter`, `p-rolle-material` (ohne Finanzen), `p-rolle-mitarbeiter` (390 px, iPhone-Safari-Kennung).
  - Geschrieben wurde nur am Gerät (Thema, Schriftgröße im `localStorage`), danach zurückgestellt. Nichts am Server.
  - Fotos liegen lokal im Scratchpad unter `k1c24/shots/` und sind nicht eingecheckt.
- **QCM:** K24.8 → a) „Allemand seul, corriger la description“. K24.9 hängt an derselben Frage F24-1.

## Ergebnis: 21 Punkte · GRÜN 21 · ROT 0 · FRAGE 0 · offen 0

| K24.n | Erwartung | Bank | Schirm (Staging) | Foto | Ergebnis |
|---|---|---|---|---|---|
| K24.1 | Webanwendung für Handy und Computer | grün | Viewport-Meta `width=device-width…`. Download-Seite und MA-App bei 390 px ohne waagrechtes Scrollen (`scrollWidth − innerWidth = 0`). Büro bei 1440 px. | `k24-download-390.png`, `k24-ma-heute-390.png` | GRÜN |
| K24.2 | Konto und Fachdaten im System, Darstellung am Gerät, je Konto getrennt | grün | Chefin: dunkel und 110 %. Abmelden, EL im selben Browser: hell und 100 %. Abmelden, Chefin: wieder dunkel und 110 %. | `k24-gf-dunkel-120-1440.png`, `k24-el-standard-1440.png` | GRÜN |
| K24.3 | Installationshilfe iPhone/iPad, Android, Windows, Mac | grün | `/download/`: vier Karten. Die Reiter iPhone, Android, Windows und Mac zeigen je eine eigene Anleitung (1440 und 390). | `k24-download-1440.png`, `k24-anleitung-*-1440.png` | GRÜN |
| K24.4 | Mobil als Web-App zum Startbildschirm | grün | iPhone: „Zum Home-Bildschirm wählen, dann Hinzufügen“. Android: „App installieren … Mit Installieren bestätigen“. | `k24-anleitung-iPhone-1440.png`, `k24-anleitung-Android-1440.png` | GRÜN |
| K24.5 | Android zusätzlich als APK | grün | `/download/JosanCockpit.apk`: 200, `application/vnd.android.package-archive`, 1 544 646 Byte. SHA-256 gleich `versionen.json` (`3bfd0168…`). | – | GRÜN |
| K24.6 | Windows: Starter und Browserweg | grün | `/download/JosanCockpit-Setup.exe`: 200, 102 912 Byte, SHA-256 gleich `versionen.json` (`1be1a656…`). Knopf „Als Web-App installieren“ vorhanden. | `k24-anleitung-Windows-1440.png` | GRÜN |
| K24.7 | Mac: Web-App bzw. Dock | grün | „Mac-App installieren“. Anleitung: Chrome/Edge eigenes Fenster, Safari „Ablage › Zum Dock hinzufügen“. | `k24-anleitung-Mac-1440.png` | GRÜN |
| K24.8 | Sprachen (QCM K24.8: nur Deutsch, Beschreibung korrigieren) | grün | Die App hat keinen Sprachwähler (`aria-label` Sprache: 0 Treffer), alle Texte deutsch. Nur die Download-Seite nennt „6 Sprachen“. Das entspricht dem QCM-Entscheid. Offen ist nur die Korrektur der Beschreibung (Doku, kein App-Fix). | `k24-gf-dunkel-120-1440.png` | GRÜN (FRAGE ✓ durch QCM) |
| K24.9 | Sprachwahl betrifft nur Bedienung, freie Eingaben unübersetzt | grün | Folgt aus K24.8: keine Sprachwahl. Freie Texte (Anträge, Aushänge) erscheinen unverändert im Original. | `k24-ma-tutorial-390.png` | GRÜN (F24-1 ✓ durch QCM K24.8) |
| K24.10 | Lernkapitel je Arbeitsprofil | grün | 🎓 Tutorial: Material „Dein Profil in fünf Minuten · Materialwirtschaft“, 5 Kapitel. Mitarbeiter (390): „Mitarbeiter“, 9 Kapitel. GF: Tutorial öffnet (82 Kapitel laut K02). | `k24-material-tutorial-1440.png`, `k24-ma-tutorial-390.png`, `k24-gf-tutorial-1440.png` | GRÜN |
| K24.11 | Helles und dunkles Thema, am Gerät gespeichert | grün | 🌙: `data-theme` light → dark, Hintergrund `rgb(20,25,34)`. Nach dem Neuladen weiter dunkel. | `k24-gf-dunkel-120-1440.png` | GRÜN |
| K24.12 | Schriftanpassungen | grün | „Schrift größer“ 2×: 100 % → 125 %, bleibt nach dem Neuladen. „Schrift kleiner“ führt zurück. Wähler „Schriftart“ in der Kopfleiste. | `k24-gf-dunkel-120-1440.png` | GRÜN |
| K24.13 | Zähler und Filter, 0 ohne Pastille | grün | GF-Menü: Pastillen nur an Einträgen mit Zahl (z. B. Postfach 1175, LN 36, Anträge 30). Einträge ohne Zahl haben keine Pastille. Glocke mit Filtern Heute/Woche/Monat/Alle. | `k24-gf-glocke-1440.png`, `k24-material-glocke-1440.png` | GRÜN |
| K24.14 | Globale Suche nur über zugängliche Inhalte | grün | Ctrl+K öffnet die Suche. „Lohn“: GF findet die Bildschirme Lohn, Lohnabrechnungen und Lohn-Monat. Material (ohne Lohn/Finanzen) bekommt keinen dieser Bildschirme. Der Antrag ohne erlaubte Ansicht erscheint grau (`disabled`). | `k24-suche-Lohn-1440-*.png` | GRÜN |
| K24.15 | Direkte Kontaktaktionen | grün | MA-App › Plan: Notfall-Leiste mit `tel:112`. Kontakte der Mappe nicht sichtbar, weil das Testkonto heute keine Schicht hat (Bank deckt `SakraMappe` ab). | `k24-ma-standort-390.png` | GRÜN |
| K24.16 | Push hängt von Browser und Freigabe ab | grün | Desktop-Chrome ohne Freigabe: Konto › Benachrichtigungen zeigt „Vom Browser blockiert — bitte Benachrichtigungen in den Browser-Einstellungen erlauben.“ | `k24-gf-push-1440.png` | GRÜN |
| K24.17 | iPhone: Start über die installierte Web-App | grün | iPhone-Safari-Kennung ohne `PushManager` (wie im Safari-Tab), MA › Profil: „Dieser Browser unterstützt keine Push-Benachrichtigungen. Auf dem iPhone zuerst die App zum Startbildschirm hinzufügen.“ | `k24-ma-push-ios-390.png` | GRÜN |
| K24.18 | Benachrichtigungsübersicht gesondert von Push | grün | Push blockiert, trotzdem zeigt die Glocke (Material) die Übersicht: „Als Nächstes“, „Zu erledigen 98“, gruppierte Meldungen. | `k24-material-glocke-1440.png` | GRÜN |
| K24.19 | Einstieg über /download | grün | `/download/` liefert die Installationsseite mit „Anmelden“-Link zur App. | `k24-download-1440.png` | GRÜN |
| K24.20 | Automatische Aktualisierungen | grün | Service Worker `/sw.js` registriert und `activated` (Scope `/`). Die Download-Seite erklärt die Updates je Plattform. Eine neue Version wurde nicht ausgelöst. | – | GRÜN |
| K24.21 | Gerätefunktionen mit Unterstützung und Berechtigung | grün | Standort ohne Freigabe: „📍 Meinen Standort senden“ ergibt den Toast „Standort nicht verfügbar“, es wird nichts gesendet. Spracherkennung im Browser vorhanden (Diktat nur dann). | `k24-ma-standort-390.png` | GRÜN |

## Hinweise
- **Doku-Auftrag aus QCM K24.8:** In `beschreibung.txt` Seite 24 „Sechs Sprachen“ durch „Oberfläche Deutsch, Installationsseite in sechs Sprachen“ ersetzen. Das ist kein App-Fehler.
- **Kein FEHLER-Fall**, kein Fix-Zweig.
