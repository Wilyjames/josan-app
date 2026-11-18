# Schalter `glocke:team_gruppe` und `glocke:team_alle` (HOTFIX team-glocke, 11.11.2026)

## Worum es geht
Nachrichten in Team-Gruppen (`team_gruppe_senden`, `…_dringend_senden`, `…_zitat_senden`, `team_anhang_senden`) und im Fil „Alle“ (`team_alle_senden`, `team_alle_zitat_senden`) legten bisher **keine** Glocken-Meldung an (nur die Unterweisung mit Lesebestätigung). Messung Prod 7 Tage: kein einziger Typ `team_*`.

Mit dem Schalter AN legt ein Trigger (AFTER INSERT) für jedes **andere** aktive Mitglied eine Meldung an:
- Typ `team_nachricht`, Titel = Gruppenname („Alle“), Text „Neue Nachricht von <Vorname>“ — nie der Nachrichtentext.
- **Gebündelt**: eine Meldung je (Gespräch, Empfänger) — `tgn:<gruppe>:konto:<p>` / `tan:alle:konto:<p>`. Jede neue Nachricht aktualisiert sie (wieder ungelesen, oben, Push nach den bestehenden Einstellungen).
- Nie an den Autor, nie an Nicht-Mitglieder, ausgetretene Mitglieder, inaktive Konten, Testkonten, und nicht an wer das Gespräch archiviert hat (`team_chat_archiv`). Stummschaltung gibt es für Team-Gruppen und Alle nicht (nur Dispo-Gruppe und DM, unverändert).
- Adresse `an = konto:<Empfänger>` (HF-GLOCKE-AN, `20261118120000`): ohne Adresse liefert keine Glocke die Zeile aus (`passtZuWho`). Alte Zeilen ohne Adresse wurden gezielt nachgetragen (kein DELETE).
- Ziel trägt `tab: "chat"` (HF-GLOCKE-ZIEL, `20261118130000`): der Mitarbeiter landet in Team, die App öffnet die Gruppe bzw. „Alle“ (`maTeamStart`). Alte Zeilen gezielt nachgetragen.
- Ziel `{ dispoTeam: "g:<gruppe>" | "alle", team: { art, gruppeId }, nachricht }` → öffnet den richtigen Faden (KommTeam `dtZielFaden`, MA „Für dich“).

## Schalter
- `app_config.read_from["glocke:team_gruppe"] = "an"` → Gruppen-Glocke AN.
- `app_config.read_from["glocke:team_alle"] = "an"` → Alle-Glocke AN.
- Fehlt → AUS (Standard): wie bisher, Wort für Wort.
- Migration: `20261111430100_hotfix_team_glocke.sql` (wiederholbar).

## Wechselwirkung
`read_from.glocke_fremde_fest` (111800, heute AUS): wird er AN, überspringt er die Aktualisierung einer gebündelten Meldung, wenn ein **anderer Mitarbeiter** schreibt — die Meldung bleibt dann auf dem alten Stand.

## Einschalten / Zurück
Ein: Wert setzen, sofort wirksam. Aus: Wert entfernen. Keine Daten werden geändert.

Bank: `src/__tests__/hotfix-team-glocke-1111/`. Preuve Postgres 16: `docs/a-mig-preuve-hotfix-team-glocke-1111.md`.
