# `netz:schritt_profil_1207` — Schalter `netz:schritt_profil_1207` — Motor-Schritt mit Profil (Erledigt für Profil-Mitglieder)

07.12.2026, M3-NS (Branche `m3/netz-schritt-profil-1207`, Basis `aedde2f694` = Prod). `read_from`, nur **Server**. Standard
**AUS** (Schlüssel fehlt). Migration `20261207210500_netz_schritt_profil.sql`, Inverse
`supabase/rollback/20261207210500_netz_schritt_profil_inverse.sql`. Voraussetzung: `20261204201990` (Erledigt),
`20261206120500` (Los 1 Profil), `20261207070500` (Los 2 Teile).

## Der Fehler
Ein Vorgang des Netz-Motors hat als `traeger` den Träger der **Funktion**. Los 1 und 2 haben nur die **Empfänger** der Glocken
geändert (alle aktiven Mitglieder des Profils bzw. jedes Teils). Aber `netz_schritt_ende_meine` zeigt nur `traeger = ich`, und
`netz_schritt_erledigt` antwortet 42501, wenn man weder Träger noch Geschäftsführung ist. Ergebnis: ein Mitglied des Profils, das
an diesem Tag nicht Träger der Funktion ist, bekommt die Glocke, sieht den Schritt aber nicht und kann ihn nicht erledigen.

## AUS (fehlt, « aus », « AN », « true », leer)
Die App von vorher, **Byte für Byte**: die beiden Rümpfe sind die von `20261204201990` plus 8 Zeilen « -- lot SP » ohne
Wirkung (ohne diese Zeilen: der Rumpf von vorher — Bank prüft `prosrc`). Die Hilfsfunktionen geben zuerst `null` / `false`
zurück. Batterie (meine, Erledigt von Träger / Mitglied / Fremdem, Teile, Lohn, zwei Motor-Läufe) mit und ohne Migration
gleich: Rümpfe ohne « -- lot SP » `8798652972170cf27e61b42746997da1` = Basis; Batterie (Schlüssel fehlt)
mit = ohne Migration `319e81a8cff63a71f8dddb5e4b171181` (UTC und Europe/Berlin; « aus », « AN », « true » ebenso gleich).

## AN (« an »)
- **Profil** (Los 1 AN): ein Mitglied des Profils des Schritts (dieselbe Definition: `drole` oder `droles`, Rolle Disposition,
  aktiv — `netz_profil_traegt`) sieht den Schritt in « Meine Ablauf-Schritte » und kann ihn « Erledigt » melden wie der Träger.
- **Teile** (Los 2 AN): ein Mitglied des Profils eines Teils sieht den Schritt, solange einer **seiner** Teile offen ist.
  « Erledigt » trägt seinen Teil ein (Tabelle `netz_schritt_teile_erledigt`, nur Server). Solange ein anderer Teil offen ist,
  bleibt der Schritt offen, **keine** Weitergabe (Antwort `{ stand: "offen", teile: { fertig, anzahl } }`, Bildschirm:
  « Gespeichert. »). Der letzte Teil schließt den Schritt über die Tür von vorher → der Motor gibt weiter.
- **Lohn-Wache beim Zugriff**: auf einem Lohn-Schritt öffnet ein anderes Profil als « Lohnbuchhaltung » den Schritt nur, wenn es
  in der festen Liste steht (`netz_teile_lohn_darf`; ein Teil: als Teil). Sonst: 42501 wie vorher.
- Unverändert: Träger und Geschäftsführung schließen den **ganzen** Schritt (auch mit Teilen); 55000 (Erledigt AUS, Motor aus,
  Testmodus — vor jedem eingetragenen Teil); 22023; Stufen (`netz_motor_stufe`) und Niveaus. Los 1 AUS → kein Zugriff (es
  klingelt auch niemand aus dem Profil).
- Profil / Teile werden in der **Vorlage** gelesen (wie die Glocken-Empfänger des Motors).

## Grenzen
- Profil (oder Teil) **ohne** aktives Mitglied: die Glocke geht an den Träger der Funktion Leitung; dieser erhält hier **keinen**
  Zugriff (nur Träger der Funktion und Geschäftsführung schließen dann). Nicht in diesem Los.
- Wer in zwei Profilen desselben Schritts ist, trägt mit einem « Erledigt » beide Teile ein.
- Teile werden nach ihrer Position in `teile` gezählt; wird die Vorlage während eines offenen Schritts umgebaut, zählen die
  bereits eingetragenen Positionen weiter.

## Zurück
1. Schlüssel `netz:schritt_profil_1207` AUS → vorher (sofort).
2. Nur falls nötig: die Inverse (55000 solange AN) — **vor** den Inversen von Los 2 und Los 1. Sie stellt die beiden Rümpfe
   von `20261204201990` wieder her, entfernt die Hilfsfunktionen; die Tabelle wird nur entfernt, wenn sie leer ist (kein DELETE).

## Bank
`src/modules/tagesbericht/__tests__/netz-schritt-profil-1207-pglite.test.js` (① Datei, ② AUS = Basis, ③ Profil, ④ Teile,
⑤ Lohn-Wache, ⑥ Los-1/Los-2-Schlüssel und Testmodus, ⑦ Inverse). `SP_BASIS=1`: die AN-Prüfungen gegen den Baum **ohne**
Migration → rot (der Fehler belegt).
