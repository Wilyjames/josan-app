# Business-Audit · Bereich 16 · Lohn Büro

K3-AUDIT-16 · 30.10.2026 · Basis `ext/train-r363` @ `ad11ace5f` (Prod) · nur lesend, keine echten Daten.

Betroffene Rollen: **Lohnbuchhaltung** (`lohn`), **Geschäftsführung** (`chefin`), **Administrator** (`master`) schreiben; **Einsatzleitung** und **Qualitätsmanagement** sehen nur den Büro-Teil (`NUR_SUIVI_ROLLEN`, `src/modules/lohn/rechte.js:91`).
Schirm: Lohn (automatisch) → Segment **Büro** (`LohnBereich.jsx:2753`) = `BueroPersonal` + `BueroTab` + `BueroKalender`.

## Kurzfassung

Der Arbeitsweg ist vollständig: Büro-Personal anlegen, Konditionen setzen (Fixgehalt oder Stundenlohn, Soll), Stunden Tag für Tag oder als Monatskalender „nach Vertrag“ erfassen, korrigieren (Grund ist Pflicht), in den Papierkorb legen und zurückholen, einzeln oder alle validieren, den Monat schließen und mit Grund wieder öffnen, DATEV (Büro) exportieren. Es gibt keine Knöpfe ohne Wirkung und keine Sackgassen. Jeder Schreibweg hat einen Rückweg. Die Rechte prüfen Schirm, Repository (`torWache("buero")`) und Server (`app_state`-Rechte, Migration `20261016090000`) gleich.

Die Lücken liegen bei der **Plausibilität vor dem Geld**. Eine Stundenzahl hat keine Obergrenze. Derselbe Tag kann doppelt erfasst werden. „Alle validieren“ macht das mit einem Klick zahlbar. Ein Mitarbeiter mit validierten Stunden, aber ohne Grundlohn, fällt **ohne Warnung** aus dem DATEV-Büro-Export. Dazu kommen Reibung im Alltag (der Monat springt bei jedem Tab-Wechsel auf den laufenden Monat zurück) und Egress, weil die ganze Büro-Historie bei jedem Öffnen doppelt gelesen wird.

## Urteil

**Ja, mit Einschränkungen.** Die tägliche Arbeit ist in Prod vollständig erledigbar und schnell genug (kalter Boot unter 4 s). Drei hohe Befunde betreffen die Richtigkeit des ausgezahlten Betrags. Sie sollten vor dem nächsten Büro-Monatsabschluss behoben werden.

## Geschwindigkeit

Gemessen mit `scripts/k4/boot-messung.mjs` **nur lokal** (Bank-Welt, erfundene Daten, RTT 150 ms, 1,5 MB/s, 390 px = CPU ×4), 1 Vorlauf + 3 gezählte Läufe, kalt (neuer Kontext, kein Cache, kein Service Worker). Ziel des Boots ist der Startschirm (Lage), nicht das Büro-Segment.

| Rolle | Gerät | kalt Boot (Median, min–max) | warm Boot | Login→ ms | JS KB gz | SB-Req | SB KB | Wellen | erste Interaktion Büro-Segment |
|---|---|---|---|---|---|---|---|---|---|
| lohn | Desktop | **3765 ms** (3585–3826) | ≈ 2,0–2,5 s *(Schätzung)* | 1422 | 1967 | 22 | 76 | 6 | ≈ +1,5–3 s *(Schätzung)* |
| lohn | 390 px | **3818 ms** (3806–3969) | ≈ 2,5–3 s *(Schätzung)* | 2339 | 1964 | 21 | 76 | 5 | ≈ +2–4 s *(Schätzung)* |
| chefin | Desktop | **3899 ms** (3528–4126) | ≈ 2,0–2,5 s *(Schätzung)* | 1397 | 1964 | 20 | 76 | 5 | ≈ +1,5–3 s *(Schätzung)* |
| chefin | 390 px | **3841 ms** (3809–4045) | ≈ 2,5–3 s *(Schätzung)* | 2364 | 1964 | 20 | 76 | 6 | ≈ +2–4 s *(Schätzung)* |

Alle gemessenen Mediane liegen unter der Schwelle von 5000 ms (Bank grün, keine fremde Last). Die warmen Werte und die Zeit bis zur ersten Interaktion im Büro-Segment sind **geschätzt, nicht gemessen**:

- **Warm:** Das Bundle kommt aus dem Cache, die Supabase-Anfragen bleiben gleich, also fällt der JS-Transfer (~1,9 MB gz) weg.
- **Büro-Segment:** Lage → Lohn (automatisch) (Lazy-Chunk, Plan-Wochen für `berechneLohnMonat`) → Klick „Büro“ mit 8 parallelen KV-Lesungen (`state:buero` ×2, `buerokonfig`, `bueroabschluss`, `antraege`, `verwaltung` + Personalakte, Abschluss des Monats, Konten-Verzeichnis für `BueroPersonal`), also etwa 2 Wellen zu je ~150–250 ms plus Rechnen.
- **„Monat übernehmen“ (Kalender):** je Mitarbeiter ≈ 21 Tage × ~5 Rundreisen. Bei RTT 150–250 ms sind das **≈ 10–25 s** *(Schätzung, siehe M6)*.

## Datenfluss je Schirm (aus dem Code)

| Schirm / Geste | liest | schreibt | Egress-Bemerkung |
|---|---|---|---|
| Büro-Tab öffnen | KV `state:buero` (ganze Historie, **2×** parallel: `liste` + `papierkorb`), `state:buerokonfig`, `state:bueroabschluss`, `state:antraege` (alle MA), `state:verwaltung` + Personalakte (`verwaltungRepository.uebersicht`), Abschluss des Monats; Plan-Wochen über LohnBereich | — | wächst linear mit der Büro-Historie; Tabellenform `lohn_kv_eintraege` (Migration `20261031098000`) vorbereitet, Lesequelle aus |
| Büro-Tag erfassen | `bueroabschluss`, Lohn-Freigaben, `state:buero` | `state:buero` (ganzer Wert), Verlauf | jede Buchung schreibt die ganze Liste |
| Validieren / Korrigieren / Papierkorb / Wiederherstellen | `state:buero` | `state:buero` (ganzer Wert), Verlauf | wie oben |
| Alle validieren | `state:buero` | `state:buero`, Verlauf | ein Schreibvorgang |
| Monat schließen / öffnen | `bueroabschluss`, `state:buero`, Stammdaten + Lohnsätze, `antraege`, `verwaltung` | `state:bueroabschluss` (mit Foto), Verlauf, Glocke | — |
| Konditionen (Tab + Büro-Personal) | `state:buerokonfig` | `state:buerokonfig`; Stundenlohn → Lohnsätze | zwei Formulare, ein Speicher (K2) |
| DATEV (Büro) | Abschluss Baustelle (Vermerk) | Datei lokal, Verlauf `export_datev` | — |

## Befunde

| Nr | Schwere | Datei:Zeile | Beleg (ein Satz) | Vorschlag | Aufwand |
|---|---|---|---|---|---|
| H1 | **hoch** | `src/modules/lohn/buero.js:235` (auch `:425`), `components/BueroTab.jsx:916` | Eine Stundenzahl wird nur nach unten begrenzt (`Math.max(0, +stunden)`): 75 statt 7,5 h oder vertauschte von/bis (17:00–09:00 ergibt über Mitternacht ≈ 15 h netto) werden ohne Rückfrage gebucht, und „Alle Einträge des Monats validieren“ macht sie mit einem Klick zahlbar. | Über 10 h nachfragen (ArbZG § 3), über 12 h ablehnen; bei bis < von nachfragen „über Mitternacht?“; dieselbe Prüfung in `bearbeiten`. | S (2 h) |
| H2 | **hoch** | `src/modules/lohn/buero.js:299-312` | Gegen Doppelbuchung schützen nur dieselbe Anfrage-ID oder ein **identischer** Eintrag innerhalb von 60 s; ein zweiter Eintrag für denselben MA am selben Tag (andere Stunden, später, oder Tag-für-Tag nach Kalender-Übernahme) wird addiert, und eine Baustellen-Schicht am selben Tag wird nicht abgeglichen. | Vor dem Speichern „Für diesen Tag sind schon x h erfasst“ mit Bestätigung; Überlappung von/bis ablehnen; Hinweis, wenn am Tag eine Schicht im Plan steht. | M (½ Tag) |
| H3 | **hoch** | `src/modules/lohn/buero.js:1090`, `src/lib/lohn.js:1155-1158` | `grundlohnAm` gibt ohne Satz 0 zurück, `bueroDatevZeilen` überspringt jede Zeile mit Betrag ≤ 0: Ein Stundenlohn-MA mit validierten Stunden, aber ohne (datierten) Grundlohn, fehlt **still** im DATEV-Büro-Export, und der Steuerberater bekommt eine unvollständige Datei. | Prüfliste wie `datevPnrPrueflisteBuero`: Export verweigern oder warnen „x MA mit Stunden, aber ohne Stundenlohn“, mit Sprung zu den Konditionen. | S (2 h) |
| M1 | mittel | `components/BueroTab.jsx:61` (gleich `NachweisTab.jsx:39`, `KlaerungTab.jsx:85`), `LohnBereich.jsx:2770` | Jedes Segment hat seinen eigenen `useState(monthKey(new Date()))` und wird beim Wechsel neu montiert: Wer Anfang November den Oktober abrechnet, muss den Monat bei jedem Tab-Wechsel neu wählen. | `monat` in `LohnBereich` heben und über `gemein` reichen. | S |
| M2 | mittel | `components/BueroTab.jsx:516-527` | „DATEV (Büro)“ ist auch bei **offenem** Büro-Monat aktiv, und der Vermerk in der Datei stammt aus dem **Baustellen**-Abschluss (`abschlussRepository.fuerMonat`), nicht aus `state:bueroabschluss`: Eine Datei kann „geschlossen“ tragen, obwohl der Büro-Monat offen ist. | Vermerk aus `bAbschluss` bilden oder vor dem Export bei offenem Büro-Monat fragen. | S |
| M3 | mittel | `src/modules/lohn/buero.js:948`, `:1237` | Beim Fixgehalt wird nur nach Eintritt/Austritt anteilig gerechnet; unbezahlte Abwesenheit (z. B. unbezahlter Urlaub, Krankheit nach Ende der Entgeltfortzahlung) mindert es nie, und der Schirm sagt nichts dazu. Im Stundenlohn ist Krank „IMMER bezahlt“ (`:1240`); eine 6-Wochen-Grenze habe ich nicht gefunden. | Inhaber-Entscheidung einholen; bis dahin mindestens ein Hinweis in der Ventilation, wenn im Fix-Monat ein unbezahlter Antrag liegt. | M |
| M4 | mittel | `src/modules/lohn/buero.js:467-497`, `:523-538` | `pruefen` und `monatPruefen` prüfen nicht, ob der Validierende auch der Erfasser ist: Die Validierung, die laut Kopf „allein zählt“, ist bei einer einzigen Lohnkraft keine Kontrolle. | Mindestens „selbst erfasst“ in der Spalte „Validiert“ zeigen; wahlweise Vier-Augen-Schalter (Inhaber). | S |
| M5 | mittel | `components/BueroTab.jsx:305-311`, `:360`; `buero.js:199-213`; `verwaltung/repository.js:531` | Beim Öffnen lesen `liste()` und `papierkorb()` beide `_roh.alle()`, also die **ganze** Büro-Historie zweimal parallel; dazu `state:antraege` aller MA und die Verwaltungs-Übersicht **mit Personalakte**, nur um die Schulungen zu bekommen. | Eine Lesung `alle()` und beide Listen daraus ableiten; nur die Schulungen lesen; später `kvs:buero` monatsweise aus der Tabelle (Migration `20261031098000`). | S–M |
| M6 | mittel | `components/BueroKalender.jsx:247-253` | „Monat übernehmen“ ruft `eintragen` seriell je Tag auf: jedes Mal Abschluss lesen, Freigaben lesen, die ganze Liste lesen und schreiben, ein Verlauf-Eintrag und eine Invalidierung, also ≈ 21 × 5 Rundreisen je MA *(Schätzung 10–25 s)*. | `eintragenViele`: eine Prüfung, ein `sSet`, ein Verlauf-Sammeleintrag. | M |
| K1 | klein | `components/BueroTab.jsx:556`, `:957`; `components/BueroPersonal.jsx:185`, `:214`, `:233` | Im Schirm stehen interne Projektwörter und Französisch: „Cahier §6 + Bloc 15: …“, „Ventilation“, „Fiche“ / „Büro-Fiches“. | „Hinweis: …“, „Aufteilung Baustelle/Büro“, „Stammblatt“. | XS |
| K2 | klein | `components/BueroTab.jsx:559-600`; `src/modules/lohn/bueroPersonal.js:212-224` | Dieselben Büro-Konditionen lassen sich in zwei Formularen auf einem Schirm setzen (Karte „Büro-Konditionen“ und „Büro-Personal“); die Karte bietet den Modus „Stundenlohn“ ohne Feld für den Satz. | Ein Ort (Büro-Personal), die Karte nur noch anzeigen und dorthin springen lassen. | S |
| K3 | klein | `components/BueroTab.jsx:1008`, `:1023` | In der Ventilation fehlt bei „Baustelle (€)“ und „Büro (€)“ das `data-lbl`: Auf 390 px (Kartenansicht) stehen Beträge ohne Beschriftung. | `data-lbl={tt("Baustelle (€)")}` bzw. `tt("Büro (€)")` ergänzen. | XS |
| K4 | klein | `components/LohnBereich.jsx:2611`, `:2753` | Die Lohnbuchhaltung landet in „Lohn-Monat“; „Büro“ ist der vierte Knopf und wird nicht gemerkt, also jedes Mal Lage → Lohn → Büro. | Letztes Segment je Gerät merken (localStorage, mit try/catch). | XS |
| K5 | klein *(plausibel, nicht gemessen)* | `src/modules/lohn/buero.js:173-177`, `:219-226` | `wennOffen` und `freigabeSperre` lesen über `sGet`, das bei einer gescheiterten Lesung den Ersatzwert gibt; offline oder mit abgelaufener Sitzung könnte eine Buchung die Sperre eines geschlossenen Monats übergehen und später nachgespielt werden. | Banc „offline buchen in geschlossenem Monat“; bei unsicherer Lesung die Buchung ablehnen statt sie in die Warteschlange zu stellen. | S |

**Zählung:** blockierend 0 / hoch 3 / mittel 6 / klein 5.

## Geprüft, ohne Befund

- **Rechte:** `darfBuchen`, `darfSchliessen` und `darfExportieren` lesen die Matrix (`buero`, `abschluss`, `lohn_export`); der Server führt `state:buero*` unter dem Bereich `buero` (master, chefin, lohn). Einsatzleitung und QM sehen keine Euro je Person (`siehtLohnJePerson`).
- **Rückwege:** Korrektur mit Pflichtgrund, Papierkorb mit Wiederherstellen, Validierung zurücknehmen, Monat mit Grund wieder öffnen, Kondition mit Grund entfernen.
- **Abschluss:** Schließen nur ohne offene Einträge, mit Tippwort „SCHLIESSEN“; das Foto wird eingefroren; kein Schließen auf einer ungelesenen Liste (`buero.js:745-750`).
- **Fehlermeldungen:** Sie nennen das Recht und wer es hat (`rechte.js#rechtEntzogenText`). Leere Zustände sind im Kalender erklärt, Texte sind deutsch (außer K1).
- **DATEV-Personalnummer:** Fehlt sie, wird der Export verweigert, mit Liste (`datevPnrPrueflisteBuero`).
