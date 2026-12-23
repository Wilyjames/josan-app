# Schalter `ressourcen:platz_1223` (A4-RESSOURCEN, 23.12.2026)

## Worum es geht
Ordre du Chef vom 23.12., 19:40: Erklärungen und Einstellungen stehen am Telefon vor dem, was man braucht.
In der Fahrzeugliste war im ersten Bild kein einziges Fahrzeug zu sehen; „Auto ↔ Mitarbeiter“ war 21 325 px lang.

## AN (nur bis 40rem Breite, am Computer bleibt alles wie bisher)
- Fuhrpark: Fahrzeugliste, „Auto ↔ Mitarbeiter“, Übergabe-Protokolle: ein Fahrzeug ist eine Zeile mit Kennzeichen, Person und dem Schwersten
  (TÜV abgelaufen, Werkstatt). Antippen öffnet die Karte mit allen Knöpfen.
- Fahrzeugbedarf: beginnt mit „nur offene“; ein Tipp auf das Kästchen zeigt alle.
- Kraftstoff: „Kosten diesen Monat“ und „Zusammen bearbeiten“ stehen zugeklappt unter den Anfragen, der Betrag ist auch zu lesbar.
- Material, offene Baustelle: jede Position ist ein kleines Blatt mit Feldnamen, nichts wird mehr seitlich geschoben.
- Kraftstoff-Anfragen: eine Anfrage ist eine Zeile; entschieden wird wie bisher in der offenen Karte.
- Material-Postfach, „Alle TÜV-Termine“, „Führerscheine“, „Verbrauch einstellen“: je eine Zeile, zugeklappt.
- Material, Woche: zugeklappt steht „6 Baustellen diese Woche · bei 2 fehlt Material“; darin eine Zeile je Baustelle.
- Fahrzeugpostfach: ein Fahrzeug ist eine Zeile, die sein Postfach direkt öffnet. ADAC, Ereignisse, Fahrten je Fahrzeug: je eine Zeile.
- Unterkunft: „Eingeplant, noch ohne Unterkunft“ eine Zeile je Baustelle mit allen Personen; je Entscheidung eine Zeile mit ihrem Stand;
  die automatische Prüfung steht unten.
- Fahrgemeinschaft: ein Vorschlag, eine entschiedene Fahrt ist eine Zeile; „Szenarien vergleichen“ steht zugeklappt unten.
  Es gibt nur eine Liste der Vorschläge: die Karte „echte Daten“ wird zur Zeile „n Vorschläge ab heute“ und führt hin; Stand und letzte Analyse stehen
  in jedem Vorschlag, Vorschläge anderer Tage als Zeile, die ihren Tag öffnet.
- „Direkt zu“ öffnet die zugeklappte Zeile, in der sein Ziel steht.
- Erklärungen: zugeklappt unter „So funktioniert es“, am Ende ihres Blocks.
- Nichts fällt weg. Menü und Leiste unten bleiben. Eine Suche, die auf ein Fahrzeug führt, öffnet seine Zeile.

## Rückweg / Retour: AUS (Standard)
„aus“ oder nicht gesetzt: die Schirme wie bisher, ohne ein zusätzliches Element.

## Technik
- `app_config.read_from["ressourcen:platz_1223"] = "an"`. Keine Migration, nichts wird geschrieben.
- `src/modules/gemeinsam/Platz1223.jsx`, `platz1223.js`, `platz1223.css`. Die Breite wird beim Öffnen gelesen: Drehen verliert keine Eingabe.

## Bank
`src/modules/gemeinsam/__tests__/a4-platz-1223.test.jsx`, `a4-platz-zwei-1223.test.jsx`, `src/modules/fahrgemeinschaft/__tests__/a4-eine-liste-1223.test.jsx`, `src/modules/material/__tests__/a4-woche-zeile-1223.test.jsx`, `direkt/__tests__/direktZu.test.js`.
