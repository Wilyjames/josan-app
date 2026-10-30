# K4 · Cockpit-Test Kapitel 25 — Offline-Nutzung und technische Grundlage

Quelle: `docs/COCKPIT-TEST/beschreibung.txt` (Zweig `docs/cockpit-test`), Zeilen 1191–1225. Basis Prod `ad11ace5f`.
Bänke (vitest, `it.fails` = ROT gefunden):
- `src/__tests__/cockpit/k4-k25-technik.test.js` (K25.1–K25.7, K25.17–K25.19)
- `src/__tests__/cockpit/k4-k25-unterwegs.test.js` (K25.8–K25.15)
- `src/__tests__/cockpit/k4-k25-offline-grenzen.test.js` (K25.16, K25.20, K25.21)

Lauf Basis (3 Dateien, `--maxWorkers=1`): **EXIT=0**, 21 grün, 2 erwartet rot.
Phase A: nur lokal. Die Schirm-Abläufe für Phase B sind vorbereitet, aber **nicht ausgeführt**.

| Kxx.n | Aussage (kurz) | Rolle/Profil | Bildschirm | Handlung | Erwartung | Code (Datei:Zeile) | Bank | Ergebnis | Befund |
|---|---|---|---|---|---|---|---|---|---|
| K25.1 | Oberfläche mit React und Vite | — (Technik) | — | Quellstand lesen | `react`, `react-dom`, `vite`, Build `vite build` | `package.json:38`, `:58` ; `src/main.jsx` (`createRoot`) | K25.1 | GRÜN | — |
| K25.2 | Supabase übernimmt zentrale Backend-Funktionen | — (Technik) | — | Quellstand lesen | Client `createClient`, Migrationen | `src/supabase.js:60` ; `supabase/migrations/` | K25.2 | GRÜN | — |
| K25.3 | Cloudflare als Auslieferungsumgebung konfiguriert | — (Technik) | — | Quellstand lesen | Wrangler mit statischen Assets aus `dist` | `wrangler.jsonc:22` ; `wrangler.staging.jsonc` ; `public/_headers` | K25.3 | GRÜN | — |
| K25.4 | Web-App-Manifest für die installierbare Anwendung | alle | Browser › „Installieren“ | Manifest laden | `display: standalone`, Icons 192/512, `start_url /` | `index.html:17` ; `public/manifest.webmanifest` | K25.4 | GRÜN | — |
| K25.5 | Service Worker unterstützt die installierbare Anwendung | alle | — | App im Build laden | nur im Build registriert ; Fetch-Handler ; Offline-Schale (Start, Manifest, Icons) | `src/main.jsx:117` ; `public/sw.js:71`, `:251` | K25.5 | GRÜN | — |
| K25.6 | Integrationsbausteine für iOS liegen vor | — (Technik) | — | Quellstand lesen | Capacitor-Konfiguration und iOS-Paket | `capacitor.config.json` ; `package.json:26` | K25.6 | **FRAGE** (Bank grün für den Teil, der existiert) | Nur Konfiguration und Pakete ; kein `ios/`-Projekt, kein Aufruf von `@capacitor/*` im Code. Siehe F25-1. |
| K25.7 | Windows-Starter liegt vor | Büro (Windows) | Download-Seite | Starter ausführen | Installation ohne Adminrechte, App im eigenen Fenster | `desktop/windows/JosanCockpit.cs:1` ; `bauen.ps1` | K25.7 | GRÜN | — |
| K25.8 | Schichtinformationen und Dokumente des Tages als Lesekopie | Mitarbeiter | Meine Mappe › Unterwegs-Leiste | online öffnen, dann offline | Kopie mit Einsatz, Kontakten, Hinweisen, Dokumenten ; offline Dokumente mit „gelesen am“ | `src/lib/unterwegs-mappe.js:191`, `:270` ; `src/components/UnterwegsLeiste.jsx:130` | K25.8 | GRÜN | Abgelegt werden auch die Schichten, gelesen wird offline nur der Dokumententeil (siehe K25.16). |
| K25.9 | Kein vollständiger Offline-Spiegel | Mitarbeiter | Meine Mappe | vorbereiten | nur Dokumente der eigenen Schichten ; ohne frische Lesung nichts | `unterwegs-mappe.js:191` | K25.9 | GRÜN | — |
| K25.10 | Lesekopie zeitlich begrenzt | Mitarbeiter | Meine Mappe | am Folgetag öffnen | Kopie von gestern wird gelöscht und benannt | `unterwegs-mappe.js:243` | K25.10 | GRÜN | — |
| K25.11 | Kopie kontobezogen, beim Kontowechsel/Abmelden entfernt | Mitarbeiter | Abmelden ; Profilwechsel | abmelden bzw. anderes Konto | Kopie gelöscht ; Warteschlange der Gesten bleibt | `unterwegs-mappe.js:239`, `:251` ; `src/AuthGate.jsx:840` | K25.11 | GRÜN | — |
| K25.12 | Antworten und Unterschriften offline vormerken | Mitarbeiter, Kunde (Kundenmodus) | Dokument › Unterschreiben / Zurück an Manager | offline unterschreiben | Geste in der Warteschlange, Status „ausstehend“ | `unterwegs-mappe.js:287`, `:349` | K25.12 | GRÜN | — |
| K25.13 | Bis zur Übermittlung „lokal erfasst, nicht bestätigt“ | Mitarbeiter | Dokument ; Unterwegs-Leiste | nach dem Offline-Geste | Satz und Chip „lokal erfasst, nicht bestätigt“ | `unterwegs-mappe.js:63`, `:70`, `:81` ; `src/components/KundenModus.jsx:525` | K25.13 | GRÜN | — |
| K25.14 | Erst die Serverantwort bestätigt | Mitarbeiter | Unterwegs-Leiste › „Jetzt übertragen“ | Netz zurück | ohne frische Lesung nichts bestätigt ; Fiche mit `ereignisId` → „Vom Server bestätigt.“ | `src/lib/dokument/unterwegs-sync.js:120`, `:214`, `:233` | K25.14 | GRÜN | — |
| K25.15 | Neue Dokumentversion → erneute Prüfung | Mitarbeiter, LN-Manager | Unterwegs-Leiste ; Glocke LN | Version ändert sich vor dem Senden | Status „Erneut prüfen … Nichts wurde übertragen.“ | `unterwegs-sync.js:120` (`neue_version`, `inhalt_geaendert`) | K25.15 | GRÜN | — |
| K25.16 | Schichtinformationen bleiben ohne Netz lesbar | Mitarbeiter | Start › Meine Woche / Mappe | App ohne Netz öffnen (Kaltstart), Plan in Tabellen | Woche aus der Gerätekopie, Hinweis „zuletzt geladen“ | `src/data/repositories/planung.js:524` (`wurf` bei `Failed to fetch`) ; `unterwegs-mappe.js:280` | K25.16 (`it.fails`) | **ROT** | **ROT auf Prod, Fix in `fix/k1-offline-plan` @ `a0817296e`** (G35). `readWeek` wirft, obwohl die Woche auf dem Gerät liegt ; die abgelegten `schichten` der Mappe liest kein Schirm. Gegenprobe mit den Quellen des Fix-Zweigs: Bank grün („Expect test to fail“). |
| K25.17 | SharePoint/Graph optional, lesend, nur mit Konfiguration und Anmeldung | Büro | Import › SharePoint-Excel | ohne bzw. mit Konfiguration | ohne `VITE_MS_*` deutlicher Hinweis ; Scopes nur `Read` ; Laden auf Abruf | `src/sharepoint.js:13`, `:15`, `:20` ; `src/legacy/App.jsx:2938` | K25.17 | GRÜN | — |
| K25.18 | OCR im Browser über eigene Worker-Ressourcen | Mitarbeiter | Kraftstoff › Beleg fotografieren | Beleg erkennen | Worker, Kern und Sprachdatei von der eigenen Domain (`/ocr/`) | `src/modules/kraftstoff/ocr.js:32` ; `scripts/ocr-assets.mjs` ; `package.json` `build` | K25.18 | GRÜN | — |
| K25.19 | OCR, Graph und Spracherkennung getrennt von der zentralen Datenhaltung | — (Technik) | Assistent › Diktat | diktieren | Spracherkennung des Browsers ; keine dieser Dateien schreibt in den zentralen Speicher | `src/modules/assistent/stimme.js:29` | K25.19 | GRÜN | — |
| K25.20 | Was lesbar bleibt, hängt vom Modul ab — ein Lesefehler darf nicht als „leer“ erscheinen | alle | z. B. Unterkunft, Fuhrpark, Monatsabschluss | Lesen scheitert (503/Funkloch), kein Spiegel | Ausfall erkennbar, nie „keine Einträge“ | `src/lib/storage.js:469`, `:483` (`sGet` wirft nie, gibt den Standardwert zurück) | K25.20 (`it.fails`) | **ROT** | **ROT auf Prod, Fix in `fix/luecken-fehlertexte` @ `5c04500b7`** (G6, `lib/leseFehler.js`). Nur die Unterwegs-Mappe fragt `frischGelesen`. Gegenprobe mit den Quellen des Fix-Zweigs: Bank grün. Hinweis: `fix/w1j-fehlerzustaende` deckt diesen Fall nicht ab (nur `isError`). |
| K25.21 | Keine pauschale Offline-Zusage: lokal ≠ zentral übernommen | alle | Offline-Leiste | offline speichern | „Änderung wartet — nichts geht verloren …“, Fehlschlag benannt, offline „zuletzt geladene Daten“ | `src/components/OfflineLeiste.jsx:344`, `:360` | K25.21 | GRÜN | — |

## Schirm-Abläufe (Phase B, vorbereitet, nicht ausgeführt)
Jeder Ablauf wird bei 390 px und am Desktop ausgeführt, mit Testrolle und erfundener Test-MA.
- **K25.4/K25.5:** Seite laden → DevTools › Application: Manifest ohne Fehler, SW „activated“ → Flugmodus → neu laden: die Schale erscheint.
- **K25.8–K25.11:** Mitarbeiter anmelden → Meine Mappe → „für unterwegs gespeichert“ → Flugmodus → Dokument öffnen, „gelesen am“ sichtbar → Abmelden → erneut anmelden ohne Netz: „keine Mappe von heute“.
- **K25.12–K25.15:** Flugmodus → Dokument unterschreiben → Chip „lokal erfasst, nicht bestätigt“ → Netz an → „Jetzt übertragen“ → „bestätigt“. Variante: Version vorher am Büro ändern → „erneut prüfen“.
- **K25.16:** Flugmodus → App kalt starten → Meine Woche (auf Prod leer, mit Fix aus der Gerätekopie mit Hinweis).
- **K25.20:** DevTools › Network: Anfrage blockieren → Unterkunft/Fuhrpark öffnen → Erwartung: Fehlerhinweis, kein „Noch keine …“.
- **K25.21:** Flugmodus → Eingabe speichern → Offline-Leiste „Änderung wartet“ → Netz an → Zähler 0.

## FRAGEN
- **F25-1 (K25.6):** „Im Projekt liegen außerdem Integrationsbausteine für iOS“. Im Quellstand liegen nur `capacitor.config.json` und die Capacitor-Pakete (`@capacitor/ios`, `core`, `camera`, …). Es gibt kein natives `ios/`-Projekt und keinen Aufruf von `@capacitor/*` im Code. Soll die Beschreibung lauten „iOS-Hülle vorbereitet (Konfiguration und Pakete), nicht gebaut“, oder fehlt ein iOS-Projekt im Repository?
