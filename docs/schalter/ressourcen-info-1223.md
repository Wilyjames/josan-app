# Schalter `ressourcen:info_1223` (A4-RESSOURCEN, 23.12.2026)

## Worum es geht
Ordre du Chef vom 23.12., 14:05 (INFO-STANDARD): Was der Zwilling über Fuhrpark, Kraftstoff, Material,
Unterkunft und Fahrgemeinschaft sagt, war zu arm. Dieselbe Ursache stand in mehreren Zeilen, die Folge und der Grund fehlten.

## AN
- Eine Ursache ist eine Zeile: Ein Auto ohne TÜV steht einmal da, mit allen Fahrtagen und Fahrern.
- Die Zeile sagt, was los ist, seit wann, was es kostet, und hat einen Knopf. „Alles dazu“ beantwortet die sieben Fragen:
  Was, Wen, Seit wann bis wann, Warum, Wenn nichts geschieht, Was tun, Woher.
- Reihenfolge: was zuerst gefahren, gebraucht oder geschlafen wird, steht oben. Bei leeren Betten das teuerste zuerst.
- Zahlen stehen mit ihrer Gesamtzahl („9 von 24 Fahrtagen“) und öffnen die Namen dahinter.
- Fahrzeugliste, TÜV & Wartung und Führerschein nennen dieselbe Zahl der Fahrtage, mit dem Grund: „davon 16 wegen des Fahrzeugs, 3 wegen des Fahrers“.
- Fahrzeugliste: jede Karte sagt den km-Stand, den Tank und die Mängel aus dem letzten Übergabe-Protokoll, oder dass es
  noch keines gibt.
- Unterkunft, „Eingeplant, noch ohne Unterkunft“: eine Person ist eine Zeile, nicht eine je Woche; die erste Nacht zuerst.
- Dort steht auch, warum die Person in der Liste ist (weit weg und kein Bett, oder welche Adresse fehlt), je Baustelle einmal, wenn der Grund für alle gilt.
- Fahrgemeinschaft: der Grund aus dem Reiter „Probleme“ steht in der Zeile.
- Material: die Baustelle und der Tag, an dem das Material fehlt.
- Kraftstoff: fehlende Tankbelege mit Summe und ältestem Tag; Anfragen ohne berechneten Weg mit Grund. „Neu von
  Mitarbeitern“ beginnt zugeklappt, wenn dort nur Anfragen stehen, die der Reiter darunter schon zeigt.
- Unterkunft: der Preis leerer Nächte, geschätzt aus Monatsmiete, Plätzen und 30 Nächten. Ohne Miete kein Betrag.
- Material, „Woche“: was dem Plan fehlt, steht einmal, in der Materialprüfung vor dem Einsatz, mit Baustelle und nächstem Tag. Die Karte darüber
  wiederholt es nicht und sagt, wo es steht.

## Rückweg / Retour: AUS (Standard)
„aus“ oder nicht gesetzt: die Karten wie bisher.

## Technik
- `app_config.read_from["ressourcen:info_1223"] = "an"`; fehlt oder anderer Wert: AUS. Keine Migration, nichts wird geschrieben.
- `src/modules/zwillingRegler/verhalten/ressourcenInfo1223.js`; die Regeln der Module bleiben, nur ihre Worte ändern sich.
- Wirkt nur mit `zwilling:modul_verhalten_1213`.

## Bank
`src/modules/zwillingRegler/__tests__/a4-info-1223.test.jsx`, `src/modules/fuhrpark/__tests__/a4-letzte-uebergabe-1223.test.js`,
`src/modules/unterkunft/__tests__/a4-anfragen-je-person-1223.test.js`.

**Ort (Chef, 23.12, 23:05 : « ganz unten »)** : Die Karte liegt ganz unten auf der Seite, nach allem anderen, zu auf einer Zeile; ein Klick öffnet sie. Die Zwilling-Karten, die Fahrzeugkarten, „Eingeplant, noch ohne Unterkunft“ und „Neu von Mitarbeitern“ bleiben wie ohne den Schalter; ihre ausführliche Fassung liegt unten. Die übrige Seite ist die von heute (`src/modules/gemeinsam/GanzUnten.jsx`). Das ersetzt, was oben zum Ort steht.

**Kraftstoff, rote Zeile (Chef, 24.12.)** : „2 Tankbelege FEHLEN“ nennt wieder die Personen, mit und ohne diesen Schalter. Der Schalter nimmt dort nichts mehr weg.
