# `netz:echt_alles_1202` — Schalter `netz:echt_alles_1202` — Stufe 3 für alle Abläufe, Lohn auf Stufe 1 (Entscheidung 02.12)

02.12.2026, M9 (Los `m9/netz-echt-alles`). Migration `20261202000520_netz_echt_alles.sql`, Inverse
`supabase/rollback/20261202000520_netz_echt_alles_inverse.sql` (nie automatisch). Standard AUS (Schlüssel fehlt).

## Die Entscheidung
Neue schriftliche Entscheidung der Eigentümerin, über M3 übermittelt:

> « active donc le niveau 3 de tous les Ablauf, c'est ça que je te demande... tu laisses juste la paie au niveau 1 »

Sie ergänzt die Entscheidung vom 02.12 (`netz_echt_anwenden`, Fiche `netz-echt-anwenden-1202.md`): dort galt Stufe 3 nur
für als „frei“ eingestufte Elemente, §7 ≤ 1, Lohn 0.

## Was gilt, solange die Entscheidung in Kraft ist
In Kraft = `netz_echt_alles_frei()`: die Entscheidung ist angewendet, **kein** `netz_steuerung_zurueck` ist seitdem auf
eine Version **vor** ihr zurückgegangen, `netz:echt_alles_1202` ist « an » **und** `netz:schutz_erweitert_1202` ist « an ».
- **Standard 3 für jedes Element**: Ablauf, Schritt, Verbindung (Signal); heute vorhanden oder später angelegt; eingestuft
  oder nicht; Fingerabdruck gültig oder nicht.
- **Einzige Ausnahme: Lohn (paie) = Stufe 1** — das Netz verfolgt und **schlägt vor**, die Leitung entscheidet. Erkannt
  wie in 000480 (F1): `netz_schutz_klassen` kategorie « paie » am Ablauf (auch dem Eltern-Ablauf eines Schritts), am
  Schritt oder am Signal, **oder** die Lohn-Wortliste. Nicht mehr 0.
- Die Kategorien person, signatur, kunde, geld, plan, unumkehrbar — und « neu » (nicht eingestuft) und « extra »
  (`schutz_extra`) — **deckeln nicht mehr**. Sie werden weiter **genannt** (`schutz` in `netz_motor_stufe`, Block
  « Einstufung »): die Einstufung dient jetzt dazu, Lohn zu erkennen.
- Zeilen je Element (`netz_motor_stufen`) behalten ihre Reihenfolge: Signal > Schritt > Ablauf > Standard; eine 0
  irgendwo = 0; Lohn immer höchstens 1 (`netz_motor_stufe`, Auslöser `netz_motor_stufen_schutz`,
  `netz_motor_stufe_setzen`: Lohn > 1 → 22023 « höchstens auf Stufe 1 (Vorschlagen) »).
- `netz_steuerung_stufen_pruefen` prüft nur die Form (0–3), keinen §7: unverändert. Der §7-Deckel der Steuerung liegt im
  Setter und im Auslöser, beide folgen der Entscheidung.
- Unverändert: `stufe_max`, `netz:stufen_1201`, testmodus, 3 Glocken pro Person und Tag, 10 pro Lauf, R3a (kein
  Nachholen, keine Salve), `netz_schutz_klassen`, `netz_schutz_liste`, der Block « Einstufung ». Kein Lohn-Code berührt.

## Lohn auf Stufe 1: was der Motor tut — und was nie
- `netz_motor_vorgang_oeffnen` öffnet Lohn-Schritte jetzt (verfolgt); vorher nie.
- `netz_motor_aktion_anlegen` legt eine Geste der Stufe 1 als « vorgeschlagen » an (`faellig_ab` leer).
- Ausgeführt wird im Lauf (ⓖ) nur, was « wartet » ist; `netz_motor_ausfuehren(…, 'motor')` prüft die Stufe neu und gibt
  unter 2 « vorgeschlagen » zurück; ein automatischer Start verlangt ≥ 2. **Der Motor führt bei Lohn nichts aus.**
- Nur die Leitung (`netz_motor_entscheiden` « ja ») kann einen Lohn-Vorschlag ausführen — eine Netz-Geste (Erinnerung,
  Schritt schließen), nie eine Lohnberechnung.
- **Hinweis für das Einschalten**: Sobald die Entscheidung AN ist, öffnet die Beobachtung **sofort** je offenem
  Lohn-Vorgang einen verfolgten Schritt (vorher wurden Lohn-Schritte nie geöffnet). Die Leitung erhält dadurch eine
  **Welle von Vorschlägen** — höchstens 25 pro Lauf (`max_aktionen_pro_lauf`), keine wird ausgeführt.

## Lohn gewinnt immer (Relecture M3, 02.12)
Unter der Entscheidung (nur dann; AUS: 000480 Byte für Byte) wird Lohn in `netz_motor_schutz` **vor allem anderen**
geprüft — vor « extra » (`schutz_extra` der Einstellungen und des Loses), vor « neu » und jeder anderen Kategorie:
- **F1 « extra »**: vorher gab 000480 « extra » zurück, bevor Lohn geprüft wurde; unter der Entscheidung deckelt « extra »
  nicht mehr → `urlaub_antrag` in `schutz_extra`, `schritt:vorschuss#1` oder ein Lohn-Schritt in `jahresabschluss` liefen
  auf 3. Jetzt: Lohn (Tabelle über Ablauf, Schritt oder Signal, gespeicherte Lohn-Klasse, Wortliste) gewinnt → ≤ 1.
- **F2 Fingerabdruck**: eine gespeicherte Klasse « paie » in `netz_schutz_klassen` bleibt Lohn, auch wenn der
  Fingerabdruck veraltet ist (Ablauf umbenannt, z. B. « (2027) »; Schritt umbenannt) — für den Ablauf, jeden seiner
  Schritte und das Signal (`netz_echt_alles_lohn_gespeichert`, eine Lesung der Tabelle pro Anweisung, Zähler
  `josan.netz_echt_alles_lohn_lesungen`). Lohn wird nie durch einen Fingerabdruck herabgestuft.
- **Wortliste** (`netz_echt_alles_lohnwort`, nur unter der Entscheidung): freie(n) Tage, Zeitausgleich,
  Arbeitszeitnachweis, Stempel(zeiten), Payroll, Tagegeld, Congé(s), (Fiche de) paie, Sonderzahlung, Abrechnung +
  Mitarbeiter (nebeneinander: « Abrechnung Mitarbeiter », « Mitarbeiterabrechnung », « Abrechnung der Mitarbeiter »).
  « Abrechnung Mitarbeiter » (vorher kunde) und « Sonderzahlung » (vorher geld) sind jetzt Lohn. `netz_schutz_wortliste`
  (000480) bleibt unverändert.
- Zwilling: `schutzVon` prüft unter `schalter.alles` Lohn vor « extra »; die Kategorie kommt vom Server
  (`verlauf.schutz`), also mit Fingerabdruck-Regel und neuen Wörtern.

## Relecture M3 n° 2 (02.12): drei Lohn-Lücken geschlossen
- **(1) Neu angelegt unter neuer id**: Ein Lohn-Ablauf, archiviert und mit gleichem Namen und gleichen Schritten neu
  angelegt (`tagesbericht_ablauf_schreiben`, neue id), lief auf 3 (8 der 14 Lohn-Abläufe). Jetzt gilt unabhängig von der
  id: ein Name (gespeicherter Fingerabdruck md5(name), oder md5 des **normalisierten** Namens — NFC, Kleinbuchstaben,
  Umlaute, Leerzeichen) eines als Lohn eingestuften Ablaufs, oder der Fingerabdruck (funktion_id|titel) eines als Lohn
  eingestuften **Schritts**, bleibt Lohn für **jeden** Ablauf, der ihn trägt (`netz_echt_alles_lohn_modell`). Schritte
  eines Lohn-Ablaufs, die selbst nicht Lohn sind (z. B. « buchhaltung|Zahlung erfassen », geld), markieren nichts — sonst
  würden fahrzeug, materialbestellung, unterkunft Lohn. Weiterhin **eine** Lesung pro Anweisung
  (`josan.netz_echt_alles_lohn_lesungen`; Tabelle + Modelle der Lohn-Abläufe).
- **(2) Unicode NFD**: « Überstunden auszahlen », « Löhne überweisen », « Gehälter » in zerlegter Form liefen auf 3.
  Jetzt `normalize(…, NFC)` vor `lower()` (`netz_echt_alles_norm`; PGlite kann `normalize`, kein translate-Ersatz nötig).
  Der Zwilling beurteilt keinen Text (die Kategorie kommt aus `verlauf.schutz`), dort war kein `.normalize('NFC')` nötig;
  der Bank prüft NFD auch im Zwilling.
- **(3) Wortschatz** (nur unter der Entscheidung): Bezüge, Zulage (auch Erschwerniszulage — nicht « Zuschlag », P4-Wache),
  Auslöse (nicht « auslösen »), Abschlag bei Mitarbeiter/Monteur, Abschlagszahlung, Fahrgeld, Verdienstbescheinigung,
  Sachbezug, Akkord, Arbeitszeit, Abrechnung der Monteure, Feiertag(e), Betriebsrente, A1-Bescheinigung, Kindergeld,
  Elterngeld; paye, salaire, bulletin de salaire, heures supplémentaires, acompte, prime, absence; salary, wage(s);
  wypłata/wyplata, pensja, urlop, nadgodziny. Die Liste von 000480 gilt unter der Entscheidung weiter (auf dem
  NFC-normalisierten Text), unverändert.
- **Strukturregel**: ein Lohn-Wort **irgendwo** im Ablauf (Name, irgendein Schritt, Signal) macht den Ablauf **und jeden**
  seiner Schritte zu Lohn (≤ 1).
- **Akzeptierte Falsch-Positive** (bleiben auf Stufe 1, die Leitung entscheidet): « Arbeitszeit der Maschinen prüfen »,
  « Feiertag: Baustelle schließen », « absence de défaut constatée », « prime de chantier », « Akkord-Schrauber bestellen »,
  « Urlop-Kalender der Baustelle »; allgemein jedes Element mit Arbeitszeit, Feiertag, absence, prime, Akkord, Zulage,
  Stempel (Firmenstempel), urlop, acompte, und jeder Ablauf, in dem nur ein Schritt ein Lohn-Wort trägt. Im Prod-Modell
  vom 28.11 kommt dadurch **kein** Element neu hinzu (Bank ③).

## Relecture M3 n° 3 (02.12): Normalisierung und Wortschatz
- `netz_echt_alles_norm`: **NFKC** statt NFC (Vollbreite « Ｌｏｈｎ », NBSP); entfernt U+00AD (bedingter Trennstrich),
  U+200B–U+200D, U+2060, U+FEFF; U+2010–U+2015 und U+2212 → « - »; jeder Leerraum (NBSP, U+2007, U+202F) → ein Leerzeichen.
  In PGlite geprüft (`normalize`, `translate`, `[[:space:]]`).
- Pluralformen: Auslöse (siehe unten: das Verb « auslösen » mit Objekt ausgenommen), abschl(a|ae)g (« Abschläge
  Mitarbeiter », « Monteursabschläge »), pa(i|y)es? (« les paies », « fiches de payes »; « paiement » bleibt draußen).
- Ohne Umlaut getippt: uberstund, uberstd, bezuge, auslose, arbeitsunfahig, vergutung, pramie, pfandung, vermogenswirksam,
  bruckentag, tariferhoh, abschlage; « Lohne » und « Gehalter » fängt schon die Liste von 000480. « zuschlage » steht nicht im
  SQL-Code (P4-Wache).
- « heures sup », « heures supp. », payslip / pay slip.
- **Kyrillische Homoglyphen**: ein Text mit einem Buchstaben U+0400–U+04FF gilt unter der Entscheidung als Lohn (≤ 1).
- **Relecture M3 n° 4 — kein Falsch-Positiv im Prod-Modell**: das Verb « auslösen » mit einem Objekt ohne Lohn zählt
  nicht — Objekt davor oder danach, auch als Kompositum, auch ohne Umlaut (« Materialbestellung auslösen », « Alarm
  auslösen », « auslösen: Nachbestellung », « Bestellung auslosen »; Objekte: Bestellung, Auftrag, Vorgang, Prozess, Alarm,
  Meldung, Aktion, Ablauf). Jedes andere « Auslöse… » bleibt Lohn (« Auslösen KW 12 abrechnen », « Auslöse »,
  « Auslösen », « Monteursauslöse »). `materialbestellung` ist wieder auf Stufe 3; Bank ③: außerhalb Lohn **keine**
  Änderung im Prod-Modell. Die Kyrillisch-Grenze (nur U+0400–U+04FF) ist von M3 akzeptiert.
- Signale: ein Signal eines Vorgangs ist auf `^[a-z]+:[A-Za-z0-9_:#./-]` begrenzt; die Bank prüft rohe Signale am Server
  (`netz_motor_stufe`), den Zwilling an Abläufen und Schritten.

## Die Geste (M3), in dieser Reihenfolge
0. Voraussetzungen: alles aus der Fiche `netz-echt-anwenden-1202.md` (Motor, Stufen, Echtbetrieb-Freigabe, Steuerung AN,
   Testmodus-Schlüssel aus, `netz:schutz_erweitert_1202` AN, `netz:echt_anwenden_1202` AN) **und**
   `select public.netz_echt_anwenden();` ist **angewendet** und gilt noch (sonst 55000 « Erst die Entscheidung vom 02.12
   anwenden »).
1. Schlüssel an:
   ```sql
   update public.app_config set value = value || '{"netz:echt_alles_1202": "an"}'::jsonb where key = 'read_from';
   ```
2. Der Aufruf (einmal, SQL-Editor / service_role):
   ```sql
   select public.netz_echt_alles_anwenden();
   ```
   Erwartet: `{ version: N, vorher_version: N-1, schon_angewendet: false, in_kraft: true, testmodus: false, ausnahmen: [] }`.
   `ausnahmen` nennt bestehende Zeilen unter 3 (sie behalten ihre Stufe).
3. Prüfen:
   ```sql
   select public.netz_echt_alles_frei();                                   -- true
   select public.netz_motor_stufe('starten', 'nachtrag', 1, null, false);  -- {"stufe": 3, "schutz": "kunde", "darf_3": true, ...}
   select public.netz_motor_stufe('starten', 'urlaub_antrag', 1, null, false); -- {"stufe": 1, "schutz": "paie", "darf_3": false, ...}
   select public.netz_motor_stufe('starten', 'neues_ablauf', 1, null, false);  -- {"stufe": 1, "schutz": "neu", "darf_3": false, ...} (nicht eingestuft ⇒ ≤ 1, Regel A)
   select version, art, wer, grund from public.netz_steuerung_versionen order by version desc limit 2;
   select public.netz_echt_alles_anwenden();                               -- schon_angewendet: true, dieselbe Version
   ```
4. Schlüssel **AN lassen** — er ist Teil der Bedingung. Der Bildschirm « Vorschläge des Netzes » zeigt dann
   (zusätzlich `netz:echt_anwenden_1202` AN): « Das Netz läuft im Echtbetrieb: Alle eingestuften Abläufe laufen
   automatisch. Neue oder geänderte Abläufe fragen vorher, bis sie eingestuft sind. Lohn schlägt das Netz nur vor; darüber
   entscheiden Sie. » (Büro: « … darüber entscheidet die Geschäftsführung. »). Gleiches `<p class="tb-hinweis">`, kein CSS
   geändert. (Bis 000530: « Alle Abläufe und Schritte laufen automatisch, auch neue. … » — falsch seit Regel A.)

## Rückweg
- **Sofort, ohne Leitung**: `update public.app_config set value = value - 'netz:echt_alles_1202' where key = 'read_from';`
  → ab der nächsten Transaktion gilt wieder die Entscheidung vom 02.12 (Stufe 3 nur „frei“, §7 ≤ 1, Lohn 0). Wieder AN:
  die Entscheidung gilt wieder (solange kein Zurück auf eine Version davor geschah).
- **In einem Klick** (Leitung, « Steuerung des Netzes » → « Zurücksetzen », oder
  `select public.netz_steuerung_zurueck(<vorher_version>, '<Grund>');`): zurück auf die Version **vor** dieser
  Entscheidung = die Entscheidung vom 02.12 **genau** wie vorher (echt, Standard 3 nur für „frei“, §7 ≤ 1, Lohn 0) — ohne
  Simulation (ein Abstieg). Bedingung: der Standard ist noch der jener Version (wurde dazwischen eine Aktion gesenkt, greift
  R5: Standard 1). Auf die Version **vor** `netz_echt_anwenden`: testmodus, Standard 1, §7 wie vorher.
  Danach ist die Entscheidung **für immer aus**: ein neuer Aufruf antwortet `schon_angewendet: true, in_kraft: false`.
- **Sofort, alles**: `netz:echtbetrieb_freigabe` AUS → testmodus sofort.
- **Inverse** (nie automatisch): 55000 solange der Schlüssel AN ist. Gibt `netz_motor_stufe` (000510),
  `netz_motor_stufen_schutz` (001300), `netz_motor_stufe_setzen` (003400), `netz_motor_vorgang_oeffnen` (000400),
  `netz_steuerung_zurueck` (003700), `netz_zwilling_verlauf_roh` und `netz_echt_status` (000500) Byte für Byte zurück,
  `netz_motor_schutz` (000480), entfernt die acht neuen Funktionen. Löscht **nichts**: Tabelle `netz_echt_alles`, alle Versionen bleiben.

## Relecture M3 n° 5 (02.12): Auslöse als Nomen, Pluralformen, Härtung
- **D1**: ausgenommen ist **nur** « Objekt, dann Verb » mit Pflicht-« n » (`[a-z]*(bestellung|auftrag|vorgang|prozess|alarm|meldung|
  aktion|ablauf)[-_: ]+auslo(e)?sen`, z. B. « Materialbestellung auslösen », « Nachbestellung auslösen » → 3), und **nie**, wenn
  monteur, mitarbeiter, ma (ganzes Wort), lohn oder stunden im Text stehen. « Verb, dann Objekt » ist nicht mehr ausgenommen. Das
  Nomen bleibt Lohn: « Auslöse-Meldung », « Meldung Auslöse », « Auslöse-Vorgang », « Auslöse-Bestellung », « Auslösen Ablauf
  Monteure » … ≤ 1.
- **D2**: (nacht|sonntags|feiertags|erschwernis|schmutz|monteur|ueberstunden)zuschläge und Zuschläge bei Monteur/Mitarbeiter = Lohn;
  das Wort allein (Vergabe) nicht. Im SQL als `zuschl(a|ae)ge` geschrieben (P4-Wache grün).
- **D3, akzeptierte Falsch-Positive**: Einsatzstunden; Stunden, Zeiten, Auszahlung bei Monteur/Mitarbeiter; (Mitarbeiter|Monteur(e)|MA)
  bezahlen; MA-/Mitarbeiter-Abrechnung, Abrechnung MA; Abschlag bei « mitarb. »; Salär/Saläre/Salaer; Sozialabgaben.
- **D4**: overtime, timesheet, sick leave, vacation, payout, compensation; rémunération, arrêt maladie, indemnité(s), RTT, frais de
  déplacement; wynagrodzenie, zaliczka, chorobowe, L4, zwolnienie lekarskie, premia.
- **D5** (`netz_echt_alles_norm`): nach ä/ö/ü → ae/oe/ue **NFKD**, dann Mn und Cf per expliziten Bereichen entfernt (kombinierende
  Zeichen, Variantenselektoren, Bidi-Steuerzeichen, U+2061, U+180E, U+FE0F, U+034F, Tag-Zeichen; PGlite kennt kein `\p{…}`);
  U+2028/U+2029/U+3000 → Leerzeichen; französische Akzente werden dabei zu Grundbuchstaben (alle Muster akzeptieren « e »).
  **Jeder nicht-lateinische Buchstabe** (Griechisch, Kyrillisch, kleine Kapitälchen U+1D00–U+1D7F, IPA, Hebräisch, Arabisch, CJK …)
  macht den Text unter der Entscheidung zu Lohn — Weißliste: ASCII, Latin-1, Latin Extended A/B/Additional/C/D/E und Bereiche ohne
  Buchstaben (Satzzeichen, Symbole, Pfeile, €, Piktogramme). Absichtliche Tricks wie « L-o-h-n », « L0hn » sind akzeptiert.
- Bank ③: im Prod-Modell **keine** Änderung außerhalb Lohn.

## Relecture M3 n° 6 (02.12): Struktur — nicht eingestuft = höchstens 1 (Entscheidung M3)
Eine Wortliste wird nie vollständig. Deshalb gilt unter der Entscheidung zusätzlich:
- **Nicht eingestuft (« neu ») = Stufe ≤ 1**: ein Ablauf, Schritt oder Signal ohne gültige Zeile in `netz_schutz_klassen` (keine
  Zeile, oder Fingerabdruck veraltet: neuer Ablauf, geänderter/eingefügter Schritt, Umbenennung) bleibt auf 1, bis die Leitung ihn in
  der « Einstufung » (`netz_schutz_einstufen`, bestehender Ablauf) als Nicht-Lohn einstuft — dann 3. Reihenfolge in
  `netz_motor_schutz`: Lohn > « neu » > « extra » > Wörter/Tabelle. `netz_motor_stufe`, der Auslöser und
  `netz_motor_stufe_setzen` deckeln « neu » auf 1 (AUS: dort war « neu » schon 1 — unverändert).
- Die Wortliste bleibt **doppelte Sicherung**: ein als « frei » eingestuftes Element mit einem Lohn-Wort bleibt Lohn (≤ 1).
- Prod-Modell (275 eingestufte Elemente): **keine** Änderung (Bank ③, ⑯); `materialbestellung` bleibt 3, Lohn ≤ 1.
- Zwilling: `verlauf.schutz` liefert « neu » (der Server-Wert je Element); `schutzVon` gibt unter `schalter.alles` Lohn, dann « neu »
  vor « extra » zurück, `stufeVon`/`einstellungVon` deckeln « neu » auf 1.
- **Hinweis für die Leitung**: nach dem Einschalten bleiben neue oder geänderte Abläufe auf « Vorschlagen », bis sie eingestuft sind —
  die « Einstufung » zeigt sie unter « offen ».
- Gezielte Korrekturen: **G1** « Auslösemeldung auslösen » usw. bleiben Lohn (das Nomen wird vor dem Verb-Ausschluss geprüft);
  **G2** Zuschläge mit schicht, wochenend, samstag(s), spaet, hoehen (Einzahl und Mehrzahl), Zuschläge bei MA, Nachtarbeit,
  auszahlen (im SQL `zuschl(a|ae)g…`, P4 grün); **G3** Stunden, Std., Zeiten, Abschlag bei « MA »; Arbeitsstd; **M2** « payé(e)(s) »,
  « primé(e)(s) » sind kein Lohn (vor der Akzententfernung neutralisiert); **F1** µ/μ → « u », Ω/Ω → « ohm » vor der Weißliste
  (« 10 µF », « 10 kΩ » bleiben, eingestuft, auf 3).

## Relecture M3 n° 7 (02.12): « neu » Subjekt für Subjekt
- **D1**: `netz_schutz_klasse_von` liefert die strengste Kategorie, « neu » steht darunter — unter einem Ablauf kunde/plan/geld/person/…
  (50 von 53) sah der Test « neu » nichts. Jetzt prüft `netz_motor_schutz` unter der Entscheidung **jedes Subjekt einzeln** (Ablauf,
  Schritt, Signal) **vor** der Strengste-Regel: ein leerer oder veralteter Schlüssel ⇒ « neu » ⇒ ≤ 1. Ein umbenannter Ablauf ⇒
  alle seine Schritte ≤ 1; die Ablauf-Geste (nr leer) ist « neu », sobald **ein** Schritt des Modells es ist (eingefügt, umbenannt,
  vertauscht, « 01 »). Unveränderte Nachbar-Schritte bleiben 3.
- Zwilling: liest jedes Subjekt für sich (`verlauf.schutz` trägt « neu » je Element; ein Schritt behält seinen eigenen Wert, auch
  null — vorher fiel `??` auf die Ablauf-Kategorie zurück); ein in `verlauf.schutz` fehlendes Subjekt = « neu ».
- **D2**: Std./Stunden bei Monteur/Mitarbeiter/« mitarb. » (beide Reihenfolgen), Monteur-Std, Arbeits-Std, « MAs Stunden »;
  Zuschlag/Zuschläge mit Bindestrich oder Leerzeichen vor oder nach Wochenend, Schicht, Nacht, Sonntag, Feiertag, Sa, So,
  Personal, Arbeiter, MA, auszahlen, Nachtarbeit. « Zuschlag erteilt », « Zuschlag Angebot » bleiben draußen. P4 grün.
- **D3**: eine Stufen-Zeile auf 3 für ein Element, das « neu » wird (z. B. Ablauf umbenannt), bleibt gespeichert, wird aber beim
  **Lesen** auf 1 gedeckelt — Server (`netz_motor_stufe`) und Zwilling gleich.
- Prod-Modell: keine Änderung (Bank ⑯).

## 000530 Wörter (02.12, M3 Punkt E1)
Migration `20261202000530_netz_echt_alles_woerter.sql` (000520 bleibt unberührt) definiert **nur**
`netz_echt_alles_lohnwort(text)` neu — gleiche Signatur, IMMUTABLE, SECURITY DEFINER, `search_path ''`, gleiche Rechte.
Wirkt nur unter der Entscheidung (Schlüssel AN); AUS: alles Byte für Byte wie vorher. Der Zwilling hat keine eigene
Wortliste (er liest `verlauf.schutz` vom Server): unverändert.
- **Zuschlag/Zuschläge in bis zu 30 Zeichen** Abstand von einem Personal-/Zuschlagswort, **beide Reihenfolgen**, jedes
  Trennzeichen (- _ Leerzeichen : / oder Wörter dazwischen): wochenend, samstag, sonntag, feiertag, personal,
  (leih)arbeiter, auszahlen, erschwernis, schmutz, hoehen, spaetschicht, monteur, mitarbeiter, gesellen, azubi(s), kolonne;
  **am Wortanfang**: nacht(arbeit), schicht (nicht « Beschichtung »), team, MA (ganzes Wort). Ersetzt D2 (n° 7) und G2 (n° 6).
- **« So » ist nicht mehr Sonntag** (« Zuschlag so erteilen » ⇒ 3, auch « Zuschlag So »). Sonntag zählt als Wortteil
  (Sonntag, Sonntags, Sonntagsarbeit) — weiter als « sonntag(s) als ganzes Wort », ohne Fehltreffer.
- **« Sa »** (ganzes Wort) zählt nur **direkt** mit Trennzeichen an Zuschlag (« Zuschlag Sa », « Sa-Zuschlag »): im
  30-Zeichen-Fenster träfe es Firmen « … SA » (Société anonyme: « Zuschlag an die Muster SA ») — darum dort nicht.
- **Std.** (ganzes Wort) bei personal, zettel, nachweis, erfass(en) (beide Reihenfolgen, 30 Zeichen), Personal-Std,
  Kolonnen-Std; **Stunden** bei personal, kolonne, leiharbeiter (Personalstunden, Kolonnenstunden).
- Bleiben draußen (eingestuft « frei » ⇒ 3): « Zuschlag erteilt », « Zuschlag Angebot », « Zuschlag Sanierung »,
  « Zuschlag Beschichtung », « Zuschlag so erteilen », « Zuschlag an die Muster SA ».
- Akzeptierte Fehltreffer (bleiben auf 1; Schichtdicke, Teamraum, Personalaufzug, Zettelkasten: seit r2 draußen): « Monteur einplanen 8 Std. », « Zuschlag erteilt an Team Bau »,
  « Std. erfassen » (Maschine), « Zuschlag Nachtrag ».
- Prod-Modell (275 × 4) unter der Entscheidung: 0 Unterschied zu ohne 000530.
- Inverse `supabase/rollback/20261202000530_netz_echt_alles_woerter_inverse.sql`: 55000 solange der Schlüssel AN ist;
  dann der Körper von 000520 Byte für Byte, gleiche Rechte.
- Bank `src/lib/zwilling/__tests__/netz-echt-alles-woerter-1202-pglite.test.js` (9): jeder E1-Fall per
  `netz_schutz_einstufen` « frei » eingestuft, als Ablauf-Name, Schritt und Signal ⇒ ≤ 1 (Lohn), Zwilling = Server; rot
  ohne 000530 (dieselben Fälle auf 3, « so » auf 1); Ausnahmen ⇒ 3; Prod-Modell 0 Unterschied; AUS Byte für Byte;
  Rechte; Inverse.

### 000530 r2 (Relecture M3, 02.12)
1. **« nachtarbeit » überall** (Regel von 000520, in v1 verloren): « Zuschläge bei Dauernachtarbeit »,
   « Dauernachtarbeit-Zuschläge » ⇒ ≤ 1 (Bank: Liste SCHON).
2. **Kosten**: v1 hatte ~30 Muster (je ein `v ~ '…'`), über dem Cache von 32 kompilierten Regex (mit `_norm`), alle für
   jeden Text gelesen ⇒ +35 % auf dem Prod-Modell. Eine einzige große Alternative war **langsamer** (gemessen). r2: die
   Regeln sind nach dem Wort gruppiert, das sie verlangen (« zuschl », « abrechnung », « bezahlen », std / stunden / zeiten /
   auszahlung / abschl, « auslo »); ein `strpos` entscheidet, ob die Gruppe gelesen wird; nicht-lateinische Buchstaben nur in
   einem Nicht-ASCII-Text. 10 Muster hier + 2 in `_norm`. Messung (80 600 Texte, pglite): 000520 12,6 s · v1 17,3 s ·
   r2 10,4 s. Ergebnis identisch mit v1 + Korrektur 1 (Bank ⑦, Referenz
   `src/lib/zwilling/__tests__/fixtures/lohnwort-000530-v1-nachtarbeit-referenz.sql`), außer Punkt 3.
3. **Fehltreffer entfernt** (negativer Lookahead): Schichtdicke, Teamraum, Personalaufzug, Zettelkasten ⇒ « frei » = 3 (Bank ⑥).
- Bank ⑧: Prod-Modell 275 × 4 unter der Entscheidung, Median aus 5, r2 ≤ 000520 × 1,15.

## Zwilling, Kosten
- `netz_zwilling_verlauf_roh` liefert `schalter.alles: true` nur in Kraft; `reglerSimulation.js` (`allesFrei`):
  Lohn ≤ 1 und verfolgt, andere Garde-fous ohne Deckel. AUS: Antwort und Empreinte `stand` unverändert.
- R3: `netz_echt_alles_tx()` wertet die Bedingung **einmal pro Transaktion** aus (Cache `set_config` + Schreibstempel der
  Transaktion auf `app_config`, Versionen, `netz_echt_alles`, wie `netz_echt_frei_tx`). Ohne angewendete Entscheidung liest
  sie nur die Tabelle `netz_echt_alles`, nie `app_config`. Ein Lauf: 1 Auswertung.

## Bänke
- `src/lib/zwilling/__tests__/netz-echt-alles-1202-pglite.test.js` (18): AUS gegen die Basis ohne 000520 (275 Elemente ×
  4, verlauf, Status, Versionen — vor und nach `netz_echt_anwenden`); Weigerungen; Version; Prod-Modell 3 überall, Lohn 1;
  neue Elemente 3; Zeilen-Reihenfolge, Setter, Auslöser; Lohn verfolgt, vorgeschlagen, nie vom Motor ausgeführt; keine
  Salve; R3-Zähler; Zwilling; beide Rückwege; Inverse. Rot ohne 000520 (16 von 18).
- `src/modules/tagesbericht/__tests__/netz-echt-alles-text-1202.test.jsx` (Text AUS Byte für Byte / AN),
  `src/modules/tagesbericht/__tests__/netz-echt-alles-text-1202-chromium.test.js` (320/390 px, kein Überlauf, gleiche Stile).
