# `netz:cockpit_1202` — Schalter `netz:cockpit_1202` (Client) — das Cockpit der Abläufe

02.12.2026, M9, Los „netz-cockpit-1202“ (Wunsch der Eigentümerin, über M3: „L'écran de contrôle des Abläufe est trop
technique … même pour un bébé de 2 ans“ + Nachtrag „le plus explicatif possible“). **Standard AUS** (fehlt in `read_from`).
**r2 (02.12, Entscheidung M3):** eine Migration `20261202000800_netz_echt_fortsetzen.sql` (+ Inverse) mit EINER neuen RPC
`netz_echt_fortsetzen()` hinter dem neuen Schlüssel `netz:echt_fortsetzen_1202` (Server + Client, Standard AUS) — siehe
„Fortsetzen in einem Klick“; dazu die Nachbesserungen B1, B2, M1, L1–L6 und P2/P3 (unten).

## Was der Schlüssel tut
- **Client `netz:cockpit_1202`** (`netzCockpitAn()` in `src/modules/tagesbericht/schalter.js`, über `schalterAn`: nur „an“
  schaltet ein). Nur der Client liest ihn → **keine Zeile in `ETAT-CIBLE.json`** (Banc t12), Eintrag in `ETAT-CIBLE.md`.
- **AUS** (fehlt, „aus“, Karte unlesbar): der Reiter „Abläufe“ von gestern, **Byte für Byte** (Banc gegen den Abdruck von
  `35c22e004f`, `src/modules/tagesbericht/__tests__/fixtures/netz-cockpit-1202-aus.json`, inklusive `useId`), kein neuer Aufruf.
- **AN** (nur Leitung — der Team-Bildschirm wird nur für sie montiert, `leitung === true`): oben das **Cockpit**; der ganze
  Bildschirm von gestern bleibt unverändert und liegt **zugeklappt** unter „Expertenansicht“ (zugeklappt = nicht montiert,
  also auch keine Lesung der Expertenblöcke).

## Was das Cockpit zeigt (einfaches Deutsch, kurze Sätze, große Zahlen, ein Symbol je Karte)
1. **„Was ist das hier?“** — 3–4 Zeilen, zuklappbar; beim ersten Mal offen, danach zu. Gemerkt im Browser
   (`localStorage` `josan:netz-cockpit-1202:was`, jedes Lesen/Schreiben in try/catch; ohne Speicher geht es trotzdem).
   Darunter der Link **„Wie funktioniert das?“**: ein Blatt in der Hausbox-Optik (`modal-bg`, `frage-box`) mit 5 Punkten (Was,
   Wer, Wann, Was automatisch geht, Was bei dir bleibt), je mit Symbol; **ein** Knopf „Verstanden“ (Esc und der Schleier
   schließen auch), unten ein Verlauf, wenn es auf dem Handy scrollt (r2; r1: `Bestaetigen` mit ×, „Schließen“, „Verstanden“).
   Der Text folgt dem Zustand (r2, L1): automatisch / fragt vorher / Testbetrieb. „Lohn entscheidest immer du.“ steht nur
   noch EINMAL (unten, klein).
2. **Statuszeile**, ein Satz, eine Farbe (Theme-Token):
   - grün „Das Netz arbeitet automatisch“ — `netz_echt_status`: `echt` UND `automatisch`;
   - orange „Das Netz arbeitet – es fragt dich vorher“ — echt, aber nicht automatisch (z. B. Standard auf 1);
   - orange „Testbetrieb – es passiert nichts von allein“ — nicht echt und die Entscheidung vom 02.12 nie angewendet;
   - grau „Pausiert“ — nicht echt, aber die Entscheidung (Version `anwenden` mit `wer`) wurde schon angewendet;
   - grau „Der Stand des Netzes ist gerade nicht lesbar“ — keine Lesung.
   Ohne `netz:echt_anwenden_1202` dient `netz_leitung_lesen().testmodus` als Ersatz.
   Darunter drei große Zahlen (`--t-display`, Raster mit Mindestspalte 72 px: auch bei 320 px drei Spalten); die graue
   Zeile „Heute erledigt: N · Wartet auf dich: N · Probleme: N“ bleibt nur für Screenreader (visuell versteckt, r2).
3. **„Wartet auf dich“** — je offene Entscheidung eine Karte: ein Satz („„Urlaubsantrag“ starten“, „An „…“ erinnern“), der
   Anlass in Worten, die Stufe in Worten („Fragt dich vorher“ / „Nur Lohn: immer du“), je ein Satz für Ja und Nein
   („Dann bekommt Disposition eine Erinnerung.“ / „Dann passiert nichts.“), zwei große Knöpfe ✅ „Ja, machen“, ✋ „Nein“
   (Basis 110 px: nebeneinander ab 320 px). **r2 B1:** bei „melden“/„beenden“ setzt „Ja“ NUR den Vorschlag auf
   `angenommen`, der Vorgang wird nicht berührt → Satz „Dann wird deine Entscheidung vermerkt; den Schritt erledigt der laufende
   Ablauf.“, Meldung „Vermerkt. Den Schritt erledigt der laufende Ablauf.“ **r2 L2:** die Meldung folgt der Antwort des
   Servers (`ausgefuehrt` → „Erledigt. Danke!“, `kein_empfaenger` → „Nicht ausgeführt: Gerade ist niemand da …“ (als Fehler),
   `hinfaellig` → „Nicht mehr nötig …“, `wartet` → „Vorgemerkt …“, gestartet → „Gestartet. Der Ablauf läuft.“).
   **r2 B2:** ein Geste nach dem anderen — synchrone Sperre (zwei Klicks vor dem nächsten Rendern = EIN Aufruf), „läuft“ erst
   NACH den Neu-Lesungen aufgehoben, die Karte verschwindet sofort nach der Zusage des Servers; dieselbe Reihenfolge in
   „Vorschläge des Netzes“ (`geste`).
4. **„Läuft gerade“** — je laufender Ablauf: Name, Balken n/m (r2: Füllung `--akzent-tx` auf Spur `--linie-stark`, ≥ 3:1 in
   beiden Themes; r1: `--akzent` auf `--linie-weich`, 1,97:1 hell), „Heute bei: ‹Funktion›“, „Details“ (öffnet die
   Expertenansicht und scrollt zum Ablauf). Karten einer Reihe: Knöpfe und Balken unten (`margin-top: auto`).
5. **„Probleme“** — nur was blockiert, je mit EINEM Knopf: Schritt wartet auf Weitergabe → „An ‹Funktion› weitergeben“;
   Schritt überfällig → „Details ansehen“; Schließen abgelehnt → „Nicht mehr verfolgen“ (mit Bestätigung); Lesefehler →
   „Erneut laden“.
6. **Steuerknöpfe** (mit Unterzeile) und **„So entscheidet das Netz“** (Automatisch / Fragt dich vorher / Nur Lohn: immer du,
   je mit Beispiel), einmal klein: „Lohn entscheidest immer du.“
7. Leerer Zustand: „Alles erledigt 🎉“ groß und zentriert; leere Abschnitte („Läuft gerade“, „Probleme“) auf EINER Zeile.
Kein Name einer Person, keine technische Kennung (uuid, `pt_…`, `starten:…`, `:S31`, darf_3, „Stufe“) im DOM des Cockpits
(`ohneTechnik`, Banc).

## Knopf → bestehende RPC (gleiche Rechte: Leitung; der Server bleibt die Garde)
| Knopf | Aufruf (bestehend) | wie heute in |
|---|---|---|
| ✅ Ja (Vorschlag „starten“) | `gesten.starten(...)` (der bestehende Start) dann `tagesbericht_netz_vorschlag_entscheiden(p_id, 'angenommen')` | „Vorschläge des Netzes“ → Annehmen |
| ✅ Ja (Vorschlag melden/beenden) | `tagesbericht_netz_vorschlag_entscheiden(p_id, 'angenommen')` | idem |
| ✋ Nein (Vorschlag) | `tagesbericht_netz_vorschlag_entscheiden(p_id, 'verworfen')` | Verwerfen |
| ✅ Ja (Motor) | `netz_leitung_entscheiden(p_ref, 'ja')` (im Testmodus gesperrt, wie heute) | „Entscheidungen des Motors“ → Ausführen |
| ✋ Nein (Motor) | `netz_leitung_entscheiden(p_ref, 'nein')` | Ablehnen |
| Problem „Nicht mehr verfolgen“ | `netz_leitung_entscheiden(p_ref, 'nicht_mehr_verfolgen')` nach Bestätigung | idem |
| Problem „An … weitergeben“ | `gesten.leitungWeitergeben({ ketteId, nr, ich })` | „Laufende Abläufe“ → An … weitergeben |
| ⏸ Automatik pausieren | Bestätigung → `netz_steuerung_zurueck(p_version = jüngste Version mit testmodus=true ≠ aktuelle, p_grund = 'Im Cockpit pausiert')` | „Steuerung des Netzes“ → Zurücksetzen (Fiche netz-echt-anwenden-1202, „Rückweg“) |
| ▶ Automatik fortsetzen, `netz:echt_fortsetzen_1202` **AN** | Bestätigung → `netz_echt_fortsetzen()` (ohne Argument) | — (neu, r2) |
| ▶ Automatik fortsetzen, Schlüssel **AUS** | **kein RPC**: Bestätigung erklärt den Probelauf → öffnet die Expertenansicht mit offener „Steuerung des Netzes“ | — |
| 🔍 Alles prüfen (nur mit der Steuerung, r2 L4) | öffnet die Expertenansicht, „Steuerung des Netzes“ und „Einstufung“ offen — ohne Neu-Montage (Zähler, r2 L5: ein Entwurf bleibt) | Einstufung |
| 🛠 Expertenansicht | klappt den Bildschirm von gestern auf/zu | — |

Unterzeilen (r2, M1): ⏸ „Das Netz macht nichts mehr von allein. Alle Stufen gehen zurück auf ‚fragt vorher‘.“; ▶ AN „Stellt
die Automatik so wieder her, wie die Chefin sie eingestellt hat; Lohn bleibt bei dir.“, ▶ AUS „Öffnet die Einstellungen.“
Ein grauer ⏸ nennt seinen Grund (L3). Nur EIN „Expertenansicht schließen“ (der Knopf des Cockpits). `fehlerAus`
(repository.js) unterscheidet jetzt zwei 55000 am Text des Servers: „Dafür braucht es zuerst einen Probelauf (Simulation).“
(`nur mit Simulation`, `Ohne aktuelle Simulation`; Flag `probelauf`, bei „hebt“ zusätzlich `hebt` — `steuerungFehler` erkennt
damit wieder „Zurücksetzen simulieren“) und „Die Steuerung ist ausgeschaltet.“ (`Die Steuerung des Netzes ist ausgeschaltet…`,
Flag `steuerungAus`); jeder andere Fehlertext bleibt gleich. `ohneTechnik` (L6) entfernt nur verankerte Muster (ganze uuid,
`pt_` + 12 hex, `starten:…`, `:S31`, darf_3) — keine Unterstriche, kein „S12“.

## Fortsetzen in einem Klick (r2, `netz:echt_fortsetzen_1202`, Migration 20261202000800)
- **RPC** `public.netz_echt_fortsetzen()` — SECURITY DEFINER, `search_path ''`, **kein Parameter**; nur `authenticated`
  (public, anon, service_role: nichts). Schlüssel AUS → **55000** „Fortsetzen im Cockpit ist nicht freigeschaltet“ vor jeder
  anderen Lesung (gewählt: 55000 wie alle AUS-Schlüssel des Netzes; 42501 bleibt „nicht die Leitung“).
- **Garden:** `netz_steuerung_leitung()` (wiederverwendet: 42501 ohne Leitung/Motor, 55000 Steuerung aus); dann die Garden von
  `netz_echt_anwenden` (000500 + 000510 R4), gleiche Codes, gleiche Texte: `netz:echt_anwenden_1202`, Motor, `netz:stufen_1201`,
  kein erzwungener `netz:testmodus_1201`, `netz:schutz_erweitert_1202`, `netz:echtbetrieb_freigabe`.
- **r3: nur in der Pause.** Hat die geltende Version `testmodus = false` (echt — ob die Entscheidung gilt oder die Leitung sie
  gesenkt hat), antwortet die RPC `{ schon_aktiv: true }` und schreibt **nichts** (keine gesenkte Stufe überschrieben, kein
  `echt_seit` zurückgesetzt). Ein Doppelklick sieht beim zweiten Mal den Echtbetrieb.
- **Was sie wiederherstellt:** die Momentaufnahme der **URSPRÜNGLICHEN Entscheidungs-Version D** (r3: Tabelle
  `netz_echt_ursprung`, neu in 000800, je Entscheidung eine Zeile „entscheidung“ / „alles“, einmal festgehalten — beim
  Legen, wenn die Entscheidung schon angewendet ist, sonst beim ersten Fortsetzen, bevor ein Zeiger wandert — und nie
  geändert; r2 nahm den wandernden Zeiger, die Entscheidung driftete). D = der Ursprung von `netz_echt_entscheidung`; ist
  20261202000520 gelegt (zur Laufzeit geprüft: `to_regclass('public.netz_echt_alles')`, `to_regprocedure('public.netz_echt_alles_an()')`,
  dynamisches SQL), angewendet und `netz:echt_alles_1202` an, die jüngere der beiden. Keine → 55000 „Keine Entscheidung der
  Eigentümerin vorhanden“. Werte von D (nur bekannte Schlüssel), `schutz_extra` als Vereinigung (ein später hinzugefügter
  Schutz fällt nie weg); jede Stufenzeile von D gedeckelt durch den HEUTIGEN Schutz des Elements (Lohn 0, §7 1 — wie
  `netz_steuerung_zurueck`) — Deckel der wiederhergestellten Entscheidung: unter „alles“ (000520) Lohn ≤ 1 und §7 ≤ 3 (wie
  `netz_motor_stufe_setzen` unter der Entscheidung; der Zeiger wird DAFÜR zuerst gesetzt), sonst Lohn 0, §7 1. Eine Zeile, die
  in D FEHLT, bekommt die Stufe der letzten echten Version vor der Pause (`testmodus = false`), höchstens 1 (Lohn 0), nie über
  der heutigen (`nicht_exakt`): eine Senkung der Leitung hält von Zyklus zu Zyklus (Banc: zwei Pausen, Senkung dazwischen).
  Mehr als die Entscheidung kann nicht herauskommen.
- **EINE neue Version**: `art = 'zurueck'`, `zurueck_auf = D`, `grund = 'Im Cockpit fortgesetzt'`, `geaendert_von` = die
  Leitung (wie jede Version der Steuerung), `wer` leer, `simulation_bericht` = „Ohne neue Simulation: genau die Momentaufnahme
  der Entscheidung der Eigentümerin (Version D) wiederhergestellt.“ Vorher `netz_steuerung_ausgangslage`, die alte Zeile in
  den Verlauf, Version + 1.
- **„In Kraft“:** 000510 prüft NICHT „aktuelle Version = D“, sondern: Entscheidung angewendet UND der wirksame
  `stufen_standard` = der der Momentaufnahme der GELTENDEN Version UND `netz:schutz_erweitert_1202` an. Die neue Version
  trägt die Momentaufnahme nach dem Schreiben → `netz_echt_standard_frei()` ist von selbst wieder wahr, R5 weicht wie direkt
  nach `netz_echt_anwenden` (Cache `netz_echt_frei_tx` geleert). 000520 dagegen erlischt „für immer“, sobald ein späteres
  `zurueck` auf eine Version VOR ihr zeigt (die Pause). Deshalb folgt der **Zeiger** der Version, die die Entscheidung trägt:
  `netz_echt_alles.version` und `netz_echt_entscheidung.version` := die neue Version (UPDATE einer Zeile; `vorher_version`,
  `angewendet_am` bleiben). Der URSPRUNG bleibt in `netz_echt_ursprung`: jedes Fortsetzen stellt D wieder her, nie die Version
  eines früheren Fortsetzens. Nichts wird gelöscht; D bleibt in der Historie.
- **Gewollter Fall (M3):** hat die Leitung „alles“ durch ein freiwilliges `zurueck` (auf die Version vor „alles“, die
  Sonder-Verzweigung von 000520, Standard bleibt 3) zurückgenommen, dann pausiert und fortgesetzt, kommt die Entscheidung der
  Eigentümerin („alles“) zurück. Banc ⑥ mit der echten 000520.
- **Idempotent:** außerhalb der Pause → `{ schon_aktiv: true }`, keine Version (r3; r2: Vergleich mit D).
- **R3a:** `netz_motor_uhr.echt_seit := null` — der nächste echte Lauf ist ein NEUER Start, genau wie nach
  `netz_echt_anwenden`: Leiter von null, wartende Erinnerungen/Starts von vor der Pause `hinfaellig`, Rückstand in Tranchen,
  Deckel pro Lauf und pro Person/Tag unverändert (ohne das holte eine Pause ohne Zwischenlauf nach).
- **Inverse** `supabase/rollback/20261202000800_netz_echt_fortsetzen_inverse.sql`: 55000 solange der Schlüssel an ist;
  entfernt nur die Funktion; die Tabelle `netz_echt_ursprung`, Versionen, Zeiger, Einstellungen, Uhr bleiben.

### r3 (Vorbehalte M3 zu r2)
- `fehlerAus`: die zwei neuen 55000-Texte nur unter `netz:cockpit_1202` (AUS: der Text von gestern, Steuerung und
  Expertenansicht unverändert; Banc).
- ▶-Bestätigung: „… wie die Chefin es eingestellt hat (höchstens so automatisch, nie mehr) …“; nach dem Fortsetzen, wenn
  `nicht_exakt` nicht leer: „n Abläufe fragen weiterhin vorher.“
- Ohne Vorlage: ein lesbarer Name („Lohn Sonder Lauf“, r3c) oder „ein Ablauf“, nie die rohe Kennung; `starten:` & Co. nur am
  Textanfang und nur vor einem technischen Muster (S31, uuid, `pt_…`) entfernt, nie in Prosa.
- Alter Fehler: gelingt der Start, aber die Entscheidung nicht, wird die Karte „Gestartet – Entscheidung wird nachgetragen“;
  ein neuer Klick („Nachtragen“, r3c; r3: „Entscheidung nachtragen“) schreibt nur die Entscheidung, startet NIE erneut (Idempotenz im Client je
  Vorschlag; Cockpit UND „Vorschläge des Netzes“; „Nein“/„Verwerfen“ dann grau).
- Optik (Audit M3): „Ja, machen“ einzeilig (nowrap, Basis 100 px, 12 px Innenrand; die Reihe einer Karte ist bei 320 px
  232 px breit — zwei Basen à 120 px passen nicht), Ja/Nein in einer Zeile bei 320 px (Banc); die Meldung „Probelauf nötig“
  steht zusätzlich in der Steuerung, direkt unter ihrem Knopf (der Bildlauf nahm sie sonst mit); „Lohn entscheidest immer du.“
  nicht mehr im 5. Punkt der Hilfe; Hilfeliste oben `var(--sp-2)` Abstand.
- Neue Abläufe (000520, Umbau M3: unter der Entscheidung bleiben nicht eingestufte Elemente „neu“ ≤ 1, bis die Leitung sie
  einstuft): im Kasten „Steuern“ die Zeile „n neue Abläufe – bitte einstufen“ („1 neuer Ablauf – …“), nur bei n > 0; sie
  öffnet die Einstufung auf demselben Weg wie „Alles prüfen“. n = `netz_schutz_einstufung().anzahl_offen`, gelesen im
  SELBEN `Promise.all` — nur wenn die Einstufung sichtbar ist (`netz:schutz_liste_1202` AN und Steuerung AN); AUS: keine
  Anfrage, keine Zeile (Banc: Aufrufe gezählt). Lesefehler: keine Zeile.
- r3b (000520, 6. Durchgang): unter der Entscheidung bleibt ein nicht eingestuftes Element („neu“) auch nach ⏸/▶ ≤ 1
  (`netz_echt_fortsetzen` plafonniert „neu“ auf 1, wie Setter und Trigger); ein inzwischen „frei“ eingestuftes Element ist
  danach wieder auf 3 (Banc ⑥).
### r3c (Optik-Audit M3 zu r3b)
- P1: der Knopf heißt kurz „Nachtragen“ (statt „Entscheidung nachtragen“, das bei 320 px aus 110 px herausragte), nur
  dieser Knopf darf umbrechen; Chromium-Banc: 320/375/768/1280 × hell/dunkel, Text ganz im Knopf.
- Die Sperre „Nachtragen“ überlebt ein Neuladen: der Browser merkt sich (localStorage, jede Lesung/Schreibung in try/catch)
  nur die Kennung des Vorschlags und des gestarteten Dossiers, höchstens 14 Tage; nach der geschriebenen Entscheidung wird
  der Eintrag gelöscht. Das Dossier selbst trägt die Kennung des Vorschlags NICHT (`gesten.starten` schreibt nur den Anlass
  und die Kopie der Vorlage) — ein Abgleich über die geladenen Daten wäre geraten. **Grenze (von M3 angenommen):** ohne
  Browser-Speicher (privat, blockiert) oder auf einem anderen Gerät schützt nur die Seite.
- „Die Automatik läuft schon.“; das Ergebnis von ⏸/▶ steht zusätzlich unter „Steuern“; der rote Hinweis in der Steuerung
  verschwindet nach erfolgreichem ⏸/▶ (Cockpit) oder „Übernehmen“/„Zurücksetzen“ (Steuerung).
- Ohne Vorlage: „Einen Ablauf weitergeben“ (ohne Anführungszeichen), lesbarer Name mit großem Anfangsbuchstaben je Wort
  („Lohn Sonder Lauf“); „n Abläufe fragen weiterhin vorher.“ zählt nur Zeilen auf Stufe 1 (nicht 0).
- Die Zeile „n neue Abläufe – bitte einstufen“ ist nur so breit wie ihr Text (inline-flex), ≥ 44 px hoch.
### r3d (Optik-Audit M3 zu r3c)
- P2: nach erfolgreichem ⏸/▶ (roter Hinweis in der Steuerung sichtbar) springt die Seite nicht mehr zur Steuerung — der
  Bildlauf hängt nur noch an offen / Zähler / Steuerung / Dossier, nicht am Hinweis; die Meldung bleibt am Bildschirm
  (Chromium-Banc: scrollY unverändert, Meldung sichtbar, 320 und 1280 px, ⏸ und ▶).
- P3: „Nachtragen“ ohne Silbentrennung (`hyphens: none`, nur dieser Knopf; Banc).
- 000520, 7. Durchgang („neu“ je Gegenstand; ein Ablauf ist „neu“, sobald eine seiner Stufen es ist; Deckel beim Lesen):
  eine Zeile der Entscheidung D auf Stufe 3 bei einem inzwischen „neuen“ Gegenstand wird beim ▶ auf 1 gesetzt (der Setter
  lehnt mehr ab, das Lesen deckelt ohnehin) und in `nicht_exakt` gemeldet („… fragen weiterhin vorher.“); ist der Gegenstand
  eingestuft, bringt das nächste ⏸/▶ die 3 aus D zurück — nie mehr als D (Banc ⑥).
- **Rückweg ohne Inverse:** Schlüssel entfernen — der ▶ von r1 (Erklärung + Steuerung), die RPC antwortet 55000.

### Warum „fortsetzen“ ohne den neuen Schlüssel keinen Ein-Klick-Aufruf hat
Mit den bestehenden RPC gibt es keinen sauberen Weg zurück in den automatischen Echtbetrieb:
- `netz_steuerung_zurueck` auf die Entscheidungs-Version **hebt** an (testmodus → false) und verlangt daher eine
  angemeldete Simulation (`netz_steuerung_simulation_melden`, ≤ 30 min, gleiche Person, gleicher Verlauf) — sonst 55000;
- und selbst mit Simulation setzt es den Standard auf **1** (R5 im Zurücksetzen, 20261201003700) → das Netz wäre „echt,
  fragt vorher“, nicht „automatisch“ (Fiche netz-echt-anwenden-1202, „Achtung“);
- `netz_echt_anwenden()` ist idempotent (schreibt nach dem ersten Mal nichts mehr) und nur `service_role`.
Das Cockpit erfindet nichts: der Knopf öffnet die Steuerung (Probelauf + Zurücksetzen, wie heute). Mit dem Schlüssel AN:
`netz_echt_fortsetzen()` (oben, r2).

## Aufwand (Lesungen beim Öffnen, alle Schlüssel AN)
- Heute: Reiter 3 (Vorlagen `tagesbericht_ablaeufe`, Stamm, Dossiers+Aufgaben) + Netz **4 RPC**
  (`tagesbericht_netz_vorschlaege_lesen`, `tagesbericht_netz_stand`, `netz_echt_status`, `netz_leitstand`).
- Cockpit (Expertenansicht zu): dieselben 3 + **4 RPC** in EINEM `Promise.all` (`tagesbericht_netz_vorschlaege_lesen`,
  `netz_leitung_lesen`, `netz_echt_status`, `netz_steuerung_versionen`), jede nur hinter dem Schlüssel ihres heutigen Blocks;
  **keine Anfrage pro Karte** (Banc: 15 Karten, 4 Aufrufe). r3: mit `netz:schutz_liste_1202` AN eine 5. Lesung im selben
  `Promise.all` (`netz_schutz_einstufung`, für „n neue Abläufe“); AUS: weiter 4. Dossiers, Vorlagen, Funktionen kommen vom Reiter (schon gelesen).
- Expertenansicht auf: zusätzlich die Lesungen des Bildschirms von gestern (wie heute).

## Gestaltung
Nur Theme-Token inline (`--flaeche`, `--tinte`, `--tx-muted`, `--linie`, `--linie-stark`, `--st-ok/-warn/-neutral/-gefahr`,
`--akzent`, `--akzent-tx`, `--sp-*`, `--r2`, `--sh-1`, `--t-kopf`, `--t-titel`, `--t-display`, `--fw-zahl`, `--tap`) und bestehende Klassen (`tb-knopf`,
`tb-knopf-prim`, `tb-hinweis`, `tb-fehler`, `kf-chip`); **keine neue Feuille**, keine geteilte CSS geändert. Knöpfe ≥ 44 px
(große 52 px). Gemessen in Chromium (320/375/768/1280 × hell/dunkel × Hilfe auf/zu): kein Überlauf, Ziele ≥ 44 px,
Kontrast min. 5,78:1 (hell) / 6,34:1 (dunkel).

## Bancs
`src/modules/tagesbericht/__tests__/netz-cockpit-1202-aus.test.jsx` (AUS Byte für Byte, AN, keine Kennung),
`netz-cockpit-1202.test.jsx` (Knopf → RPC mit Argumenten, eine Lesung, leer, Hilfe, Expertenansicht, Schlüssel),
`netz-cockpit-1202-r2.test.jsx` (r2: ▶ AN/AUS, fehlerAus, B1, B2 Doppelklick, M1, L1–L6),
`netz-cockpit-1202-r3.test.jsx` (r3: fehlerAus AUS, Texte, lesbarer Name, Start ohne Entscheidung, Hinweis in der Steuerung, „n neue Abläufe“ mit gezählten Aufrufen),
`netz-cockpit-1202-browser.test.js` (Chromium; r2: Balken ≥ 3:1 beide Themes, Banner 3 Spalten und Ja/Nein auf einer Zeile
bei 320 px, ein Knopf im Hilfeblatt). Server: `src/lib/zwilling/__tests__/netz-echt-fortsetzen-1202-pglite.test.js` (AUS,
Refus Mitarbeiter/anon/keine Entscheidung, Pause → Fortsetzen = Entscheidung Feld für Feld, in Kraft, Lohn, Doppelklick,
Garden, R3a, echte 000520 (Lohn ≤ 1, Sonder-Verzweigung von zurueck), r3: Ursprung fest, nur in der Pause, zwei Zyklen, Objekte, Inverse). Daten erfunden (`_netz-cockpit-daten.js`).

## Rückweg
Schlüssel entfernen: `update public.app_config set value = value - 'netz:cockpit_1202' where key = 'read_from';` — der Reiter
von gestern, sofort. Fortsetzen: `… value - 'netz:echt_fortsetzen_1202' …` (der ▶ von r1); danach darf die Inverse von 000800
gespielt werden (entfernt nur die Funktion).
