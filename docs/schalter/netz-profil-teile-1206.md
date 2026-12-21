# `netz:profil_teile_1206` — Schalter `netz:profil_teile_1206` — parallele Teile eines Schritts (Los 2 « Profil »)

07.12.2026, M3-P2 (Branche `m3/profil-lot2-1207`, Basis `bdf5f78bde` = Prod `ea13d86761` + Los 1). `read_from`, Server **und**
Client lesen ihn. Standard **AUS** (Schlüssel fehlt). Er wirkt nur, wenn `netz:profil_empfang_1206` (Los 1) ebenfalls AN ist.
Migration `20261207070500_netz_profil_teile.sql`, Inverse `supabase/rollback/20261207070500_netz_profil_teile_inverse.sql`,
Generator `scripts/profil-lot2-gen.mjs`.

Entscheidung der Eigentümerin (Q2, 06.12): ein Schritt kann in **parallele Teile** geteilt werden, jeder Teil an ein Cockpit-Profil;
der nächste Schritt startet erst, wenn **alle** Teile erledigt sind. Antworten vom 07.12: Urlaub 1 und 3 = VW + TL; Rechnung
schreiben (Baustellenende 3, Storno 4, Vom Einsatz 4) = LN + PM; Geld bleibt auf Stufe 1; Lohn und Geld ≤ 1 unverändert.
Die Eingabe geschieht **am Bildschirm** (Ablaufvorlagen › Bearbeiten), nichts ist fest eingetragen.

## AUS (fehlt, « aus », « AN », leer, Leser defekt, oder Los 1 AUS)
Die App von vorher, **Byte für Byte**:
- Server: die Funktionen `netz_teile_*` geben `null` / `false` / die Eingabe unverändert zurück. Die fünf neu definierten Rümpfe
  (`tagesbericht_ablauf_schreiben`, `tagesbericht_ablauf_empfaenger`, `tagesbericht_ablauf_weitergabe_eintragen`,
  `netz_motor_ticken`, `netz_motor_ausfuehren`) sind die von Los 1 plus 15 Zeilen « -- lot P2 » ohne Wirkung. Ein Schritt mit
  `teile` wird abgelehnt wie vorher (unbekanntes Feld). md5 der Server-Batterie mit und ohne Migration:
  `145f706d0d41c2b425f6e87da14f30a9` (beide gleich).
- Client: md5 der Client-Batterie (Eingaben mit Teilen) = Basis `bdf5f78bde`: `31c624a42269e75106c0fe7ca9368ef2` (UTC und
  Europe/Berlin); die Batterie von Los 1 bleibt `4ba71450d619dc514d4796c80e9066e7`.

## AN (« an », mit Los 1 AN)
- **Ablaufvorlagen → Bearbeiten**: je Schritt « In parallele Teile aufteilen », dann « Teil hinzufügen » / « Teil entfernen »
  (2 bis 4 Teile, je Profil, Titel, Frist). Ein Schritt hat entweder ein Profil oder Teile, nie beides.
- Je Teil eine Aufgabe `kette:<Dossier>:folge_<n>:teil_<k>` an das Profil (wie Los 1: alle aktiven Mitglieder, wer zuerst
  erledigt, schließt). Profil ohne aktives Mitglied → der Träger der Funktion Leitung (sonst die Geschäftsführung).
- « Erledigt melden » eines Teils: solange andere Teile offen sind, wird **nicht** weitergegeben (« weitere Teile noch offen »);
  der letzte Teil gibt weiter. Der Server trägt die Weitergabe erst ein, wenn alle Teile erledigt sind.
- **Motor**: Stufe 1 und 2 eines Schritts mit Teilen → die Empfänger **jedes** Teils; Stufe 3 und 4 unverändert. Niveaus
  (`netz_motor_stufe`, `netz_motor_schutz`) unverändert (Bank: ganzer Katalog × 4 Aktionen, md5 `834a5858…` / `bab83e0c…`).
- **Lohn-Wache je Teil**: ein Teil eines Lohn-Schritts geht an « Lohnbuchhaltung » oder an einen Eintrag der festen Liste;
  Urlaubsantrag 1 und 3 → Teamleiter **nur als Teil** (neben der Verwaltung).

## Korrekturen von Los 1 (unter dem Schlüssel von Los 1)
- (a) Die Lohn-Wache prüft die **Identität** des Schritts (Ablauf + Fingerabdruck `md5(funktion_id|titel)`, derselbe wie die
  Einstufung), nicht mehr seine Position: Verschieben täuscht die Wache nicht mehr. Dieselbe geschlossene Liste.
- (b) Profil ohne aktives Mitglied: Aufgabe **und** Glocke gehen an **dieselbe** Person, den Träger der Funktion Leitung
  (`netz_profil_empfang` gibt sie als `leitung` zurück); nur ohne Träger an die Geschäftsführung.

## Zurück
1. In « Bearbeiten » bei jedem Schritt die Teile entfernen (Schlüssel noch AN), speichern.
2. Schlüssel `netz:profil_teile_1206` AUS → vorher. 3. Nur falls nötig: die Inverse (55000, solange der Schlüssel AN ist oder ein
Schritt Teile trägt) — **vor** der Inverse von Los 1. Die Korrekturen (a) und (b) gehen mit der Inverse zurück auf Los 1.
Aufgaben, die schon einem Teil gehören, bleiben Aufgaben des Profils.

## Bänke
`src/modules/tagesbericht/__tests__/netz-profil-teile-1207-pglite.test.js` (Server: Generator, AUS-md5, Teile, Lohn-Wache,
(a), Weitergabe, Motor, (b), Niveaus, Zwilling, Inverse) · `src/modules/tagesbericht/__tests__/profil-teile-1207.test.jsx`
(Client: AUS-md5 gegen die Basis, Logik, Gesten, (b), Bildschirme).
