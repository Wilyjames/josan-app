# `netz:stufen_1201` — Schalter `netz:stufen_1201` — Stufen 2 und 3 des Netz-Motors

01.12.2026, M9. Migration `20261201001000_netz_motor_grund.sql` (`netz_motor_stufe`). Standard AUS.

## Warum
Q-A (30.11): Stufen 2 (automatisch mit Einspruch) und 3 (automatisch) sind geöffnet — aber erst nach vier Wochen Simulation,
schriftlicher Entscheidung der Eigentümerin und GO des Koordinators M3.

## Was der Schalter tut
- **AUS**: jede Aktion des Motors wird auf Stufe 1 begrenzt (`vorgeschlagen`; die Leitung bestätigt mit
  `netz_motor_entscheiden(id,'ja')` oder lehnt ab). Die vorgeschlagene Verteilung (Einstellung `stufen_standard`:
  schliessen 3, erinnern 3, starten 2, weitergeben 2) bleibt **wirkungslos** — der Testmodus zeigt sie trotzdem (simuliert).
- **AN**: die eingestellte Stufe gilt: Ablauf / Schritt / Signal (`netz_motor_stufen`; eine 0 irgendwo = AUS; sonst das
  Genaueste), begrenzt durch `stufe_max`. Stufe 2 = `wartet` bis `faellig_ab` (Standard 24 h, `einspruch_stunden`); die Leitung
  kann bis dahin `nein` sagen (→ `eingespruch`, nichts geschieht). Stufe 3 = beim Lauf ausgeführt.
- **Schutz §7 am Server, immer**: Lohn/Urlaub/Abwesenheit/Zeitbefund/Stundenzettel, Entscheidung über eine Person,
  Unterschrift, Kunde, ausgehendes Geld, Unumkehrbares (+ `schutz_extra`, nur erweiterbar) → höchstens Stufe 1.
  `netz_motor_stufe_setzen` verweigert mehr (22023); eine direkt geschriebene Zeile wird vom Trigger auf 1 gesetzt
  (`gewollt` und `schutz` bleiben als Spur).

## Einschalten
```sql
update public.app_config set value = value || '{"netz:stufen_1201": "an"}'::jsonb where key = 'read_from';
```
## Rücksprung
`value - 'netz:stufen_1201'`: sofort alles Stufe 1 — auch wartende Aktionen: der Motor beurteilt die Stufe beim Ausführen
neu und stellt sie auf `vorgeschlagen` zurück. Inverse: siehe `netz-motor-1201.md`.
## Bank
`src/lib/zwilling/__tests__/netz-motor-1201-pglite.test.js` ③ ⑥ ⑧.

## Nachbesserung (Los „netz-motor-2“, 20261201001300, 01.12.2026)
- **R5**: `stufen_standard` ist jetzt **1 überall** (`netz_motor_standard`); der globale Standard kann 1 nicht mehr
  übersteigen (`netz_motor_stufe` deckelt; `netz_motor_einstellungen_setzen` verweigert 2/3 mit 22023). Stufe 2/3 öffnet man
  **Element für Element** (`netz_motor_stufe_setzen('ablauf'|'schritt'|'signal', element, aktion, stufe, grund)`).
  Die Q-A-Verteilung (schliessen 3, erinnern 3, starten 2, weitergeben 2) bleibt nur ein **dokumentierter Vorschlag**, wirkungslos.
- **R4 Schutz**: zusätzlich krank / AU / Krankmeldung, Überstunden / Mehrarbeit, Vorschuss, Spesen (→ Lohn = `paie`),
  Lieferschein (→ `kunde`), Wochenplan / Plansperre / KW (→ `plan`, höchstens 1). **Lohn (`paie`) = Stufe 0**: nichts, nicht einmal
  vorgeschlagen, der Schritt wird nicht verfolgt (wie `SCHUTZ.paie` in `verdrahtungKern.js`); `netz_motor_stufe_setzen` > 0 → 22023,
  eine direkt geschriebene Zeile → 0 (Spur `gewollt`, `schutz`).
- **R3c**: geht dieser Schlüssel AN, beginnt jede laufende Eskalation wieder bei Stufe 1 (`netz_motor_uhr.stufen_seit`).
Bank: `src/lib/zwilling/__tests__/netz-motor-2-1201-pglite.test.js` (R4, R5, R3c).

## Nachbesserung 3 (Los „netz-motor-3“, 20261201001500/001600, 01.12.2026)
Vorbehalt C (blockierte diesen Schlüssel): Einstellung `max_glocken_pro_empfaenger_tag` (Standard 3) — höchstens so viele
Motor-Glocken je Person und Berliner Tag; Stufe 4 zählt als eine Einheit „GF“ im Plafond pro Lauf; der Rückstand wird beim
Einschalten in Tranchen von N Schritten pro Werktag gestartet (nicht mehr alle zum `stufen_seit`). Einspruch/Ablehnung einer
Erinnerung gilt über das Einschalten hinweg (B). Bleibt: AN erst nach 4 Wochen Simulation, schriftlicher Entscheidung der
Eigentümerin und GO von M3. Details: `netz-motor-1201.md`, Abschnitt „Nachbesserung 3“.
