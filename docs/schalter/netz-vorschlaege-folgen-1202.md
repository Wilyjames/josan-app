# `netz:vorschlaege_folgen_1202` — Schalter `netz:vorschlaege_folgen_1202` — Vorschläge folgen der wirksamen Stufe

02.12.2026, M9 (Los `m9/netz-vorschlaege-stufe3-1202`). Migration `20261202000900_netz_vorschlaege_folgen.sql`, Inverse
`supabase/rollback/20261202000900_netz_vorschlaege_folgen_inverse.sql` (nie automatisch). Standard AUS (Schlüssel fehlt).

## Warum
Das Cockpit zeigte 54 Karten « Wartet auf dich », obwohl alles auf Stufe 3 steht (Lohn und « neu » auf 1). Drei Ursachen:
- **A** — der Motor betrachtet nur Vorschläge, die nach seinem echten Start (`echt_seit`) entstanden sind; der ältere
  Rückstand blieb liegen.
- **B** — für `melden` / `beenden` gab es keinen Ausführer, nur das « Ja » der Leitung.
- **C** — das Cockpit zählte die automatischen Gesten des Motors nicht.

## Was AN tut
Eine geplante Aufgabe von M3 (service_role) ruft `public.netz_vorschlaege_folgen()` auf — **Minuten 3, 18, 33, 48**,
versetzt zum Motor. Für jeden offenen Vorschlag, den der Motor nicht schon verfolgt, entscheidet derselbe Richter wie im
Motor: `netz_motor_stufe(aktion, ablauf_id, nr, quelle, false)` (Lohn über Tabelle **und** Wortliste).

| Fall | Ergebnis |
|---|---|
| Vom Motor selbst geschlossen/gestartet (echte ausgeführte Geste mit `vorschlag_id` = diese Zeile; bisher blieb sie « offen », nur ausgeblendet) — oder doppelt: eine echte, ausgeführte Motor-Geste mit derselben Aktion, demselben Ablauf, Schritt und Anlass | `stand = automatisch`, `automatisch_grund = motor_erledigt` (hat die Leitung die Geste bestätigt — `erledigt_von` = eine uuid —: `leitung_erledigt`), `automatisch_aktion` = diese Geste |
| Stufe < 3 (Lohn, `monatsabschluss_lohn`, nicht eingestuft « neu ») | bleibt ein Vorschlag für die Leitung |
| `melden` / `beenden` auf Stufe 3 | `stand = automatisch`, `automatisch_grund = stufe3` — **genau das, was das « Ja » tut**: kein Dossier, kein `state:ketten` |
| `starten` (Kalender) auf Stufe 3, Zeitraum vorbei | `stand = automatisch`, `automatisch_grund = periode_vorbei`; nichts wird gestartet |
| `starten` auf Stufe 3, Zeitraum läuft (oder kein Kalender) | eine Motor-Geste `starten:vorschlag:<id>` (`netz_motor_aktion_anlegen`), die der Motor beim nächsten Lauf ausführt; der Vorschlag verschwindet dann aus der Liste (`netz_motor_vorschlag_zu`) |

- Zeitraum: `netz_vorschlaege_periode_laeuft(quelle, anlass, heute)` vergleicht das Ende des Anlass (`2026-W49`,
  `2026-12`, `2026-Q4`, `2026-H2`, `2026`) mit dem laufenden Zeitraum (Berlin, `tagesbericht_heute()`); kein Kalender: null.
- **Höchstens 25 Schreibvorgänge und 100 Lesevorgänge pro Lauf**; der Rest kommt beim nächsten Lauf. Ein Vorschlag, der
  bleibt, rückt ans Ende der Warteschlange (`folgen_geprueft_am`) und blockiert sie nie. Teilindizes für die Suche nach
  ausgeführten Gesten (`netz_motor_aktionen_anlass_erledigt`) und für die Warteschlange
  (`tagesbericht_netz_vorschlaege_folgen`). CHECK: `stand = automatisch` ⇒ `automatisch_grund` gesetzt. Dauer jedes Laufs und Höchstwert in `netz_vorschlaege_folgen_uhr` (`dauer_ms`, `max_dauer_ms`,
  `letzte_zaehler`).
- Motor im Testmodus: `{ lauf: 'test' }`; Motor aus: `{ lauf: 'motor_aus' }` — nichts geschrieben.
- Kein Lohn-Code, keine Lohntabelle wird gelesen oder geschrieben (Banc ④).

## Cockpit (Client, dieselbe Schlüssel)
`netzVorschlaegeFolgenAn()` (zusätzlich zu `tagesbericht:netz`): das Cockpit liest `netz_automatik_heute()` (Leitung
allein, sonst 42501; AUS: 55000; der Berliner Tag als Zeitintervall) — `motor_heute` (nur **Starts** durch den Motor:
keine Erinnerung, keine Weitergabe, kein Schließen eines im Dossier erledigten Schritts — der zählt schon über das Dossier)
\+ `vorschlaege_heute` (`stufe3`) zählen in « erledigt »; `laeuft` (offene Schritte, die der Motor selbst begonnen hat,
`herkunft = motor`; Schritte eines Dossiers stehen schon in « Läuft gerade » und zählen nicht doppelt) erscheint in « Läuft gerade »: « 🤖 Das Netz verfolgt gerade selbst n Schritt(e) — es erinnert die
zuständige Stelle und meldet sich, wenn etwas hängt. » AUS: das Cockpit von gestern, Byte für Byte, kein neuer Aufruf.

## AUS
`netz_vorschlaege_folgen()` → `{ lauf: 'aus' }` vor jedem anderen Lesen; `netz_automatik_heute()` → 55000; die Tabelle
`tagesbericht_netz_vorschlaege` bleibt Byte für Byte (neue Spalten leer, `automatisch` nie geschrieben).

## Einschalten (M3, nach seiner unabhängigen Prüfung)
1. Migration 000900 einspielen.
2. `read_from` `netz:vorschlaege_folgen_1202` = « an ».
3. Geplante Aufgabe: `select public.netz_vorschlaege_folgen()` als service_role, Minuten 3,18,33,48.
4. Nach dem ersten Lauf: `netz_vorschlaege_folgen_uhr.letzte_zaehler` und `dauer_ms` ansehen.

Erwartung für die 57 offenen Zeilen vom 02.12, 20:18Z (die Leitung sah 53: 4 waren vom Motor schon geschlossen und nur
ausgeblendet; Banc `netz-vorschlaege-folgen-57-1202-pglite.test.js`, mit den 4 echten Motor-Gesten): 4 `motor_erledigt`,
29 `stufe3`, 3 `periode_vorbei`, 7 Starts durch den Motor, 14 bleiben (Lohn). Zwei Läufe (25 + 22), dann ein leerer Lauf.
Nach dem Motorlauf werden die ausgeführten Starts beim nächsten Lauf ebenfalls `motor_erledigt`.

## Zurück
Schlüssel AUS (sofort; bereits `automatisch` gesetzte Zeilen bleiben als Spur). Inverse: verweigert 55000 unter dem
Schlüssel; entfernt die 4 Funktionen; Spalten, Tabelle `netz_vorschlaege_folgen_uhr` und der erweiterte CHECK bleiben.

## Bancs
- `src/lib/zwilling/__tests__/netz-vorschlaege-folgen-1202-pglite.test.js` (AUS/Test, jeder Fall, Deckel 25, Lohn
  unverändert, « Ja » auf Lohn berührt kein Dossier, `netz_automatik_heute`, Rechte, Inverse).
- `src/lib/zwilling/__tests__/netz-vorschlaege-folgen-57-1202-pglite.test.js` (die 57 echten Zeilen, nur ids und
  ablauf_id, Anlass maskiert; Ergebnis je Zeile).
