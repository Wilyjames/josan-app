# Schalter `glocke:team_gruppe` und `glocke:team_alle` (HOTFIX team-glocke, 11.11.2026)

## Worum es geht
Nachrichten in Team-Gruppen (`team_gruppe_senden`, `…_dringend_senden`, `…_zitat_senden`, `team_anhang_senden`) und im Fil „Alle“ (`team_alle_senden`, `team_alle_zitat_senden`) legten bisher **keine** Glocken-Meldung an (nur die Unterweisung mit Lesebestätigung). Messung Prod 7 Tage: kein einziger Typ `team_*`.

Mit dem Schalter AN legt ein Trigger (AFTER INSERT) für jedes **andere** aktive Mitglied eine Meldung an: Typ `dispo_nachricht`, Titel „Team · <Gruppe>“ / „Team · Alle“, Text „Neue Nachricht von <Vorname>“ — nie der Nachrichtentext. Der Autor bekommt nichts, Nicht-Mitglieder bekommen nichts. Ziel: `{ dispoTeam: "g:<gruppe>" | "alle", team: { art, gruppeId } }` → öffnet den richtigen Faden (KommTeam `dtZielFaden`, MA „Für dich“).

## Schalter
- `app_config.read_from["glocke:team_gruppe"] = "an"` → Gruppen-Glocke AN.
- `app_config.read_from["glocke:team_alle"] = "an"` → Alle-Glocke AN (eine Meldung je Mitglied von „Alle“, also je aktivem Konto Disposition/Mitarbeiter).
- Fehlt → AUS (Standard): wie bisher, Wort für Wort.
- Migration: `20261111428000_hotfix_team_glocke.sql`.

## Einschalten / Zurück
Ein: Wert setzen, sofort wirksam. Aus: Wert entfernen. Keine Daten werden geändert.

Bank: `src/__tests__/hotfix-team-glocke-1111/`.
