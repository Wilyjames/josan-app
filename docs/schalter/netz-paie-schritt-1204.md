# Schalter `netz:paie_schritt_1204` — Lohn je Schritt eingestuft (Entscheidung 04.12)

04.12.2026, M10-A3 (Los T14, Zweig `m10/a-t14-1204`, Basis Prod `ecb654f141` + Los T0 `m10/zw-geld-stufe1-1204`).
Migration `supabase/migrations/20261204200300_netz_paie_schritt.sql`, Inverse
`supabase/rollback/20261204200300_netz_paie_schritt_inverse.sql` (**nie automatisch**, Handgriff von M3). Standard AUS
(Schlüssel fehlt). Gesetzt wird die Migration nur von M3 (erst Staging, dann Prod), nach seiner Durchsicht.

## Die Entscheidung
Entscheidung der Eigentümerin vom 04.12: « Lohn **je Schritt** einstufen. Nur die Lohn-Schritte bleiben auf Stufe 1;
der Rest der 14 Lohn-Abläufe darf auf 3. Geld bleibt ≤ 1. » Regel des Konzepts: « Tout ce qui va au Lohn reste au Lohn. »

Seit `20261202000520` (Durchsicht M3 F1/F2) machte **ein** Lohn-Wort irgendwo in einem Ablauf, oder ein als Lohn
eingestufter Eltern-Ablauf, den ganzen Ablauf **und jeden seiner Schritte** zu Lohn (14 Abläufe, 74 Schritte): ein
einziger Schritt « Lohnabzug » hielt `fahrzeug_schaden`, `strafzettel` … ganz auf Stufe 1.

## AUS (Schlüssel fehlt, « aus », « AN », `true` — nur « an » schaltet)
Der Richter von gestern **Byte für Byte**: `netz_motor_schutz` hat den geltenden Körper (`20261202000520`) plus Zeilen
« -- lot T14 », die ohne Schlüssel nichts tun. Banc: `prosrc` ohne diese Zeilen = 000520; md5 aller Klassen und Stufen
des Katalogs (Prod-Modell 28.11, × 4 Aktionen) vor und nach den Entscheidungen vom 02.12 = Basis (die drei Inversen des
Loses in einer verworfenen Transaktion).

## AN (`read_from["netz:paie_schritt_1204"] = "an"`)
**Nur wenn auch `netz:geld_stufe1_1204` (Los T0) AN ist.** Sonst hat der Schlüssel **keine Wirkung**: ein Geld-Schritt,
der nicht mehr Lohn ist, stiege sonst auf 3 (Banc ②: ohne T0 = AUS, md5). Reihenfolge beim Einschalten: T0 zuerst.
- Die Geste **eines Schritts** (nr gesetzt, Modell gelesen, Schritt genau einmal vorhanden) ist « paie » **nur wenn der
  Schritt selbst ein Lohn-Schritt ist**: seine Einstufung ist paie (lebender Fingerabdruck, gehaltene Klasse bei
  veraltetem Fingerabdruck, oder dieselbe Funktion|Titel schon als paie eingestuft — F2 bleibt je Schritt wahr), oder
  seine Funktion / sein Titel trägt ein Lohn-Wort (`personal_lohn`, « Lohnabzug », Urlaub …, Liste von 000480), oder das
  Signal der Geste ist paie. Ein Lohn-Schritt bleibt ≤ 1, wie gestern, vor allem anderen geprüft.
- Ein bekannter Schritt, der **kein** Lohn ist, erbt den Lohn des Ablaufs nicht mehr (Wort woanders, Name, id,
  Eltern-Ablauf). Er behält **alle** anderen Garden: « neu » (nicht eingestuft oder Fingerabdruck veraltet: ≤ 1),
  « extra », seine eigenen Wörter §7, seine eigene Klasse (plan, person, signatur, kunde, geld, irreversibel) — Geld
  bleibt ≤ 1 durch T0.
- Die Geste auf **Ablauf-Ebene** (nr leer: Start, Schließen des Ablaufs) und das Signal allein: **unverändert** (ein
  Ablauf mit einem Lohn-Schritt bleibt auf seiner Ebene paie: der Motor schlägt den Start vor, die Leitung klickt).
  Vorsichtige Wahl — Frage an die Eigentümerin.
- Zweifel (Schritt fehlt im Modell, doppelt, ohne Funktion oder Titel): das Urteil von gestern.
- Der Zwilling folgt ohne eigene Änderung: `netz_zwilling_verlauf` liest `schutz['schritt:…']` über den Richter
  (Banc ②: verlauf.schutz = Richter für jeden Schritt). `netz_motor_stufe`, der Auslöser `netz_motor_stufen_schutz`,
  `netz_motor_stufe_setzen`, `netz_reglage_schutz` werden **nicht** neu definiert: sie rufen den Richter.
- Lese-RPC `netz_paie_schritt_klassen()` (Leitung, 55000 bei AUS, 42501 sonst): je Ablauf und Schritt die Klasse des
  Richters (ids, Nummern, Klassen — nie ein Name, ein Titel, eine Person); `in_kraft` = T0 AN und Entscheidung vom 02.12
  in Kraft.

### Was sich ändert (Banc ②, Prod-Modell 28.11)
Lohn-Abläufe, deren Nicht-Lohn-Schritte frei werden (Klasse AN in Klammern; Geld/Kunde bleiben ≤ 1 durch T0):
`abwesenheit_ersatz` #2 (plan), #3 (kunde) · `arbeitsunfall` #1–#4 · `auslagen` #1, #2, #4, #5 (geld) · `austritt` #2–#6 ·
`fahrzeug_schaden` #1–#4, #6, #7 · `material_verlust` #1–#3 (geld) · `neueinstellung` #4, #5 · `projekt_controlling` #1, #3–#5 ·
`strafzettel` #1–#4, #6 · `tank_beleg_fehlt` #1, #2, #5 · `unterkunft_problem` #1–#4.
Lohn bleiben (≤ 1): die 31 Lohn-Schritte der Analyse Verteilung (z. B. `abwesenheit_ersatz` #1 und #4) und
`material_verlust#5` (hier als paie eingestuft; die Analyse setzt ihn ebenfalls auf 1 — strenger, nie lockerer).
`monatsabschluss_lohn`, `urlaub_antrag`, `vorschuss`: ganz Lohn, unverändert.

## Kontrolle nach dem Einschalten
Einschalten (nur M3, Staging, dann Prod; T0 muss AN sein):
```sql
update public.app_config set value = value || '{"netz:paie_schritt_1204":"an"}'::jsonb where key = 'read_from';
```
Danach (nur lesen):
```sql
-- 1. ein Lohn-Schritt bleibt paie / ≤ 1, ein Nicht-Lohn-Schritt desselben Ablaufs nicht
select public.netz_motor_schutz('abwesenheit_ersatz', 1, null), public.netz_motor_schutz('abwesenheit_ersatz', 2, null);
select public.netz_motor_stufe('weitergeben', 'abwesenheit_ersatz', 1, null, false) ->> 'stufe',
       public.netz_motor_stufe('weitergeben', 'abwesenheit_ersatz', 2, null, false) ->> 'stufe';
-- erwartet: paie | plan ; 1 | 3
-- 2. der Ablauf selbst bleibt paie
select public.netz_motor_schutz('abwesenheit_ersatz', null, null);   -- erwartet: paie
```
Im Cockpit (Leitung, mit `netz:stufe3_vorschlag_1204` AN) zählt « Lohn (Stufe 1) » nur noch die Lohn-Schritte.

## Rückweg
1. Sofort: Schlüssel AUS — der Richter von gestern:
   ```sql
   update public.app_config set value = value - 'netz:paie_schritt_1204' where key = 'read_from';
   ```
2. Ganz zurück (nur M3, von Hand, nach Schritt 1, **nach** dem Inversen von 20261204200320):
   `supabase/rollback/20261204200300_netz_paie_schritt_inverse.sql`. Verweigert (55000), solange der Schlüssel « an »
   ist oder 20261204200320 noch steht. Stellt `netz_motor_schutz` (000520) Byte für Byte wieder her und entfernt die
   sechs neuen Funktionen. Keine Daten. Die Inversen von T14 vor dem Inversen von T0 spielen.

## Bancs
- `src/lib/zwilling/__tests__/netz-paie-schritt-1204-pglite.test.js` (unter `/tmp/m10-banc.lock`): ① AUS = Basis (md5
  Klassen und Stufen, vor/nach den Entscheidungen, « aus » / « AN » / `true`), `prosrc` ohne « -- lot T14 » = Startkörper;
  ② ohne T0 keine Wirkung; mit T0: jeder Lohn-Schritt der Analyse bleibt paie (≤ 1), sonst nur `material_verlust#5`;
  die Ablauf-Geste unverändert; nur vorher-paie-Gesten ändern sich; Geld ≤ 1; neuer Schritt = « neu »; doppelte nr =
  gestern; Schlüssel 1 × je Anweisung; Zwilling = Richter; ③ kunde (eigene Fiche); ④ RPC (55000, 42501, keine Namen);
  ⑤ Rechte; ⑥ Inverse (55000, Reihenfolge, Körper zurück, erneut anwendbar).

## Fragen an die Eigentümerin / M3
1. **Ablauf-Ebene**: Start und Schließen eines Ablaufs mit einem Lohn-Schritt bleiben paie (≤ 1). Soll der Start
   eines solchen Ablaufs (z. B. `fahrzeug_schaden`) automatisch werden, solange der Lohn-Schritt selbst auf 1 bleibt?
2. **Lohn-Wörter in Titeln**: ein Schritt mit « Urlaub » oder « Lohn » im Titel bleibt Lohn (z. B.
   `urlaub_antrag#2` « Urlaub mit dem Wochenplan abgleichen »). Strenger als nötig — so gewollt?
3. `material_verlust#5` « Materialbestellung für den Ersatz auslösen » ist im Modell als paie eingestuft: in der
   Einstufung auf geld oder frei umstellen?
