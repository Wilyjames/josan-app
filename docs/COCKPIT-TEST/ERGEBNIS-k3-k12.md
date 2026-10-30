# Cockpit-Test · Kapitel 12 · Dokumente, Akten und Verlauf (K3-COCKPIT-12)

Auftrag: Inhaber #20 6524717732, über den Koordinator. Quelle: `docs/cockpit-test` @ `d199b2bca`, Beschreibung S. 12 (Grundlage Q1, Q2, Q8, Q17).
Testzweig: `test/cockpit-k3-k12`, Basis r363 `ad11ace5f`. Staging: `josan-app-staging.josan-cockpit.workers.dev`, Konten `p-rolle-<rolle>@josan-test.invalid`.

Bänke:
- `src/__tests__/cockpit-k12/k12-dokumente-akten-verlauf.test.js` (vitest, Logik und Schirm-Quelltext)
- `src/__tests__/cockpit-k12/k12-server-pglite.test.js` (PGlite, Papierkorb und event_log)
- Schirm: `scripts/cockpit-k12/schirm-k12.mjs` (Playwright, Staging, 390 px und 1280 px, nur lesen)

Stand: **Logik: 18 GRÜN, 1 FRAGE (K12.8b).** Die Spalte „Schirm“ wird nach dem Staging-Lauf gefüllt.

| Nr. | Rolle | Bildschirm | Handlung | Erwartet | Bank | Logik | Schirm |
|---|---|---|---|---|---|---|---|
| K12.1 | Mitarbeiter → Kraftstoff, LNB, Admin | Datencenter | Ein MA lädt einen Tankbeleg hoch, andere Berechtigte suchen ihn | Die Akte ist für andere Berechtigte auffindbar | logik K12.1 | GRÜN | offen |
| K12.2 | Admin | Datencenter | Liste ansehen | LN, Tankbelege, Personalunterlagen, Baustellenfotos und Fahrzeugunterlagen stehen je in ihrer Kategorie, mit Herkunft | logik K12.2 | GRÜN | offen |
| K12.3 | Admin | Menü → Datencenter | Öffnen | Das Datencenter ist der übergreifende Zugang zu allen fachlichen Kategorien | logik K12.3 | GRÜN | offen |
| K12.4 | Einsatzleiter | Baustellen-Postfach | Baustelle wählen | Die Unterlagen dieser Baustelle (LN/RE, Tank, Material, Fotos) stehen beisammen | logik K12.4 | GRÜN | offen |
| K12.5 | Fuhrpark | Fahrzeugpostfach | Fahrzeug wählen | Die Unterlagen dieses Fahrzeugs | logik K12.5 | GRÜN | offen |
| K12.6 | Admin, Fachprofil | Datencenter | Status setzen und filtern | Neu, In Bearbeitung (offen), Bearbeitet (erledigt), Archiviert sind getrennt | logik K12.6 | GRÜN | offen |
| K12.7 | Admin | Datencenter + Postfach | Dokument im Datencenter umbenennen | Datei und Herkunft bleiben, die Quelle ist unverändert | logik K12.7 | GRÜN | offen |
| K12.8 | Admin, GF, Verwaltung, MA | Datencenter-Papierkorb, Verwaltung › Papierkorb | Entfernen, wiederherstellen, endgültig leeren | Entfernen → Papierkorb; Wiederherstellen (Admin/GF); endgültig nur der Administrator; der Schirm bietet kein endgültiges Löschen an | logik K12.8, pglite K12.8 | GRÜN | offen |
| K12.8b | Admin | Verwaltung › Papierkorb | Hinweis lesen | „Endgültig entfernt … nach 30 Tagen“ wird auch ausgeführt | logik K12.8b (`it.fails`) | **FRAGE** | n/a |
| K12.9 | – | – | – | Nicht jedes Objekt hat denselben Lebenszyklus | logik K12.9 | GRÜN | n/a |
| K12.10 | Mitarbeiter | MA › Aushänge / Mappe | Neues Dokument öffnen, dann bestätigen | Die Unterlage ist vor der Bestätigung offen lesbar und wird als „neu“ genannt | logik K12.10 | GRÜN | offen |
| K12.11 | Mitarbeiter, Dispo | Schwarzes Brett | Lesen bestätigen | Lesestand, Version (Inhaltsstand) und Bestätigung gehören zusammen | logik K12.11 | GRÜN | offen |
| K12.12 | Dispo → MA | Schwarzes Brett | Text ändern | Alte Bestätigung zählt nicht mehr, bleibt aber gespeichert; der MA sieht „geändert“ | logik K12.12 | GRÜN | offen |
| K12.13 | Admin | Verlauf (global) | Zeile lesen | Bearbeiter, Rolle, Zeitpunkt, fachlicher Kontext | logik K12.13 | GRÜN | offen |
| K12.14 | Admin | Verlauf | Zeile lesen | Grund und Zustandsänderung vorher → nachher | logik K12.14 | GRÜN | offen |
| K12.15 | Admin | Verlauf › Richtigstellung | Eine Zeile richtigstellen | Neue Zeile; die ursprüngliche bleibt sichtbar und ist als richtiggestellt markiert; kein Löschen, auch serverseitig nicht | logik K12.15, pglite K12.15 | GRÜN | offen |
| K12.16 | alle | alle Schirme | Texte lesen | Keine Behauptung einer externen Zertifizierung oder pauschal rechtssicheren Archivierung | logik K12.16 | GRÜN | offen |

## FRAGE

**K12.8b · Papierkorb-Frist.** `PapierkorbAnsicht.jsx:59` sagt: „Endgültig entfernt werden sie nach 30 Tagen oder ausdrücklich durch den Administrator.“ `papierkorb_frist_leeren()` existiert (`20261030270000_ext21_papierkorb.sql:366`), mit dem Vermerk „aucun cron ici“. Keine Migration plant sie mit `cron.schedule` ein, und der Schirm hat auch keinen Knopf für das ausdrückliche Leeren (`papierkorb_leeren`, nur RPC). Die Frage: Soll ein Cron (pg_cron, täglich) die Frist ausführen, und soll der Administrator einen Knopf „Endgültig löschen“ bekommen? Oder soll der Text so geändert werden, dass nichts versprochen wird, was nicht läuft? Ich rate nicht, denn beides löscht endgültig Daten.
