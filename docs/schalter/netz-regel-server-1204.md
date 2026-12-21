# `netz:regel_server_1204` — Schalter `netz:regel_server_1204` (Server + Edge) — Regeln der Datei am Server berechnet

04.12.2026, M10, Los T2 (Familie c). Migrationen `20261204200220_netz_regel_server.sql` (Gruppe „regel“) und
`20261204200230_netz_motor_t2.sql` (Motor, gemeinsam mit `netz:kette_start_d2_1204`). Standard **AUS**.

## Was jetzt am Server berechnet wird
`regel:tausch_offen` (S02 → `schicht_tausch`): dieselbe Definition wie `tauschOffenQuelle` (Datei der Entscheidungen):
Antrag in `state:sonstige_antraege.antraege` mit `typ = tausch`, nicht gelöscht (`deletedAt` leer oder `false`), Status nicht
`abgelehnt`, `abgezogen`, `umgesetzt`, `entfallen`, `genehmigt`. Objekt = Id. Gelesen: `id`, `typ`, `status`, `deletedAt` —
nie Name, Ziel-Mitarbeiter, Grund, Datum.

## Nicht am Server (bewusst)
- `nachweis_laeuft_ab` (S14), `pflicht_vor_einsatz` (S15), `ma_nicht_planbar` (S16): brauchen Plan, Nachweise, Qualifikationen
  und den Stamm (trägt Lohn) — nicht sauber in SQL. `nachweis_ablauf` hat jetzt S17 (Kette) am Server.
- `ln_fehlt` (S40 → `ln_anforderung`) und `kraftstoff_offen` (S64 → `tankbeleg`): Module LN und Kraftstoff sind für dieses Los
  gesperrt. **Plan unten.** Der Motor beurteilt diese Regeln weiter mit `null` (nie geschlossen) — auch bei AN.

## Was der Schalter tut
- **AUS**: Edge ruft die Gruppe nicht; `netzLauf` bekommt keine `regeln`; Motor = gestern.
- **AN**: Edge: Gruppe „regel“ → Quelle `regel:` → **nur** die Verbindungen (S02), kein abgeleitetes „melden“ aus der Aufgabe
  (das macht weiter die App). Vorschlag Stufe ≤ 1. Motor: `regel:tausch_offen` beurteilt (Antrag entschieden → Fakt weg →
  „signal_weg“), nur wenn die Gruppe gelesen wurde.

## Plan für ein späteres Los mit M3 (LN, Tank) — NICHT programmiert
1. **`kraftstoff_offen` → S64 `tankbeleg`.** Quelle: Tabelle `public.kraftstoff_anfragen`; Regel der App
   `kraftstoffOffenZahl` (`src/modules/kraftstoff/logic.js`): `status = 'eingereicht'`. Neue Funktion
   `tagesbericht_netz_ereignisse_kraftstoff()` (Muster 200220): liest **nur** `id`, `status`, `created_at` (Fenster 30 Tage);
   nie `betrag_*`, `km_*`, `mitarbeiter_id`, Adressen, Notizen. Fakt `kraftstoff:offen` / Objekt = Id. Argent: S64 bleibt
   **Stufe ≤ 1**, `tankbeleg` im Motor als paie/geld einstufen (prüfen: `netz_motor_schutz('tankbeleg', …)`; falls nicht,
   `netz_motor_stufen`-Eintrag durch die Fenster der Reglage, nicht hier). Ende: B07 (`kraftstoff_anfrage_abgelehnt`) existiert.
   Zu klären mit M3: Leserecht der Funktion auf `kraftstoff_anfragen` (RLS, definer), und ob die Regel `beleg_fehlt`
   mitkommt (eigene Definition `belegFehlt`, nicht in SQL nachbauen ohne den Kraftstoff-Verantwortlichen).
2. **`ln_fehlt` → S40 `ln_anforderung`.** Quelle der App: Radar `lnLeistungOhneNachweis` (`src/modules/ln/postfach.js`):
   bestätigte Erwartung mit Stand `LN_FEHLT` aus der Deckung (Plan × LN-Dokumente) — **keine** einzelne Tabelle; Rückfall
   der Hülle `lnFehlt`. Vorschlag: Das LN-Modul schreibt seine Erwartungen mit Stand in eine eigene Tabelle (oder `app_state`),
   dann liest eine D2-Funktion nur `sid`/Id + Stand. Ohne diesen Schritt ist die Regel am Server nicht sauber berechenbar.
   Verantwortlich: die Fenster des LN-Moduls; M3 entscheidet die Reihenfolge.
3. Für beide: Schlüssel `netz:regel_server_<datum>` je Regel, Gruppe in `T2_REGELN` aufnehmen, Motor-Zweig in
   `netz_motor_fakt_da` um die Art erweitern (die Liste ist geschlossen: `kette:aufnahme`, `kette:erneuerung_nachweis`,
   `regel:tausch_offen`), Bank wie `netz-t2-starter-1204-pglite`.

## Einschalten (M3)
1. Migrationen 20261204200220, dann 20261204200230.
2. Edge `netz-vorschlaege` neu verteilen (`LAUF_VERSION` 2026-12-04.1).
3. `update public.app_config set value = value || '{"netz:regel_server_1204": "an"}'::jsonb where key = 'read_from';`

## Rücksprung
`value - 'netz:regel_server_1204'`: sofort AUS. Inversen nur von Hand, nur bei AUS (sonst 55000).

## Bank
`netz-t2-starter-1204.test.js` (③ Regel ohne „melden“) und `netz-t2-starter-1204-pglite.test.js` (⑤, ⑥, ⑦, ⑧).
