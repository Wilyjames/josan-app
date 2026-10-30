# ERGEBNIS · K1-COCKPIT-24 · Kapitel 25 „Offline-Nutzung und technische Grundlage“ (Schirm-Teil)

- **Basis:** r363 `ad11ace5f`. **Staging:** `josan-app-staging.josan-cockpit.workers.dev`, gespielt am 30.10.2026 ~20:00–20:35Z.
- **Katalog und Bänke übernommen** aus `test/cockpit-k4-k25` @ `396b3879b` (`docs/COCKPIT-TEST/K4-K25-KATALOG.md`).
- **Bänke:** `src/__tests__/cockpit-k25/k25-{technik,unterwegs,offline-grenzen}.test.js` (Kopien). **21 grün, 2 erwartet rot** (`it.fails` K25.16, K25.20), EXIT=0, `--pool=forks --maxWorkers=1`.
- **Schirm:** Playwright, ein Browser. Konten: `p-rolle-chefin` (1440), `p-rolle-mitarbeiter` (390), `p-rolle-unterkunft` (1440).
  - Offline über `context.setOffline(true)`, Lesefehler über `page.route` (503 nur für Anfragen mit „unterkunft“).
  - Nur gelesen, nichts geschrieben. Fotos lokal unter `k1c24/shots/`, nicht eingecheckt.
- **QCM:** K25.6 → a) „Corriger la description“ (Doku-Los LOS-DOC1).

## Ergebnis: 21 Punkte · GRÜN 12 · ROT 2 · FRAGE 0 · offen 7

| K25.n | Erwartung | Bank | Schirm (Staging) | Foto | Ergebnis |
|---|---|---|---|---|---|
| K25.1 | React und Vite | grün | `#root` mit React-Wurzel. Module `/assets/index-*.js`, `rolldown-runtime-*.js` (Vite-Build). | – | GRÜN |
| K25.2 | Supabase als Backend | grün | Beim Anmelden 49 Anfragen an Auth/REST des Staging-Supabase (Adresse nicht ausgegeben). Keine fremden Hosts. | – | GRÜN |
| K25.3 | Cloudflare-Auslieferung | grün | Antwort-Kopf `server: cloudflare`, `cf-ray` gesetzt, CSP gesetzt. | – | GRÜN |
| K25.4 | Web-App-Manifest | grün | `link rel=manifest` → `/manifest.webmanifest` (200): `display: standalone`, `start_url /`, Icons 192/512 und maskable. | – | GRÜN |
| K25.5 | Service Worker und Offline-Schale | grün | `/sw.js` ist `activated` und steuert die Seite. Cache `josan-cockpit-v2` enthält `/`, `/index.html`, das Manifest und die Icons. Neu laden ohne Netz zeigt die Anmeldeschale mit „Kein Netz · Du siehst zuletzt geladene Daten.“ | `k25-offline-schale-390.png` | GRÜN |
| K25.6 | iOS-Bausteine (QCM K25.6: Beschreibung korrigieren) | grün | Kein iOS-Paket angeboten. Die Download-Seite führt iPhone nur als Web-App, wie im QCM entschieden. Offen ist nur der Doku-Text. | `k24-download-1440.png` | GRÜN (FRAGE ✓ durch QCM) |
| K25.7 | Windows-Starter | grün | `/download/JosanCockpit-Setup.exe`: 200, SHA-256 gleich `versionen.json` (siehe K24.6). | – | GRÜN |
| K25.8 | Lesekopie von Schicht und Dokumenten | grün | **Blockiert:** `p-rolle-mitarbeiter` hat heute keine Schicht („Für heute steht keine Schicht in deinem Plan.“). Deshalb gibt es keine Mappe (`unterwegs:mappe` fehlt). | `k25-ma-unterwegs-online-390.png` | offen |
| K25.9 | Kein vollständiger Offline-Spiegel | grün | Ohne eigene Schicht legt die App keine Unterwegs-Kopie an (kein `unterwegs:mappe`). Die Leiste zeigt nur „Vom Server gelesen“ und die Aushänge. | `k25-ma-unterwegs-online-390.png` | GRÜN |
| K25.10 | Kopie zeitlich begrenzt | grün | Blockiert wie K25.8 (keine Kopie). | – | offen |
| K25.11 | Kopie je Konto, beim Abmelden entfernt | grün | Blockiert wie K25.8 (keine Kopie, die entfernt werden könnte). | – | offen |
| K25.12 | Antworten und Unterschriften offline vormerken | grün | Blockiert: kein Dokument einer Schicht in der Mappe. | – | offen |
| K25.13 | „lokal erfasst, nicht bestätigt“ | grün | Blockiert wie K25.12. | – | offen |
| K25.14 | Erst der Server bestätigt | grün | Blockiert wie K25.12. | – | offen |
| K25.15 | Neue Version → erneut prüfen | grün | Blockiert wie K25.12. | – | offen |
| K25.16 | Schichtinformationen ohne Netz lesbar (Kaltstart) | `it.fails` | **ROT, am Schirm bestätigt und schärfer als in der Bank.** MA angemeldet, Seite vom SW gesteuert, 13 Plan-Wochen im Gerätespiegel (`spiegel:plan:week:*`). Ohne Netz neu geladen: „JOSAN COCKPIT WIRD GELADEN · Das Laden dauert zu lange · Bitte neu laden.“ Weder Heute noch Plan erscheinen, die App startet gar nicht. | `k25-ma-kaltstart-heute-390.png`, `k25-ma-kaltstart-plan-390.png` | **ROT** |
| K25.17 | SharePoint optional, nur mit Konfiguration | grün | Stammdaten › „☁ SharePoint importieren“ → Toast „SharePoint noch nicht konfiguriert (Client-ID in .env fehlt).“ Es wird nichts geladen. | `k25-sharepoint-1440.png` | GRÜN |
| K25.18 | OCR von der eigenen Domain | grün | `/ocr/worker.min.js`, `/ocr/deu.traineddata` und `/ocr/tesseract-core-*.wasm.js` liefern auf Staging 200. | – | GRÜN |
| K25.19 | OCR, Graph, Sprache getrennt vom Speicher | grün | Keine fremden Hosts beim Laden. Spracherkennung des Browsers vorhanden (siehe K24.21). Graph ist nicht konfiguriert (K25.17). | – | GRÜN |
| K25.20 | Lesefehler nie als „leer“ | `it.fails` | **ROT, am Schirm bestätigt.** Unterkunft-Konto, alle Lesungen mit „unterkunft“ antworten 503 (kalter Start ohne Spiegel): „UNTERKÜNFTE (0) · Noch keine Unterkunft angelegt.“ und „VERTRÄGE (0) · Noch kein Vertrag hinterlegt.“ Kein Hinweis „Quelle fehlt“. Mit Spiegel (warmer Start) zeigt die App die alte Kopie, ebenfalls ohne Hinweis. | `k25-unterkunft-503kalt-knfte-1440.png`, `k25-unterkunft-503kalt-lungen-1440.png` | **ROT** |
| K25.21 | Keine pauschale Offline-Zusage | grün | Unterkunft-Konto offline: Leiste „Kein Netz · Du siehst zuletzt geladene Daten.“ | `k25-unterkunft-offline-1440.png` | GRÜN |

## FEHLER-Fälle (an K1-MONTAGE und FEHLER-1)
- **K25.16:** Fix-Zweig `fix/k1-offline-plan` @ `cc278c65e`, nicht in r363. Am Schirm hängt schon der Start der App ohne Netz („Das Laden dauert zu lange“), nicht erst `readWeek`.
  - Beim Nachspiel nach dem Deploy bitte prüfen, ob der Fix auch den Ladeschirm abdeckt. Sonst braucht es einen zweiten Fix im Start (AuthGate/Profil-Laden offline).
- **K25.20:** Fix-Zweig `fix/luecken-fehlertexte` @ `5c04500b7`, nicht in r363. Nachspiel: Unterkunft mit 503 → erwartet Hinweis „Quelle fehlt“ statt „Noch keine Unterkunft angelegt“.

## Blockade
- **K25.8 und K25.10–K25.15** brauchen ein MA-Testkonto mit Schicht heute und einem Dokument in der Mappe. Das ist dieselbe Blockade wie bei K0304.8 und K29.7.
