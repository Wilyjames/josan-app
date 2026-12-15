# Runbook · Schalter `hotfix:ruhe_wochengrenze_1215` — Ruhezeit über den Wochenwechsel und in Berliner Ortszeit

15.12.2026, HOTFIX (REPRISE, Korrektur 15 der Revue „Limites du jumeau“; Prüffälle R04, R05). **Geliefert AUS** — AUS = heute, aufs Byte.

- Schlüssel: read_from["hotfix:ruhe_wochengrenze_1215"] = "an". Nur im Browser gelesen (src/lib/hotfixRuheWochengrenze1215.js, `ruheWochengrenzeAn()`). Keine Migration, kein Eintrag in ETAT-CIBLE.json.
- Rückweg: Schlüssel auf AUS (entfernen oder „aus“) — sofort das Verhalten von heute; nichts zurückzuspielen.

## Was heute ist (AUS)

„Machbarkeit prüfen“ (und alles, was `machbarkeit()` ruft: Diese Woche prüfen, Simulator, Vorplan, Ersatz-Simulation)
prüft die Ruhezeit nur innerhalb der Kalenderwoche der Nacht und sagt es selbst: „Die Ruhezeit wird innerhalb der
Kalenderwoche geprüft; eine Schicht der Nachbarwoche wird nicht gesehen.“ Sonntag 14:00-22:00 und eine Schicht am Montag
06:00 (8 Std. Ruhe) schließen niemanden aus. Die Minuten kommen aus der Uhr des Geräts: an den Tagen der Zeitumstellung
gibt ein Gerät in UTC ein anderes Ergebnis als ein Gerät in Berlin (29.03.2026: Sa 23:30 → So 10:30 sind 10 Std., UTC
rechnet 11; 25.10.2026: Sa 22:00 → So 08:30 sind 11 Std. 30, UTC rechnet 10 Std. 30).

## Was AN ändert

1. **Wochenwechsel.** Die Nachbarn einer Nacht werden über das Datum gesucht, nicht über die Woche: Vortag und Folgetag
   entscheiden wie heute, ob etwas zu prüfen ist; die Ruhezeit wird gegen alle geplanten Schichten der Person gemessen,
   die zwischen zwei Tagen vorher und zwei Tagen nachher beginnen — auch in der Vorwoche (letzte Schicht, auch über
   Mitternacht) und in der Folgewoche.
2. **Berliner Ortszeit.** Die Ruhezeit wird zwischen echten Zeitpunkten in Berliner Zeit gemessen (`berlinInstant`),
   nicht in Minuten des Geräts: dasselbe Ergebnis in UTC und in Berlin, auch am 29.03.2026, 25.10.2026 und 28.03.2027.
   Doppelte Stunde (Ende Oktober, 02:00-02:59): ein Beginn zählt beim ersten Mal, ein Ende beim zweiten Mal — die
   Schicht wird nie kürzer gerechnet, Ruhe wird nie erfunden. Übersprungene Stunde (Ende März): 02:30 gilt als 03:30.
3. **Grenzen der Prüfung.** Der Satz „innerhalb der Kalenderwoche“ entfällt. Fehlt die Nachbarwoche im Plan (Nacht am
   Montag ohne Vorwoche, Nacht am Sonntag ohne Folgewoche), steht dort: „Für die Ruhezeit am Wochenwechsel fehlt die
   Nachbarwoche im Plan; eine Schicht dort wird nicht gesehen.“ Eine nicht geladene Woche schließt niemanden aus.
4. **Diese Woche prüfen, gemeinsame Zuteilung** (Nachtrag 15.12, Zahlenregister Z-DST-01; wirkt nur, wo auch
   `hotfix:machbarkeit_paar_1215` an ist). `zeitfenster` (src/lib/zwilling/paar1215.js) liest die Uhrzeit heute ohne
   Zeitzone: die Nacht 22:00-06:00 dauert überall 8 Std. AN: echte Zeitpunkte in Berliner Zeit (`fensterBerlin`) —
   9 Std. in der Nacht 24./25.10.2026, 7 Std. in den Nächten 28./29.03.2026 und 27./28.03.2027. Die 11-Std.-Regel
   (`kollidiert`) misst damit echte Zeit: Sa 14:00-22:00 → So 08:00 am 25.10.2026 sind 11 Std. (heute: 10, ein Posten
   fehlte); Sa 16:00-23:00 → So 10:00 am 29.03.2026 / 28.03.2027 sind 10 Std. (heute: 11, niemand fehlte). Unlesbare
   Uhrzeit: der ganze Berliner Tag (23 bzw. 25 Std. an den Umstellungstagen). Doppelte/übersprungene Stunde wie in 2.

## Was AN NICHT ändert

- Keine Regel des ArbZG: 11 Std. Ruhe (`ARBZG_MINUTEN.ruhe`), Überschneidung = 0 Minuten Ruhe, stornierte Schichten
  zählen nicht, „>10h“ am Tag wird wie heute von `arbzgMap` geprüft. Kein anderer Schlüssel wird gelesen.
- Keine Schreibung, kein Plan wird verändert (`schreibt: false`). Lohn, Zuschläge und `minutenSeitBasis` bleiben unberührt.
- Mitte der Woche ohne Zeitumstellung: dasselbe Ergebnis wie heute (Musterstadt-Bank: gleiche Zeilen, Optionen, Wirtschaft).

## Bänke

- src/__tests__/ruhe-wochengrenze-1215/ruhe-wochengrenze.test.js — die echte Machbarkeit, Fälle R04 (Sonntag → Montag in
  beide Richtungen, Nacht über Mitternacht am Wochenwechsel, Skala 600/659/660/661 Min. am Rand und in der Wochenmitte)
  und R05 (29.03.2026, 25.10.2026 mit doppelter Stunde, 28.03.2027), erwartete Werte von Hand gerechnet; AUS: md5 aller Ausgaben gleich
  der Basis 2cfbe7e8a3, je Zeitzone. Auf der Basis: AUS grün, AN rot.
- src/__tests__/ruhe-wochengrenze-1215/modul.test.js — das reine Modul (Zeitpunkte, Schichtdauer, Ruhe in Minuten).
- src/__tests__/ruhe-wochengrenze-1215/paar-zeitfenster.test.js — Z-DST-01 (AN: 9 und 7 Std.; AUS: 8 und 8),
  `zeitfenster` Fall für Fall, `kollidiert`/`konfliktGruppen`/`wocheGemeinsam` an den drei Umstellungstagen, von Hand
  gerechnet; AUS: md5 aller Ausgaben gleich der Basis 98e19a50ad (UTC und Berlin gleich). Auf der Basis: AUS grün, AN rot.
- UTC und Europe/Berlin. Aufnahmen: docs/captures/ruhe-wochengrenze-1215/ (Machbarkeit prüfen, AUS/AN, 390/1440, hell/dunkel).
