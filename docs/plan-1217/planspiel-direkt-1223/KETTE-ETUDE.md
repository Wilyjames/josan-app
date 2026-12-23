# Vorführfassung (öffentliche Vorführung): Machbarkeit, Kette, Umformung, Nachweis
Stand 23.12.2026, Fork F-OEFF. Kein Name, kein Betrag in dieser Datei.

## Urteil
**In dieser Sitzung nicht sicher baubar.** Fiktive Uhrzeiten und Mengen lassen sich nur an der QUELLE ändern, und dort hängt der Plan an Stellen, die sich nicht in einer Nacht stimmig mitziehen lassen. Es ist nichts verpackt worden. Fertig und geprüft sind: der Messer für den Fingerabdruck, der Nachweis, dass der Kern der Ausfuhr wiederholbar ist, und diese Liste.

## Gemessen (python3 fingerabdruck.py <echt.html> <fassung.html>)
Echte gegen anonymisierte Fassung (V2 · 22.12.2026 · 90ac48f5 gegen 010e7583):
- 96 Baustellen ; 65 verschiedene Paare (Stunden, Schichtzahl) ; **48 Paare gibt es nur einmal** (die Zahl der Durchsicht vom 23.12.).
- 96 von 96 Paaren stehen in der anonymisierten Fassung unverändert an derselben Stelle.
- Strenger: **73 Baustellen** haben ein Wochenbild (Tage und Uhrzeiten), das es nur einmal gibt ; 94 Wochenbilder sind unverändert.
- Woche im Rechenkern: 8 von 8 Baustellen unverändert (133 Schichten).
- Summe: 308 Schichten, 4282,1 Std. in beiden Fassungen.
Ausgang 1 = „nur für den internen Gebrauch“. Für eine Vorführfassung muss der Messer 0 liefern.

## Warum die Umformung an der Quelle nicht in einer Nacht stimmig wird
Die Kopie der Datenbank trägt den Plan mehrfach, über Stellen im Raster (Block b, Tag d, Position p) verknüpft:
| Wo | Zeilen | Was dort von Uhrzeit, Dauer oder Menge abhängt |
|---|---|---|
| schichten, schicht_zeilen, plan_wochen, plan_bloecke | 1540 · 4046 · 16 · 220 | Uhrzeit als Spalte UND als Text, rohe Zellen des Rasters, Kasten als JSON, zwei Prüfsummen (Struktur, Inhalt) |
| schicht_bestaetigungen, wochen_bestaetigungen | 1477 · 304 | Schlüssel b:d:p, Fingerabdruck „Datum|Uhrzeit|Baustelle|Funktion“, Schnappschuss mit Uhrzeit als Text |
| ist_zeiten, zeitbefunde | 858 · 960 | Stelle im Raster, Ist von/bis, Plan-Minuten, gemeldete Zeiten |
| kv_zeilen (dieselben Dinge ein zweites Mal) | 9653 | anwesen 1000, zeitbefunde 969, ist 924, wa 487 (Texte mit Uhrzeiten), bestaetigungen 304, praesenz 257, durchfuehrung 105, ln 55 |
| tagesbericht_eintraege, ausgangsdokumente (Nachweise, Rechnungen) | 2289 · 328 | Stunden je Tag und Baustelle, Stunden × Preis |
| notifications, event_log, zwilling_fakten, app_state | 2027 · 959 · 632 · 118 | freie Texte mit Uhrzeiten und Stunden, alte Plan-Form als JSON |
Ändert man nur den Plan, widersprechen ihm Bestätigungen, Ist-Zeiten, Nachweise, Rechnungen und Meldungen: Die Stadt zeigte dann erfundene Fehler der App. Zieht man alles mit, ist das ein eigenes Werkzeug je Tabelle und je Text. Eine Umformung des fertigen Textes (wie bei Namen und Beträgen) geht nicht: Stunden hängen über die Regeln des Rechenkerns (Ruhezeit, Pausen, Höchstzeiten) nicht linear zusammen.

## Was nachweislich geht
- Die Kette ist im Kern wiederholbar und schnell: Dienst starten 5 s, s0 0,3 s, s1 9 s, s2 13 s, s3 75 s. Auf der unveränderten Kopie, zehn Stunden später gerechnet: **einzel.json und stamm.json byte-gleich** (die Quelle des Fingerabdrucks) ; bau.json weicht in 4 von 686 Dingen des Zwillings ab (Fristen gegen die Wanduhr: Die Kette braucht eine feste Uhr).
- Die erfundene Welt des Prüfstands (echt94/basis.tar) trägt gar nichts Echtes: 8 Baustellen, 25 Wochen, 1050 Schichten, 2632 Posten, 1387 Ist-Zeiten ; aber keine Nachweise, Rechnungen, Fahrzeuge, Tankanfragen, Unterkunft, Fakten.

## Die Kette (für jede spätere Erneuerung der Daten)
1. Kopie der Datenbank: echt94/welt.mjs (Prüfstand-Welt → basis.tar) · holen*.mjs (Tabellen nach final/echt/roh, schon da) · saeubern.py · laden.mjs, laden2.mjs (roh → welt-*.tar). Dauer: rund 2 Min.
2. Rechendienst: echt94/kern.mjs (PGlite + Module der App aus wt-echt, kein Netz), Befehle über k.sh.
3. Ausfuhr im Dienst: 56 von 138 Skripten führen zu den 20 Dateien. Reihenfolge nach Abhängigkeit (unten). Achtung: Einige Skripte wurden mehrfach und nach späteren Änderungen gefahren (f/f0.js liefert Namen, die f/f2.js und f/f4.js schon brauchen): Die genaue Reihenfolge muss einmal durch Nachfahren und Vergleichen mit den heutigen Dateien festgestellt werden.
4. Rechenkern-Eingang: kern/daten/welt-roh.json. **Sein Skript ist nicht gespeichert** (entstanden 22.12., 16:40 Uhr ; Form wie echt94/f/x1.js und x2.js).
5. Bauen in final: echt/bau/daten.mjs, bauen.mjs (haeuser.json, kennung.json), rest.mjs (rest.json), zusatz-kom.mjs ; kern/welt-bauen.py (zusatz-kern.json), kern/vorab.mjs (zusatz-vorab.json), kern/einst-bauen.py, kern/betrieb-bauen.py, kern/uhr-eins.py, kern/szen-neu.mjs, kern/kommt-neu.mjs, kern/klar.py ; echt/bezug-bauen.mjs (zusatz-bew.json) ; **zusatz-ged.json: sein Skript liegt nur in f-ged/echt/bau/zusatz-ged.py**. Viele dieser Skripte tragen den festen Pfad .../scratchpad/final/.
6. bauen.py → HTML ; anonym.py → anonyme Fassung ; abnahme/anonym-pruefen.mjs → Nachweis.
Geschätzte Rechenzeit eines ganzen Durchlaufs, wenn alles in EINEM Befehl steht: Ausfuhr 10 bis 20 Min., Bauen 5 Min., anonyme Fassung mit Nachweis 15 Min., Proben 10 Min.

### Die 56 Skripte des Dienstes
| Skript | hängt am Plan | braucht | liefert | schreibt |
|---|---|---|---|---|
| s1.js | ja |  | I IQ Q ST |  |
| s2.js | ja | I IQ Q | BAU | bau.json |
| s0.js | ja |  |  |  |
| s3.js | ja | I IQ Q | EINZEL | einzel.json stamm.json |
| s4.js | nein |  | ABL EXTRA |  |
| f/g0.js | nein |  | AS |  |
| f/g2.js | ja | AS Q | APP CONF2 GRAPH HEUTE JETZT MONTAG STUNDE WA |  |
| f/kurz.js | nein | ST | NAMEN kurz leise |  |
| f/g3.js | ja | kurz leise | EIN HEUTEROT KATALOG OZ SK VORSCHLAG ZIELE |  |
| f/a5.js | ja | kurz leise | ROH VORG |  |
| f/a6.js | ja | KATALOG Q kurz leise | K7 KH S117 SP |  |
| f/a8.js | ja | EIN OZ kurz leise | FUNKNAME KO WO |  |
| f/a9.js | ja | ABL SP kurz leise | K1216 |  |
| f/kurz2.js | nein |  | NAMEN TRAEGER leise | namen.json |
| f/b1.js | ja | GRAPH kurz leise | AB GR |  |
| f/verlauf.js | ja | IQ Q ST iso leise | VERLAUF | verlauf.json |
| f/f2.js | ja | FAELLE FUNKNAME KO SP WK WO ablaufKat bauId de elObj fall fzName kandi | ge kombi wannSg |  |
| f/f4a.js | ja | ABL AS BAU Q fakten kurz leise | FP |  |
| f/f4b.js | ja | BAU fakten leise obj | iso |  |
| f/f4.js | ja | ABL BAU EIN FAELLE FEHLER FP Q SK WK WO ablaufKat ablaufLaeuft ablaufM | kernR ohneO startF |  |
| s5.js | ja | EINZEL IQ | BSPLAN |  |
| s6.js | ja | BSPLAN I IQ Q | BSALT | bs-alt.json |
| f/f0.js | ja | ABL FUNKNAME K1216 KO ST VERLAUF WO iso leise | BAU FAELLE FAKT FEHLER ORTP WK ablaufKat ablaufLaeuft ablauf |  |
| f/f9.js | ja | FAELLE FAKT iso kernR leise ohneO optVon startF | MELD MELDTYP |  |
| f/m1.js | nein | AS HEUTE kurz leise | FRAG KRISE ZIEL |  |
| f/m3.js | ja | EIN HEUTE MONTAG OZ kurz leise | KRI MACH PR SZ |  |
| f/m4.js | ja | EIN FAELLE KRI OZ ZIELE kurz leise | KRISEECHT SCHWACH ZIELERG |  |
| f/m6.js | nein | HEUTE Q kurz leise | AA AM AT AUTO LERN MOTL MOTM WIRT WL WM |  |
| f/m8.js | nein | AUTO MACH MOTL MOTM ROH WIRT kurz leise | MOTORENZ WERTE |  |
| f/motoren.js | ja | AB ABL BAU FAELLE FRAG FUNKNAME KRISE KRISEECHT MACH MONTAG MOTORENZ O | MOTTEIL |  |
| f/motoren2.js | ja | BAU FAKT HEUTE HEUTEROT LERN MOTM MOTORENZ PR SP WERTE WIRT WO bauId d | MOTTEIL2 |  |
| s7.js | ja | I IQ Q |  | sakra.json |
| f/p1.js | ja | APP HEUTE STUNDE kurz leise | FUNK PM |  |
| f/p3.js | ja | kurz leise | FILES |  |
| f/p4.js | ja | CONF2 FILES FUNK GRAPH HEUTE I IQ JETZT Q WA kurz leise | APPS PM PSTAND SJE SJEF |  |
| f/p12.js | nein | HEUTE | FUNK |  |
| f/p15.js | nein | HEUTE Q | NETZV |  |
| f/p16.js | nein | HEUTE NETZV Q kurz leise | ABL EXTRA |  |
| f/profil.js | ja | BAU FILES FUNK HEUTE JETZT MOTM NAMEN ORTP PM PSTAND STUNDE WK WO de g | PROFIL15 | profile.json |
| f/stunde.js | ja | BAU CONF2 FILES HEUTE JETZT MONTAG MOTTEIL2 PROFIL15 Q STUNDE WA de le | STUNDEOUT | stunde.json |
| f/ablauf.js | nein | ABL BAU HEUTE K1216 KH ORTP ablaufLaeuft de leise | KHN | ablaeufe.json |
| f/signal.js | ja | FILES HEUTE K1216 KH KHN MELDTYP ORTP S117 SP leise |  | signale.json |
| f/e1.js | nein | HEUTE Q leise | RKAT RQ |  |
| f/e2.js | ja | RKAT | EAUS |  |
| f/e3.js | ja | EAUS RQ STUNDE leise | EWIRK |  |
| f/einst.js | ja | EAUS EWIRK HEUTE JETZT RKAT de leise |  | einstellen.json |
| f/f8.js | ja | ABL BAU FAELLE FEHLER FILES HEUTE K1216 ablaufMod de leise |  | faelle.json |
| f/motoren3.js | ja | AUTO HEUTE LERN MOTM MOTORENZ MOTTEIL MOTTEIL2 PROFIL15 WERTE de leise | MOTSELBST | motoren.json |
| f/regler-alle.js | nein | Q | HEUTE RKAT RQ | regler-alle.json |
| f/regler-mehr.js | nein | RKAT RQ leise |  | regler-mehr.json |
| f/pult-alle.js | nein | RQ leise |  | pult-alle.json |
| f/kat-zeilen.js | nein | RQ |  | katalog-zeilen.json |
| f/auf2.js | nein |  |  | pult.json |
| f/x2.js | ja |  | EINK SZN SZNEU |  |
| f/x11.js | ja | EINK | HEUTEROT2 | kommt-1h-neu.json |
| f/x4.js | ja | EINK SZNEU |  | szenarien-neu.json |

## Die Umformung (festgelegt, noch nicht gebaut)
Fester Startwert, je Baustelle (Block) gewürfelt, immer über die Schreibwege der App oder mit allen Abbildern zugleich:
1. Uhrzeiten: Anfang um −90 bis +90 Min. in Schritten von 30 Min. verschoben, für alle Schichten des Blocks gleich.
2. Dauer: um ±30 oder ±60 Min. geändert, innerhalb der Regeln (höchstens 10 Std., 11 Std. Ruhe zur Nachbarschicht derselben Person, Pause wie die App sie rechnet).
3. Menge: 15 bis 30 % der Zellen eines Blocks geleert, ebenso viele leere Zellen (Tage) gefüllt. Die Schlüssel b:d:p bleiben, weil Zellen ihre Stelle behalten ; Blöcke mit nur einer Schicht wechseln den Tag und bekommen eine zweite.
4. Personen: innerhalb derselben Funktion getauscht, damit das Team einer Baustelle nicht wiederzuerkennen ist.
5. Alles, was an einer geänderten Zelle hängt, wird nach derselben Regel mitgezogen oder geleert (dann zeigt die Stadt „nicht gelesen“): Bestätigungen (Fingerabdruck und Schnappschuss neu), Ist-Zeiten und Zeitbefunde (gleiche Verschiebung), Nachweise und Rechnungen (Stunden aus den neuen Ist-Zeiten, Betrag = Stunden × Preis), Meldungen und Verlauf (aus Vorlagen neu oder gelöscht).
Oder ohne jede echte Zeile: die erfundene Welt des Prüfstands als Grundlage, mit den Hilfen der App um Nachweise, Fahrzeuge, Tankanfragen und Unterkunft ergänzt.

## Der Nachweis für die Vorführfassung
1. fingerabdruck.py echt.html vorfuehr.html → Ausgang 0: kein Paar (Stunden, Schichtzahl) an derselben Stelle gleich, kein einzigartiges echtes Paar irgendwo wieder da, kein Wochenbild gleich, keine Baustelle der Rechenkern-Woche gleich.
2. abnahme/anonym-pruefen.mjs auf der Vorführfassung: 0 Fundstellen (Namen, Kennzeichen, Nummern, Beträge).
3. Die Proben der Abnahme an Kopien, in beiden Größen: n von n.
4. Rauchprobe in beiden Größen: 0 Fehler.

## Aufwand
Schritt 1, die Kette in einem Befehl mit fester Uhr und Vergleich zur heutigen Ausfuhr: ein halber bis ein Tag. Schritt 2, die erfundene Quelle: ein bis zwei Tage. Danach läuft die Vorführfassung nach jeder Änderung des Entwurfs mit einem Befehl neu.
