# Schalter `netz:zurueck_garde_1205` — Zurücksetzen senkt Lohn und Grundeinstellung nicht unter die Entscheidung vom 02.12

05.12.2026, M40-NZ (Los 29, Antwort 29 von M3). Migration `20261205100700_netz_steuerung_zurueck_garde.sql`, Inverse
`supabase/rollback/20261205100700_netz_steuerung_zurueck_garde_inverse.sql` (nie automatisch). Standard AUS (Schlüssel fehlt).

## Was der Schalter tut
- **AUS** (Schlüssel fehlt): `netz_steuerung_zurueck` ist der Körper aus `20261202000520` – byte-gleich, der Block „lot 29“ greift nicht.
- **AN** (`read_from["netz:zurueck_garde_1205"] = "an"`): Gilt die Entscheidung vom 02.12 „Stufe 3 für alle Abläufe“
  (`netz_echt_alles_tx()`) und ist die Zielversion **nicht** die Version vor dieser Entscheidung (`netz_echt_alles.vorher_version`),
  dann wird das Zurücksetzen verweigert (22023), wenn es
  - eine Stufe einer Lohn-Zeile senken würde (`netz_motor_schutz_element = 'paie'`), oder
  - einen Wert der Grundeinstellung (`stufen_standard`) unter den geltenden Wert senken würde.
  Meldung: „Zurücksetzen auf Version N verweigert: Es würde Lohn-Stufen oder die Grundeinstellung unter die Entscheidung vom 02.12
  senken. Erlaubt bleibt das Zurücksetzen auf die Version vor dieser Entscheidung.“ Es wird nichts geschrieben.
- Das Zurücksetzen auf die Version **vor** der Entscheidung bleibt erlaubt, unverändert: Es ist der vorgesehene Ein-Klick-Ausschalter
  der Entscheidung (20261202000520) und eine bewusste Handlung der Leitung.
- Ohne geltende Entscheidung: wie bisher.

## Was er nicht tut
Keine Lohnberechnung, keine Lohndaten gelesen, keine Daten geschrieben, kein DELETE. `netz_stufe3_vorschlag_zuruecksetzen` (Los T14)
bleibt unberührt. Keine Änderung am Bildschirm: der Client zeigt die Meldung eines 22023 wörtlich (`fehlerAus`).

## Einschalten
Nach dem GO von M3: `read_from["netz:zurueck_garde_1205"] = "an"`. Keine Vorbedingung. Ausschalten wirkt sofort.
Banc: `src/lib/zwilling/__tests__/netz-zurueck-garde-1205-pglite.test.js`.
