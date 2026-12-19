# `netz:pause_fragt_1204` — Schalter `netz:pause_fragt_1204` — die echte Pause: « Automatik pausieren » = alles « fragt vorher »

04.12.2026, M10-A10 (Los T11, Branche `m10/a-t11-1204`). Schlüssel **Server UND Client** (`read_from`). Standard AUS
(Schlüssel fehlt). Nur « an » schaltet ein; fehlt, « aus », « AN », Karte unlesbar: AUS.
Konzept des Zwillings, « Le pilotage »: « Automatik pausieren (tout repasse à « fragt vorher ») ». Bisher (netz-cockpit-1202)
schickte ⏸ das Netz in den **Testbetrieb** (`netz_steuerung_zurueck` auf eine Testversion): nichts wurde mehr ausgeführt,
auch kein « Ja » der Leitung. Das ist nicht « fragt vorher ».

## AUS
- Server: `netz_pause_fragt_status/_setzen/_fortsetzen` antworten **55000** vor jeder anderen Lesung; nichts geschrieben;
  die zwei Tabellen bleiben leer (eine Zeile `aktiv=false`). **Keine** bestehende Funktion neu definiert (Motor, Steuerung,
  Verlauf des Zwillings unverändert).
- Client: das Cockpit der Leitung von gestern, **Byte für Byte** (Banc `netz-t11-1204-aus.test.jsx`, inkl. automatisch /
  fragt vorher / Testbetrieb); kein neuer Aufruf.

## AN (nur Leitung: `netz_steuerung_leitung()`; 42501 sonst, 55000 Steuerung aus)
- Ort: im Cockpit, unter « Steuern », eine Karte « Automatik pausieren – das Netz fragt vorher » (`NetzCockpit.jsx`: ein
  Import, eine Zeile; nur mit dem Recht der Steuerung). Eine Lesung `netz_pause_fragt_status()` beim Montieren.
- ⏸ (mit Bestätigung) → `netz_pause_fragt_setzen()`: die globale Obergrenze `stufe_max` geht auf 1; `netz_motor_stufe`
  (unverändert: `least(stufe, stufe_max)`) gibt damit für jeden Ablauf, Schritt, jedes Signal höchstens 1: das Netz
  **schlägt vor**, die Leitung sagt Ja oder Nein. Das Netz **bleibt im echten Betrieb** (testmodus unverändert): ein « Ja »
  wird ausgeführt. Eine neue Version der Steuerung (wer, wann, warum); der Stand davor bleibt gespeichert. Eine Senkung:
  ohne Simulation, wie jede Senkung der Steuerung.
- ▶ (mit Bestätigung) → `netz_pause_fragt_fortsetzen()`: `stufe_max` zurück auf **den Wert vor der Pause** (nie mehr, nie 3
  von selbst); eine neue Version (« zurueck » auf die Version vor der Pause). Die Pause hat nichts anderes berührt (keine
  Stufenzeile, kein Standard, kein Schutz, keine Uhr des Motors): der Stand ist der von vorher, **identisch** — die Antwort
  sagt es (`identisch`); was die Leitung während der Pause sonst geändert hat, bleibt.
- Im Testbetrieb, oder wenn das Netz schon vor jedem Schritt fragt: kein Knopf, nur der Grund. Doppelklick: ein Aufruf.
- Wurde die Obergrenze während der Pause über die Steuerung wieder gehoben: ▶ schreibt nichts (« extern »).
- Lohn und Geld: nichts steigt. Die Pause senkt nur; die Garden (Lohn ≤ 1, « neu » ≤ 1, Geld) richtet `netz_motor_stufe`
  bei jeder Geste, unverändert. Keine Lohntabelle gelesen oder geschrieben. 0 DELETE.

## Kontrolle
- `netz-t11-1204-pglite.test.js` B①–B⑩ (echter Motor in Produktionsrechten: in der Pause echt, nichts von allein, « Ja »
  ausgeführt; nach ▶ identisch), `netz-t11-1204.test.jsx` ③④⑤⑥, `netz-t11-1204-aus.test.jsx`.
- Nach dem Einschalten (Staging): ⏸, prüfen « fragt vorher » im Cockpit und ein « Ja » wird ausgeführt; ▶, prüfen
  « automatisch » und dieselben Stufen wie vorher. cmp paie vorher/nachher.

## Rückweg
- Zuerst ▶ (eine laufende Pause beenden), dann Schlüssel auf « aus ».
- Inverse `supabase/rollback/20261204201110_netz_pause_fragt_inverse.sql` (nie automatisch): verweigert 55000, solange der
  Schlüssel « an » ist ODER eine Pause läuft; entfernt die fünf Funktionen; die zwei Tabellen (Journal) bleiben, inert.

## Abhängigkeiten
`tagesbericht:netz`, `netz:cockpit_1202` (das Cockpit), `zwilling:steuerung_1201` (Steuerung) und der Motor; sinnvoll mit
`netz:echt_anwenden_1202` (echter Betrieb). Offene Frage an M3: der alte ⏸ (Testbetrieb) bleibt unter AN sichtbar, solange
`NetzCockpit.jsx` ihn nicht ausblendet (dem Los ist dort nur eine Zeile erlaubt) — siehe Bericht.
