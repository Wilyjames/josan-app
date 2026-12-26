# Période, type demandé, restriction : ce que les règles actuelles trouvent (FONCTIONS-1, 26.12.)

Mesuré sur `02d15177759`, avec les 200 phrases A de S2, jusqu'à la réponse que Wily donne. J'ai lu les 200 réponses **seul** : une deuxième lecture serait utile. Une demande sans droit, ou un article que la firme d'essai n'a pas, n'est pas comptée.

| | Jugées | Bonnes | Taux | Seuil de COORD |
|---|---|---|---|---|
| Période | 112 | 94 | **84 %** | 95 % |
| Type demandé (liste, nombre, somme…) | 189 | 165 | **87 %** | 95 % |
| Restriction | 62 | 27 | **44 %** | 95 % |

**Lire la période n'est pas le problème.** Le code la lit seul dans 107 phrases sur 116, et plusieurs des 9 autres sont rattrapées ensuite. C'est la réponse qui ne s'en sert pas. Même chose pour les restrictions : elles se perdent dans la réponse, souvent sans un mot. Un modèle ne réparerait pas cela.

**Type demandé** : la plupart des 24 erreurs viennent d'un thème mal choisi, pas du type.

**Pièges** : sur 84 phrases sans période, une seule en reçoit une (A81, « Morgen, sag mal »).

## Ordre conseillé

1. **Une garde pour toutes les réponses** : si la phrase contient une restriction ou une période que la réponse n'a pas appliquée, la réponse le dit (« Nur Urlaub: Das habe ich nicht herausgefiltert »). Plus aucune réponse fausse en silence.
2. Les seuils (« über », « unter », « mehr als »), le plus gros groupe.
3. « ohne » et « nur », puis les questions qui ouvrent une carte (A39, A54, A95).
4. Les réponses qui ignorent la période.

## Restrictions ratées (35)

### « über », « unter », « mehr als » avec une quantité : le seuil n'est pas appliqué (11)

- A2 · material · « Welche Artikel sind unter 5 Stück? » → Heute im ganzen Lager: 1 Artikel liegt unter dem Mindestbestand.
- A26 · projektmanager · « Welche Projekte sind über 90 Prozent verbraucht? » → Keines von 3 Projekten liegt über dem Soll.
- A36 · chefin · « Wer hat im November mehr als 200 Stunden gemacht? » → November 2026 0 Stunden, Dezember 2026 bis gestern 225 Stunden. Das sind 225 Stunden mehr.
- A84 · fuhrpark · « Welche Autos brauchen unter 7 Liter? » → Donnerstag, 17.12.2026: Bei jeder Baustelle passen alle in ein Auto.
- A125 · lohn · « Wer hat im November über 170 Stunden? » → Für wen? Nenn bitte den Namen dazu.
- A137 · unterkunft · « Welche Häuser haben mehr als drei Betten frei? » → Mittwoch, 16.12.2026: 3 Betten sind frei, in 1 Haus.
- A142 · chefin · « Welche Baustellen liegen unter 10 Prozent Marge? » → 1 Baustelle macht Minus: Testdorf BÜ mit 1.000,00 €. Bei 2 von 3 ist die Marge bekannt.
- A164 · chefin · « wer hod letzte woch über 48 stund gmacht » → Für wen? Nenn bitte den Namen dazu.
- A169 · qm · « Welche Abweichungen sind länger als 30 Tage offen? » → KW 51 (14.12.2026 bis 20.12.2026): Keine neue Abweichung ist erfasst.
- A174 · chefin · « Welche Projekte haben weniger als 100 Stunden übrig? » → Kein Projekt liegt über den Soll-Stunden.
- A175 · lohn · « Welche Vorschüsse sind über 300 Euro? » → 1 Vorschuss ist noch abzuziehen, zusammen 777,00 €.

### « nur » + un groupe ou un type (6)

- A11 · verwaltung · « anträge offen aber bloß urlaub » → 2 Anträge warten auf eine Entscheidung.
- A95 · lnb · « Fehlende Nachweise letzte Woche, nur Musterstadt » → Leistungsnachweise anmahnen
- A154 · lohn · « Zuschläge im Oktober nur für Nachtarbeit » → November 2026: 100,00 € Zuschläge für 1 Person.
- A177 · qm · « Offene Abweichungen, nur schwere » → 3 Abweichungen sind offen, 1 davon mit hoher Schwere.
- A179 · verwaltung · « Welche Nachweise laufen im Januar ab, nur Führerscheine » → Januar 2027: Kein Nachweis läuft ab. Schon vorher: 2. Schon abgelaufen: 1.
- A189 · lohn · « nur die teilzeitleute, wer hat zu viele stunden » → KW 51 (14.12.2026 bis 20.12.2026): Niemand ist zu viel eingeplant. Am meisten hat Enno Sandmark, 37,5 h.

### « ohne », « außer », « bis auf » : l'exception est ignorée, prise pour le sujet, ou la phrase n'est pas comprise (8)

- A13 · einsatzleiter · « wer is morgn frei aber ned da linus » → ⇢plan-f8 Ist Linus Tannreich am 17.12.2026 abwesend ‖ Wo arbeitet Linus Tannreich am 17.12.2026?
- A24 · unterkunft · « Mieten im Dezember ohne Pension Probe » → KW 51 (14.12.2026 bis 20.12.2026): Bei 7 Personen ist noch nicht klar, ob sie ein Bett brauchen: Es fehlt Baustellen-Adr
- A39 · fuhrpark · « Alle Schäden dieses Jahr ohne den Kastenwagen 1 » → Schaden eintragen
- A40 · projektmanager · « Stunden im November ohne Projekt Übung Zwei » → Projekt Übung Zwei, November 2026: Es ist keine Schicht im Plan.
- A54 · qm · « Abweichungen im November ohne Übungstal » → Was fehlt oder ist nicht in Ordnung?
- A153 · chefin · « alle Autos außer den Bussen » → 4 Fahrzeuge im Fuhrpark (2 verfügbar, 1 unterwegs, 1 Werkstatt).
- A196 · einsatzleiter · « Zeig alle Baustellen von heute bis auf Musterstadt » → Das habe ich nicht sicher verstanden. Nenn mir bitte den Tag oder die Woche.
- A198 · teamleiter · « Wer ist heute dabei außer Alba? » → Mit wem? Nenne den Namen der Person.

### « ab », « bis » avec une heure (4)

- A28 · einsatzleiter · « Wer arbeitet am Freitag bis 22 Uhr? » → Freitag, 18.12.2026: 5 Personen.
- A82 · fuhrpark · « autos am freitag frei ab 16 uhr » → Freitag, 18.12.2026: XX-UE 106 (Kleinwagen 7) ist frei, die anderen 3 nicht.
- A162 · einsatzleiter · « Wer kann am Montag ab 6 Uhr, ohne Alba? » → Montag, 21.12.2026: Keine Fahrt startet ab 06:00 Uhr. Für Alba Testmann habe ich hier nichts gefunden, was abzuziehen wä
- A182 · einsatzleiter · « Welche Schichten beginnen heute ab 14 Uhr? » → Mittwoch, 16.12.2026: Beginn um 06:00 Uhr, Musterstadt Gbf.

### « schon mal » : l'histoire n'est pas regardée (4)

- A22 · verwaltung · « Hatte Dario schon mal Elternzeit? » → Dario Beispiel: Keine Aufgabe von dir ist überfällig.
- A71 · material · « Hatte Linus schon mal einen Wagenheber? » → Linus Tannreich: Keine Aufgabe von dir ist überfällig.
- A93 · lnb · « Welche LN wurden schon mal abgelehnt? » → Im geladenen Plan: 1 Leistungsnachweis ist abgelehnt und noch nicht ersetzt.
- A166 · chefin · « Welcher Kunde hat schon mal zu spät gezahlt? » → 2 Rechnungen sind noch nicht bezahlt, 1 davon überfällig.

### « noch nicht », « noch keinen » : l'inverse n'est pas calculé (2)

- A9 · fuhrpark · « Welche Fahrzeuge hatten noch keinen Schaden? » → 1 Panne und 1 Fahrzeug-Anfrage sind offen.
- A117 · verwaltung · « Wer war dieses Jahr noch nicht krank? » → Mittwoch, 16.12.2026: Niemand ist krank gemeldet.

## Périodes ratées (18)

- A24 · unterkunft · « Mieten im Dezember ohne Pension Probe » → KW 51 (14.12.2026 bis 20.12.2026): Bei 7 Personen ist noch nicht klar, ob sie ein Bett brauchen: Es fehlt Baustellen-Adr · voulu 2026-12-01 à 2026-12-31
- A29 · fuhrpark · « Welche Pannen gab es letzte Woche? » → 1 Panne und 1 Fahrzeug-Anfrage sind offen. · voulu 2026-12-07 à 2026-12-13
- A39 · fuhrpark · « Alle Schäden dieses Jahr ohne den Kastenwagen 1 » → Schaden eintragen · voulu 2026-01-01 à 2026-12-31
- A51 · statistiker · « Umsatz im ersten Halbjahr » → Umsatz nur für diesen Zeitraum: nicht berechnet. Alle Baustellen, 2026 zusammen: 18.000,00 € Umsatz. · voulu 2026-01-01 à 2026-06-30
- A54 · qm · « Abweichungen im November ohne Übungstal » → Was fehlt oder ist nicht in Ordnung? · voulu 2026-11-01 à 2026-11-30
- A55 · chefin · « Welche Rechnungen werden bis Freitag fällig? » → 2 Rechnungen sind noch nicht bezahlt, 1 davon überfällig. · voulu 2026-12-16 à 2026-12-18
- A67 · qm · « Wie viele Audits sind im Januar? » → Im Register steht keine Abweichung aus einem Audit. · voulu 2027-01-01 à 2027-01-31
- A70 · lohn · « spesen vom oktober zusammen » → November 2026: keine Verpflegung. · voulu 2026-10-01 à 2026-10-31
- A80 · statistiker · « Wie viele Schichten hatten wir 2025? » → KW 51 (14.12.2026 bis 20.12.2026): 33 Schichten von 8 Personen. · voulu 2025-01-01 à 2025-12-31
- A95 · lnb · « Fehlende Nachweise letzte Woche, nur Musterstadt » → Leistungsnachweise anmahnen · voulu 2026-12-07 à 2026-12-13
- A100 · chefin · « Gab es am 8. Dezember einen Unfall? » → Dezember 2026 bis heute: Kein Fahrzeugunfall. · voulu 2026-12-08 à 2026-12-08
- A117 · verwaltung · « Wer war dieses Jahr noch nicht krank? » → Mittwoch, 16.12.2026: Niemand ist krank gemeldet. · voulu 2026-01-01 à 2026-12-31
- A126 · projektmanager · « Welche Nachträge kamen diesen Monat? » → 2 Nachträge sind fällig, 3 sind insgesamt offen. · voulu 2026-12-01 à 2026-12-31
- A154 · lohn · « Zuschläge im Oktober nur für Nachtarbeit » → November 2026: 100,00 € Zuschläge für 1 Person. · voulu 2026-10-01 à 2026-10-31
- A193 · lohn · « Welche Vorschüsse wurden diesen Monat ausgezahlt? » → 1 Vorschuss ist noch abzuziehen, zusammen 777,00 €. · voulu 2026-12-01 à 2026-12-31
- A196 · einsatzleiter · « Zeig alle Baustellen von heute bis auf Musterstadt » → Das habe ich nicht sicher verstanden. Nenn mir bitte den Tag oder die Woche. · voulu 2026-12-16 à 2026-12-16
- A198 · teamleiter · « Wer ist heute dabei außer Alba? » → Mit wem? Nenne den Namen der Person. · voulu 2026-12-16 à 2026-12-16
- A200 · material · « bestellungen vom dezember zeigen » → Es ist keine offene Bestellung eingetragen. · voulu 2026-12-01 à 2026-12-31

## Type raté (24)

- A1 · einsatzleiter · « Wer ist für Testdorf über alles verantwortlich? » → 1 Maßnahme ist offen auf Testdorf BÜ, verteilt auf 1 Person. · voulu : einzel
- A13 · einsatzleiter · « wer is morgn frei aber ned da linus » → ⇢plan-f8 Ist Linus Tannreich am 17.12.2026 abwesend ‖ Wo arbeitet Linus Tannreich am 17.12.2026? · voulu : liste
- A14 · lnb · « Hat Testdorf eine A-Nummer? » → Im geladenen Plan: Jeder Tag, der einen Leistungsnachweis braucht, hat eine A-Nummer. · voulu : ja-nein
- A16 · unterkunft · « Über wen läuft die Wohnung Modell? » → Wohnung Modell: heute 0 von 6 Betten belegt, 6 frei. · voulu : einzel
- A22 · verwaltung · « Hatte Dario schon mal Elternzeit? » → Dario Beispiel: Keine Aufgabe von dir ist überfällig. · voulu : ja-nein
- A24 · unterkunft · « Mieten im Dezember ohne Pension Probe » → KW 51 (14.12.2026 bis 20.12.2026): Bei 7 Personen ist noch nicht klar, ob sie ein Bett brauchen: Es fehlt Baustellen-Adr · voulu : summe
- A36 · chefin · « Wer hat im November mehr als 200 Stunden gemacht? » → November 2026 0 Stunden, Dezember 2026 bis gestern 225 Stunden. Das sind 225 Stunden mehr. · voulu : liste
- A39 · fuhrpark · « Alle Schäden dieses Jahr ohne den Kastenwagen 1 » → Schaden eintragen · voulu : liste
- A54 · qm · « Abweichungen im November ohne Übungstal » → Was fehlt oder ist nicht in Ordnung? · voulu : liste
- A61 · material · « Von welchem Artikel haben wir am meisten? » → Alle 3 Baustellen haben gleich viele Artikel, je 1. · voulu : hoechste
- A67 · qm · « Wie viele Audits sind im Januar? » → Im Register steht keine Abweichung aus einem Audit. · voulu : anzahl
- A69 · chefin · « Wie viele Leute sind morgen auf Baustelle? » → Donnerstag, 17.12.2026: Die meisten Leute haben Beispielhausen Bf und Modellingen Hbf und Übungstal Tunnel, je 2 Persone · voulu : anzahl
- A71 · material · « Hatte Linus schon mal einen Wagenheber? » → Linus Tannreich: Keine Aufgabe von dir ist überfällig. · voulu : ja-nein
- A72 · verwaltung · « Wie viele Leute sind 2025 gegangen? » → 2025: Dafür gibt es noch keinen Wochenplan. · voulu : anzahl
- A84 · fuhrpark · « Welche Autos brauchen unter 7 Liter? » → Donnerstag, 17.12.2026: Bei jeder Baustelle passen alle in ein Auto. · voulu : liste
- A88 · verwaltung · « Hat Ida einen Vertrag? » → 11 Mitarbeiter sind aktiv, bei 11 fehlt die Vertragsart. · voulu : ja-nein
- A95 · lnb · « Fehlende Nachweise letzte Woche, nur Musterstadt » → Leistungsnachweise anmahnen · voulu : liste
- A119 · fuhrpark · « Wer fuhr den Kombi 3 am 10. Dezember? » → tageslage · voulu : einzel
- A125 · lohn · « Wer hat im November über 170 Stunden? » → Für wen? Nenn bitte den Namen dazu. · voulu : liste
- A144 · verwaltung · « Wer ist am längsten bei uns? » → 3 Personen hatten seit mindestens 07.12.2026 keine Schicht. · voulu : hoechste
- A162 · einsatzleiter · « Wer kann am Montag ab 6 Uhr, ohne Alba? » → Montag, 21.12.2026: Keine Fahrt startet ab 06:00 Uhr. Für Alba Testmann habe ich hier nichts gefunden, was abzuziehen wä · voulu : liste
- A164 · chefin · « wer hod letzte woch über 48 stund gmacht » → Für wen? Nenn bitte den Namen dazu. · voulu : liste
- A196 · einsatzleiter · « Zeig alle Baustellen von heute bis auf Musterstadt » → Das habe ich nicht sicher verstanden. Nenn mir bitte den Tag oder die Woche. · voulu : liste
- A198 · teamleiter · « Wer ist heute dabei außer Alba? » → Mit wem? Nenne den Namen der Person. · voulu : liste

## Mesure finale

B (100 phrases) n'a été lue par personne depuis S2 ; je n'en ai regardé que le nombre de périodes lues par le code (54 sur 56). S2 a écrit B et répare aussi ces fautes : pour la mesure finale, il faut 100 phrases d'une autre main.

Outil : `outils/FONCTIONS-1/zeit-zahl.test.js`, à poser dans `src/__tests__/zz-messung/` ; `MESS=<fichier.tsv> AUS=<sortie.json> npx vitest run src/__tests__/zz-messung`.
