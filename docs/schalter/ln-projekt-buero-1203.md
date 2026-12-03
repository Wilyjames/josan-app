# Schalter `ln:projekt_buero_1203` — Projekt « Infrago Büro » (Los OF-1, reine Scheibe)

03.12.2026, M9, Branche `m9/offenbach-of1-1203`. Spec: bus `travail/M3/OFFENBACH-LN-MAIL-1203.md` (OF-1, Ergänzung 5).
Standard AUS (Schlüssel fehlt). Nur der Client liest ihn (`schalterAn`); die Migration 20261203000700 liest ihn NICHT
(nur ihr Inverse, 55000) — darum keine Zeile in `ETAT-CIBLE.json`.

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

## Scheibe DB + Schirm (Branche `m9/offenbach-of1-db-1203`)
- Migration `supabase/migrations/20261203000700_ln_projekt_buero.sql`:
  - `public.projekte`: Spalten `ln_modus text null` (+ CHECK `null | 'infrago_buero'`) und
    `unterschrift_vor_freigabe boolean null` (null = ja). Die Tabelle ist die TOTE relationale Kopie (Q7,
    20261104100000: anon/authenticated ohne Rechte) — Rechte unverändert, kein GRANT.
  - Die Wahrheit ist `state:projekte` (app_state). Garde `trg_18d_ln_projekt_buero_felder` (BEFORE INSERT OR
    UPDATE, Schlüssel `state:projekte` / `demo:state:projekte`, SECURITY DEFINER, `search_path = ''`): eine
    Sitzung authenticated/anon OHNE `hat_recht('sonder.vollzugriff')` (Leitung: master, chefin), die einen der
    zwei Felder eines Projekts setzt, ändert, leert oder mit einem neuen Projekt mitbringt → 42501. Alles
    andere wie heute (Schnellweg: kommt keiner der beiden Feldnamen vor, wird nichts geparst). Upsert wird
    gegen die bestehende Zeile geurteilt. Entfernen eines Projekts wird hier nicht geurteilt. Ohne Schlüssel
    aktiv (schützt auch unter AUS; heute schreibt niemand diese Felder). Kein neues Recht.
  - Probe (`dokumente_probe_wachen_angleichen`) angeglichen. Inverse
    `supabase/rollback/20261203000700_ln_projekt_buero_inverse.sql` (nie automatisch; 55000 solange der
    Schlüssel `an` ist; entfernt Garde + Funktion, die Spalten bleiben).
- Schirm: `src/modules/projekte/components/ProjektLnModus.jsx`, im Projektdetail von `ProjekteBereich.jsx`
  nach dem SOLL, NUR unter `lnProjektBueroAn()`: Select „LN-Modus“ (Standard / Infrago Büro (Offenbach)) und
  Kästchen „Unterschrift vor Freigabe erforderlich“ (Standard angehakt = null). Schreiben nur Leitung
  (`istAdmin`), sonst lesend mit Hinweis. Weg: `projekteRepository.aendern` (bestehende Tür).
  AUS = Schirm byte-gleich (Bank `of1-projekt-ln-modus-schirm`).
- Bänke: `src/modules/ln/__tests__/of1-projekt-buero-db-pglite.test.js`,
  `src/modules/projekte/__tests__/of1-projekt-ln-modus-schirm.test.jsx`.
- Papierkorb (Entscheid des Koordinators, streng): ein Projekt MIT Einstellung kommt nur durch die Leitung
  zurück. `papierkorbLesen` liest zusätzlich `daten->>ln_modus` / `daten->>unterschrift_vor_freigabe`
  (sonst null); `PapierkorbAnsicht` lehnt vor dem Aufruf ab, wenn die Zeile ein Büro-Projekt ist und das Profil
  kein `sonder.vollzugriff` hat, und übersetzt einen 42501 der Garde: « Nur die Leitung kann ein Büro-Projekt
  (Offenbach) wiederherstellen ». Projekte ohne diese Felder und alle anderen Domänen: wie heute.
  Bänke: `src/__tests__/of1-papierkorb-1203/of1-papierkorb-buero-projekt.test.jsx` + Papierkorb-Teil der pglite-Bank.
- Keine Projektdaten gesät: die 4 Offenbach-Projekte trägt ein Mensch über den Projekte-Schirm ein.

## Offen (spätere Scheiben)
Vorbereitung im planFolger, Gabarit-Wahl beim PDF-Füllen, Freigabe-Garde im LN-Manager.

