# Schalter `netz:dossier_profil_aktuell_1208` — laufende Abläufe bekommen Profil und Teile der aktuellen Vorlage

08.12.2026, M3 (Branche `m3/dossier-profil-1208`, Basis `b27562e58a` = Prod). `read_from`, Server **und** Client lesen ihn.
Standard **AUS** (Schlüssel fehlt). Migration `20261208023000_netz_dossier_profil_aktuell.sql`, Inverse
`supabase/rollback/20261208023000_netz_dossier_profil_aktuell_inverse.sql`. Voraussetzung: `20261206120500` (Los 1),
`20261207070500` (Los 2), `20261204200400` (Los T1). Darf **nach** der Migration der Entdopplung (`m3/fuhrpark-dedup-frist-1208`)
gesetzt werden: `netz_motor_ticken`, `netz_motor_ausfuehren`, `netz_motor_vorgang_oeffnen` werden hier **nicht** neu definiert.

Auftrag der Eigentümerin: « jedes Profil bekommt seinen Teil des Ablaufs ».

## Der Fehler (Prod, 08.12, nur gelesen)
1. Abläufe, die am 02.12 und 06.12 gestartet wurden, haben eine **eingefrorene** Kopie ihrer Schritte ohne `profil` und `teile`
   (die Felder gab es noch nicht). Beim nächsten Schritt geht die Aufgabe an die eine Person, die die Funktion trägt — nicht an
   die Mitglieder des Profils, das die aktuelle Vorlage nennt.
2. Der Netz-Motor öffnet den Vorgang von Schritt n + 1, sobald die Aufgabe von Schritt n **gesetzt** ist (im Ablauf « erledigt »),
   obwohl sie noch offen ist: die Zählung je Profil und die Eskalation liegen einen Schritt voraus.

## AUS (fehlt, « aus », « AN », « true », leer)
Die App von vorher, **Byte für Byte**: die drei neu definierten Rümpfe (`tagesbericht_ablauf_weitergabe_eintragen`,
`tagesbericht_ablauf_empfaenger`, `netz_motor_dossiers`) sind die von vorher plus 4 Zeilen « -- lot DP » ohne Wirkung (ohne diese
Zeilen: der Rumpf von vorher — die Bank prüft `prosrc`). Die neuen Funktionen geben zuerst ihre Eingabe / `false` zurück; der
Client ruft `netz_dossier_profil_lesen` nie auf.

## AN (« an »)
- **(a) Profil und Teile bei der Weitergabe.** Ein Schritt der eingefrorenen Kopie **ohne** `profil` und **ohne** `teile` nimmt die
  des Schritts der aktuellen Vorlage (`tagesbericht_ablaeufe.schritte`, nicht archiviert), erkannt an seiner **Identität**
  (`md5(funktion_id | titel)`, derselbe Fingerabdruck wie die Schrittklassen) — nie an seiner Position. Kein oder mehrere
  Schritte gleicher Identität: nicht erkannt → wie vorher. Teile nur, wenn die einfache Aufgabe des Schritts noch nicht gesetzt
  ist (ein an eine Person weitergegebener Schritt bleibt bei ihr). Gilt am Server (`tagesbericht_ablauf_weitergabe_eintragen`,
  Leserecht auf den nächsten Träger in `tagesbericht_ablauf_empfaenger`) und am Client (Weitergeben, Meine Ablauf-Schritte,
  Liste, Nachziehen, Ausführung durch den Kettenmotor, Vorgänger-Prüfung) über **dieselbe** Antwort des Servers
  (`netz_dossier_profil_lesen`). Profil nur mit Los 1 AN, Teile nur mit Los 2 AN.
- **(b) Lohn-Wache** wie bei einem neuen Ablauf: Lohn-Schritt (`netz_teile_lohn_schritt`) → Profil « lohn » oder in der festen
  Liste (`netz_teile_lohn_darf`), jeder Teil als Teil. Abgelehnt: nichts wird übernommen.
- **(c) Der Motor zählt den wirklich laufenden Schritt** (`netz_motor_dossiers`): ein im Ablauf gesetzter Schritt, dessen Aufgabe
  (oder ein Teil) noch offen ist, gilt als « in_arbeit », nicht « erledigt ». Der Vorgang n + 1 öffnet erst, wenn Schritt n erledigt
  ist; Vorgang n schließt erst mit der erledigten Aufgabe. Aufgabe nicht gefunden, storniert oder verworfen: wie vorher.
- **(d) Nichts wird umgeschrieben**: eingefrorene Kopie, Aufgaben, Vorgänge bleiben; das **Lesen** korrigiert.

## Grenzen
- Die Vorgänge, die vor dem Einschalten schon einen Schritt zu früh geöffnet wurden (Prod 08.12: alle 30 offenen
  `herkunft = 'dossier'`), bleiben offen und eskalieren ab ihrer Frist weiter; sie werden nicht umgeschrieben. Ab dem Einschalten
  öffnet der Motor keinen neuen Vorgang zu früh. Eine Korrektur dieser 30 bräuchte eine Zeile in Phase ⓕ von
  `netz_motor_ticken` — erst nach der Pose der Entdopplung, eigener Auftrag.
- Archivierte Vorlage: keine Ergänzung (wie vorher).
- Wird die Vorlage während eines laufenden Ablaufs erneut geändert, gilt bei jeder Weitergabe die dann aktuelle Vorlage.

## Zurück
1. Schlüssel `netz:dossier_profil_aktuell_1208` AUS → vorher (sofort; Aufgaben, die schon an ein Profil oder an Teile gingen,
   bleiben Aufgaben des Profils).
2. Nur falls nötig: die Inverse (55000 solange AN) — **vor** den Inversen von Los 2 und Los 1.

## Bänke
`src/modules/tagesbericht/__tests__/netz-dossier-profil-1208-pglite.test.js` (Server: Datei, AUS = Basis md5, Profil über
Identität, Teile, Lohn-Wache, nicht erkannt, Motor, Inverse) · `src/modules/tagesbericht/__tests__/dossier-profil-1208.test.js`
(Client: AUS, Profil, Teile, Fehler, Meine, Liste, Kettenmotor).
