# Schalter `netz:steuerung_1201` — die Steuerung des Netzes (Schritt 6, Konzept §8)

01.12.2026, M9 (Los E). Migrationen `20261201003100_netz_steuerung.sql` und `20261201003200_netz_steuerung_tor.sql`
(nach `20261201003000`), Inversen in `supabase/rollback/`. Standard AUS. Die Steuerung **ruft** die RPC des Motors
(`netz_motor_einstellungen_setzen`, `netz_motor_stufe_setzen`) auf, mit allen ihren Prüfungen (Schutz §7 → 22023, PT409,
globaler Standard höchstens 1). 003200 definiert genau diese zwei RPC aus ihrem Körper von `20261201001300`
(netz-motor-2) neu, Byte für Byte gleich bis auf **eine** Garde-Zeile.
Bildschirm: Schalter **nur am Client** `zwilling:steuerung_1201` (nicht in ETAT-CIBLE), Block „Steuerung des Netzes“ in
„Vorschläge des Netzes“ (Abläufe), nur Leitung.

## Warum
Konzept §8: jede Einstellung ist **versioniert** (wer, wann, warum), **vorher simuliert** (der Zwilling spielt vier echte
Wochen nach) und **mit einem Klick umkehrbar**.

## Was der Schalter tut
- **AUS (Schlüssel fehlt)**: die vier RPC antworten 55000, sonst wird nichts gelesen. Alles wie gestern.
- **AN** (Leitung: Konto `leitung` UND `netz:motor_1201`, sonst 42501):
  - `netz_steuerung_simulation_melden(werte, stufen, version, ergebnis)`: meldet eine Simulation (Zusammenfassung in Zahlen);
    → `simulation_id`, gültig 30 Minuten.
  - `netz_steuerung_anwenden(werte, stufen, grund, version, simulation)`: übernimmt — **Regel „keine Übernahme ohne
    Simulation“** (sonst 55000): Simulation derselben Person, **derselben** Änderung (md5 von Werten und Stufen), auf dem
    **aktuellen** Stand (gleiche Version, gleiche Stufen wie bei der Simulation), höchstens **30 Minuten** alt, **einmal**
    verwendbar. Grund Pflicht (3–300 Zeichen, sonst 22023). Eine neue Version (`netz_steuerung_versionen`: Werte, Stufen,
    wer, wann, warum, Simulation und ihr Ergebnis). Ein Schutz-Element über seiner Grenze: 22023, **alles** zurückgerollt.
  - `netz_steuerung_zurueck(version, grund)`: stellt eine frühere Version wieder her, **als neue Version** (nie Umschreiben
    der Geschichte); ohne Simulation (ein Klick), Grund Pflicht. `schutz_extra` wird nie kleiner (Vereinigung); eine Stufe
    über einer seither gewachsenen Schutzgrenze wird gedeckelt (Lohn 0, sonst 1); eine **später angelegte** Stufenzeile
    kann nicht gelöscht werden (kein DELETE) und wird auf den sicheren Wert gesetzt (1, Lohn 0) — in der Antwort
    `nicht_exakt` genannt.
  - `netz_steuerung_versionen()`: die letzten 50 Versionen (von: „ich“ oder die Rolle, nie ein Name).
- **Kein Umweg (003200)**: bei AN verweigern `netz_motor_einstellungen_setzen` und `netz_motor_stufe_setzen` jeden direkten
  Aufruf (55000); nur `netz_steuerung_anwenden` / `netz_steuerung_zurueck` setzen für ihre eigene Transaktion die lokale
  Einstellung `josan.netz_steuerung` = 'an' (set_config, transaktionslokal; `pg_catalog` ist über die API nicht erreichbar).
  AUS: genau das Verhalten von netz-motor-2. Eine Änderung von **vor** dem Einschalten wird beim ersten Schritt als
  „Ausgangslage“ festgehalten.

## Einschalten (M3)
```sql
update public.app_config set value = value || '{"netz:steuerung_1201": "an", "netz:zwilling_verlauf_1201": "an", "zwilling:steuerung_1201": "an"}'::jsonb where key = 'read_from';
```
Voraussetzung: `netz:motor_1201` an.

## Rücksprung
`value - 'netz:steuerung_1201'` (und `- 'zwilling:steuerung_1201'` für den Bildschirm): sofort AUS. Inverse (nie
automatisch): 003200 zuerst (verweigert 55000, solange der Schlüssel an ist; gibt die Körper von 001300 Byte für Byte
zurück), dann 003100 (verweigert 55000, solange der Schlüssel an ist oder Versionen/Simulationen da sind; Tabellen bleiben).

## Bänke
`src/lib/zwilling/__tests__/netz-steuerung-1201-pglite.test.js`, `src/modules/tagesbericht/__tests__/netz-steuerung.test.jsx`,
`netz-steuerung-aus.test.jsx` (UTC und Berlin).
