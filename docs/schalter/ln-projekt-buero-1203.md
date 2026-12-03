# Schalter `ln:projekt_buero_1203` — Projekt « Infrago Büro » (Los OF-1, reine Scheibe)

03.12.2026, M9, Branche `m9/offenbach-of1-1203`. Spec: bus `travail/M3/OFFENBACH-LN-MAIL-1203.md` (OF-1, Ergänzung 5).
Standard AUS (Schlüssel fehlt). Nur der Client liest ihn (`schalterAn`), keine Migration.

## Was diese Scheibe liefert (rein, kein Bildschirm, kein Server)
- `src/modules/ln/projektBuero.js`: `lnProjektBueroAn` / `lnProjektBueroSetzen` (Bank); `istBueroProjekt`
  (`ln_modus === 'infrago_buero'`, nicht archiviert); `bueroProjekteFuer` / `gehoertZuBueroProjekt` (Einsatz oder
  Kasten, über `gehoertZuProjekt`); `unterschriftVorFreigabe` (Standard ja); `bueroFreigabeErlaubt`.
- `src/lib/lnwInfragoBuero.js`: `INFRAGO_BUERO_UNTERSCHRIFTEN` (Zone `sakra` → Profilzone `ln_management`
  « Für die Richtigkeit: LN-Management », lnb/chefin/master; Zone `auftraggeber` und ihre Blockschrift entfernt;
  Blockschrift = Firma + Funktion) und `INFRAGO_BUERO_FELDER` (dasselbe PDF-Rechteck wie die Sakra-Zone).

## AUS
Alle Funktionen antworten wie heute: kein Projekt gezielt, Freigabe frei. `INFRAGO_UNTERSCHRIFTEN` und
`UNTERSCHRIFT_FELDER` sind unverändert (Bank prüft es). Rückweg: Schlüssel entfernen.

## Offen (spätere Scheiben)
Spalten `projekte.ln_modus` und `projekte.unterschrift_vor_freigabe` (Migration), Einstellung im Projekte-Schirm,
Vorbereitung im planFolger, Gabarit-Wahl beim PDF-Füllen, Freigabe-Garde im LN-Manager.
