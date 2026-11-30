# Schalter `netz:zwilling_verlauf_1201` — der Zwilling testet eine Einstellung (Schritt 8, Konzept §8 / §10.2)

01.12.2026, M9 (Los F). Migration `20261201003000_netz_zwilling_verlauf.sql` (nach `20261201001200`), Inverse in
`supabase/rollback/`. Standard AUS. Keine Funktion des Motors (Los B) wird umdefiniert.

## Warum
Konzept §8: jede Einstellung des Netzes wird **vor** dem Übernehmen simuliert — der Zwilling spielt die letzten vier
Wochen mit der alten und mit der neuen Einstellung nach und zeigt den Unterschied. Dafür braucht er den Verlauf vom Server.

## Was der Schalter tut
- **AUS (Schlüssel fehlt)**: `netz_zwilling_verlauf()` antwortet 55000, ohne etwas anderes zu lesen. Niemand sonst ruft
  sie auf: alles wie gestern.
- **AN**: die Leitung (gleiche Garde wie `netz_motor_lesen`: Konto `leitung` UND `netz:motor_1201`, sonst 42501) liest
  `netz_zwilling_verlauf(p_tage default 28)` (1–56, sonst 22023): Einstellungen und Stufen, Abläufe (Schritte: Nr,
  Funktion, Frist — ohne Titel), Schutz-Kategorie je Ablauf/Schritt/Signal (vom Server), Feiertage RP, je Funktion die
  Tage ohne Träger und ohne Vertretung, Anzahl der GF-Empfänger, Vorschläge, verfolgte Schritte, Aktionen (Ids, Daten,
  Zahlen, Zustände; Träger und Entscheider nur ja/nein), Dossiers (Modell, Schlüssel, Schritte). **Keine Namen, keine
  Personen-Ids, keine Anlass-Texte, keine Lohntabelle.** Nur Lesen (`stable`).
- Der Zwilling: `src/lib/zwilling/reglerSimulation.js` → `simuliereEinstellung(verlauf, aktuell, neu, { stichtag })`.

## Einschalten (M3)
```sql
update public.app_config set value = value || '{"netz:zwilling_verlauf_1201": "an"}'::jsonb where key = 'read_from';
```
Voraussetzung: `netz:motor_1201` an (sonst 42501).

## Rücksprung
`value - 'netz:zwilling_verlauf_1201'` (nie DELETE): sofort AUS. Inverse (nie automatisch): verweigert (55000), solange
der Schlüssel an ist oder die Steuerung (20261201003100) noch steht; dann fällt nur die Lesefunktion (keine Daten).

## Bänke
`src/lib/zwilling/__tests__/netz-zwilling-verlauf-1201-pglite.test.js`, `netz-regler-simulation.test.js`,
`netz-zwilling-gleichlauf-1201-pglite.test.js` (derselbe Fall durch den echten Motor netz-motor-2 und durch den Zwilling:
gleiche Gesten, gleiche Glocken) — UTC und Berlin.

**Regeln des Zwillings (Ziel motor-3, Stand 01.12):** der Zwilling folgt netz-motor-2, außer in drei Punkten, in denen
er schon das Ziel des Loses motor-3 spielt: (A) ein « nein » auf ein vorgeschlagenes Schließen schließt den Schritt
NICHT (er bleibt offen und wird verfolgt; kein neuer Vorschlag ohne neue Tatsache); (B) kein neuer Zeitabschnitt nach
einem Ausfall > 2 h (Einspruch bleibt, Weitergaben nicht hinfällig); (C) höchstens `max_glocken_pro_empfaenger_tag`
(Standard 3) Glocken je Empfänger und Tag, die GF (Stufe 4) läutet allein, auch wenn sie mehr Empfänger hat als
`max_glocken_pro_lauf`. Der Bericht trennt « würde vorgeschlagen » (Stufe 1) von den geläuteten Glocken.
Der Gleichlauf-Banc prüft nur die Fälle, in denen motor-2 und dieses Ziel übereinstimmen (kein_empfaenger, Obergrenze
in Empfängern, Lohn 0, Einspruch hält die Leiter an). Nach motor-3 nachzutragen: (A), (B), (C) je Empfänger und GF,
strengeres Lohn-Muster (D), n_neu einmal in der simulierten Weitergabe (F), Trennung Stufe 1 / Glocken.
