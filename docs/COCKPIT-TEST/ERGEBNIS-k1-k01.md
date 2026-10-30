# Cockpit-Test · Kapitel 01 · Ergebnis (K1-COCKPIT-01)

Auftrag: Koordinator K1 (Kapitel 01 und 02 waren nie verteilt, #43 6528844313).
Quelle: `docs/cockpit-test` @ `d199b2bca`, `beschreibung.txt` Z. 1–28 (Seite 01/32, Titelseite).
Testzweig: `test/cockpit-k1-k01`, Basis r363 `ad11ace5f` (wie alle `test/cockpit-*`; `origin/main` ist ein alter Stand mit 39 Dateien und trägt keine Bank).
Bank: `src/__tests__/cockpit-k01/k01-titelseite.test.js` (vitest, ein `describe` je Punkt; 9/9 grün).
Schirm: Staging `josan-app-staging…workers.dev` (r363), Playwright/Chromium aus dem K1-Container, 1440 px und 390 px, Testkonten `p-rolle-chefin`, `p-rolle-einsatzleiter`. Nur gelesen, nichts geschrieben. Fotos im Scratchpad, nicht im Repo (Staging zeigt Personennamen).

Legende Ergebnis: GRÜN · ROT · FRAGE · offen.

## Prüfkatalog

| Punkt | Rolle | Bildschirm | Handlung | Erwartet (Beschreibung) | Bank | Schirm | Ergebnis | Befund |
|---|---|---|---|---|---|---|---|---|
| K01.1 | alle | Anmeldung, Ladeschirm, Fenstertitel | Seite öffnen | Die Plattform heißt „Josan Cockpit“ | GRÜN | GRÜN | **GRÜN** | Anmeldung: Kopf „Josan Cockpit“ (1440/390); Ladeschirm „JOSAN COCKPIT wird geladen“; Titel „[TEST] JOSAN Cockpit — Einsatzplanung“; Manifest „Josan Cockpit“. Foto `k01-login-1440.png`, `k01-login-390.png` |
| K01.2 | alle | Anmeldung, Menükopf, Exporte | Logo ansehen | Unternehmen „Josan-Bahnbetrieb“ | GRÜN | GRÜN | **GRÜN** | Logo „Josan-Bahnbetrieb · Rund um die Bahn!“ auf der Anmeldung und im Menükopf (Alt-Text „Josan-Bahnbetrieb“); Exportfuß `FIRMA`. Hinweis: das Impressum nennt den Rechtsträger „Josan GmbH“; das ist kein Widerspruch (Marke vs. Firma). Foto `k01-login-1440.png`, `k01-impressum-1440.png` |
| K01.3 | GF | Menü | anmelden, Menü lesen | Eine gemeinsame Plattform für Einsatzplanung, Mitarbeiter, Nachweise, Ressourcen und wirtschaftliche Steuerung | GRÜN | GRÜN | **GRÜN** | Eine Anmeldung (Reiter Mitarbeiter/Disposition). GF-Menü enthält Wochenplan, Dokumente & Befähigungen, Leistungsnachweise, Fahrzeugliste, Material, Unterkunft, Cockpit, Kosten & Erlöse. Foto `k01-chefin-start-1440.png` |
| K01.4 | Einsatzleitung | Menü, Durchführung | anmelden, „Durchführung“ öffnen | Säule BETRIEB: Planung und Durchführung | GRÜN | GRÜN | **GRÜN** | EL-Menü hat Wochenplan und Durchführung (1440 und 390); Durchführung öffnet `/durchfuehrung/kw44-2026`. Foto `k01-el-start-1440.png`, `k01-el-start-390.png`, `k01-el-durchfuehrung-1440.png` |
| K01.5 | GF (Bank: Verwaltung, LNB, QM) | Menü | Menü lesen | Säule NACHWEISE: Dokumente und Qualität | GRÜN | GRÜN | **GRÜN** | GF-Menü: Dokumente & Befähigungen, Leistungsnachweise, QM-Übersicht, Abweichungen & Maßnahmen, Audit-Mappe. Foto `k01-chefin-start-1440.png` |
| K01.6 | GF | Cockpit, Kosten & Erlöse, Entscheidungen | öffnen | Säule STEUERUNG: Kosten und Verantwortung | GRÜN | GRÜN | **GRÜN** | `/cockpit`, `/finanzen` und `/entscheidungen` öffnen; Entscheidungen nennen Verantwortliche/Frist. Bank: Materialwirtschaft hat keine Kosten & Erlöse. Foto `k01-chefin-cockpit-1440.png`, `k01-chefin-finanzen-1440.png`, `k01-chefin-entscheidungen-1440.png` |
| K01.7 | GF | Cockpit „Heute im Einsatz“ | öffnen | „im Bahnbetrieb“: Einsätze mit Funktionen der Baustellensicherung | GRÜN | GRÜN | **GRÜN** | Einsatzliste mit Funktionscodes (u. a. 150 SA, 100 SI, 200 HELFER, 250 BAE) und Sakra-Stern. Foto `k01-chefin-cockpit-1440.png` |
| K01.8 | alle | Anmeldung, App | Seite öffnen | „in deutscher Sprache“ | GRÜN | GRÜN | **GRÜN** | `<html lang="de">` auf Anmeldung und in der App; Oberfläche deutsch („Willkommen zurück“, „Anmelden“, „Passwort vergessen?“). Hinweis: das Manifest trägt `lang: "mul"` (MA-App mehrsprachig), kein Befund |

Nicht im Katalog: „Stand des lokalen Projekts: 29. Oktober 2026“ und „Erstellt aus Handbüchern, aktuellen Modulen und Rollenregeln“ sind Angaben über das Dokument, nicht über die App (Handbücher und Lernkapitel prüft Kapitel 02, K02.8/K02.9).

## Stand

- 30.10.2026 ~18:05Z: **8 Punkte · GRÜN 8 · ROT 0 · FRAGE 0 · offen 0.** Bank 9/9 grün (`npx vitest run src/__tests__/cockpit-k01/ --pool=forks --maxWorkers=1`). Schirm: alle 8 Punkte auf Staging gespielt (1440 px; K01.1, K01.4 auch 390 px).

## Machbarkeit (K1 auf Staging)

Staging ist von K1 aus spielbar: Anmeldung mit `p-rolle-…@josan-test.invalid` und dem Kampagnen-Passwort aus der Umgebung. Hinweis für weitere K1-Spieler: Der Container ist knapp an Speicher; Chromium (`chromium_headless_shell-1248`) läuft stabil erst mit `--renderer-process-limit=1 --disable-features=site-per-process --no-zygote --no-sandbox --js-flags=--max-old-space-size=768`, sonst „Target crashed“.

## Nebenbefunde (nicht Kapitel 01, nur gemeldet)

- GF `/entscheidungen`: Der Kopf „Josan denkt mit“ sagt „Hier ist nichts zu entscheiden; in deiner Lage wartet etwas. (81)“, darunter stehen 434 offene Entscheidungen (324 kritisch). Gehört zu Kapitel 23 (GF) bzw. 11 (Assistent); Foto `k01-chefin-entscheidungen-1440.png`.
