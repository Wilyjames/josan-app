# Schalter `zwilling:rejeu_reglage_1203` — Eine Einstellung testen, bevor sie gilt (Los R)

03.12.2026, M10 (Los R, Branche `m10/zw-rejeu-1203`). Migration `20261203100000_netz_reglage.sql`, Inverse
`supabase/rollback/20261203100000_netz_reglage_inverse.sql` (nie automatisch). Standard AUS (Schlüssel fehlt).
Schlüssel **Server und Client** (`read_from`), zusätzlich zu `tagesbericht:netz`.

## Was AN liefert — nur die Leitung
Im Cockpit (unter « Was wäre, wenn? ») die Karte **« 🧪 Einstellung testen »**, zugeklappt. Sie existiert nur, wenn
`zwillingRejeuReglageAn()` (`src/modules/tagesbericht/rejeuReglageDienst.js`) **und** das Profil Leitung
(`rejeuReglageDarf`, wie die Steuerung; Server: `tagesbericht_ablauf_konto() = 'leitung'`, sonst 42501) **und** die
Steuerung (`zwilling:steuerung_1201`) an sind.

1. **Ändern** — Frist eines Schritts (1–30 Werktage), Träger eines Schritts (Funktion), Stufe (Ablauf / Schritt / Signal),
   Eskalation (Werktage je Stufe, global: `["erinnerung:1","vertretung:2","leitung:3"]`; oder die Kette eines Schritts aus
   Los L, siehe unten).
2. **Simulieren** — beim Klick, im Browser: die letzten 4 echten Wochen (`netz_zwilling_verlauf(28)`, nur lesen) werden
   zweimal nachgespielt (alt / neu, `rejoue` des Zwillings) — **kein Aufruf, nichts geschrieben**. Gezeigt: Gesten des Netzes,
   die sich ändern würden (je Art), verspätete Schritte vorher → nachher (vermieden / neu entstanden), überfällig am Ende,
   Glocken, Belastung je Funktion vorher → nachher, Hinweise (Träger neu ⇒ Schritt « geändert », höchstens Stufe 1 bis zur
   Einstufung; Lohn: nur Vorschlag).
   Nachgespielt wird **nur der betroffene Ablauf** (bzw. das Signal): ein voller Lauf kostet beim realen Volumen ≈ 35 s
   (48 Abläufe, 5 000 Gesten); begrenzt ≈ 0,2–0,9 s. Obergrenzen, die alle Abläufe teilen, werden dabei nicht gerechnet — die
   Karte sagt es. Eine Eskalation ohne Ablauf über 1 500 Zeilen: « zu groß ».
3. **Übernehmen** — der einzige schreibende Geste.
   - Frist / Träger: `netz_reglage_anwenden(p_entwurf, p_grund, p_ablauf_version, p_ergebnis)` — **1 Aufruf**. Schreibt das
     Ablaufmodell über `tagesbericht_ablauf_schreiben` (Version + 1, PT409 wenn der Ablauf sich inzwischen geändert hat) und
     eine Version in `netz_reglage_versionen` (vorher / nachher, Grund, Zusammenfassung der Simulation, wer, wann).
     Ohne Simulation (`p_ergebnis` mit `art`, `von`, `stichtag`): 55000. Ein neuer Träger löst die Aufgabe (`aufgabe_id`) des
     Schritts; sie steht in « vorher » und kommt mit « Zurücksetzen » zurück.
   - Stufe / Eskalation: der Weg der Steuerung des Netzes, unverändert (`netz_steuerung_simulation_melden` mit dem
     Fingerabdruck des Verlaufs, dann `netz_steuerung_anwenden`) — 2 Aufrufe, Versionen in der Steuerung.
4. **Verwerfen** — nichts wird gesendet.
5. **Zurücksetzen** — ein Klick je geltender Version: `netz_reglage_zurueck(p_version, p_grund)` stellt « vorher » wieder her,
   als **neue** Version (PT409, wenn der Schritt inzwischen anders ist).

Lohn / Geld: nie über Stufe 1 (Schutz der Steuerung, 22023 am Server; die Simulation verweigert es schon). Keine Lohndaten
gelesen. Keine Namen: Ids und Zahlen.

## Entwürfe anderer Lose (Vertrag `src/modules/tagesbericht/zwillingEntwurf.js`)
Die Karte hört `entwurfAbonnieren` — nur wenn sie montiert ist (Schlüssel AN + Leitung + Cockpit `netz:cockpit_1202`).
`entwurfOeffnen(entwurfNeu({ art, ablaufId, nr, wert, quelle, beleg }))` öffnet sie, scrollt zu ihr, füllt sie, zeigt den
Beleg (« Median gemessen: … ») und schlägt den Grund vor. Nach Übernehmen / Verwerfen: `entwurfLeeren()`. Ohne Hörer
(Schlüssel AUS): `entwurfOeffnen` gibt `false` zurück.
- `signal_schwelle`: **nicht verfügbar** — das Netz kennt keinen Schwellenwert für Signale.
- `eskalation` **mit Schritt und nur Namen** (Los L: `["erinnerung","vertretung","leitung"]`, für einen Lohn- / Geld-Schritt
  `["erinnerung"]`) — **Entscheidung M10 (03.12)**: das Netz hat keine eigene Kette je Schritt; der Entwurf stellt die Geste
  **« erinnern » dieses Schritts** über den Weg der Steuerung ein (Stufenzeile `art: "schritt"`, `element: "<ablauf>#<nr>"`,
  `aktion: "erinnern"`):
  - nur ein Name (`["erinnerung"]`) → **Stufe 1** (vorgeschlagen, ein Mensch bestätigt);
  - eine Liste bis `leitung` (oder `gf`) → **Stufe 2** (automatisch mit Einspruch); jede andere Liste → Stufe 1;
  - geschützter Schritt (Schutz der Steuerung) → höchstens **1** (die Karte sagt es);
  - **Lohn**: Regel des Servers (`netz_motor_stufe_setzen`, 20261202000520): Stufe **0**, solange « alle Abläufe » nicht
    entschieden ist — Stufe 1 würde mit 22023 abgelehnt. Die Karte sagt « Lohn: das Netz bleibt bei diesem Schritt auf Stufe 0
    (Aus) … Erinnerungen hier nur von Hand », 0 Schreiben. Unter der Entscheidung « alle Abläufe »: höchstens 1;
  - ist die Ziel-Stufe schon die wirksame Stufe (`stufeVon`, wie der Motor): **« Schon so eingestellt »**, 0 Schreiben;
  - die Werktage je Stufe (`werte.paliers`, global) **ändern sich nicht**; sie werden gelesen angezeigt (« Erinnerung nach X,
    Vertretung nach Y, Leitung nach Z Werktagen — gilt für alle Abläufe »);
  - Nachspielen + Unterschied wie bei einer Stufe; Übernehmen = `netz_steuerung_simulation_melden` + `netz_steuerung_anwenden`.
- `eskalation` mit Namen **ohne Schritt**: nicht verfügbar (eine Kette gilt für einen Schritt).
- `eskalation` mit `name:WT` (z. B. `["erinnerung:2","vertretung:3","leitung:5"]`): Einstellung der **globalen** Werktage je
  Stufe (Steuerung), wie bisher.

## AUS
Keine Karte, keine Lesung, kein Hörer; das Cockpit und die Steuerung sind Byte für Byte die von gestern (md5-Bänke).
Server: die drei RPC antworten 55000 vor jedem Lesen; nichts wird geschrieben.

## Zurück
Schlüssel AUS (sofort). Inverse: verweigert 55000 unter dem Schlüssel oder solange Versionen existieren (erst
« Zurücksetzen »); entfernt die 8 Funktionen; die (leere) Tabelle bleibt. 0 DELETE.

## Bänke
- `src/modules/tagesbericht/__tests__/netz-reglage-1203-pglite.test.js` — AUS 55000 und nichts schreibt; Inverse hin / zurück /
  wieder hin; Rechte (Leitung ja; Büro, Abteilungen, Lohn, Mitarbeiter, ohne Profil 42501); Übernehmen (55000 ohne Simulation,
  PT409, 22023); Zurücksetzen; Zeit: jede RPC < 1 s bei 48 Abläufen / 4 Wochen, Simulation im Browser gemessen.
- `src/modules/tagesbericht/__tests__/zwilling-rejeu-reglage-1203.test.jsx` — Nachspielen auf erfundenen Daten (Frist, Träger,
  Stufe, Eskalation), Karte (Simulieren 0 Aufrufe, Übernehmen 1, Verwerfen 0, nicht gelesen, 42501, PT409), Cockpit AUS.
- `src/modules/tagesbericht/__tests__/zwilling-rejeu-reglage-1203-entwuerfe.test.jsx` — die Entwürfe von Los L (Frist,
  Eskalation in beiden Formen, Träger) und QV-2 (Träger, « entlastung ») wörtlich: Lohn, Geld, « Schon so eingestellt ».
- `src/modules/tagesbericht/__tests__/zwilling-rejeu-reglage-1203-aus.test.jsx` — AUS Byte für Byte (md5 der Basis fc3f77f57a).
- `src/modules/tagesbericht/__tests__/zwilling-rejeu-reglage-1203-browser.test.js` — Chromium 390 / 1280 × hell / dunkel.
