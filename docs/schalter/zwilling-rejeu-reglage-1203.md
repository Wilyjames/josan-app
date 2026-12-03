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
   Eskalation (Werktage je Stufe, `["erinnerung:1","vertretung:2","leitung:3"]`).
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
- `eskalation` mit Namen ohne Werktage (eine Kette je Schritt, z. B. `["erinnerung"]`): **nicht verfügbar** — das Netz kennt
  nur die Werktage je Stufe, für alle Abläufe gleich. Mit `name:WT` wird simuliert.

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
- `src/modules/tagesbericht/__tests__/zwilling-rejeu-reglage-1203-aus.test.jsx` — AUS Byte für Byte (md5 der Basis fc3f77f57a).
- `src/modules/tagesbericht/__tests__/zwilling-rejeu-reglage-1203-browser.test.js` — Chromium 390 / 1280 × hell / dunkel.
