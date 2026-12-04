# Schalter `netz:verteilung_1204` (Server) und `zwilling:verteilung_1204` (Client) — Die neue Verteilung übernehmen (Los T16)

04.12.2026, M10 (Los T16, Branche `m10/zw-verteilung-1204`). Entscheidung M10 auf der Analyse `VERTEILUNG-ANALYSE-1204`
(Freigabe von der Inhaberin delegiert). Migration `20261204200500_netz_verteilung.sql`, Inverse
`supabase/rollback/20261204200500_netz_verteilung_inverse.sql` (nie automatisch). Beide Schlüssel Standard AUS (fehlen).

## Grundsatz
Der Zwilling **schreibt nie**. Nur die Aktion « Übernehmen » der Leitung schreibt — in **einem** Schritt, versioniert und mit
« Zurücksetzen » umkehrbar. Was übernommen wird, steht **fest im Server** (`netz_verteilung_liste()`); der Client trägt eine
gleiche Kopie (`VERTEILUNG_1204` in `src/modules/tagesbericht/zwillingVerteilung.js`, Bank: gleich bis aufs Byte).

## Die Liste (geschlossen)
- **18 Schritte** wechseln die Funktion (Analyse §4; `ln_anforderung#4` bleibt bei der Einsatzleitung; `fahrzeug#3` und
  `fahrzeug#2` → Lager & Fuhrpark). Titel wie §4, **Frist unverändert**. Kein Lohn-Schritt. Geld-Schritte wechseln den Träger,
  bleiben « geld » (Stufe ≤ 1). Einsatzleitung: 38 → 27 Schritte.
- **Einstufung**: jede verschobene Zeile von `netz_schutz_klassen` bekommt den neuen Fingerabdruck (`md5(funktion|titel)`) mit
  derselben Klasse — der Schritt wird nie « neu ». U-Liste (§11): `material_verlust#2`, `mietmaterial#3`, `tank_kontrolle#2`
  → `plan`; `material_qr#3` → `frei` (ohne Verschiebung).
- **Aufgaben** (§7): Einsatzleitung 9 → Fuhrpark: Fahrzeugübergabe & Schäden; QM 4 « Materialbestellung » → Lager & Fuhrpark
  (neue Aufgabe gleichen Titels ab morgen + « Entfällt ab » der alten). 7 Doppelte « Entfällt ab » (Ende am heutigen Tag,
  nie gelöscht) — nur wenn die Zwillings-Aufgabe (Funktion, Position) **genau** denselben Titel hat; sonst bleibt sie und wird
  gemeldet (« übersprungen »). Aufgaben « à vérifier » bleiben unberührt.
- **17 Vertretungen** (§9), je **Funktion**: jede Person, die die vertretende Funktion hauptverantwortlich hält (aktives
  Büro-Konto, schreibt Tagesbericht), bekommt eine Zuordnung « Vertretung » der vertretenen Funktion ab morgen, ohne Ende, Rang =
  nächster freier (unter `tagesbericht:vertretung`). Wer die Funktion schon hält: nichts. Funktion ohne Hauptverantwortliche:
  nichts, gemeldet. Ausnahmen Vier-Augen (`sicherungsplan#2`, `eingangsrechnung#3` → Geschäftsführung) stehen in der Spur:
  die GF trägt keine Zuordnung (20261127110000), der Motor kennt keine Ausnahme je Schritt — das bleibt eine Regel für Menschen.
- **P2**: `projekt_altlasten_steuer` → Abteilung `projektmanager`; `ausschreibung_qm` → `qm` (braucht `tagesbericht:auftrag` AN).
- Nicht in diesem Los: die verantwortliche Funktion je Ablauf (§10, Los T17).

## Server (`netz:verteilung_1204`)
AUS: die drei RPC antworten **55000 vor jedem Lesen**; nichts ändert sich. AN, nur die Leitung (`tagesbericht_ablauf_konto() =
'leitung'`, sonst 42501):
- `netz_verteilung_lesen()` → Liste, `stand` (md5 des betroffenen Zustands), `ab` (morgen), Zustand je Eintrag
  (offen / übernommen / abweichend / ohne_inhaber), die letzten 20 Versionen mit « gilt ».
- `netz_verteilung_uebernehmen(vorschlag, grund, stand, simulation)`: ohne Simulation (Objekt `art = verteilung`, `von`,
  `stichtag`, `stand` = der gelesene, ≤ 4 000 Zeichen) 55000; Grund 3–300; Lohn (Quelle/Ziel `personal_lohn`, Klasse `paie`,
  Titel der Lohnliste) 22023 **vor** der Prüfung der Liste; Eintrag außerhalb der Liste, Liste unvollständig, doppelt 22023;
  Stand veraltet PT409; Vorbedingungen alles oder nichts (22023). Schreibt **nur über bestehende Türen**:
  `tagesbericht_stamm_schreiben` (Aufgaben, Zuordnungen), `tagesbericht_ablauf_schreiben` (je Ablauf Version + 1; der Anker
  `aufgabe_id` eines verschobenen Schritts fällt), `tagesbericht_auftrag_abteilung_setzen`; die Einstufung wie
  `netz_schutz_einstufen` (Zeile aktualisiert, Trigger: Version + 1, Verlauf « leitung »). Spur: `netz_verteilung_versionen`
  (wer, wann, warum, Simulation, vorher / nachher).
- `netz_verteilung_zurueck(version, grund)`: nur die letzte Version, nur wenn der Zustand noch genau ihr « nachher » ist
  (sonst PT409); stellt Modelle, Einstufung, Aufgaben (neue archiviert, beendete wieder offen), Zuordnungen (neue archiviert)
  und Abteilungen her und prüft: Inhalt = « vorher » (sonst 22023, nichts geschrieben). « Bis aufs Byte » heißt: der Inhalt
  (Schritte, Name, Klasse, Fingerabdruck, Grund der Klasse, nicht archivierte Aufgaben und Zuordnungen, gesetzte Abteilungen);
  Versionszähler, Daten und archivierte Zeilen behalten beide Gesten (0 DELETE). Eine vorher fehlende Abteilungszeile bleibt
  danach mit `rolle = null` (gleiche Wirkung: keine Abteilung).
- Laufende Abläufe behalten ihre Kopie (`state:ketten` wird weder gelesen noch geschrieben). Kein Niveau des Motors wird
  geschrieben; `netz_reglage_schutz` wird weder aufgerufen noch geändert.

## Client (`zwilling:verteilung_1204`)
Zusätzlich zu `tagesbericht:netz`, nur Profil Leitung und Recht der Steuerung: im Cockpit die Karte « Neue Verteilung der
Aufgaben ». Beim Öffnen **ein** Aufruf (`netz_verteilung_lesen`). « Simulieren » rechnet im Browser (Modul
`zwillingVerteilungSim.js`, rechnet erst beim Klick): je Funktion vorher → nachher Schritte, Last aller Kaskaden, Fristen;
Einsatzleitung ganz weg (blockierte Schritte) und zwei Wochen weg (wartende Schritte). « Übernehmen » mit Bestätigen schickt
die gelesene Liste, den Grund, den Stand und die Zahlen der Simulation. « Zurücksetzen » auf der Version, die « gilt ».
Deutsch, keine Personennamen (nur Funktionen). AUS: nichts montiert, nichts gelesen.

## Zahlen (Analyse = Zwilling, Bänke `zwilling-verteilung-1204.test.jsx`, `-aus.test.jsx`, `-pglite.test.js`)
Einsatzleitung: 38 → 27 Schritte; Last aller Kaskaden 141 → 84 (16,8 % → 10,0 %); ganz weg: 63 → 44 blockierte Schritte
(57 → 39 Signale); zwei Wochen weg: 58 → 37 wartende Schritte, Signal eine Woche vorher 35 → 12.

## Reihenfolge (M3)
Migration posieren → `tagesbericht:auftrag` und `tagesbericht:vertretung` sind AN (prod) → `netz:verteilung_1204` AN →
`zwilling:verteilung_1204` AN → die Leitung klickt « Simulieren », dann « Übernehmen » → danach beide Schlüssel wieder AUS
(die Spur bleibt; « Zurücksetzen » braucht sie AN).
