# Runbook · Schalter `hotfix:machbarkeit_paar_1215` — eine Person, ein Posten je Zeitfenster; Unterkunft je Nacht; Material je Artikel

15.12.2026, HOTFIX (AUTO-PLAN im Auftrag von DOK; externe Revue „Limites du jumeau“, Punkte 1, 3, 6). **Geliefert AUS** — AUS = heute, aufs Byte.

- Schlüssel: read_from["hotfix:machbarkeit_paar_1215"] = "an". Nur im Browser gelesen (src/lib/zwilling/paar1215.js, `paarAn()`). Keine Migration, kein Eintrag in ETAT-CIBLE.json.
- Rückweg: Schlüssel auf AUS — sofort das Verhalten von heute; nichts zurückzuspielen.

## Was AN ändert

1. **Eine Person, ein Posten je Zeitfenster.**
   - „Diese Woche prüfen“ (`einsatzsteuerung/wochePruefen.js`): Machbarkeit prüfte jeden Kasten einzeln; dieselbe Person
     deckte A und B zur selben Zeit („2 offen · machbar“). Jetzt werden die offenen Posten der Woche zu Zeitfenstern
     gruppiert — Überschneidung, Nacht über Mitternacht, weniger als 11 Std. Ruhe zwischen zwei Schichten (die Fahrt
     liegt in dieser Ruhe) — und über die Personen-IDs gemeinsam gekoppelt, über alle Funktionen und Kästen: zuerst die
     sicheren Personen, dann die „zu bestätigen“. Jede Zeile sagt `zugeteilt` (sicher / zu bestätigen), „schon
     eingeplant“, und bei Verlust den **Konflikt** mit den anderen Zeitfenstern (Baustelle, Tag, Uhrzeit, Funktion).
     Kopf: „n Posten fehlen“.
   - Bedarfsprognose / Abdeckung: eine Person zählt je Tag einmal, über alle Funktionen (gemeinsame Kopplung je Tag);
     „Warum?“ sagt, wie viele Personen-Tage das betrifft. Der Fehlbetrag wird **Tag für Tag** gezählt
     (Σ max(0, Bedarf je Tag − Kapazität je Tag), nicht Wochensumme gegen Wochensumme: Mo 3 SA, Di 1 SA, 2 SA frei →
     1 fehlt, heute 0); jede Zeile trägt `jeTag: [{ iso, bedarf, kapazitaet }]`. Die Leser erben das über `defizit`:
     Vorausblick („Alle Wochen sind gedeckt“), Abdeckungs-Karte (auch der sichere Fehlbetrag, Tag für Tag),
     Assistent, Prognose/Ist, Simulator, O2 (über `luecken`/`fehlt` von „Diese Woche prüfen“).
2. **Unterkunft je Nacht** (`machbarkeit.js`, Zeile Unterkunft): gebuchte Entscheidungen je Nacht (eine je Person, Tage
   `von`–`bis`), Belegte, Betten gegen die angefragten Personen, fehlende Nächte, An- und Abreise. 1 von 5 Nächten
   gebucht → Lücke, 4 Nächte offen (heute: „Unterkunft gebucht“). Alle Nächte, aber zu wenig Betten → zu bestätigen.
3. **Material je Artikel und Nacht**: gleiche Artikel werden vor dem Vergleich mit dem freien Bestand zusammengezählt
   („Funkgerät: 2, Funkgerät: 2“ bei 2 frei → fehlen 2); je Nacht „fehlen n“. Bei der Eingabe nennt die Karte doppelte
   Zeilen und bietet „Zeilen zusammenführen“ (Mengen addiert) vor dem Prüfen an.

4. **Begründungen, die stimmen** (Nachtrag 15.12): die Zeile Material nennt die wahre Ursache — reicht der nutzbare
   Bestand nicht, heißt es „4 gebraucht, 2 frei — 2 fehlen (je Nacht)“; „Ein erwartetes Gerät ist bereits anderweitig
   gebunden“ steht nur noch, wenn der Bestand reichen würde und Ausgaben anderswo ihn binden. Die Abdeckungs-Karte sagt
   im Singular „1 Schichttag ohne Person“, „1 Person ohne Rückmeldung zur Verfügbarkeit“.
   - Der Hintergrund der Karte „Machbarkeit prüfen“ ist in der App durchgehend (Ergebnis-Tabelle in derselben Karte,
     auch bei 390); der Bruch auf den früheren Aufnahmen kam aus der Aufnahme selbst (`.app-bg::after` fest auf
     Bildschirmhöhe, Ganzseiten-Aufnahme). Kein Layout-Eingriff; Aufnahmen jetzt mit Fensterhöhe = Seitenhöhe.

## Was AN NICHT ändert

- Keine Schreibung, kein Plan wird verändert (`schreibt: false`); die Ausschlüsse je Person (abwesend, Nachweis, Schein,
  anderweitig eingeplant, ArbZG gegen den bestehenden Plan) bleiben dieselben.
- Revue-Punkte 2, 4, 5 (neue Baustelle mit unteilbarem Team, Stunden je Signal, Historien-Ausrichtung) sind nicht Teil dieses Schlüssels.

## Bänke

- src/__tests__/machbarkeit-paar-1215/paar.test.jsx (25 Tests; auf 7596edb5c0 mit nur den neuen Dateien: 14 rot, 11 grün — rot sind alle AN-Fälle, grün die AUS-Pins und reinen Funktionen).
- src/lib/zwilling/__tests__/creneau-commun-1215.test.js (Bank von AUTO-LN, Assertionen unverändert; hier nur der Schlüssel gesetzt): auf 7596edb5c0 3 von 3 rot, danach grün. Ohne Schlüssel bleibt sie rot — AUS ist heute.
- Nachtrag: dieselbe Bank, 30 Tests; auf der Basis 9c9396ede7 rot: die 2 AN-Fälle (Material-Begründung, Singular), grün: die AUS-Pins und der echte „gebunden“-Fall. Aufnahmen: docs/captures/machbarkeit-paar-1215-b/ (echter Ablauf, „Machbarkeit prüfen“ geklickt).
- UTC und Europe/Berlin. Aufnahmen: docs/captures/machbarkeit-paar-1215/ (Diese Woche prüfen, Machbarkeit, Abdeckung, Vorausblick; AUS/AN, 390/1440, hell/dunkel).

## Nachtrag (REPRISE 15.12) — Bänke „à vérifier“ der Korrekturen 2 und 3 (R42, R43, R48)

Bank: `src/__tests__/machbarkeit-paar-1215/verifier-1215.test.jsx` (fiktive Welt Musterstadt, Goldwerte von Hand, UTC und
Europe/Berlin). Auf der Basis 2cfbe7e8a3 rot: 8 Fälle (Aufenthalt bis zum Anreisetag ×3, mit Ein-Nacht-Buchung, Bildschirm;
Material: erneut übermittelte Zeile ×3) und der AUS-Abdruck (vorher leer); grün: die übrigen 7. Danach 16/16.

AN ändert zusätzlich (nur unter diesem Schlüssel; AUS unverändert, aufs Byte — md5 der vollständigen `machbarkeit()`-
Ergebnisse von 13 Fällen gegen die Basis):

1. **Unterkunft — nur die Nächte einer Buchung.** Eine Buchung deckt die Nächte von der Anreise bis vor die Abreise, nach
   der Regel des Hauses (`naechteDesDossiers` und `aufenthaltDaten`, unterkunft/planFreigabe.js und entscheidung.js): ein
   `naechte` im Dossier gilt; sonst Nachtschicht = alle Tage, Tagschicht = Tage − 1. Nie mehr als das Fenster `von`–`bis`
   des Dossiers (die Zählung von gestern bleibt die Obergrenze). Ein Aufenthalt, der am Anreisetag endet (Abreise am 12.),
   deckt die Nacht des 12. nicht mehr. Keine Nacht gedeckt → „Für keine dieser Nächte gebucht“ (statt „nur für einen Teil“).
   Eine zurückgenommene (stornierte) Buchung zählt nicht — war schon so, jetzt mit Bank.
2. **Material — eine erneut übermittelte Zeile zählt einmal.** Gleiche Zeilen-Kennung (`id`) = dieselbe Zeile: einmal
   gezählt, an der Stelle ihres ersten Auftretens, mit dem Stand der letzten Übermittlung. Zwei verschiedene Zeilen
   (andere oder keine Kennung) bleiben zwei Bedarfe und werden addiert (2 + 2 bei Bestand 2 → 2 fehlen).

3. **Eine Quelle für Etikett und Wirtschaft** (Nachtrag 2, nach Rückfrage der Koordination). Unter AN wählt
   `unterkunftZeile` die Buchung nach denselben Nächten (`buchungDeckt`, gestützt auf `buchungsNaechte`) wie die Zeile
   Nacht für Nacht. Eine Buchung ohne eine einzige Nacht im Auftrag heißt nicht mehr „gebucht“: das Etikett sagt
   „nicht gebucht“ (die Unterkunft erscheint als bekannt aus früheren Einsätzen), die Wirtschaft behält den Preis und
   setzt den Vorbehalt „Das Unterkunft-Angebot ist noch zu bestätigen.“ Nie mehr „gebucht“ neben „Für keine dieser
   Nächte gebucht“.
4. **R43 — ein Bett, zwei Namen.** Regel des Hauses: ein Dossier = ein Bett (Einzelzimmer ist Standard,
   `zimmerTeilenPruefen`); ein doppelt belegtes Bett wird gesagt, nie verschwiegen (Regel 15, `bettKonflikte`). Unter AN
   zählt ein Dossier (gleiche `id`) je Nacht ein Bett, auch wenn es zweimal mit verschiedenen Namen kommt; stornierte
   bleiben draußen. Kapazität (`betten`) und nachgewiesene Zuordnung (`belegt`: ein Bett, genau ein Name) werden getrennt:
   `zugeordnet` erscheint, wenn sie abweichen, `doppelt` nennt die Namen auf einem Bett. Eine Buchung ohne Namen ist
   Kapazität, kein Bewohner (vorher stand dort der Name der Pension). Bildschirm: „2 Betten für 3 Personen ·
   namentlich zugeordnet: 0 · ein Bett, mehrere Namen: Carla Muster, Dirk Muster“.

Bank 2: dieselbe Datei, +7 Tests (R43 ×3, Etikett/Wirtschaft ×3, AUS-Abdruck der 3 neuen Fälle gegen f539c2d441).

Rückweg: wie oben — Schlüssel auf AUS.
