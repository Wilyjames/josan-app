# `netz:profil_empfang_1206` — Schalter `netz:profil_empfang_1206` — Schritte an ein Cockpit-Profil (Los 1 « Empfänger je Profil »)

06.12.2026, PROFIL-DEV (Branche `profil/lot1-1206`, Basis Prod `8de12a0ec2`). `read_from`, Server **und** Client lesen ihn.
Standard **AUS** (Schlüssel fehlt). Migration `20261206120500_netz_profil_empfang.sql`, Inverse
`supabase/rollback/20261206120500_netz_profil_empfang_inverse.sql`.

Entscheidung der Eigentümerin (Q1, 06.12): ein Schritt, der einem Cockpit-Profil zugeordnet ist, geht an **alle aktiven
Konten dieses Profils** (nicht an den Träger aus dem Vertretungsplan). Mahnungen: erst das Profil, dann Leitung, dann GF.

## AUS (fehlt, « aus », « AN », leer, Leser defekt)
Die App von gestern, **Byte für Byte**:
- Server: die Funktionen `netz_profil_*` geben `null` / `false` / die Eingabe unverändert zurück; `netz_profil_empfang` → 55000.
  Die fünf neu definierten Rümpfe (`tagesbericht_ablauf_schreiben`, `tagesbericht_ablauf_empfaenger`,
  `tagesbericht_ablauf_weitergabe_eintragen`, `netz_motor_ticken`, `netz_motor_ausfuehren`) sind die von gestern plus
  13 Zeilen « -- lot P1 » ohne Wirkung. Ein Schritt mit `profil` wird abgelehnt wie gestern (unbekanntes Feld).
  md5 der Server-Batterie mit und ohne Migration: `b56c74e5ce0185865d8930fd78aaa58b` (beide gleich).
- Client: md5 der Client-Batterie = Prod `8de12a0ec2`: `4ba71450d619dc514d4796c80e9066e7` (UTC und Europe/Berlin).

## AN (« an »)
- **Ablaufvorlagen → Bearbeiten**: je Schritt « Profil (Cockpit) » (14 Profile, nie Geschäftsführung); leer = wie bisher.
  Die Funktion bleibt Pflicht (Zwilling, Einstufung, Lohn-Richter lesen sie weiter).
- **Lohn-Wache** « was zum Lohn geht, bleibt beim Lohn »: ein Lohn-Schritt (Lohn-Funktion oder Einstufung « paie ») darf nur
  an « Lohnbuchhaltung » oder an einen Eintrag der festen Liste `netz_profil_lohn_erlaubt` (Tabelle v2) gehen; sonst 22023.
  Urlaubsantrag 1 und 3: Verwaltung bleibt (Antwort der Eigentümerin 07.12: VW **+** TL). Die Teamleiter-Hälfte ist ein
  paralleler Teil (Los 2) und steht hier **nicht** in der Liste.
- **Weitergeben / Start einer Kette**: ein Schritt mit Profil wird eine Aufgabe des **Profils** (`besitzerRolle`, ohne Person).
  Jedes Mitglied sieht sie in « Meine Ablauf-Schritte »; wer sie zuerst erledigt, schließt sie für alle; die anderen sehen sie
  unter « Vom Profil erledigt » (7 Tage, ohne Namen). Profil ohne aktives Mitglied → Aufgabe an die Geschäftsführung (Leitung).
- **Motor**: Stufe 1 und 2 eines Schritts mit Profil → alle Mitglieder; Profil ohne Mitglied → Leitung; Stufe 3 und 4 unverändert.
  Niveaus (`netz_motor_stufe`, `netz_motor_schutz`) unverändert (Bank: ganzer Katalog × 4 Aktionen, md5 gleich).
- Mitglieder = Konten `role = 'disposition'`, aktiv, `drole` oder `droles` enthält das Profil — nur im Server gelesen; das
  Gerät erfährt nur eine **Zahl** (`netz_profil_empfang`).

## Zurück
1. In « Bearbeiten » bei jedem Schritt das Profil leeren (Schlüssel noch AN), speichern.
2. Schlüssel AUS → gestern. 3. Nur falls nötig: die Inverse (55000, solange der Schlüssel AN ist oder ein Profil gesetzt ist).
Aufgaben, die schon einem Profil gehören, bleiben Aufgaben des Profils (Koordination, wie jede Team-Aufgabe).

## Bänke
`src/modules/tagesbericht/__tests__/netz-profil-empfang-1206-pglite.test.js` (Server, Generator, AUS-md5, Lohn, Motor,
Niveaus, Zwilling, Inverse) · `src/modules/tagesbericht/__tests__/profil-empfang-1206.test.jsx` (Client, AUS-md5 gegen die Prod,
Gesten, Bildschirme). Generator der Migration: `scripts/profil-lot1-gen.mjs`.
