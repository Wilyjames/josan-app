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
`netz-zwilling-gleichlauf-1201-pglite.test.js` (derselbe Fall durch den echten Motor netz-motor-3 und durch den Zwilling:
gleiche Gesten, gleiche Glocken) — UTC und Berlin.

## Gleichlauf mit motor-3

Stand 01.12 (M9, Los „netz-gleichlauf“). Der Zwilling folgt jetzt dem **echten** Motor motor-3 (`20261201001500`,
`20261201001600`: `netz_motor_ticken`, `netz_motor_ausfuehren`, `netz_motor_entscheiden`, `netz_motor_schutz`,
`netz_motor_standard`); bei Abweichung zählt der Motor. Keine Migration geändert. Der Banc
`netz-zwilling-gleichlauf-1201-pglite.test.js` spielt jeden Fall zweimal — echter Motor in PGlite (ein Lauf je Takt,
Uhrzeit der Schreibvorgänge auf den Lauf gesetzt) und Zwilling auf `netz_zwilling_verlauf` — und vergleicht Geste für
Geste und Glocke für Glocke (Empfänger als Rolle des Tages, Tag in Berlin, Stufe):

| Fall | Ergebnis | Korrektur im Zwilling (`reglerSimulation.js`) |
|---|---|---|
| A « nein » auf ein Schließen, neue Tatsache, `nicht_mehr_verfolgen` | Abweichung, korrigiert | Schließen erneut nur nach einer späteren Beobachtung im Verlauf (Schlüssel `:<n>`); die Zeile `halt:…` schließt den Schritt und lässt seine offenen echten Gesten fallen (`historie`, Entscheidungsschleife, ⓒ) |
| B Ausfall 3 h | Einklang (Uhr, Einspruch, Weitergabe); Glockenzahl wich nur wegen A ab | Weitergabe auch für Schritte `herkunft = motor` vor dem Start (`aBlanc`, `ausfuehren`) |
| C je Empfänger und Tag, Glättung, Stufe 4 = eine Einheit (GF 2 und 5) | Abweichung, korrigiert | Glättung `Start + floor(Rang / N)` Werktage; Stufe 4 = 1 Einheit (statt „GF läutet allein“); Zählung je Empfänger auch bei „ja“ eines Menschen; Grenze 1…50; im Testmodus die Grenze je Empfänger auf „würde läuten“ |
| D HU/AU / AU-Bescheinigung / Arbeitsunfähig… | Einklang (schon grün: der Zwilling nimmt die Schutz-Kategorie vom Server) | — |
| F `n_neu` in der simulierten Weitergabe | Abweichung, korrigiert | ein Schließen zählt 1 (nicht 2) |
| H Stufe 1 « würde vorgeschlagen » blockiert; Zähler | Abweichung, korrigiert | simulierte Erinnerung Stufe 1 blockiert, nur Stufe ≥ 2 gilt als getan; Testmodus liest den Stufen-Schalter nicht; neuer Zähler `wuerde_laeuten` |

Zähler im Bericht: `vorgeschlagen` / `wuerde_vorgeschlagen` (Gesten der Stufe 1), `wuerde_laeuten` (Testmodus: Empfänger,
die läuten würden — wie `letzte_zaehler.wuerde_laeuten`), `gelaeutet` (echte Glocken — wie `glocken`). Die Steuerung
(Client-Schlüssel `zwilling:steuerung_1201`) zeigt die neue Zeile « Würde läuten (Testmodus, Empfänger) » und schickt
`wuerde_laeuten` im Kurzergebnis mit.

Grenzen: der Verlauf enthält keine Personen — die Grenze je Empfänger rechnet je Rolle des Tages (Träger, Vertretung,
Leitung, GF); ein wieder geöffneter Schritt (`wieder_offen`) und eine Stufe ohne Glocken-Tür (G) werden nicht nachgespielt.
Bei vier gleichen Erinnerungen an dieselbe Person am selben Tag wählt der Motor die wartende nach der Gesten-Id (Zufall):
der Banc vergleicht dort die Glocke (Empfänger, Tag, Stufe), nicht den Ablauf.

Gefundener Motor-Befund (nicht korrigiert): `netz_motor_ticken` ⓖ zählt eine Weitergabe der Stufe 1, die
`netz_motor_ausfuehren` beim Schließen anlegt, nicht in `vorgeschlagen` (n_vorg) — der Zwilling zählt sie.
