# `netz:verteilung_1204` — Schalter `netz:verteilung_1204` — Verteilung übernehmen (Server, Los T16)

04.12.2026, M10-A4 (Los T16, Branche `m10/a-t16-verteilung-1204`, Basis Prod `ecb654f141`). Migration
`20261204200500_netz_verteilung.sql` (Bereich 20261204200500–200590), Inverse
`supabase/rollback/20261204200500_netz_verteilung_inverse.sql` (nie automatisch). `read_from`, Standard **AUS** (Schlüssel fehlt).
Client-Zwilling: `zwilling:verteilung_1204` (eigene Fiche). Quelle der Liste: `travail/M10/VERTEILUNG-ANALYSE-1204.md` und
`VERTEILUNG-VORSCHLAG-1204.json` (Bus), Entscheidungen von M10 vom 04.12 (Delegation der Inhaberin).

## Warum
Die Inhaberin hat die Entlastung der Einsatzleitung neu angestoßen: « toi-même propose et valide… mais tout ce qui va au Lohn
reste au Lohn ». Die Analyse (nur Lesen) schlägt 18 Schrittwechsel vor; `netz_reglage_anwenden` (Los R) lehnt sie alle ab
(22023: nur « frei » in « frei » darf den Träger wechseln). Dieser Schalter öffnet **einen** geschlossenen Weg:
« Übernehmen » der Leitung, auf einer **festen Liste**, versioniert und zurücksetzbar. Der Zwilling schreibt nie.

## AUS (Schlüssel fehlt, « aus », « AN », alles außer « an »)
Jede Funktion `netz_verteilung_*`, die jemand aufrufen darf (`lesen`, `uebernehmen`, `zurueck`), wirft **55000 vor jedem
Lesen**; nichts wird geschrieben. Keine bestehende Funktion ist umdefiniert: Motor, Abläufe, Stamm, Lohn wie gestern.
Neu angelegt (ohne Wirkung unter AUS): Tabelle `netz_verteilung_versionen` (RLS, kein Recht für authenticated, Klasse system)
und 10 Funktionen `netz_verteilung_*` (SECURITY DEFINER, `search_path ''`).

## AN (« an »)
- **Nur die Leitung** (`tagesbericht_ablauf_konto() = 'leitung'`, sonst 42501).
- `netz_verteilung_liste()` (nur service_role): die feste Liste — **18 Schritte** (die 19 der Analyse ohne
  `ln_anforderung#4`, M10-Entscheidung 1), **9 Aufgaben** (2 wechseln, 7 Doppelungen « Entfällt ab »), **17 Vertretungen**,
  **2 Abteilungen** (P2). Nur IDs und Titel, keine Person.
- `netz_verteilung_lesen()`: jedes Element mit seinem lebenden Zustand — `anwendbar`, `schon`, `gesperrt` (`lohn`,
  `vier_augen`), `nicht_anwendbar` (+ Grund) —, Fingerabdruck `stand`, die letzten 20 Versionen. Keine internen IDs.
- `netz_verteilung_uebernehmen(auswahl, grund, stand, ergebnis, frei_bestaetigt)`: alles oder nichts.
  - unbekanntes Element → 22023; Grund 3–300; 1–60 verschiedene Elemente;
  - Simulation Pflicht (`ergebnis.art = 'verteilung'`, gleicher `stand`, gleiche Anzahl, ≤ 4 000 Zeichen) → sonst 55000;
  - Stand veraltet → PT409;
  - **Lohn**: ein Schritt mit Klasse `paie`, ein Träger vorher/nachher, der eine Lohn-Funktion ist, ein neuer Titel mit
    Lohnwort, eine Aufgabe / Vertretung / Abteilung einer Lohn-Funktion → `gesperrt/lohn`, 22023, nichts geschrieben.
    Gürtel: in jedem geschriebenen Ablauf müssen die Lohn-Schritte vorher und nachher identisch sein, sonst 22023;
  - **Vier Augen**: Vertretungen mit Ausnahme (Einsatzleitung: `sicherungsplan#2`; Buchhaltung: `eingangsrechnung#3`)
    werden nie geschrieben (22023) — von Hand in Stamm › Zuordnungen;
  - schreibt nur durch die bestehenden Pforten: `tagesbericht_ablauf_schreiben` (eine Version je Ablauf; Frist unverändert;
    die Aufgaben-Verknüpfung des verschobenen Schritts fällt), `tagesbericht_stamm_schreiben` (Aufgabe « Entfällt ab » =
    gültig bis gestern, neue Aufgabe beim Ziel ab heute; Vertretung = Zuordnung `vertretung` der Person, die die Vertreter-
    Funktion hauptverantwortlich führt), `tagesbericht_auftrag_abteilung_setzen`, `netz_schutz_einstufen` (Einstufung reist
    mit: **dieselbe Kategorie, nie höher**; « frei » nur mit Bestätigung, sonst bleibt der Schritt « neu » ≤ Stufe 1);
  - Spur in `netz_verteilung_versionen` (wer, wann, Grund, Simulation, Bild vorher / nachher).
- `netz_verteilung_zurueck(version, grund)`: stellt den Stand vorher wieder her (Modelle samt Verknüpfung, Einstufungen,
  Aufgaben, Zuordnungen, Abteilungen); neue Zeilen werden **archiviert** (0 DELETE). Die Funktion vergleicht selbst: ist das
  Bild danach nicht genau das Bild vorher → PT409, alles zurückgerollt. Inzwischen von Dritten geändert → PT409.
- Kein Niveau des Motors wird geändert, keine Lohndaten gelesen.
- Entscheid M10 (DECISIONS-M10-1204 Pkt. 29): die Lohn-Wache gilt auch für Vertretungen (`personal_lohn`, `verwaltung` ⇄
  Lohn → « gesperrt/lohn », 22023). U-Liste (`material_qr#3`, `material_verlust#2`, `mietmaterial#3`, `tank_kontrolle#2`):
  das Konzept nennt keine Zielklasse → sie bleiben « geld » (≤ Stufe 1); dieser Weg hebt nie eine Klasse.

## Kontrolle nach dem Einschalten (M3)
1. Büro- und EL-Konto: `select netz_verteilung_lesen()` → 42501.
2. Leitung: Cockpit › « Verteilung übernehmen » › « Vorschlag lesen »: 18 Schritte, 9 Aufgaben, Vertretungen mit
   `personal_lohn`/`verwaltung` « gesperrt (Lohn) », `einsatzleitung`/`buchhaltung` « Vier-Augen ».
3. Ein Element durchspielen und übernehmen (Version 1), dann « Zurücksetzen » (Version 2): Modelle, Aufgaben, Zuordnungen
   wieder wie vorher; cmp Lohn vorher / nachher identisch.
4. `select count(*) from netz_verteilung_versionen` = 2.

## Zurück
Schlüssel wieder AUS (Schlüssel löschen oder « aus »): alle Aufrufe 55000, App wie gestern. Übernommene Versionen bleiben
gültig, bis die Leitung sie zurücksetzt. Inverse (Hand von M3) verweigert 55000, solange der Schlüssel AN ist oder eine
übernommene Version noch gilt; sie entfernt die 10 Funktionen, die Tabelle mit ihrer Spur bleibt.

## Bänke
`src/modules/tagesbericht/__tests__/netz-verteilung-1204-pglite.test.js` (PGlite, alle Migrationen).
