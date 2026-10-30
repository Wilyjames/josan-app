# K4 · Cockpit-Test Kapitel 24 — Geräte, Installation und Bedienung

Quelle: `docs/COCKPIT-TEST/beschreibung.txt` (Zweig `docs/cockpit-test`), Zeilen 1145–1180. Basis Prod `ad11ace5f`.
Bank: `src/__tests__/cockpit/k4-k24-geraete.test.js` (vitest). Lauf Basis: **EXIT=0**, 21 grün.
Phase A: nur lokal. Die Schirm-Abläufe für Phase B sind vorbereitet, aber **nicht ausgeführt**.

| Kxx.n | Aussage (kurz) | Rolle/Profil | Bildschirm | Handlung | Erwartung | Code (Datei:Zeile) | Bank | Ergebnis | Befund |
|---|---|---|---|---|---|---|---|---|---|
| K24.1 | Webanwendung für Handy und Computer | alle | jede Ansicht | 390 px und Desktop | Viewport-Meta, responsive Darstellung | `index.html:5` | K24.1 | GRÜN | Responsive Darstellung je Modul: siehe `agenten-responsive-*`-Bänke. |
| K24.2 | Konto und Fachdaten im System, Darstellungsoptionen am Gerät | alle | Einstellungen › Anzeige | Thema/Schrift ändern, anderes Konto | Einstellung bleibt am Gerät, je Konto getrennt | `src/lib/ui-schrift.js:182`, `:194` | K24.2 | GRÜN | — |
| K24.3 | Installationshilfe für iPhone/iPad, Android, Windows, Mac | alle | josan-cockpit.de/download | Seite öffnen | vier Gerätekarten und Reiter | `public/download/index.html:890`, `:905`, `:920`, `:935` | K24.3 | GRÜN | — |
| K24.4 | Mobil als Web-App zum Startbildschirm | Mitarbeiter | Download › iPhone/Android | Schritte folgen | „Zum Home-Bildschirm“ bzw. „Installieren“ | `index.html:1000`, `:1026` | K24.4 | GRÜN | — |
| K24.5 | Android zusätzlich als APK | Mitarbeiter | Download › Android | „APK herunterladen“ | Datei vorhanden, SHA-256 = `versionen.json` | `index.html:910` ; `public/download/versionen.json` | K24.5 | GRÜN | — |
| K24.6 | Windows: Starter/Installer und Browserweg | Büro | Download › Windows | Programm laden oder „Als Web-App installieren“ | beide Wege angeboten, Prüfsumme stimmt | `index.html:920` ; `desktop/windows/JosanCockpit.cs` | K24.6 | GRÜN | — |
| K24.7 | Mac: Web-App bzw. Dock | Büro | Download › Mac | „Mac-App installieren“ | App im Dock, Programme, Spotlight | `index.html:935` | K24.7 | GRÜN | — |
| K24.8 | Oberfläche in sechs Sprachen (de, fr, en, tr, pl, ro) | alle | Einstellungen › Sprache | Sprache wählen | sechs Sprachen | `src/i18n.js:1`, `:11` (`LANGS = [["de","Deutsch"]]`) ; `public/download/download.js:21` | K24.8 | **FRAGE** | Seit 26.10.2026 (Entscheid des Inhabers, `i18n.js:1`) spricht die Oberfläche nur Deutsch ; nur die Download-Seite kennt sechs Sprachen. Siehe F24-1. |
| K24.9 | Sprachwahl betrifft Bedienung und geführte Texte, freie Eingaben nicht übersetzt | alle | — | — | freie Texte unverändert | `i18n.js:17` | K24.9 | **FRAGE** (Bank grün für den Teil, der gilt) | Es gibt keine Sprachwahl mehr ; freie Eingaben bleiben unverändert. Gehört zu F24-1. |
| K24.10 | Lernkapitel und Hilfen je Arbeitsprofil | jedes Profil | Menü › Tutorial | Kapitel öffnen | jedes Profil hat Kapitel | `src/lib/tutorial/kapitel/index.js:73`, `:84` | K24.10 | GRÜN | — |
| K24.11 | Helles und dunkles Thema | alle | Kopfleiste ☀️/🌙 | umschalten | Thema wechselt, am Gerät gespeichert | `src/legacy/App.jsx:5403`, `:5585`, `:21806` | K24.11 | GRÜN | — |
| K24.12 | Schriftanpassungen | alle | Einstellungen › Schrift | Stufe ändern | Stufen 80–200 %, mehrere Schriften | `src/lib/ui-schrift.js:33`, `:87` | K24.12 | GRÜN | — |
| K24.13 | Zähler und Filter | alle | Menü-Pastillen, Glocke | ungelesene Meldung | Zahl ; 0 ohne Pastille ; „nicht gemessen“ nie als 0 | `src/modules/notifications/logic.js:443` ; `src/lib/menue.js:170` | K24.13 | GRÜN | — |
| K24.14 | Globale Suche durchsucht die für die Rolle zugänglichen Inhalte | Büro-Profile | 🔎 bzw. Ctrl+K | Suchwort | nur Schirme des Profils ; Treffer ohne erlaubte Ansicht nicht anklickbar | `src/lib/globalSuche.js:37`, `:147` ; `src/components/GlobalSearch.jsx:141` | K24.14 | GRÜN | Treffer ohne erlaubte Ansicht erscheinen grau (nicht anklickbar). Welche Daten überhaupt ankommen, entscheidet das Leserecht am Server. Phase B prüft das mit einer Rolle ohne `finanzen`. |
| K24.15 | Direkte Kontaktaktionen, Vorschauen, geführte Abläufe | Mitarbeiter, Büro | Mappe › Kontakte | Nummer antippen | `tel:`-Link | `src/components/SakraMappe.jsx:290` | K24.15 | GRÜN | — |
| K24.16 | Push hängt von Browser, Installation, OS und Freigabe ab | alle | Benachrichtigungen › Push | aktivieren | ohne PushManager „unsupported“, Freigabe verweigert → „verweigert“ | `src/modules/notifications/push.js:116`, `:152` | K24.16 | GRÜN | — |
| K24.17 | iPhone/iPad: Start über die installierte Web-App | Mitarbeiter (iOS) | Push aktivieren | im Safari-Tab | Hinweis „zuerst zum Startbildschirm hinzufügen“ | `src/modules/notifications/components/PushOptIn.jsx:24` | K24.17 | GRÜN | — |
| K24.18 | Benachrichtigungsübersicht gesondert von Push | alle | Glocke › Übersicht | ohne Push | Übersicht und Zähler funktionieren ohne Push | `src/modules/notifications/components/NotificationCenter.jsx` | K24.18 | GRÜN | — |
| K24.19 | Einstieg über josan-cockpit.de/download | alle | Download-Seite | aufrufen | Seite im Build ; der Windows-Starter verweist darauf | `public/download/index.html` ; `JosanCockpit.cs:64` | K24.19 | GRÜN | — |
| K24.20 | Automatische Aktualisierungen | alle | — | neue Version veröffentlicht | Web: Service Worker meldet, Seite lädt nach der Eingabe neu ; Windows: Starter ersetzt sich nach SHA-Prüfung | `public/sw.js:141` ; `src/main.jsx:125` ; `JosanCockpit.cs:63` | K24.20 | GRÜN | — |
| K24.21 | Kamera, Mikrofon, Standort, Benachrichtigungen mit Unterstützung und Berechtigung | Mitarbeiter | Notfall-Standort ; Material-Scan ; Diktat | ohne Freigabe | Fehlschlag wird gesagt („Standort nicht verfügbar“, Kamera-Fehler), Diktat nur, wenn verfügbar | `App.jsx:21182` ; `src/modules/material/components/MaterialScan.jsx:63` ; `src/modules/assistent/stimme.js:27` | K24.21 | GRÜN | — |

## Schirm-Abläufe (Phase B, vorbereitet, nicht ausgeführt)
- **K24.3–K24.7, K24.19:** `/download` bei 390 px und am Desktop → vier Karten, Reiter iPhone/Android/Windows/Mac → APK- und EXE-Link liefern 200.
- **K24.2, K24.11, K24.12:** anmelden → ☀️/🌙 → Schrift auf 125 % → abmelden, anderes Konto: Standard ; erstes Konto: Einstellung zurück.
- **K24.14:** Rolle ohne `finanzen` → Ctrl+K → Rechnungsnummer: kein Treffer bzw. nur grau.
- **K24.16–K24.18:** Push aktivieren (Desktop Chrome) → Freigabe verweigern → „verweigert“ ; iPhone im Safari-Tab → Hinweis Startbildschirm ; Glocke zeigt die Übersicht ohne Push.
- **K24.21:** Standortfreigabe verweigern → „📍 Meinen Standort senden“ → „Standort nicht verfügbar“.

## FRAGEN
- **F24-1 (K24.8, K24.9):** Die Beschreibung (Stand 29.10.2026) sagt: „Die Oberfläche unterstützt Deutsch, Französisch, Englisch, Türkisch, Polnisch und Rumänisch.“ Seit dem 26.10.2026 spricht die Oberfläche laut `src/i18n.js:1` auf Entscheid des Inhabers nur Deutsch, und es gibt keine Sprachwahl mehr. Nur die Download-Seite bietet sechs Sprachen an.
  - Soll die Beschreibung auf „Oberfläche Deutsch, Installationsseite in sechs Sprachen“ korrigiert werden?
  - Oder sollen die fünf Sprachen zurückkommen?
