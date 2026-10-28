# RETEST Zeiterfassung (c) — 28.10.2026, 18:55–19:10 UTC · Zweig ext/retest352-sakra (Basis 8b5fefa15 = Staging 3.5.4)

Entscheid Koordinator PR #20 6474343483: (c) mit gestellter Uhr; scheitert der Weg → (1)–(3) lokal als PGlite-Bank.
Keine Bilder (Datenschutz-Entscheid 6474324135).

## Weg (c) mit gestellter Uhr: Befund — nicht gangbar
- Playwright `page.clock` auf Mo 02.11.2026 09:00 Berlin, Rolle einsatzleiter.
  - Uhr vor der Anmeldung gestellt: das Formular bleibt stehen (63 s, keine Fehlermeldung).
  - Echt angemeldet, dann Uhr gestellt + neu geladen: « Deine Sitzung ist abgelaufen. Bitte melde dich erneut an. »
- Ursache: das Supabase-Token gilt ~1 h nach SERVER-Zeit; der Client mit +5 Tagen hält es für abgelaufen.
  Gegen das Staging-Backend lässt sich ein Novembertag also nicht spielen, egal ob über vite oder die Staging-URL.
- Kein Einsatz angelegt, nichts auf Staging geschrieben.
- Abweichung vom Wortlaut: gespielt gegen die Staging-URL selbst statt `npx vite` — gleicher Code (8b5fefa15),
  kein Risiko eines lokalen Hosts, der auf Produktion zeigt; die Sitzungssperre ist clientseitig und trifft beide gleich.

## Ersatzweg: Bänke lokal (8b5fefa15)
| Bank | Ergebnis |
|---|---|
| `src/__tests__/ext20/ext20-zeiterfassung-sakra-pglite.test.js` (Server-Tür, PGlite) | 34/34 grün |
| `src/modules/zeitbefund/__tests__/ext20-sakra-schreibt-fuer-seine-schicht.test.jsx` (Tür + Schirm) | 22/22 grün |
| NEU `src/modules/zeitbefund/__tests__/retest352-sakra-ablauf.test.jsx` (Ablauf (1)–(3) am Schirm) | 3/3 grün; auf 7b6f59890 (vor EXT-20) 2/3 rot |

- (1) Sakra trägt die Ist-Zeit des Kollegen derselben Schicht ein → gespeichert: OK (PGlite ① 4 Fälle, Schirm, neue Bank).
- (2) Sakra für MA einer anderen Baustelle → abgelehnt (42501 am Server, Refus an der Tür, nichts gespeichert): OK; ebenso anderer Tag.
- (3) lohn korrigiert → gespeichert, Stempel « geprüft »; danach Sakra 42501 / Refus; am Sakra-Schirm ist die geprüfte Zeile gesperrt (disabled), seine eigene bleibt offen; Lohn-Sicht zeigt Plan · Ist (Sakra/Team) · Ist (Lohn-Manager) mit Chip « geprüft »: OK.
Grenze: lokal mit erfundener Welt (Demo-Speicher bzw. PGlite), nicht gegen Staging-Daten.
