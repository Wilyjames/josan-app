# `netz:stufe3_vorschlag_1204` — Schalter `netz:stufe3_vorschlag_1204` — Vorschlag « Alles auf Stufe 3 außer Lohn und Geld » (Entscheidung 04.12)

04.12.2026, M10-A3 (Los T14, Zweig `m10/a-t14-1204`). Migration `supabase/migrations/20261204200320_netz_stufe3_vorschlag.sql`,
Inverse `supabase/rollback/20261204200320_netz_stufe3_vorschlag_inverse.sql` (**nie automatisch**). Client:
`src/modules/tagesbericht/stufe3Vorschlag.js`, Karte `components/Stufe3VorschlagKarte.jsx`, im Cockpit mit **einer** Zeile
montiert. Standard AUS (Schlüssel fehlt). Schlüssel **Server und Client**.

## Die Entscheidung
« Tout doit se faire le plus automatique possible, au niveau 3. Sauf la paie. » und « L'argent reste ≤ 1 »: ein
**Vorschlag**, den die Leitung mit « Übernehmen » anwendet, versioniert und mit einem Klick zurücknehmbar. Der Zwilling
schreibt nie; der Server entscheidet (weiße Liste).

## Was der Vorschlag ist
Seit der Entscheidung vom 02.12 ist der Standard 3. Unter 3 bleiben, ohne Lohn oder Geld zu sein, nur die genaueren
**Zeilen** von `netz_motor_stufen` (Ablauf / Schritt / Signal auf 1 oder 2). Der Vorschlag hebt **diese Zeilen** auf 3.
Nie angefasst: `stufen_standard`, `stufe_max`, `testmodus` (eine gewollte Pause wird nicht aufgehoben) und eine Zeile auf
0 (« Aus », von Hand gewollt). Eine Zeile bleibt, mit Grund: `lohn` (Richter paie — mit `netz:paie_schritt_1204` je
Schritt), `geld` / `kunde` (Richter geld/kunde oder Regel von T0, ob dessen Schlüssel AN ist oder nicht; « kunde » nur
frei unter `netz:kunde_stufe3_1204`), `neu` (nicht eingestuft), `aus` (Stufe 0), `kennung` (Zeile mit uuid: nur in der
Steuerung, ohne Kennung gezeigt).

## AUS (Schlüssel fehlt, « aus », « AN », `true`)
Beide RPC antworten 55000 **vor** jedem Lesen; keine bestehende Funktion wird neu definiert (Banc ①). Die Karte wird nie
montiert: das Cockpit von gestern Byte für Byte (md5 der 8 Ansichten von `_qv2-aus-faelle.js` auf der Basis
`08c33c7417`, Banc `netz-stufe3-vorschlag-1204-aus.test.jsx`).

## AN (`read_from["netz:stufe3_vorschlag_1204"] = "an"`, dazu `tagesbericht:netz`; nur die Leitung)
- Server: `netz_stufe3_vorschlag()` (LESEN; 42501 ohne Leitung; 55000, solange die Entscheidung « alle Abläufe » vom
  02.12 nicht gilt) → `{ version, stand, stufen, aenderungen, bleibt, zaehlung, grundeinstellung, schalter, letzte }`.
  `netz_stufe3_vorschlag_uebernehmen(p_stand, p_grund, p_version, p_simulation)`: die Liste wird **am Server neu
  berechnet** (der Client schickt keine Zeile); PT409 wenn Version oder Vorschlag sich geändert haben; 22023 ohne Grund
  (3–280) oder wenn nichts zu ändern ist; dann der **bestehende** Weg der Steuerung `netz_steuerung_anwenden('{}', Liste,
  « Stufe-3-Vorschlag: » || Grund, Version, Simulation)`: angekündigte Simulation derselben Person, desselben Entwurfs,
  auf dem aktuellen Stand (55000 sonst), Garde von `netz_motor_stufe_setzen` und Auslöser (Lohn ≤ 1, « neu » ≤ 1),
  **eine** Version in `netz_steuerung_versionen`.
- « Zurücksetzen »: `netz_stufe3_vorschlag_zuruecksetzen(p_grund, p_version)` — nur die Zeilen, die der letzte übernommene
  Vorschlag auf 3 gehoben hat und die noch auf 3 stehen, gehen auf ihre Stufe aus der Momentaufnahme davor zurück; eine
  Version « zurueck »; ohne Simulation (eine Senkung). **Nicht** `netz_steuerung_zurueck`: unter der Entscheidung vom 02.12
  setzt dieser Weg Lohn-Zeilen auf 0 und den Standard auf 1 (R5), wenn die Ziel-Version nicht die vor der Entscheidung ist
  (Banc ⑤, in einer verworfenen Transaktion festgestellt).
- Karte (Cockpit, Leitung): liest **nichts** vor « Vorschlag laden » (1 Aufruf); « Simulieren » = 1 Lesen des Verlaufs +
  der schnelle Zwilling (Los P, 4 Wochen, im Browser, 0 Schreiben) + Ankündigung der Simulation (bestehender Weg);
  « Übernehmen » = 1 Aufruf; « Zurücksetzen » = 1 Aufruf; « Abbrechen » und Abbau stoppen die Rechnung (AbortController,
  kein Timer bleibt offen). Darstellung: Klassen des Planungsassistenten (pa2), zwei Schriftstärken, kein Emoji (Banc Chromium
  390/1280, hell/dunkel, Schlüssel-Karte der Prod).

## Kontrolle nach dem Einschalten
```sql
update public.app_config set value = value || '{"netz:stufe3_vorschlag_1204":"an"}'::jsonb where key = 'read_from';
-- (als Leitung in der App) « Vorschlag laden » ; danach in der DB nur lesen:
select version, art, grund from public.netz_steuerung_versionen where grund like 'Stufe-3-Vorschlag: %' order by version desc limit 3;
```

## Rückweg
In der App: « Zurücksetzen » (neue Version, exakte Senkung). Schlüssel AUS: Karte weg, RPC 55000; die übernommenen Zeilen bleiben (sie
sind eine Version der Steuerung, zurücknehmbar dort). Ganz zurück: Inverse (55000 unter dem Schlüssel), **vor** den
Inversen von 200310 und 200300.

## Bancs
- `src/lib/zwilling/__tests__/netz-stufe3-vorschlag-1204-pglite.test.js`: ① AUS 55000, keine Neudefinition; ② 42501,
  55000 vor der Entscheidung; ③ Liste, Gründe (lohn, geld, neu, aus, kennung ohne uuid), Zählung, Lohn je Schritt
  befreit `abwesenheit_ersatz#2`, nie #1; ④ Übernehmen: 22023 / PT409 / 55000 ohne Simulation, dann **eine** Version, die
  Zeilen auf 3, Lohn / Geld / 0 / Grundeinstellung unverändert, Entscheidung vom 02.12 weiter in Kraft; ⑤ Zurücksetzen:
  der allgemeine Weg wäre falsch (festgestellt, verworfen); die eigene Senkung: 42501 / 22023 / PT409, dann eine Version,
  Zeilen exakt von davor, Entscheidung und Grundeinstellung unverändert; ⑥ Rechte; ⑦ Inverse.
- `src/modules/tagesbericht/__tests__/netz-stufe3-vorschlag-1204.test.jsx` (Schlüssel, Garden, Ansicht, Karte: 0 Aufruf
  vor dem Klick, Reihenfolge der Aufrufe, Abbrechen) und `-aus.test.jsx` (AUS = md5 der Basis).

## Fragen an die Eigentümerin
1. Soll « Übernehmen » auch eine gewollte **Pause** (Grundeinstellung unter 3, Testbetrieb) aufheben? Heute: nein, nur
   gezeigt (Steuerung › Global).
2. Lohn-Schritte bleiben auf **1** (vorschlagen). Oder 0 (aus)?
