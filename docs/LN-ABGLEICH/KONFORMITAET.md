# LN-ABGLEICH — Konformität mit den Lohnnachweisen (Rejeu 2025/2026)

Stand 05.11.2026. Anonymisiert : keine Namen, keine Personalnummern. Die Klassen-Codes (A01…, E01…, S01…) 
verweisen auf das reale Inventar, das nur im Arbeitsbereich der Koordination liegt (nie im Repo).

Auftrag des Inhabers : « tout réaligné selon et UNIQUEMENT selon les documents ». Rejeu : jedes Blatt mit
Lohnkosten-Block durch dieselben Türen wie der Schirm (`nachweisMonat` und `berechneLohnMonat` + `azkAuszahlungJeMa`),
mit den Regeln der Nachweise auch für Monate vor dem 01.09.2026 (`setLnAbgleichStandard`), Stammdaten je Blatt aus
dem Block (Grundlohn, Zusatz je Code, Vertrag/Soll aus Kopf und AZK, Vormonat AZK, Abwesenheiten, Büro 999).

## Ergebnis

| | vor der Ausrichtung | nach der Ausrichtung |
|---|---|---|
| Blätter rejoué (mit Lohnkosten-Block) | 141 | 141 |
| Blätter ohne jede Abweichung (auf den Cent, je Zeile) | 21 | 39 |
| Nachweis ≠ Lohn-Monat (App gegen sich selbst) | 23 | 0 |
| Abweichungen ohne Dokument-Ursache (« Regel ») | — | 0 |

Jede verbleibende Abweichung hat eine Ursache IM DOKUMENT (Eingabe, Entwurf, Kopie) oder ist ein PARAMETER
einer Person (Vertrag), keine Regel der App. Zählung der Ursachen je Blatt (ein Blatt kann mehrere haben) :

| Ursache | Blätter vorher | Blätter nachher |
|---|---|---|
| Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | 75 | 75 |
| VMA nicht eingetragen | 68 | 37 |
| SZ nicht eingetragen | 50 | 32 |
| NZ nicht eingetragen | 50 | 29 |
| Person ohne Zuschläge/VMA im Blatt (Pauschale wie Minijob) — Parameter, keine Regel | 25 | 25 |
| feiertag : Vertrag/Parameter | 14 | 14 |
| Blatt-Kopie « (n) » | 15 | 12 |
| ÜZ nicht eingetragen | 32 | 11 |
| Pause im Blatt abweichend eingetragen | 12 | 9 |
| Externe-Blatt : Kopf leer (keine Stunden je Code, kein Grundlohn) | 9 | 9 |
| AZK-Aufbau im Blatt nicht eingetragen (Ist > Soll, alles ausbezahlt) | 9 | 9 |
| FZ nicht eingetragen | 9 | 7 |
| Kopf (Abwesenheit) ≠ Tageszeilen | 7 | 7 |
| Korrekturzeile für den Vormonat im Blatt (Nachzahlung) | 7 | 7 |
| AZK-Aufbau : Folge der Stunden | 5 | 5 |
| Std. von Hand eingetragen ≠ (bis − von − Pause) | 5 | 5 |
| Minijob : Blatt führt nur das Soll (Stunden über Soll nicht im Nachweis, kein AZK) | 5 | 5 |
| SZ im Blatt abweichend eingetragen | 16 | 5 |
| Folge der Stunden | 2 | 4 |
| Satz SZ - 50% im Block ≠ Grundlohn × % (z. B. 3,75 € fest) | 4 | 2 |
| Satz NZ - 25% im Block ≠ Grundlohn × % (z. B. 3,75 € fest) | 4 | 2 |
| NZ im Blatt abweichend eingetragen | 2 | 2 |
| Satz ÜZ - 25% im Block ≠ Grundlohn × % (z. B. 3,75 € fest) | 5 | 2 |
| 24-h-Schicht 07:00–07:00 (App : von = bis ungültig) | 1 | 1 |
| UNERKLÄRT (nur Folgefelder) | 6 | 0 |
| Zeitumstellung (Blatt rechnet Uhrzeit, App gelebte Minuten) | 2 | 0 |
| FZ im Blatt abweichend eingetragen | 2 | 0 |

## Regeln : ausgerichtet (ab 01.09.2026, je Feld in den Stammdaten einstellbar, « aus » = nie)

| Feld | Regel der Nachweise | vorher in der App | Beleg (anonym) |
|---|---|---|---|
| `zuschlagVertragAb` | Geringfügig und Teilzeit : keine ÜZ/NZ/SZ/FZ | Zuschläge für jeden Vertrag | alle Minijob-Blätter (z. B. A06 01/2026 : 5 Nächte 22:00–06:30, NZ-Spalte leer, Lohnkosten 40 h × 15 € = 600 €) ; Teilzeit A40 01/2026 : 100 h, 1.600 € ohne Zuschlag |
| `vmaVertragAb` | VMA nur Vollzeit und Werkstudent | VMA für jeden Vertrag | Minijob/Teilzeit : 0 VMA in allen Blättern ; Vollzeit A38 08–11/2025 : 192/160/184/168 € |
| `pause6hAb` | bis 6 h brutto keine Pause | 30 min ab 5 h | 26 Zeilen 6 h (08:00–14:00) und 3 × 5 h ohne Pause (2026) |
| `pauseNachMitternachtAb` | über Mitternacht liegt die Pause nach 00:00 : ein Fenster verliert sie nur aus seinem Teil nach Mitternacht | ganze Pause von jedem Fenster | A38 09/2025 : Sonntag 20:00–05:45, 45 min → SZ 4 h, NZ 6 h (10 Zeilen) ; 01/2026 Sonntag 22:00–06:30 → SZ 2 h (4 Zeilen) ; Samstag 20:00–05:00 → SZ 4,25 h |
| `azkImKontoAb` | AZK-Aufbau bleibt im Konto, kein Geld im Folgemonat ; Geld nur als Abbau (Ist < Soll), höchstens bis zum Saldo — **seit dem Entscheid des Inhabers vom 05.11.2026 im Standard « aus »** (siehe unten), nur noch per Stammdaten-Feld | Aufbau im Folgemonat ausgezahlt (Entscheid 04.11., bestätigt 05.11.) | A38 08→11/2025 : Vormonat 112,5 → 134,5 → 179,75 → 216,25 h, nie ausgezahlt ; 01/2026 Abbau 27 h (Krank 40 + Feiertag 8 + 93 h gegen 168) |
| `mindestAusAb` | kein 8-h-Boden | Aufstockung auf 8 h ab 22.10.2026 | A108 01+02/2026 : 20 × 2 h, bezahlt 40 h × 14 € = 560 € |

Dazu ein Fehler der App selbst, behoben (keine Regel) : der Lohn-Monat fragte die AZK-Kette nur, wenn die Probe
OHNE Vormonat einen Abbau sah — ein Monat unter dem Soll mit Saldo aus dem Vormonat zahlte im Nachweis den Abbau,
im Lohn-Monat nicht (A36 01/2026 : Krank 64 h + Feiertag 8 h, Saldo 58,75 h → 940 € Abbau nur im Nachweis).
Rejeu : 23 Blätter Nachweis ≠ Lohn-Monat vorher, 0 nachher.

Bereits übereinstimmend (bestätigt, unverändert) : Stunden = (bis − von − Pause) ; Pause 30 min bis 9 h, 45 min
über 9 h, 60 min ab 10 h (2026) ; ÜZ 25 % über 8 h netto je Tag ; NZ 25 % 23–06 ; SZ 50 % ; FZ 100 % ; alle % auf dem
Grundlohn ; Zusatz × Stunden des Codes ; Abwesenheiten 8 h zum Grundlohn ; Feiertag nicht gearbeitet 8 h (Vollzeit) ;
VMA 8 € je Baustellentag ≥ 8 h ; Büro 999 08:00–16:30, Pause 30, ohne Zuschläge und ohne VMA ; AZK-Soll je Vertrag,
NEU ≥ 0, Abbau gedeckelt am Saldo.

## AZK : Entscheid des Inhabers vom 05.11.2026 (geht den Dokumenten vor)

Wörtlich : « B : on garde ta règle, les heures AZK sont payées le mois suivant. mais il y a des exceptions.. les AZK
n'entrent en jeu que si le mitarbeiter a moins travaillé le mois correspondant.. sinon il continue d'être reporté...
tu dois créer une fonctionnalité où le lohnmanager décide mois après mois » · « prend également en compte le azk abbau
et aufbau, ils doivent pouvoir le décider ».

Die Nachweise trugen den Aufbau vor (`azkImKontoAb`) ; der Inhaber entscheidet anders. Stand der App :

| | Regel (Vorschlag) | Entscheid des Lohnmanagers (je Mitarbeiter, je Monat) |
|---|---|---|
| ① Aufbau des Monats M | in M einbehalten, in M+1 ausgezahlt (Lohnart 1008) — `azkImKontoAb` Standard « aus » | « Auszahlen im Folgemonat » · « Auf AZK-Konto vortragen » · Teil (h, höchstens der einbehaltene Aufbau) |
| ② Abbau aus dem Konto | nur wenn Ist < Soll, höchstens bis zum Saldo ; Ist ≥ Soll : nichts entnommen, der Saldo wird vorgetragen | « Aus AZK-Konto ausgleichen » · « Nicht ausgleichen (vortragen) » · Teil (h, auch in einem Monat ≥ Soll) |

Unverändert : Abbau ≤ Saldo, NEU ≥ 0, Geld nur für den bezahlbaren Teil, Einbehalt gedeckelt (Brutto nie < 0,
`azkEinbehaltGedeckelt`). Schirm : Lohn › Lohn-Monat, Block « AZK-Entscheid ». Magazin : `state:azkeinstellungen`
(Zeilen `art: "monatsentscheid"`, append-only, Autor + Zeit, Verlauf `azk_monatsentscheid`), Recht « lohn ». Ein
geschlossener Monat friert den Entscheid ein (die Porte verweigert) ; wieder geöffnet, änderbar. Regel :
`src/modules/lohn/azkMonatsentscheidRegel.js` · Bank : `src/modules/lohn/__tests__/azk-monatsentscheid.test.js`.

## Regeln der App, die in keinem Dokument vorkommen

| Regel | Stand |
|---|---|
| 8-h-Mindestvergütung (Aufstockung) | ab 01.09.2026 aus (`mindestAusAb`) |
| AZK-Aufbau im Folgemonat ausgezahlt (Lohnart 1008) | **gilt** — Entscheid des Inhabers vom 05.11.2026 über die Dokumente (`azkImKontoAb` Standard « aus ») ; je Monat und Mitarbeiter vom Lohnmanager änderbar |
| B-13 « AZK-Abbau / Aufbau ausgezahlt » (Stichtag 01.11.2026) | tritt ab dem LN-Stichtag zurück (`azkFolgemonatAb`), also schon aus |
| Ausgleich « bereits ausgezahlt (alte Regel) » 1012/1013 | Standard keine Monate (`LN_BEREITS_AUSGEZAHLT_ALT = []`) |
| Samstagszuschlag 20 % | inaktiv im Standard (`z-sa`) |
| Ausfall bezahlt mit Zuschlägen | seit D1 (01.10.2026) nie |
| Rufbereitschafts-Bonus | existiert in der Lohnrechnung nicht (lib/bereitschaft.js ist die Einsatz-Bereitschaft, kein Geld) |
| Urlaubsentgelt 13 Wochen | Option, Standard aus |
| Ausfall bezahlt (Status) | eine Entscheidung je Schicht, keine automatische Regel — nicht beweisbar, unverändert |

## Vier Vollzeit ohne VMA

A10, A12/A13, A59, A77 (Vollzeit laut Kopf, Stand Arbeitsvertrag 11-2025, auch in den Externe-Ordnern E…) : kein VMA,
kein ÜZ/NZ/SZ/FZ, kein Feiertag, kein AZK — und der Lohnkosten-Block zahlt GENAU 36 h bzw. 40 h (36 × 15 € + 36 € Zusatz
= 576 € ; 40 × 16 € = 640 € ; 40 × 15 € = 600 €), auch bei 108–168 h Tageszeilen. Das ist die Rechnung eines
Geringfügig-Vertrags (Sakra 36 h / Sipo 40 h). Nicht unterscheidend : Externe/intern (andere Vollzeit der Externe-
Ordner haben VMA), Periode/Eintritt 11-2025 (eine fünfte Vollzeit mit 11-2025, A74, hat VMA und NZ), Baustelle, Code.
Ergebnis : KEINE Regel — ein PARAMETER : in den Nachweisen sind sie als Minijob gerechnet. Die App rechnet sie richtig,
sobald ihr Vertrag in den Stammdaten Geringfügig 36/40 ist ; das entscheidet der Inhaber (Phase D, Plan unten).
Gleiches Muster bei vier Werkstudenten (A08, A67, A104, E…) : Pauschale 80 h bzw. ohne Zuschläge/VMA — ebenfalls Parameter.

## 2025 gegen 2026

- Pause : 2025 (A38 08/2025 07:00–17:00 → 45 min ; 11/2025 20:00–05:00 → 45 min) 45 min auch bei genau 9 h und genau 10 h ;
  2026 30 min bei 9 h, 60 min bei 10 h. Im Rejeu 2025 als datierte Stammdaten-Pausenregel gespielt ; die App rechnet
  2025 nicht (Regeln ab 01.09.2026).
- VMA : 2025 vorhanden (A38 08–11/2025), nicht abwesend.
- SZ-Spalte 08/2025 : « 1 » an jedem Nachttag (auch Montag–Donnerstag) — andere Bedeutung oder Eingabe ; nicht als Regel genommen.
- Stundenabrechnungen 2025 (S01–S30) : nur Stunden, Pause von Hand und uneinheitlich (9 h brutto : 30 min 28 ×, 60 min
  51 ×) ; keine Beträge, keine Zuschläge, keine VMA → kein Rejeu in € möglich, keine Regel ableitbar. Stunden-Rejeu :
  68 Blätter mit Zeilen, 525 Zeilen ; mit der Pausenregel ab 09.2026 13 Blätter ohne Abweichung, mit der der
  Lohnnachweise 2025 8. S30 (« X-Rechnung ») zählt Rechnungen je Tag — kein Lohnparameter.
- Doubletten : 54 Paare .xls/.xlsx — die .xls ist jeweils die ältere Fassung (meist ohne Blatt 02) ; gemeinsame Blätter
  gleich bis auf 5 Dateien (nachgetragene Februar-Zeilen, ein Satz 15 → 16 €). Rejoué wird die .xlsx.

## Phase D — Parameter prod gegen Dokumente

`scripts/ln-parameter-abgleich.mjs <export.json> <dokumente.json> [--csv]` — nur lesen. Gelesene Schlüssel :
`app:stammdaten`, `state:lohnsaetze`, `state:lohnkonditionen`, `state:lohnkonfig`, `state:nachweis`, `state:lohnkosten`,
`state:lohnklaerung`, optional `lohn_stundensaetze`, `lohnsatz_kv_eintraege`, `state:azkeinstellungen`. Die Dokument-Werte
(jüngste Fassung je Person, 46 Personen) liegen nur im Arbeitsbereich. Plan der Ausrichtung (ohne SQL) : 1. Export lesen,
CSV dem Inhaber zeigen ; 2. Vertrag/Soll je Person in den Stammdaten (u. a. die vier Vollzeit oben : Entscheid des Inhabers) ;
3. Grundlohn und Zusatz je Code im Schirm Stundenlöhne (gültig ab 01.09.2026) ; 4. AZK-Startsaldo je Person (AZK-Einstellungen,
Saldo NEU des letzten Nachweises) ; 5. Rejeu des Septembers in der App und Vergleich mit dem Nachweis.

## Inventar (anonymisiert)

| Code | Art | Periode | Vertrag | beweist | beweist nicht | Abw. vor→nach | Ursachen nachher |
|---|---|---|---|---|---|---|---|
| A01 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A02 | Blatt 01 | 01/2025 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 0→0 |  |
| A02 | Blatt 02 | 02/2025 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 0→0 |  |
| A03 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — gleich |  |  |  |
| A04 | Blatt 01 | 01/2025 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 8→0 |  |
| A04 | Blatt 02 | 02/2025 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 5→5 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| A05 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 43 Zellen verschieden |  |  |  |
| A06 | Blatt 01 | 01/2025 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 13→8 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | Pause im Blatt abweichend eingetragen |
| A06 | Blatt 01 (2) | 01/2025 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué | Kopie « (n) » : Entwurf, nicht die Abrechnung | 6→0 |  |
| A06 | Blatt 02 | 02/2025 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 17→10 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | Minijob : Blatt führt nur das Soll (Stunden über Soll nicht im Nachweis, kein AZK) |
| A07 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — gleich |  |  |  |
| A08 | Blatt 01 | 01/2026 | Werksstudent mit 80 | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 8→8 | NZ nicht eingetragen | Person ohne Zuschläge/VMA im Blatt (Pauschale wie Minijob) — Parameter, keine Regel | SZ nicht eingetragen | VMA nicht eingetragen |
| A08 | Blatt 02 | 02/2026 | Werksstudent mit 80 | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 0→0 |  |
| A09 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — gleich |  |  |  |
| A10 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 12→12 | NZ nicht eingetragen | Person ohne Zuschläge/VMA im Blatt (Pauschale wie Minijob) — Parameter, keine Regel | SZ nicht eingetragen | VMA nicht eingetragen | feiertag : Vertrag/Parameter | ÜZ nicht eingetragen |
| A10 | Blatt 01 (2) | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué | Kopie « (n) » : Entwurf, nicht die Abrechnung | 17→17 | Blatt-Kopie « (n) » | FZ nicht eingetragen | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | NZ nicht eingetragen | Person ohne Zuschläge/VMA im Blatt (Pauschale wie Minijob) — Parameter, keine Regel | SZ nicht eingetragen | Std. von Hand eingetragen ≠ (bis − von − Pause) | VMA nicht eingetragen | ÜZ nicht eingetragen |
| A10 | Blatt 01 (3) | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué | Kopie « (n) » : Entwurf, nicht die Abrechnung | 17→17 | Blatt-Kopie « (n) » | FZ nicht eingetragen | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | NZ nicht eingetragen | Person ohne Zuschläge/VMA im Blatt (Pauschale wie Minijob) — Parameter, keine Regel | SZ nicht eingetragen | VMA nicht eingetragen | ÜZ nicht eingetragen |
| A10 | Blatt 02 | 02/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 5→5 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| A11 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — gleich |  |  |  |
| A12 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 12→12 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | NZ nicht eingetragen | Person ohne Zuschläge/VMA im Blatt (Pauschale wie Minijob) — Parameter, keine Regel | VMA nicht eingetragen | feiertag : Vertrag/Parameter |
| A12 | Blatt 01 (2) | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué | Kopie « (n) » : Entwurf, nicht die Abrechnung | 19→19 | Blatt-Kopie « (n) » | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | NZ nicht eingetragen | Person ohne Zuschläge/VMA im Blatt (Pauschale wie Minijob) — Parameter, keine Regel | SZ nicht eingetragen | VMA nicht eingetragen | feiertag : Vertrag/Parameter | ÜZ nicht eingetragen |
| A12 | Blatt 02 | 02/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 5→5 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| A13 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 12→12 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | NZ nicht eingetragen | Person ohne Zuschläge/VMA im Blatt (Pauschale wie Minijob) — Parameter, keine Regel | VMA nicht eingetragen | feiertag : Vertrag/Parameter |
| A13 | Blatt 01 (2) | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué | Kopie « (n) » : Entwurf, nicht die Abrechnung | 19→19 | Blatt-Kopie « (n) » | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | NZ nicht eingetragen | Person ohne Zuschläge/VMA im Blatt (Pauschale wie Minijob) — Parameter, keine Regel | SZ nicht eingetragen | VMA nicht eingetragen | feiertag : Vertrag/Parameter | ÜZ nicht eingetragen |
| A13 | Blatt 02 | 02/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 5→5 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| A14 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — gleich |  |  |  |
| A15 | Blatt 01 | 01/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A15 | Blatt 02 | 01/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A16 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A17 | Blatt 01 | 01/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A17 | Blatt 02 | 02/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A18 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A19 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 3→0 |  |
| A19 | Blatt 02 | 02/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 4→4 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| A20 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A21 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 2→2 | AZK-Aufbau im Blatt nicht eingetragen (Ist > Soll, alles ausbezahlt) |
| A21 | Blatt 02 | 02/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 0→0 |  |
| A22 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A23 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 5→5 | SZ nicht eingetragen |
| A23 | Blatt 02 | 02/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 10→10 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | SZ im Blatt abweichend eingetragen |
| A24 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A25 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 9→6 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| A25 | Blatt 01 (2) | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué | Kopie « (n) » : Entwurf, nicht die Abrechnung | 17→10 | Blatt-Kopie « (n) » | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | Std. von Hand eingetragen ≠ (bis − von − Pause) |
| A25 | Blatt 02 | 02/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 0→0 |  |
| A26 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 6→0 |  |
| A27 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A28 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 11→11 | AZK-Aufbau : Folge der Stunden | Kopf (Abwesenheit) ≠ Tageszeilen | SZ nicht eingetragen | VMA nicht eingetragen |
| A28 | Blatt 02 | 02/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 4→0 |  |
| A29 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A30 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 1→0 |  |
| A30 | Blatt 02 | 02/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 6→6 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| A31 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 44 Zellen verschieden |  |  |  |
| A32 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 5→5 | SZ nicht eingetragen |
| A32 | Blatt 02 | 02/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 7→7 | Folge der Stunden | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | Korrekturzeile für den Vormonat im Blatt (Nachzahlung) |
| A33 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A34 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 8→8 | Korrekturzeile für den Vormonat im Blatt (Nachzahlung) | NZ nicht eingetragen | SZ nicht eingetragen | VMA nicht eingetragen |
| A34 | Blatt 02 | 02/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 13→13 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | SZ nicht eingetragen | VMA nicht eingetragen |
| A35 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A36 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 1→0 |  |
| A36 | Blatt 02 | 02/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 6→6 | Kopf (Abwesenheit) ≠ Tageszeilen |
| A37 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A38 | Blatt 08 | 08/2025 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 17→17 | AZK-Aufbau : Folge der Stunden | Korrekturzeile für den Vormonat im Blatt (Nachzahlung) | NZ im Blatt abweichend eingetragen | Pause im Blatt abweichend eingetragen | SZ nicht eingetragen | Satz NZ - 25% im Block ≠ Grundlohn × % (z. B. 3,75 € fest) | Satz SZ - 50% im Block ≠ Grundlohn × % (z. B. 3,75 € fest) | Satz ÜZ - 25% im Block ≠ Grundlohn × % (z. B. 3,75 € fest) | VMA nicht eingetragen |
| A38 | Blatt 09 | 09/2025 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 11→10 | AZK-Aufbau : Folge der Stunden | Folge der Stunden | Kopf (Abwesenheit) ≠ Tageszeilen | Korrekturzeile für den Vormonat im Blatt (Nachzahlung) |
| A38 | Blatt 10 | 10/2025 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 20→17 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | Pause im Blatt abweichend eingetragen | SZ nicht eingetragen | VMA nicht eingetragen |
| A38 | Blatt 11 | 11/2025 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 7→5 | SZ nicht eingetragen |
| A38 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 5→5 | Folge der Stunden | Korrekturzeile für den Vormonat im Blatt (Nachzahlung) |
| A38 | Blatt 02 | 02/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 11→11 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | SZ nicht eingetragen | VMA nicht eingetragen |
| A39 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A40 | Blatt 01 | 01/2026 | Teilzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 13→6 | AZK-Aufbau im Blatt nicht eingetragen (Ist > Soll, alles ausbezahlt) |
| A40 | Blatt 01 (2) | 01/2026 | Teilzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué | Kopie « (n) » : Entwurf, nicht die Abrechnung | 16→9 | AZK-Aufbau im Blatt nicht eingetragen (Ist > Soll, alles ausbezahlt) | Blatt-Kopie « (n) » | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| A41 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A42 | Blatt 01 | 01/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A42 | Blatt 02 | 02/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A43 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 0→0 |  |
| A44 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A45 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 3→0 |  |
| A45 | Blatt 02 | 02/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 0→0 |  |
| A46 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 0→0 |  |
| A47 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A48 | Blatt 01 | 01/2026 | Werksstudent mit 80 | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 10→8 | Kopf (Abwesenheit) ≠ Tageszeilen | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| A48 | Blatt 02 | 02/2026 | Werksstudent mit 80 | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 4→0 |  |
| A49 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A50 | Blatt 01 | 01/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A50 | Blatt 02 | 02/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A51 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A52 | Blatt 01 | 01/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A52 | Blatt 02 | 02/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A53 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 0→0 |  |
| A54 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A55 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 14→9 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | Minijob : Blatt führt nur das Soll (Stunden über Soll nicht im Nachweis, kein AZK) | Pause im Blatt abweichend eingetragen |
| A55 | Blatt 01 (2) | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué | Kopie « (n) » : Entwurf, nicht die Abrechnung | 11→6 | Blatt-Kopie « (n) » | Pause im Blatt abweichend eingetragen |
| A55 | Blatt 02 | 02/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 5→5 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| A56 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A57 | Blatt 01 | 01/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A57 | Blatt 02 | 02/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A58 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A59 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 14→14 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | NZ nicht eingetragen | Person ohne Zuschläge/VMA im Blatt (Pauschale wie Minijob) — Parameter, keine Regel | VMA nicht eingetragen | feiertag : Vertrag/Parameter |
| A59 | Blatt 01 (2) | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué | Kopie « (n) » : Entwurf, nicht die Abrechnung | 13→13 | Blatt-Kopie « (n) » | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | NZ nicht eingetragen | Person ohne Zuschläge/VMA im Blatt (Pauschale wie Minijob) — Parameter, keine Regel | SZ nicht eingetragen | VMA nicht eingetragen | feiertag : Vertrag/Parameter |
| A59 | Blatt 02 | 02/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 4→4 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| A60 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A61 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 14→9 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| A61 | Blatt 01 (2) | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué | Kopie « (n) » : Entwurf, nicht die Abrechnung | 8→0 |  |
| A61 | Blatt 02 | 02/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 5→5 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| A62 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A63 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 12→9 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | Minijob : Blatt führt nur das Soll (Stunden über Soll nicht im Nachweis, kein AZK) |
| A63 | Blatt 01 (2) | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué | Kopie « (n) » : Entwurf, nicht die Abrechnung | 18→11 | Blatt-Kopie « (n) » | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | Pause im Blatt abweichend eingetragen |
| A63 | Blatt 02 | 02/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 0→0 |  |
| A64 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A65 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 18→11 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | Minijob : Blatt führt nur das Soll (Stunden über Soll nicht im Nachweis, kein AZK) |
| A65 | Blatt 01 (2) | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué | Kopie « (n) » : Entwurf, nicht die Abrechnung | 12→4 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| A65 | Blatt 02 | 02/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 11→6 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| A66 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A67 | Blatt 01 | 01/2026 | Werksstudent mit 80 | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 9→9 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | NZ nicht eingetragen | Person ohne Zuschläge/VMA im Blatt (Pauschale wie Minijob) — Parameter, keine Regel | VMA nicht eingetragen |
| A67 | Blatt 01 (2) | 01/2026 | Werksstudent mit 80 | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué | Kopie « (n) » : Entwurf, nicht die Abrechnung | 8→8 | Blatt-Kopie « (n) » | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | NZ nicht eingetragen | Person ohne Zuschläge/VMA im Blatt (Pauschale wie Minijob) — Parameter, keine Regel | VMA nicht eingetragen |
| A67 | Blatt 02 | 02/2026 | Werksstudent mit 80 | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 11→11 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | NZ nicht eingetragen | Person ohne Zuschläge/VMA im Blatt (Pauschale wie Minijob) — Parameter, keine Regel | SZ nicht eingetragen | VMA nicht eingetragen |
| A68 | Blatt 01 | 01/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A69 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A70 | Blatt 01 | 01/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A70 | Blatt 02 | 02/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A71 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A72 | Blatt 01 | 01/2026 | Werksstudent mit 80 | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 5→0 |  |
| A72 | Blatt 02 | 02/2026 | Werksstudent mit 80 | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 0→0 |  |
| A73 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A74 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 8→8 | NZ nicht eingetragen | SZ im Blatt abweichend eingetragen | VMA nicht eingetragen |
| A74 | Blatt 02 | 02/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 8→6 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| A75 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 8→8 | NZ nicht eingetragen | SZ im Blatt abweichend eingetragen | VMA nicht eingetragen |
| A75 | Blatt 02 | 02/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 0→0 |  |
| A76 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A77 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 10→10 | NZ nicht eingetragen | Person ohne Zuschläge/VMA im Blatt (Pauschale wie Minijob) — Parameter, keine Regel | SZ nicht eingetragen | VMA nicht eingetragen | feiertag : Vertrag/Parameter |
| A77 | Blatt 01 (2) | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué | Kopie « (n) » : Entwurf, nicht die Abrechnung | 10→10 | Blatt-Kopie « (n) » | NZ nicht eingetragen | Person ohne Zuschläge/VMA im Blatt (Pauschale wie Minijob) — Parameter, keine Regel | SZ nicht eingetragen | VMA nicht eingetragen | feiertag : Vertrag/Parameter |
| A77 | Blatt 02 | 02/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 10→10 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | NZ nicht eingetragen | Person ohne Zuschläge/VMA im Blatt (Pauschale wie Minijob) — Parameter, keine Regel | SZ nicht eingetragen | VMA nicht eingetragen |
| A78 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A79 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 6→0 |  |
| A79 | Blatt 02 | 02/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 4→4 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| A80 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 6→0 |  |
| A80 | Blatt 02 | 02/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 4→4 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| A81 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 2 Zellen verschieden |  |  |  |
| A82 | Blatt 01 | 01/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A82 | Blatt 02 | 02/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A82 | Blatt 03 | 03/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A83 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A84 | Blatt 01 | 01/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A84 | Blatt 02 | 02/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A85 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A86 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 6→0 |  |
| A86 | Blatt 02 | 02/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 5→5 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| A87 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A88 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 1→0 |  |
| A88 | Blatt 02 | 02/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 0→0 |  |
| A89 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A90 | Blatt 01 | 01/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A90 | Blatt 02 | 02/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A91 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A92 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 4→4 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| A92 | Blatt 02 | 02/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 4→4 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| A93 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A94 | Blatt 01 | 01/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A94 | Blatt 02 | 02/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A95 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A96 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 1→0 |  |
| A96 | Blatt 02 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 0→0 |  |
| A97 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — gleich |  |  |  |
| A98 | Blatt 01 | 01/2026 | Werksstudent mit 80 | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 6→5 | feiertag : Vertrag/Parameter |
| A98 | Blatt 02 | 02/2026 | Werksstudent mit 80 | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 12→12 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | SZ im Blatt abweichend eingetragen |
| A99 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A100 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 6→6 | AZK-Aufbau im Blatt nicht eingetragen (Ist > Soll, alles ausbezahlt) |
| A100 | Blatt 02 | 02/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 0→0 |  |
| A101 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A102 | Blatt 01 | 01/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A102 | Blatt 02 | 02/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A103 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A104 | Blatt 01 | 01/2026 | Werksstudent mit 80 | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 19→19 | AZK-Aufbau im Blatt nicht eingetragen (Ist > Soll, alles ausbezahlt) | FZ nicht eingetragen | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | NZ nicht eingetragen | Person ohne Zuschläge/VMA im Blatt (Pauschale wie Minijob) — Parameter, keine Regel | SZ nicht eingetragen | VMA nicht eingetragen | ÜZ nicht eingetragen |
| A104 | Blatt 01 (2) | 01/2026 | Werksstudent mit 80 | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué | Kopie « (n) » : Entwurf, nicht die Abrechnung | 10→10 | Blatt-Kopie « (n) » | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | NZ nicht eingetragen | Person ohne Zuschläge/VMA im Blatt (Pauschale wie Minijob) — Parameter, keine Regel | SZ nicht eingetragen | VMA nicht eingetragen |
| A104 | Blatt 02 | 02/2026 | Werksstudent mit 80 | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 17→17 | AZK-Aufbau im Blatt nicht eingetragen (Ist > Soll, alles ausbezahlt) | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | NZ nicht eingetragen | Person ohne Zuschläge/VMA im Blatt (Pauschale wie Minijob) — Parameter, keine Regel | SZ nicht eingetragen | Std. von Hand eingetragen ≠ (bis − von − Pause) | VMA nicht eingetragen | ÜZ nicht eingetragen |
| A105 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A106 | Blatt 01 | 01/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A106 | Blatt 02 | 02/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| A107 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A108 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 0→0 |  |
| A108 | Blatt 02 | 02/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 0→0 |  |
| A109 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A110 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 8→0 |  |
| A110 | Blatt 02 | 02/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 4→4 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| A111 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A112 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 4→4 | VMA nicht eingetragen |
| A112 | Blatt 02 | 02/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 14→14 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | SZ im Blatt abweichend eingetragen |
| A113 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 1 Zellen verschieden |  |  |  |
| A114 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 6→6 | NZ nicht eingetragen | VMA nicht eingetragen |
| A114 | Blatt 02 | 02/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 7→7 | Kopf (Abwesenheit) ≠ Tageszeilen | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| E01 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 4→4 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| E02 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 14→7 | Externe-Blatt : Kopf leer (keine Stunden je Code, kein Grundlohn) | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| E03 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 4→4 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| E04 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 13→13 | Externe-Blatt : Kopf leer (keine Stunden je Code, kein Grundlohn) | Kopf (Abwesenheit) ≠ Tageszeilen | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | SZ nicht eingetragen |
| E05 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 12→12 | Externe-Blatt : Kopf leer (keine Stunden je Code, kein Grundlohn) | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | feiertag : Vertrag/Parameter |
| E06 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 5→5 | feiertag : Vertrag/Parameter |
| E07 | Blatt 08 | 08/2025 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 17→17 | AZK-Aufbau : Folge der Stunden | Korrekturzeile für den Vormonat im Blatt (Nachzahlung) | NZ im Blatt abweichend eingetragen | Pause im Blatt abweichend eingetragen | SZ nicht eingetragen | Satz NZ - 25% im Block ≠ Grundlohn × % (z. B. 3,75 € fest) | Satz SZ - 50% im Block ≠ Grundlohn × % (z. B. 3,75 € fest) | Satz ÜZ - 25% im Block ≠ Grundlohn × % (z. B. 3,75 € fest) | VMA nicht eingetragen |
| E07 | Blatt 09 | 09/2025 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 11→10 | AZK-Aufbau : Folge der Stunden | Folge der Stunden | Kopf (Abwesenheit) ≠ Tageszeilen | Korrekturzeile für den Vormonat im Blatt (Nachzahlung) |
| E07 | Blatt 10 | 10/2025 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 20→17 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | Pause im Blatt abweichend eingetragen | SZ nicht eingetragen | VMA nicht eingetragen |
| E07 | Blatt 11 | 11/2025 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 7→5 | SZ nicht eingetragen |
| E07 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 12→12 | Externe-Blatt : Kopf leer (keine Stunden je Code, kein Grundlohn) | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | feiertag : Vertrag/Parameter |
| E08 | Blatt 01 | 01/2026 | Teilzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 13→6 | Externe-Blatt : Kopf leer (keine Stunden je Code, kein Grundlohn) | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| E09 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 5→5 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| E10 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 4→4 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| E11 | Blatt 01 | 01/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| E11 | Blatt 02 | 01/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| E12 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 4→4 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| E13 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 13→6 | Std. von Hand eingetragen ≠ (bis − von − Pause) |
| E14 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 19→19 | AZK-Aufbau im Blatt nicht eingetragen (Ist > Soll, alles ausbezahlt) | FZ nicht eingetragen | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | NZ nicht eingetragen | Person ohne Zuschläge/VMA im Blatt (Pauschale wie Minijob) — Parameter, keine Regel | SZ nicht eingetragen | VMA nicht eingetragen | ÜZ nicht eingetragen |
| E15 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 0→0 |  |
| E16 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 12→9 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | Minijob : Blatt führt nur das Soll (Stunden über Soll nicht im Nachweis, kein AZK) |
| E17 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 5→5 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| E18 | Blatt 01 | 01/2026 | Werksstudent mit 80 | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 9→9 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | NZ nicht eingetragen | Person ohne Zuschläge/VMA im Blatt (Pauschale wie Minijob) — Parameter, keine Regel | VMA nicht eingetragen |
| E19 | Blatt 01 | 01/2026 | Werksstudent mit 80 | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 0→0 |  |
| E20 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 7→7 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | feiertag : Vertrag/Parameter |
| E21 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 4→4 | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| E22 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 17→10 | Externe-Blatt : Kopf leer (keine Stunden je Code, kein Grundlohn) | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | Pause im Blatt abweichend eingetragen |
| E23 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 0→0 |  |
| E24 | Blatt 01 | 01/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| E25 | Blatt 01 | 01/2026 | Werksstudent mit 80 | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 16→16 | AZK-Aufbau im Blatt nicht eingetragen (Ist > Soll, alles ausbezahlt) | Externe-Blatt : Kopf leer (keine Stunden je Code, kein Grundlohn) | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | NZ nicht eingetragen | Person ohne Zuschläge/VMA im Blatt (Pauschale wie Minijob) — Parameter, keine Regel | SZ nicht eingetragen | VMA nicht eingetragen | ÜZ nicht eingetragen |
| E26 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 10→5 | Externe-Blatt : Kopf leer (keine Stunden je Code, kein Grundlohn) | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) |
| E27 | Blatt 01 | 01/2026 | Geringfügig | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 8→0 |  |
| E28 | Blatt 01 | 01/2026 | Werksstudent mit 80 | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 0→0 |  |
| E29 | Blatt 01 | 01/2026 | Werksstudent mit 80 | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 22→22 | AZK-Aufbau im Blatt nicht eingetragen (Ist > Soll, alles ausbezahlt) | Externe-Blatt : Kopf leer (keine Stunden je Code, kein Grundlohn) | FZ nicht eingetragen | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | NZ nicht eingetragen | Person ohne Zuschläge/VMA im Blatt (Pauschale wie Minijob) — Parameter, keine Regel | SZ nicht eingetragen | VMA nicht eingetragen |
| E30 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 15→15 | FZ nicht eingetragen | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | NZ nicht eingetragen | Person ohne Zuschläge/VMA im Blatt (Pauschale wie Minijob) — Parameter, keine Regel | SZ nicht eingetragen | Std. von Hand eingetragen ≠ (bis − von − Pause) | VMA nicht eingetragen | ÜZ nicht eingetragen |
| E31 | Lohnnachweis, .xls-Doublette |  |  | ältere .xls-Fassung der .xlsx daneben — 33 Zellen verschieden |  |  |  |
| E32 | Blatt 01 | 01/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| E32 | Blatt 02 | 01/2026 | — | Stundenzettel ohne Lohnkosten-Block (Büro/ohne Vertrag) — nur Stunden/Pause | kein Lohnkosten-Block : keine Beträge |  |  |
| E33 | Blatt 01 | 01/2026 | Vollzeit | Lohnkosten-Block (Sätze, Zusätze, Zuschläge, VMA, AZK) — rejoué |  | 17→17 | 24-h-Schicht 07:00–07:00 (App : von = bis ungültig) | FZ nicht eingetragen | Kopf ≠ Tageszeilen (Blatt unvollständig / Kopie) | NZ nicht eingetragen | Person ohne Zuschläge/VMA im Blatt (Pauschale wie Minijob) — Parameter, keine Regel | SZ nicht eingetragen | VMA nicht eingetragen | ÜZ nicht eingetragen |
| S01 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | April,Mai,Juni/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 43 Zeilen |  |
| S02 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | Juli/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 5 Zeilen |  |
| S03 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | März,April,Mai,Juni,Juli/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 62 Zeilen |  |
| S04 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | Juli,August/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 19 Zeilen |  |
| S05 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | Juli/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 9 Zeilen |  |
| S06 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | April,Mai,Juni,August/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 18 Zeilen |  |
| S07 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | Mai,Juli/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 7 Zeilen |  |
| S08 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | Juni,Juli/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 13 Zeilen |  |
| S09 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | April/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 13 Zeilen |  |
| S10 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | März,April,Mai,Juni/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 50 Zeilen |  |
| S11 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | Juni,Juli/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 22 Zeilen |  |
| S12 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | April,Mai,Juni/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 23 Zeilen |  |
| S13 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | März,April,Mai,Juni/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 33 Zeilen |  |
| S14 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | August/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 10 Zeilen |  |
| S15 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | März,April,Mai,Juni/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 23 Zeilen |  |
| S16 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | Mai,Juni/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 23 Zeilen |  |
| S17 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | April,Juli/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 8 Zeilen |  |
| S18 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | April,Mai,Juni,Juli/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 19 Zeilen |  |
| S19 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | Juni,Juli/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 4 Zeilen |  |
| S20 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | August/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 9 Zeilen |  |
| S21 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | April,Mai/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 12 Zeilen |  |
| S22 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | August/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 14 Zeilen |  |
| S23 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | März,April/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 10 Zeilen |  |
| S24 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | März,April,Juni/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 31 Zeilen |  |
| S25 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | März,April,Juni,Juli,August/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 33 Zeilen |  |
| S26 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | August/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 4 Zeilen |  |
| S27 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | März,April,Mai/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 53 Zeilen |  |
| S28 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | Juli,August/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 26 Zeilen |  |
| S29 | Stundenabrechnung 2025 (Datum/Baustelle/Beginn/Ende/Std.) | August/2025 |  | nur Stunden : Pause von Hand (9 h brutto : 30 oder 60 min), keine Beträge, keine Zuschläge, keine VMA | keine Lohnkosten : kein Rejeu in € | 11 Zeilen |  |
| S30 | X-Rechnung (Anzahl je Datum) | März,März (2),April,April (2),Mai,Mai (2)/2025 |  | Anzahl X-Rechnungen je Tag — kein Lohnparameter | keine Lohnkosten : kein Rejeu in € | 105 Zeilen |  |

## 09.11.2026 · LN-OPTIMIERUNG — sieben Vorschläge von A, ab 01.12.2026 (noch NICHT entschieden)

Rejeu der 117 Nachweise 2026 (anonymisiert, Rohdaten außerhalb des Depots). le propriétaire hat Q1–Q7 noch nicht entschieden :
jede Regel steht in `src/lib/lnOptimierung.js` hinter EINER Konstante (Vorschlag von A = Standard ; `false` bzw. `0` =
die Rechnung von heute). Stichtag `LN_OPT_AB` = 01.12.2026 (`src/lib/lnAbgleich.js`, `lnOptAb`) : bis November ändert
sich nichts ; ein eigenes Stammdaten-Feld verschiebt den Stichtag, « aus » schaltet ab ; `sd.lnAbgleichAb` « aus »
und die alte Rechnung (`sdOhneAbgleich`) kennen sie nicht.

| # | Konstante | Feld (Stichtag) | Regel ab 01.12.2026 |
|---|---|---|---|
| ① | `AZK_STANDARD_VORTRAGEN` | `azkVortragenAb` | Vorschlag « vortragen » : der Aufbau bleibt im Konto, keine 1008 von selbst ; « auszahlen » bleibt Monatsentscheid. Ein gesetztes `sd.azkImKontoAb` geht vor. (Geht dem Entscheid vom 05.11.2026 vor — nur nach des Inhabers Entscheid Q1 aktivieren.) |
| ② | `MINIJOB_REST_INS_AZK` | `minijobDeckelAb` | Geringfügig : Brutto (ohne VMA) höchstens `sd.minijobGrenze` (603 €) ; der Rest geht als Stunden ins AZK (erst weniger 1008, dann weniger Abbau, dann mehr Aufbau), bezahlbar. Spur `azk.minijob`. |
| ③ | `PAUSE_AUS_SCHICHTMODELL` | `pauseSchichtmodellAb` | Pause des Plans (« 21:00-07:45 P45 ») oder des Modells (06–18 / 18–06 : 0 ; 21:00–07:45 / 22:00–08:45 : 45 ; `sd.schichtPausen`) ; sonst die Pausenregel. ArbZG misst weiter die Netto-Minuten. |
| ④ | `NZ_MAX_6H` | `nachtDeckelAb` | NZ höchstens 6 h je Schicht ; Pause nur vom Teil nach Mitternacht, keine bei einer Schicht ohne Mitternacht (04:00–14:45 → 2 h). |
| ⑤ | `FZ_GANZE_SCHICHT` | `feiertagGanzeSchichtAb` | FZ auf die ganze Netto-Schicht, die AM Feiertag beginnt ; Vorabend 0. Fronleichnam : im Kalender ab dem Stichtag des Abgleichs (2027 : 27.05.) ; 2026 (04.06.) bleibt draußen — der Monat ist bezahlt. |
| ⑥ | `WERKSTUDENT_OHNE_ZULAGEN` | `werkstudentOhneZulagenAb` | Werkstudent ohne Zuschläge und VMA ; Vertragsart `werkstudent_80_mz` (Feld `mitZulagen`) gibt sie zurück. |
| ⑦ | `VMA_AUSSENDIENST_EUR` (25) | `vmaAussendienstAb` | 25 € je Tag mit Code 999, markiert als Außendienst (`e.aussendienst === true` oder `sd.aussendienst[maId]` = Liste « YYYY-MM-DD » / « immer ») ; statt der 8 €. Die Büro-Einträge (`state:buero`, eigene Büro-Paie) sind NICHT angebunden. |

Bänke : `src/modules/lohn/__tests__/ln-optimierung-0911.test.js` (P0–P7), Mutanten : `node scripts/ln-optimierung-mutanten.mjs`.

### 09.11.2026 (abends) · ENTSCHIEDEN — die Antworten des Inhabers (QCM + Korrektur zu ⑤/⑦)

| # | Antwort | Konstante / Feld | Wo der Lohn-Manager es einstellt |
|---|---|---|---|
| ① | A (vortragen) **und je Mitarbeiter einstellbar** | `AZK_STANDARD_VORTRAGEN = true`, `AZK_MODUS_JE_MA = true` ; `sd.azkModus[maId]` = « vortragen » / « auszahlen » | Lohn › AZK-Einstellungen › « AZK-Aufbau je Mitarbeiter » (`AzkModusJeMa.jsx`). Der Monatsentscheid geht vor. |
| ② | Minijob : unverändert (603 €, Rest ins AZK) | `MINIJOB_REST_INS_AZK = true` | — |
| ③ | **B** : die Pause der App bleibt | `PAUSE_AUS_SCHICHTMODELL = false` (Code bleibt) | — |
| ④ | **B** : NZ 23–06 ohne Deckel | `NZ_MAX_6H = false` (Code bleibt) | — |
| ⑤ | FZ ganze Schicht : unverändert ; **Feiertage einstellbar** (kein Fronleichnam „fest“) | `FZ_GANZE_SCHICHT = true` ; `FEIERTAG_LISTE_EINSTELLBAR = true` (`src/lib/feiertagListe.js`) ; Liste `sd.zuschlaege.feiertage`, Namen `sd.feiertagNamen` | Lohn › Konditionen › « Feiertage (Grundlage des FZ) » (`FeiertageListe.jsx`) : je Jahr hinzufügen / entfernen, mit Datum und Name ; Startliste = Kalender der App (Hessen) ; die erste Änderung schreibt das Jahr in die Liste ; « Zurück zum Kalender ». Keine SQL-Migration. |
| ⑥ | Werkstudent : unverändert | `WERKSTUDENT_OHNE_ZULAGEN = true` | Vertragsart `werkstudent_80_mz` |
| ⑦ | **8 €** (nicht 25), global einstellbar, **Knopf « Außendienst »** | `VMA_AUSSENDIENST_EUR = 8` ; `sd.vmaAussendienstEur` ; `AUSSENDIENST_MARKIERUNG = true` ; `sd.aussendienst[maId]` | Satz : Lohn › Konditionen (`VmaAussendienstFeld.jsx`). Knopf : Tageszeile des Nachweises (Baustelle : Code-999-Zeilen ; Büro : Büro-Zeilen), ab 01.12.2026. **Büro-Einträge (`state:buero`) angebunden** : `bueroLohnMonat` legt `vmaAussendienst` NEBEN den Bürolohn (der Betrag bleibt), `bueroDatevZeilen` schreibt eine VMA-Zeile (`src/modules/lohn/bueroAussendienst.js`) ; der Büro-Nachweis zeigt die 8 € in der Zeile. |
| 8-h | Minimum nur Baustelle, nicht Büro | `MINDEST_NUR_BAUSTELLE = true` (logic.js, schon da) | — |
| ⑨ | Decompte des LM unter 8 h gewinnt, **mit Rappel und Pflicht-Grund** | `MINDEST_GRUND_PFLICHT = true` (`src/modules/lohn/mindestGrund.js`) ; Stichtag 09.11.2026 wie der Boden (`MINDEST_GRUND_AB` ; `sd.mindestGrundAb` verschiebt, der Abgleich « aus » nicht) | Zeiterfassung › Stunden abrechnen : Hinweis « Unter dem 8-h-Minimum — Grund angeben » + Feld « Grund (unter 8 h) » ; ohne Grund bleibt « Abrechnen » gesperrt, die Porte (`abrechnungSetzen` / `abrechnungNachtragen`) verweigert ebenso. Der Grund steht in der Abrechnung (`mindestGrund`) und im Verlauf. |

Bänke : `ln-optimierung-0911.test.js` (P0–P8, P10, P11) und `src/modules/zeitbefund/__tests__/ln-opt-mindest-grund-0911.test.js` (P9) ;
13 Mutanten (`node scripts/ln-optimierung-mutanten.mjs`) : ③ und ④ schalten ihre Konstante EIN, die übrigen AUS.
Bildschirm (Monde démo, 412 / 1440, hell / dunkel) : `docs/AUTOPILOT/VT2609/LAUF-4/LOHN-OPT/`.
