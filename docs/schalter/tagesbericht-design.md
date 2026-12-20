# tagesbericht:design

**Schlüssel:** `app_config.read_from["tagesbericht:design"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `read_from["tagesbericht:modul"] = "an"` (`docs/schalter/tagesbericht-modul.md`): fehlt einer der beiden, ist alles AUS.
**Leser (nur Client):** `src/modules/tagesbericht/schalter.js` (`tagesberichtDesignAn()` = `tagesberichtAn()` und `schalterAn("tagesbericht:design")`, unter try/catch → sonst falsch). Gelesen von `components/TagesberichteTeam.jsx` (`nachDesign`), `components/MeinTagesbericht.jsx` (`designEigen`, `designLesen`) und `components/TeamCockpit.jsx` (`matrixVon`).
**Server:** keiner. Keine Migration, keine RPC, kein Recht, keine Ansicht, kein Menüeintrag.
**Eintrag in `ETAT-CIBLE.json`:** keiner (nur Client) — Vermerk in `docs/schalter/ETAT-CIBLE.md`.

## Stand bei der Lieferung

- Im Repository: der Schlüssel steht in keiner Migration und in keinem Seed → **AUS**.
- **Einschaltwert `"an"`** — nach der Durchsicht k97p und dem Bildschirm-Banc (390 / 360 / 1500 px, hell und dunkel).

## Warum

Design-Entscheidungen TB.2 (Bus `travail/TB.2/design/DECISIONS.md`), nach der Produktion der Stufen 1 und 2 (Ordnung der Eigentümerin: erst die Produktion, dann das Design). Ein eigener Schalter, damit das Design ohne Deploy ein- und ausgeschaltet werden kann.

## AUS (Schlüssel fehlt, `"aus"` oder ein anderer Wert)

- „Tagesberichte · Team“ wie gestern: dieselben Reiter in derselben Reihenfolge, „Vorschläge“ heißt weiter „Vorschläge“, die Bande bekommt dieselben Bereiche (Banc `design-reiter.test.jsx` ①).

## AN (`"an"`, und `tagesbericht:modul` = `"an"`)

- **Entscheidung 4 — Reihenfolge der Reiter** (Reiter und Pastillen der Bande): Cockpit · Kalender · Lesen · Vertretung · Aufträge · Abläufe · Ziele · Stand · Lernen · Stamm. Nur die eingeschalteten Reiter erscheinen (jede Stufe behält ihren eigenen Schlüssel); der Stamm steht zuletzt.
- **Entscheidung 4/9 — „Lernen“:** der Reiter von G3 heißt „Lernen“ statt „Vorschläge“ (kein Doppelsinn mit dem „Vorschlag aus dem Cockpit“). Die Kennung `vorschlaege` bleibt (Sprungziele, Banc).
- Die Liste bleibt von Render zu Render dasselbe Objekt (die Bande malt nicht umsonst neu).

- **Entscheidungen 1, 2, 3 — der Tag am PC (Lot 2):** „Mein Tagesbericht“, Ansicht „Tag“, nur die eigene Erfassung (nie beim Lesen eines anderen Berichts, nie in Monat/KW/Jahr): links die ARBEIT (das Panel des Tages), rechts der KONTEXT (360 px, ab 1024 px) — oben der Hinweis und die Ablauf-Schritte, dann die Übergabe-Notiz; unten Meine Ziele und Mein Zielgespräch. Unter 1024 px eine Spalte in der Reihenfolge von Entscheidung 3. Der Leitsatz steht UNTEN, zentriert (Entscheidung 2). Banc `design-tag-zwei.test.jsx`.

- **Lot 3:** im Kontext rechts zusätzlich „Meine Vertretung“ und die Aufträge des Tages (Reihenfolge: Hinweis, Ablauf-Schritte, Meine Vertretung, Übergabe-Notiz, Aufträge). Team: `div.tb-modul[data-design]`; MonatsMatrix rechtsbündige Zahlen (tabular-nums), Spalte Person linksbündig und auf 14rem begrenzt.

- **R1 des k97p M3 (2cos) — ein Gerüst für alle Ansichten:** bei der eigenen Erfassung haben Tag, KW, Monat und Jahr DASSELBE Gerüst (Kopf, Reiter, Navigation, `.tb-zwei` mit oben · Arbeit · unten, Leitsatz unten). Nur `data-tag="ja"` (Ansicht Tag) schaltet ab 1024 px die zwei Spalten ein; sonst eine Spalte (Hinweis und Übergabe, die Ansicht, Ziele). Der Wechsel der Ansicht hängt die Reiter und die Übergabe-Notiz nicht mehr ab: der Fokus der Pfeiltasten und eine angefangene Notiz bleiben. Die Spalte unten heißt „Ziele und Zielgespräch“, die oben „Kontext des Tages“ (NIT3 des k97p M3 Lot 3). MonatsMatrix: auch die Zahlen der Personen (`button.tb-matrix-zelle`) rechtsbündig, nur unter `.tb-modul[data-design]` (R2 des k97p M3 Lot 3, Banc ⑥). Banc `design-tag-zwei.test.jsx` ③ ⑤.

- **Cockpit Team — die Monate des Jahres (Rückmeldung der Eigentümerin, m37e):** Zeitraum „Monat“ (ein ganzer Monat, nicht Januar): die Matrizen „Erfasste Tage / Arbeitsstunden je Monat“ zeigen eine Spalte je Monat vom ersten Monat mit erfassten Tagen im Team (frühestens Januar) bis zum gewählten Monat, wie die Excel-Mappe. Gelesen wird dafür ab dem 1. Januar (`useTeam`, nur Lesen). Kacheln, Karten und Status-Spiegel bleiben beim gewählten Monat; Personen ohne Funktion und ohne Tag im Monat erscheinen nicht. Gerechnet wird nur mit diesen Personen (R3 des k97p M3, Lot 5): TEAM GESAMT ist in jeder Spalte die Summe der angezeigten Zeilen, auch für die früheren Monate; die Liste „offene Tage“ zählt nur die Tage der eigenen Funktionen, wie die Kachel (NIT-A). KW und Jahr: wie gestern. Banc `design-cockpit-jahr.test.jsx` (④ ⑤ ⑥).

- **Entscheidungen 9 und 10 — Wortschatz und keine Leistungsfarbe je Person (Konzept-Rest B):** „Als Aufgabe übernehmen“ statt „Als Thema übernehmen“ (Lernen) und „{x} von {n} Aufgaben“ statt „{x} von {n} Themen“ (Leiste der Schnellerfassung). In der Matrix „Erfasste Tage je Monat“ tragen die Felder einer PERSON (die Quote des Monats) keine Goldwärme mehr (neutraler Knopf); TEAM GESAMT und „Arbeitsstunden je Monat“ bleiben wie gestern. AUS: die Texte und die Wärme von gestern. Banc `design-wortschatz-quote.test.jsx`.
- **Cockpit Team — Kachel „Ungedeckte Funktionen“ (D1, Audit TB.2 Nr. 1, 26.11.2026):** nur wenn ZUSÄTZLICH `tagesbericht:vertretung` und der eigene Schlüssel `tagesbericht:ungedeckt` an sind (`tagesberichtUngedecktKachelAn()` in `schalter.js`; Fiche `tagesbericht-ungedeckt.md`, R1 des k97p). Unter dem Cockpit: die Zahl der Funktionen, die heute und diese Woche (Arbeitstage der KW ab heute) **ungedeckt** sind (Inhaber abwesend, niemand vertritt; ein Konflikt „zwei Inhaber“ zählt nicht), **je Funktion, nie je Person** (kein Name, keine Profil-Kennung), und der Knopf „Zum Vertretungsplan“ (Reiter Vertretung). Daten: dieselbe Lesung wie der Reiter Vertretung (`useVertretungsplan(planZeitraum(heute))`, gleicher Cache-Schlüssel), `ungedecktJeFunktion` (`vertretungQuelle.js`, rein). Einer der Schlüssel AUS: nicht montiert, keine Anfrage, Cockpit von gestern (Banc `signale-ansicht.test.jsx` ①/④).

## Rückweg

`read_from["tagesbericht:design"] = "aus"` (oder entfernen): sofort die Ansicht von gestern; nichts wird gespeichert.
