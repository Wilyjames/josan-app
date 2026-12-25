# Profil × Geste · 25.12.2026 · JUMEAU-2

Question du Chef : « on n’enlève à personne les droits de son travail ». Train 52 (origin/c2/zug52-1225) contre train 53 (c4/zug53-stand-1407), avec les droits par défaut.

**Registre des boutons : 671 solutions au 52, 671 au 53. Disparues : 0. Profils retirés à une solution : 0. Ajoutées : 0.**

| Profil | Solutions permises, 52 → 53 | Vues à l’écran de la ville, 52 → 53 | Boutons affichés, 52 → 53 | Fenêtres ouvertes |
|---|---|---|---|---|
| chefin | 668 → 668 | 168 → 168 | 2032 → 2029 | 456 → 456 |
| master | 669 → 669 | 171 → 171 | 2107 → 2105 | 461 → 461 |
| teamleiter | 392 → 392 | 87 → 89 | 1674 → 1674 | 433 → 433 |
| einsatzleiter | 542 → 542 | 116 → 115 | 1774 → 1779 | 432 → 432 |
| unterkunft | 434 → 434 | 75 → 76 | 1512 → 1512 | 415 → 415 |
| fahrgemeinschaft | 380 → 380 | 76 → 77 | 1511 → 1511 | 417 → 417 |
| statistiker | 361 → 361 | 67 → 66 | 1514 → 1514 | 426 → 426 |
| projektmanager | 358 → 358 | 67 → 67 | 1507 → 1506 | 419 → 419 |
| lohn | 401 → 401 | 84 → 84 | 1566 → 1564 | 424 → 424 |
| kraftstoff | 373 → 373 | 76 → 72 | 1519 → 1449 | 414 → 405 |
| fuhrpark | 394 → 394 | 95 → 95 | 1553 → 1551 | 417 → 417 |
| verwaltung | 460 → 460 | 88 → 87 | 1558 → 1580 | 419 → 426 |
| material | 408 → 408 | 75 → 77 | 1522 → 1526 | 417 → 417 |
| lnb | 363 → 363 | 80 → 80 | 1613 → 1614 | 429 → 429 |
| qm | 352 → 352 | 67 → 67 | 1565 → 1566 | 430 → 430 |

Les petits écarts à l’écran ne viennent pas du train : la ville montrait d’abord tous les boutons, puis enlevait ceux qui ne peuvent pas aboutir. Le compte prend parfois le premier instant. Corrigé dans af31c31913b : on lit d’abord, 0,6 seconde au plus. Kraftstoff et Verwaltung ont été recomptés plus tard (l’onglet d’essai avait planté), d’où quelques fenêtres de différence.

## Le tableau : ● permis (53), ◉ permis et vu à l’écran

| Cause | Geste | GF | Adm | TL | EL | Unt | FG | Stat | PM | Lohn | Kraft | Fuhr | Verw | Mat | LN | QM |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ablauf | Schritt erledigt, weitergeben `ablauf-erledigen` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ◉ | ◉ | ● |
| ablauf | Jetzt erinnern `ablauf-vorgang-erinnern` | ◉ | ◉ | ◉ | ◉ | ● | ● | ● | ● | ● | ● | ◉ | ● | ● | ● | ● |
| ablauf | Ist erledigt `ablauf-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ◉ | ● |
| ablauf | Aufgabe an 0 Abteilungen `ablauf-aufgabe-dran` | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ● |
| ablauf | 0 Abteilungen jetzt erinnern `ablauf-erinnern` | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ |
| ablauf | Ist schon erledigt `ablauf-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| ablauf | Neue Frist geben `ablauf-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| ablauf | An eine andere Abteilung geben `ablauf-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| ablauf | Geht wieder weiter `ablauf-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| absage | Beste Lösung übernehmen `absage-beste-loesung` | ◉ | ◉ |  | ◉ |  |  |  |  |  |  |  |  |  |  |  |
| absage | Jetzt erinnern `absage-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| absage | Ist erledigt `absage-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| absage |  `absage-loesung-2` | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  |  |
| absage |  `absage-loesung-3` | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  |  |
| absage | Ist schon erledigt `absage-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| absage | Neue Frist geben `absage-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| absage | An eine andere Abteilung geben `absage-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| absage | Geht wieder weiter `absage-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| abweichung | Jetzt erinnern `abweichung-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| abweichung | Ist erledigt `abweichung-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| abweichung | Maßnahme festlegen `nk-massnahme` | ◉ | ◉ | ◉ | ◉ |  |  |  |  |  |  |  |  |  |  | ◉ |
| abweichung | Ist schon erledigt `abweichung-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| abweichung | Neue Frist geben `abweichung-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| abweichung | An eine andere Abteilung geben `abweichung-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| abweichung | Geht wieder weiter `abweichung-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| abweichung | Frist um 7 Tage verlängern `nk-frist` | ● | ● | ● | ● |  |  |  |  |  |  |  |  |  |  | ● |
| abweichung | Andere Maßnahme `nk-massnahme-eigene` | ◉ | ◉ | ◉ | ◉ |  |  |  |  |  |  |  |  |  |  | ◉ |
| abweichung | Abschließen `nk-schliessen` | ● | ● | ● |  |  |  |  |  |  |  |  |  |  |  |  |
| abweichung | Stellungnahme anfordern `nk-stellungnahme` | ◉ | ◉ | ◉ |  |  |  |  |  |  |  |  |  |  |  | ◉ |
| abwesend | Genehmigen `abwesend-genehmigen` | ● | ● | ● | ● | ● | ● |  |  | ● |  |  | ● |  |  |  |
| abwesend | Jetzt erinnern `abwesend-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| abwesend | Ist erledigt `abwesend-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| abwesend | Antrag genehmigen `abwesend-wahl-genehmigen` | ◉ | ◉ | ◉ | ◉ | ● | ● |  |  | ◉ |  |  | ◉ |  |  |  |
| abwesend | Ablehnen `abwesend-ablehnen` | ● | ● | ● | ● | ● | ● |  |  | ● |  |  | ● |  |  |  |
| abwesend | Anderes Datum vorschlagen `abwesend-andere-tage` | ● | ● | ● | ● | ● | ● |  |  | ● |  |  | ● |  |  |  |
| abwesend | Ersatz suchen lassen `abwesend-ersatz` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |  |
| abwesend | Nachfragen `abwesend-nachfragen` | ● | ● | ● | ● | ● | ● |  |  | ● |  |  | ● |  |  |  |
| abwesend | Ist schon erledigt `abwesend-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| abwesend | Neue Frist geben `abwesend-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| abwesend | An eine andere Abteilung geben `abwesend-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| abwesend | Geht wieder weiter `abwesend-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| abwesend | Antrag ablehnen `abwesend-wahl-ablehnen` | ◉ | ◉ | ◉ | ◉ | ● | ● |  |  | ◉ |  |  | ◉ |  |  |  |
| adresse | Adresse von undefined eintragen `adresse-eintragen` | ◉ | ◉ | ◉ | ◉ | ◉ |  |  |  |  |  |  | ◉ |  |  |  |
| adresse | 0 Adressen aus dem Plan übernehmen `adresse-plan` | ● | ● | ● | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| adresse | Jetzt erinnern `adresse-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| adresse | Ist erledigt `adresse-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| adresse | Eine von 0 Adressen eintragen `adresse-wahl` | ◉ | ◉ | ◉ | ◉ | ◉ |  |  |  |  |  |  | ◉ |  |  |  |
| adresse | Adresse der Baustelle eintragen `adresse-zeile` | ◉ | ◉ | ◉ | ◉ | ◉ |  |  |  |  |  |  | ◉ |  |  |  |
| adresse | Startadresse eintragen `adresse-zeile-start` | ● | ● |  |  |  |  |  |  |  |  |  | ● |  |  |  |
| adresse | Einsatzleitung nach der Adresse fragen `adresse-fragen` | ◉ | ◉ | ◉ |  | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ |  |
| adresse | Startadresse der Person eintragen `adresse-person` | ◉ | ◉ |  |  |  |  |  |  |  |  |  | ◉ |  |  |  |
| adresse | Ist schon erledigt `adresse-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| adresse | Neue Frist geben `adresse-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| adresse | An eine andere Abteilung geben `adresse-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| adresse | Geht wieder weiter `adresse-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| alt | Bestätigen `alt-bestaetigen` | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ |
| alt | Jetzt erinnern `alt-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| alt | Ist erledigt `alt-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| alt | Aufgabe an 0 Abteilungen `alt-aufgabe-dran` | ● | ● | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ● |
| alt | 0 Abteilungen jetzt erinnern `alt-erinnern` | ● | ● | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ |
| alt | Ist schon erledigt `alt-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| alt | Neue Frist geben `alt-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| alt | An eine andere Abteilung geben `alt-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| alt | Geht wieder weiter `alt-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| anders | Aufgabe an 0 Abteilungen `anders-aufgabe-dran` | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ● | ◉ | ● |
| anders | Beste Lösung übernehmen `anders-beste-loesung` | ◉ | ◉ |  | ◉ |  |  |  |  |  |  |  |  |  |  |  |
| anders | 0 Personen einsetzen `anders-planungsfall-ersatz` | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  |  |
| anders | Rückgabe ablehnen `anders-rueckgabe-ablehnen` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| anders | Rückgabe annehmen `anders-rueckgabe-annehmen` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| anders | Letzte Ausgabe stornieren `anders-stueck-storno` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| anders | Ist doch angekommen `anders-uebergabe-doch` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| anders | Jetzt erinnern `anders-uebergabe-erinnern` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| anders | Fehlende Menge neu ausgeben `anders-uebergabe-neu` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| anders | Freies Bett eintragen `anders-uk-bett-frei` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| anders | Richtiges Bett wählen `anders-uk-bett-gilt` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| anders | In ein anderes Haus umziehen `anders-uk-haus-wechsel` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| anders | Problem ist behoben `anders-uk-problem-fertig` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| anders | Problem übernehmen `anders-uk-problem-nehmen` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| anders | Auszug für alle eintragen `anders-uk-vertrag-auszug` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| anders | Vertrag verlängern `anders-uk-vertrag-bis` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| anders | Jetzt erinnern `anders-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| anders | Ist erledigt `anders-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| anders | Bestätigen `anders-bestaetigen` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| anders | 0 Abteilungen jetzt erinnern `anders-erinnern` | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ● | ◉ | ◉ |
| anders |  `anders-loesung-2` | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  |  |
| anders |  `anders-loesung-3` | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  |  |
| anders | Ist geklärt `anders-planungsfall-geklaert` | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  |  |
| anders | Nicht angekommen `anders-uebergabe-nicht` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| anders | Nicht verlängern `anders-uk-vertrag-ende` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| anders | Ist schon erledigt `anders-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| anders | Neue Frist geben `anders-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| anders | An eine andere Abteilung geben `anders-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| anders | Geht wieder weiter `anders-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| antwort | Genehmigen `antwort-genehmigen` | ● | ● | ● | ● | ● | ● |  |  | ● |  |  | ● |  |  |  |
| antwort | Tankgeld freigeben `antwort-tankgeld-freigeben` | ◉ | ◉ |  |  |  |  |  |  |  | ◉ |  |  |  |  |  |
| antwort | Jetzt erinnern `antwort-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| antwort | Ist erledigt `antwort-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| antwort | Fahrzeug zuteilen und zusagen `antwort-wagen-geben` | ● | ● |  |  |  |  |  |  |  |  | ● |  |  |  |  |
| antwort | Führerschein anfordern `antwort-wagen-schein` | ● | ● |  |  |  |  |  |  |  |  | ● |  |  |  |  |
| antwort | Antrag genehmigen `antwort-wahl-genehmigen` | ● | ● | ● | ● | ● | ● |  |  | ● |  |  | ● |  |  |  |
| antwort | Ablehnen `antwort-ablehnen` | ● | ● | ● | ● | ● | ● |  |  | ● |  |  | ● |  |  |  |
| antwort | Anderes Datum vorschlagen `antwort-andere-tage` | ● | ● | ● | ● | ● | ● |  |  | ● |  |  | ● |  |  |  |
| antwort | Ersatz suchen lassen `antwort-ersatz` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |  |
| antwort | Nachfragen `antwort-nachfragen` | ● | ● | ● | ● | ● | ● |  |  | ● |  |  | ● |  |  |  |
| antwort | Tankanfrage ablehnen `antwort-tankgeld-ablehnen` | ● | ● |  |  |  |  |  |  |  | ● |  |  |  |  |  |
| antwort | Mit Betrag und Begründung freigeben `antwort-tankgeld-betrag` | ◉ | ◉ |  |  |  |  |  |  |  | ◉ |  |  |  |  |  |
| antwort | Rückfrage zur Tankanfrage senden `antwort-tankgeld-fragen` | ● | ● |  |  |  |  |  |  |  | ● |  |  |  |  |  |
| antwort | Ist schon erledigt `antwort-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| antwort | Neue Frist geben `antwort-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| antwort | An eine andere Abteilung geben `antwort-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| antwort | Geht wieder weiter `antwort-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| antwort | Fahrzeug-Anfrage ablehnen `antwort-wagen-nein` | ● | ● |  |  |  |  |  |  |  |  | ● |  |  |  |  |
| antwort | Antrag ablehnen `antwort-wahl-ablehnen` | ● | ● | ● | ● | ● | ● |  |  | ● |  |  | ● |  |  |  |
| aufenthalt | Wohnt noch dort `aufenthalt-ja` | ◉ | ◉ |  | ◉ | ◉ |  |  |  |  |  |  | ◉ |  |  |  |
| aufenthalt | Jetzt erinnern `aufenthalt-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| aufenthalt | Ist erledigt `aufenthalt-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| aufenthalt | Ist ausgezogen `aufenthalt-auszug` | ◉ | ◉ |  | ◉ | ◉ |  |  |  |  |  |  | ◉ |  |  |  |
| aufenthalt | Ist schon erledigt `aufenthalt-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| aufenthalt | Neue Frist geben `aufenthalt-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| aufenthalt | An eine andere Abteilung geben `aufenthalt-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| aufenthalt | Geht wieder weiter `aufenthalt-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bau | Jetzt erinnern `bau-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bau | Ist erledigt `bau-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bau | Ist schon erledigt `bau-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bau | Neue Frist geben `bau-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bau | An eine andere Abteilung geben `bau-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bau | Geht wieder weiter `bau-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| beleg | 1 Tankbeleg jetzt anfordern `beleg-erinnern` | ◉ | ◉ |  |  |  |  |  |  | ◉ | ◉ |  |  |  |  |  |
| beleg | Jetzt erinnern `beleg-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| beleg | Ist erledigt `beleg-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| beleg | Nachricht zum Beleg senden `beleg-nachricht` | ◉ | ◉ |  |  |  |  |  |  |  | ◉ |  |  |  |  |  |
| beleg | Beleg selbst eintragen `beleg-selbst` | ◉ | ◉ |  |  |  |  |  |  |  | ◉ |  |  |  |  |  |
| beleg | Beleg als verloren eintragen `beleg-verloren` | ● | ● |  |  |  |  |  |  |  | ● |  |  |  |  |  |
| beleg | Ist schon erledigt `beleg-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| beleg | Neue Frist geben `beleg-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| beleg | An eine andere Abteilung geben `beleg-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| beleg | Geht wieder weiter `beleg-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bericht | Jetzt erinnern `bericht-erinnern` | ◉ | ◉ |  |  |  |  |  |  |  |  |  |  |  |  | ◉ |
| bericht | Jetzt erinnern `bericht-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bericht | Ist erledigt `bericht-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bericht | Ist schon erledigt `bericht-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bericht | Neue Frist geben `bericht-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bericht | An eine andere Abteilung geben `bericht-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bericht | Geht wieder weiter `bericht-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bestand | Nachbestellung vormerken `bestand-bestellen` | ◉ | ◉ |  | ◉ |  |  |  |  |  |  |  |  | ◉ |  |  |
| bestand | Bestellung eintragen `bestand-psa-bestellt` | ● | ● |  |  |  |  |  |  |  |  |  | ● |  |  |  |
| bestand | Jetzt erinnern `bestand-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bestand | Ist erledigt `bestand-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bestand | Gezählten Bestand eintragen `bestand-gezaehlt` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| bestand | Lieferung buchen `bestand-lieferung` | ◉ | ◉ |  | ◉ |  |  |  |  |  |  |  |  | ◉ |  |  |
| bestand | Mindestbestand ändern `bestand-mindest` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| bestand | Gezählten Bestand eintragen `bestand-psa-da` | ● | ● |  |  |  |  |  |  |  |  |  | ● |  |  |  |
| bestand | Ist schon erledigt `bestand-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bestand | Neue Frist geben `bestand-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bestand | An eine andere Abteilung geben `bestand-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bestand | Geht wieder weiter `bestand-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bett | Unterkunft buchen `bett-buchen` | ◉ | ◉ |  | ◉ | ◉ |  |  |  |  |  |  | ◉ |  |  |  |
| bett | Freies Bett eintragen `bett-uk-bett-frei` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| bett | Richtiges Bett wählen `bett-uk-bett-gilt` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| bett | In ein anderes Haus umziehen `bett-uk-haus-wechsel` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| bett | Problem ist behoben `bett-uk-problem-fertig` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| bett | Problem übernehmen `bett-uk-problem-nehmen` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| bett | Auszug für alle eintragen `bett-uk-vertrag-auszug` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| bett | Vertrag verlängern `bett-uk-vertrag-bis` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| bett | Jetzt erinnern `bett-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bett | Ist erledigt `bett-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bett | Kündigung prüfen lassen `leer-kuendigen` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bett | Fährt täglich, kein Bett nötig `bett-nicht-noetig` | ◉ | ◉ |  | ◉ | ◉ |  |  |  |  |  |  | ◉ |  |  |  |
| bett | Nicht verlängern `bett-uk-vertrag-ende` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| bett | Ist schon erledigt `bett-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bett | Neue Frist geben `bett-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bett | An eine andere Abteilung geben `bett-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bett | Geht wieder weiter `bett-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bett | Fragen, ob es gebraucht wird `leer-fragen` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| bett | Mietende eintragen `leer-mietende` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| defekt | Als repariert eintragen `defekt-repariert` | ◉ | ◉ |  | ◉ |  |  |  |  |  |  |  |  | ◉ |  |  |
| defekt | Verlust buchen `defekt-verlust-buchen` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| defekt | Jetzt erinnern `defekt-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| defekt | Ist erledigt `defekt-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| defekt | Ersatz vormerken `defekt-ersetzen` | ◉ | ◉ |  | ◉ |  |  |  |  |  |  |  |  | ◉ |  |  |
| defekt | Verlustmeldung ablehnen `defekt-verlust-nein` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| defekt | Ist schon erledigt `defekt-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| defekt | Neue Frist geben `defekt-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| defekt | An eine andere Abteilung geben `defekt-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| defekt | Geht wieder weiter `defekt-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| defekt | Defekte Menge ausbuchen `defekt-weg` | ◉ | ◉ |  | ◉ |  |  |  |  |  |  |  |  | ◉ |  |  |
| defizit | Ursache prüfen lassen `defizit-pruefen` | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ |
| defizit | Jetzt erinnern `defizit-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| defizit | Ist erledigt `defizit-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| defizit | Maßnahme annehmen `massnahme-annehmen` | ● | ● | ● |  |  |  |  |  |  |  |  |  |  |  |  |
| defizit | Ergebnis eintragen `massnahme-ergebnis` | ● | ● | ● |  |  |  |  |  |  |  |  |  |  |  |  |
| defizit | Ist umgesetzt `massnahme-fertig` | ● | ● | ● |  |  |  |  |  |  |  |  |  |  |  |  |
| defizit | Umsetzung starten `massnahme-starten` | ● | ● | ● |  |  |  |  |  |  |  |  |  |  |  |  |
| defizit | Nachtrag prüfen lassen `defizit-nachtrag` | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ |
| defizit | Rechnung schreiben lassen `defizit-rechnung` | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ |
| defizit | Ist schon erledigt `defizit-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| defizit | Neue Frist geben `defizit-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| defizit | An eine andere Abteilung geben `defizit-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| defizit | Geht wieder weiter `defizit-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| defizit | Maßnahme ablehnen `massnahme-ablehnen` | ● | ● | ● |  |  |  |  |  |  |  |  |  |  |  |  |
| defizit | Frist verschieben `massnahme-frist` | ● | ● | ● |  |  |  | ● |  |  |  |  |  |  |  |  |
| doppelt | Beste Lösung übernehmen `doppelt-beste-loesung` | ◉ | ◉ |  | ◉ |  |  |  |  |  |  |  |  |  |  |  |
| doppelt | Freies Bett eintragen `doppelt-uk-bett-frei` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| doppelt | Richtiges Bett wählen `doppelt-uk-bett-gilt` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| doppelt | In ein anderes Haus umziehen `doppelt-uk-haus-wechsel` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| doppelt | Problem ist behoben `doppelt-uk-problem-fertig` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| doppelt | Problem übernehmen `doppelt-uk-problem-nehmen` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| doppelt | Auszug für alle eintragen `doppelt-uk-vertrag-auszug` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| doppelt | Vertrag verlängern `doppelt-uk-vertrag-bis` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| doppelt | Jetzt erinnern `doppelt-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| doppelt | Ist erledigt `doppelt-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| doppelt | Nicht verlängern `doppelt-uk-vertrag-ende` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| doppelt | Ist schon erledigt `doppelt-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| doppelt | Neue Frist geben `doppelt-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| doppelt | An eine andere Abteilung geben `doppelt-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| doppelt | Geht wieder weiter `doppelt-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| durch | Hat stattgefunden `durch-ja` | ◉ | ◉ | ◉ | ◉ |  |  |  |  | ◉ |  |  |  |  |  |  |
| durch | Jetzt erinnern `durch-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| durch | Ist erledigt `durch-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| durch | Ziel ist erreicht `ziel-erreicht` | ◉ | ◉ | ◉ | ◉ | ● | ● | ● | ● | ◉ | ● | ● | ● | ● | ● | ● |
| durch | Als erreicht melden `ziel-melden` | ◉ | ◉ | ● | ◉ | ● | ● | ● | ● | ◉ | ● | ● | ● | ● | ● | ● |
| durch | Hat nicht stattgefunden `durch-nein` | ◉ | ◉ | ◉ | ◉ |  |  |  |  | ◉ |  |  |  |  |  |  |
| durch | Ist schon erledigt `durch-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| durch | Neue Frist geben `durch-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| durch | An eine andere Abteilung geben `durch-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| durch | Geht wieder weiter `durch-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| durch | Abteilung an das Ziel erinnern `ziel-erinnern` | ● | ● | ◉ | ● | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ |
| fahrt | Fahrt eintragen `fahrt-planen` | ◉ | ◉ |  | ◉ |  | ◉ |  |  |  |  | ◉ |  |  |  |  |
| fahrt | Jetzt erinnern `fahrt-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| fahrt | Ist erledigt `fahrt-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| fahrt | Fahrer wählen `fahrt-fahrer` | ◉ | ◉ |  | ◉ |  | ◉ |  |  |  |  | ◉ |  |  |  |  |
| fahrt | Ist schon erledigt `fahrt-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| fahrt | Neue Frist geben `fahrt-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| fahrt | An eine andere Abteilung geben `fahrt-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| fahrt | Geht wieder weiter `fahrt-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| fahrzeug | Freies Fahrzeug zuteilen `fahrzeug-bedarf-frei` | ◉ | ◉ |  |  |  |  |  |  |  |  | ◉ |  |  |  |  |
| fahrzeug | Führerschein anfordern `fahrzeug-bedarf-schein` | ● | ● |  |  |  |  |  |  |  |  | ◉ |  |  |  |  |
| fahrzeug | Als fahrbereit melden `fahrzeug-bereit` | ◉ | ◉ |  |  |  |  |  |  |  |  | ◉ |  |  |  |  |
| fahrzeug | Freies Fahrzeug als Ersatz geben `fahrzeug-ersatz` | ◉ | ◉ |  |  |  |  |  |  |  |  | ◉ |  |  |  |  |
| fahrzeug | Freies Fahrzeug für die Fahrt `fahrzeug-fahrt-wagen` | ◉ | ◉ |  | ◉ |  | ◉ |  |  |  |  | ◉ |  |  |  |  |
| fahrzeug | Anderen Fahrer nehmen `fahrzeug-problem-fahrer` | ● | ● |  | ● |  | ● |  |  |  |  | ● |  |  |  |  |
| fahrzeug | Platz frei machen `fahrzeug-problem-platz` | ◉ | ◉ |  | ◉ |  | ◉ |  |  |  |  | ◉ |  |  |  |  |
| fahrzeug | Freigabe der Reparatur anfordern `fahrzeug-reparatur-bitten` | ● | ● |  |  |  |  |  |  |  |  | ● |  |  |  |  |
| fahrzeug | Reparatur freigeben `fahrzeug-reparatur-freigeben` | ● | ● |  |  |  |  |  |  |  |  | ● |  |  |  |  |
| fahrzeug | Reparatur zur Freigabe vorlegen `fahrzeug-reparatur-geben` | ◉ | ◉ |  |  |  |  |  |  |  |  | ◉ |  |  |  |  |
| fahrzeug | Führerschein anfordern `fahrzeug-schein` | ● | ● |  |  |  |  |  |  |  |  | ● |  |  |  |  |
| fahrzeug | Neuen TÜV eintragen `fahrzeug-tuev` | ◉ | ◉ |  |  |  |  |  |  |  |  | ◉ |  |  |  |  |
| fahrzeug | TÜV-Termin vormerken `fahrzeug-tuev-aufgabe` | ◉ | ◉ |  |  |  |  |  |  |  |  | ◉ |  |  |  |  |
| fahrzeug | Unterschrift anfordern `fahrzeug-unterschrift` | ● | ● |  |  |  |  |  |  |  |  | ● |  |  |  |  |
| fahrzeug | Versicherung eintragen `fahrzeug-versicherung` | ● | ● |  |  |  |  |  |  |  |  | ● |  |  |  |  |
| fahrzeug | Jetzt erinnern `fahrzeug-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| fahrzeug | Ist erledigt `fahrzeug-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| fahrzeug | Vorschlag verwerfen `fahrzeug-vorschlag-weg` | ◉ | ◉ |  | ◉ |  | ◉ |  |  |  |  | ◉ |  |  |  |  |
| fahrzeug | Fahrzeug geben `fahrzeug-bedarf-geben` | ● | ● |  |  |  |  |  |  |  |  | ● |  |  |  |  |
| fahrzeug | Fahrzeug selbst wählen `fahrzeug-bedarf-wahl` | ● | ● |  |  |  |  |  |  |  |  | ◉ |  |  |  |  |
| fahrzeug | Anderes Auto nehmen `fahrzeug-fahrt-auto` | ◉ | ◉ |  | ◉ |  | ◉ |  |  |  |  | ◉ |  |  |  |  |
| fahrzeug | Fahrzeug selbst wählen `fahrzeug-fahrt-wahl` | ● | ● |  | ● |  | ● |  |  |  |  | ● |  |  |  |  |
| fahrzeug | Ist geklärt `fahrzeug-problem-geklaert` | ◉ | ◉ |  | ◉ |  | ◉ |  |  |  |  | ◉ |  |  |  |  |
| fahrzeug | Anderes Fahrzeug zuteilen `fahrzeug-tauschen` | ● | ◉ |  |  |  |  |  |  |  |  | ● |  |  |  |  |
| fahrzeug | Ist schon erledigt `fahrzeug-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| fahrzeug | Neue Frist geben `fahrzeug-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| fahrzeug | An eine andere Abteilung geben `fahrzeug-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| fahrzeug | Geht wieder weiter `fahrzeug-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| fahrzeug | Fahrzeug in die Werkstatt geben `fahrzeug-werkstatt` | ◉ | ◉ |  |  |  |  |  |  |  |  | ◉ |  |  |  |  |
| haus | Freies Bett eintragen `haus-uk-bett-frei` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| haus | Richtiges Bett wählen `haus-uk-bett-gilt` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| haus | In ein anderes Haus umziehen `haus-uk-haus-wechsel` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| haus | Problem ist behoben `haus-uk-problem-fertig` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| haus | Problem übernehmen `haus-uk-problem-nehmen` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| haus | Auszug für alle eintragen `haus-uk-vertrag-auszug` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| haus | Vertrag verlängern `haus-uk-vertrag-bis` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| haus | Jetzt erinnern `haus-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| haus | Ist erledigt `haus-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| haus | Nicht verlängern `haus-uk-vertrag-ende` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| haus | Ist schon erledigt `haus-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| haus | Neue Frist geben `haus-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| haus | An eine andere Abteilung geben `haus-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| haus | Geht wieder weiter `haus-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| ja | Als repariert eintragen `ja-defekt-repariert` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| ja | Verlust buchen `ja-defekt-verlust-buchen` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| ja | Genehmigen `ja-genehmigen` | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ |  |  | ◉ |  |  | ◉ |  |  |  |
| ja | 0 Personen einsetzen `ja-planungsfall-ersatz` | ◉ | ◉ |  | ◉ |  |  |  |  |  |  |  |  |  |  |  |
| ja | Tankgeld freigeben `ja-tankgeld-freigeben` | ◉ | ◉ |  |  |  |  |  |  |  | ◉ |  |  |  |  |  |
| ja | Freies Bett eintragen `ja-uk-bett-frei` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| ja | Richtiges Bett wählen `ja-uk-bett-gilt` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| ja | In ein anderes Haus umziehen `ja-uk-haus-wechsel` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| ja | Problem ist behoben `ja-uk-problem-fertig` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| ja | Problem übernehmen `ja-uk-problem-nehmen` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| ja | Auszug für alle eintragen `ja-uk-vertrag-auszug` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| ja | Vertrag verlängern `ja-uk-vertrag-bis` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| ja | Jetzt erinnern `ja-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| ja | Ist erledigt `ja-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| ja | Fahrzeug zuteilen und zusagen `ja-wagen-geben` | ● | ● |  |  |  |  |  |  |  |  | ● |  |  |  |  |
| ja | Führerschein anfordern `ja-wagen-schein` | ● | ● |  |  |  |  |  |  |  |  | ● |  |  |  |  |
| ja | Antrag genehmigen `ja-wahl-genehmigen` | ◉ | ◉ | ◉ | ◉ | ● | ● |  |  | ◉ |  |  | ● |  |  |  |
| ja | Ablehnen `ja-ablehnen` | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ |  |  | ◉ |  |  | ◉ |  |  |  |
| ja | Anderes Datum vorschlagen `ja-andere-tage` | ● | ● | ● | ● | ● | ● |  |  | ● |  |  | ● |  |  |  |
| ja | Ersatz vormerken `ja-defekt-ersetzen` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| ja | Verlustmeldung ablehnen `ja-defekt-verlust-nein` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| ja | Defekte Menge ausbuchen `ja-defekt-weg` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| ja | Ersatz suchen lassen `ja-ersatz` | ● | ● | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ |  |
| ja | Nachfragen `ja-nachfragen` | ◉ | ◉ | ◉ | ◉ | ● | ● |  |  | ● |  |  | ● |  |  |  |
| ja | Ist geklärt `ja-planungsfall-geklaert` | ◉ | ◉ |  | ◉ |  |  |  |  |  |  |  |  |  |  |  |
| ja | Tankanfrage ablehnen `ja-tankgeld-ablehnen` | ● | ◉ |  |  |  |  |  |  |  | ◉ |  |  |  |  |  |
| ja | Mit Betrag und Begründung freigeben `ja-tankgeld-betrag` | ◉ | ◉ |  |  |  |  |  |  |  | ◉ |  |  |  |  |  |
| ja | Rückfrage zur Tankanfrage senden `ja-tankgeld-fragen` | ● | ● |  |  |  |  |  |  |  | ● |  |  |  |  |  |
| ja | Nicht verlängern `ja-uk-vertrag-ende` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| ja | Ist schon erledigt `ja-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| ja | Neue Frist geben `ja-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| ja | An eine andere Abteilung geben `ja-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| ja | Geht wieder weiter `ja-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| ja | Fahrzeug-Anfrage ablehnen `ja-wagen-nein` | ● | ● |  |  |  |  |  |  |  |  | ● |  |  |  |  |
| ja | Antrag ablehnen `ja-wahl-ablehnen` | ◉ | ◉ | ◉ | ◉ | ● | ● |  |  | ◉ |  |  | ● |  |  |  |
| kenntnis | Zur Kenntnis genommen `kenntnis-gelesen` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| kenntnis | Jetzt erinnern `kenntnis-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| kenntnis | Ist erledigt `kenntnis-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| kenntnis | Aufgabe an 0 Abteilungen `kenntnis-aufgabe-dran` | ◉ | ◉ | ◉ | ● | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ● |
| kenntnis | Ist schon erledigt `kenntnis-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| kenntnis | Neue Frist geben `kenntnis-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| kenntnis | An eine andere Abteilung geben `kenntnis-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| kenntnis | Geht wieder weiter `kenntnis-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| konto | Mit Personalakte verbinden `konto-akte` | ● | ● |  |  |  |  |  |  |  |  |  | ● |  |  |  |
| konto | Doppelten Zugang schließen `konto-doppelt` | ● | ● |  |  |  |  |  |  |  |  |  | ● |  |  |  |
| konto | Zur App einladen `konto-einladen` | ◉ | ◉ |  |  |  |  |  |  |  |  |  | ● |  |  |  |
| konto | Jetzt erinnern `konto-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| konto | Ist erledigt `konto-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| konto | Akte selbst wählen `konto-akte-wahl` | ● | ● |  |  |  |  |  |  |  |  |  | ● |  |  |  |
| konto | Selbst wählen, welcher bleibt `konto-doppelt-wahl` | ● | ● |  |  |  |  |  |  |  |  |  | ● |  |  |  |
| konto | An andere E-Mail einladen `konto-einladen-mail` | ◉ | ◉ |  |  |  |  |  |  |  |  |  | ◉ |  |  |  |
| konto | E-Mail eintragen lassen `konto-mail-fehlt` | ◉ | ◉ |  |  |  |  |  |  |  |  |  |  |  |  |  |
| konto | Fehlende E-Mail auf meine Liste `konto-mail-selbst` |  |  |  |  |  |  |  |  |  |  |  | ◉ |  |  |  |
| konto | Zugang sperren `konto-sperren` | ● | ● |  |  |  |  |  |  |  |  |  | ● |  |  |  |
| konto | Ist schon erledigt `konto-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| konto | Neue Frist geben `konto-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| konto | An eine andere Abteilung geben `konto-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| konto | Geht wieder weiter `konto-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| lager | Ausgabe buchen `lager-ausgeben` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| lager | Nachbestellen `lager-bestellen` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| lager | Fehlendes Material ausgeben `lager-meldung` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| lager | Letzte Ausgabe stornieren `lager-stueck-storno` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| lager | Ist doch angekommen `lager-uebergabe-doch` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| lager | Jetzt erinnern `lager-uebergabe-erinnern` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| lager | Fehlende Menge neu ausgeben `lager-uebergabe-neu` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| lager | Jetzt erinnern `lager-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| lager | Ist erledigt `lager-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| lager | Lieferung ist da `lager-lieferung` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| lager | An andere Person ausgeben `lager-person` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| lager | Nicht angekommen `lager-uebergabe-nicht` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| lager | Ist schon erledigt `lager-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| lager | Neue Frist geben `lager-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| lager | An eine andere Abteilung geben `lager-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| lager | Geht wieder weiter `lager-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| ln | Geprüft, annehmen `ln-annehmen` | ◉ | ◉ |  |  |  |  |  |  |  |  |  |  |  | ◉ |  |
| ln | 1 Leistungsnachweis jetzt anfordern `ln-erinnern` | ◉ | ◉ | ◉ |  |  |  |  |  |  |  |  |  |  | ◉ |  |
| ln | Freies Bett eintragen `ln-uk-bett-frei` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| ln | Richtiges Bett wählen `ln-uk-bett-gilt` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| ln | In ein anderes Haus umziehen `ln-uk-haus-wechsel` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| ln | Problem ist behoben `ln-uk-problem-fertig` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| ln | Problem übernehmen `ln-uk-problem-nehmen` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| ln | Auszug für alle eintragen `ln-uk-vertrag-auszug` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| ln | Vertrag verlängern `ln-uk-vertrag-bis` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| ln | Jetzt erinnern `ln-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| ln | Ist erledigt `ln-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| ln | Einer Baustelle zuordnen `ln-zuordnen` | ● | ● | ● | ● |  |  |  |  | ● | ● | ● | ● |  | ● |  |
| ln | Nachweis ansehen `ln-ansehen` | ● | ● | ◉ |  |  |  |  |  |  |  |  |  |  | ● |  |
| ln | Doch annehmen `ln-doch-annehmen` | ◉ | ◉ |  |  |  |  |  |  |  |  |  |  |  | ◉ |  |
| ln | Aus dem Plan ausfüllen `ln-plan` | ◉ | ◉ | ◉ | ◉ |  |  |  |  | ◉ | ◉ | ◉ | ◉ |  | ◉ |  |
| ln | Nachweis ansehen `ln-scan-ansehen` | ● | ● | ● | ● |  |  |  |  | ● | ● | ● | ● |  | ● |  |
| ln | Nicht verlängern `ln-uk-vertrag-ende` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| ln | Ist schon erledigt `ln-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| ln | Neue Frist geben `ln-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| ln | An eine andere Abteilung geben `ln-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| ln | Geht wieder weiter `ln-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| ln | Mit Grund zurückgeben `ln-zurueckgeben` | ◉ | ◉ |  |  |  |  |  |  |  |  |  |  |  | ◉ |  |
| lohn | Fertige Löhne freigeben `lohn-freigeben` | ◉ | ◉ |  |  |  |  |  |  | ◉ |  |  |  |  |  |  |
| lohn | Ja, das ist dieselbe Person `lohn-name-ja` | ● | ● |  |  |  |  |  |  | ● |  |  |  |  |  |  |
| lohn | Person zuordnen `lohn-name-wahl` | ● | ● |  |  |  |  |  |  | ● |  |  |  |  |  |  |
| lohn | Fehlenden Stundensatz eintragen `lohn-satz-monat` | ● | ● |  |  |  |  |  |  | ● |  |  |  |  |  |  |
| lohn | Stundensatz eintragen `lohn-satz-person` | ● | ● |  |  |  |  |  |  | ● |  |  |  |  |  |  |
| lohn | Nächsten Schritt im Lohn erledigen `lohn-schritt` | ● | ● |  |  |  |  |  |  | ● |  |  |  |  |  |  |
| lohn | Jetzt erinnern `lohn-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| lohn | Ist erledigt `lohn-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| lohn | Lohn-Monat abschließen `lohn-abschluss` | ● | ● |  |  |  |  |  |  | ● |  |  |  |  |  |  |
| lohn | Offene Abzüge bestätigen `lohn-abzug-ja` | ● | ● |  |  |  |  |  |  | ● |  |  |  |  |  |  |
| lohn | Offene Abzüge ablehnen `lohn-abzug-nein` | ● | ● |  |  |  |  |  |  | ● |  |  |  |  |  |  |
| lohn | Schwere Auffälligkeiten ansehen `lohn-auffaellig` | ● | ● |  |  |  |  |  |  | ● |  |  |  |  |  |  |
| lohn | Löhne als bezahlt eintragen `lohn-bezahlt` |  | ● |  |  |  |  |  |  |  |  |  |  |  |  |  |
| lohn | DATEV-Datei erstellen `lohn-datev` | ● | ● |  |  |  |  |  |  | ● |  |  |  |  |  |  |
| lohn | Fehlende Ist-Zeiten anfordern `lohn-ist` | ● | ● |  |  |  |  |  |  | ● |  |  |  |  |  |  |
| lohn | Offene Klärungen nachfragen `lohn-klaerung-fragen` | ● | ● |  |  |  |  |  |  | ● |  |  |  |  |  |  |
| lohn | Geklärt, für den Lohn freigeben `lohn-klaerung-geklaert` | ● | ● |  |  |  |  |  |  | ● |  |  |  |  |  |  |
| lohn | Name aus dem Plan zuordnen `lohn-name-monat` | ● | ● |  |  |  |  |  |  | ● |  |  |  |  |  |  |
| lohn | Personalnummer eintragen `lohn-pnr` | ● | ● |  |  |  |  |  |  | ● |  |  |  |  |  |  |
| lohn | Stundensatz eintragen `lohn-satz` | ◉ | ◉ |  |  |  |  |  |  | ◉ |  |  |  |  |  |  |
| lohn | Abweichende Ist-Stunden übernehmen `lohn-stunden-ist` | ● | ● |  |  |  |  |  |  | ● |  |  |  |  |  |  |
| lohn | Ist schon erledigt `lohn-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| lohn | Neue Frist geben `lohn-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| lohn | An eine andere Abteilung geben `lohn-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| lohn | Geht wieder weiter `lohn-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| lohn | Genehmigte Vorschüsse abziehen `lohn-vorschuss-ab` | ● | ● |  |  |  |  |  |  | ● |  |  |  |  |  |  |
| lohn | Offene Vorschüsse genehmigen `lohn-vorschuss-ja` | ● | ● |  |  |  |  |  |  | ● |  |  |  |  |  |  |
| lohn | Offene Vorschüsse ablehnen `lohn-vorschuss-nein` | ● | ● |  |  |  |  |  |  | ● |  |  |  |  |  |  |
| material | Bestellung vormerken `material-bestellen` | ◉ | ◉ |  | ◉ |  |  |  |  |  |  |  |  | ◉ |  |  |
| material | Fehlendes Material ausgeben `material-geben` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| material | Jetzt erinnern `material-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| material | Ist erledigt `material-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| material | Aus dem Lager geben `planbedarf-ausgeben` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| material | Material reservieren `planbedarf-vormerken` | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  |  |
| material | Als erhalten eintragen `material-da` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| material | Verfügbare Menge ausgeben `material-rest` | ◉ | ◉ |  | ◉ |  |  |  |  |  |  |  |  | ◉ |  |  |
| material | Von anderer Baustelle umbuchen `material-umbuchen` | ◉ | ◉ |  | ◉ |  |  |  |  |  |  |  |  | ◉ |  |  |
| material | Ist schon erledigt `material-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| material | Neue Frist geben `material-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| material | An eine andere Abteilung geben `material-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| material | Geht wieder weiter `material-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| material | Bestellung vormerken `planbedarf-bestellen` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| nachricht | Antwort senden `nachricht-antworten` | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ |
| nachricht | Bestätigen `nachricht-bestaetigen` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| nachricht | Gelesen `nachricht-lesen` | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ |
| nachricht | Wer nicht gelesen hat, jetzt erinnern `nachricht-nochmal` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| nachricht | Jetzt erinnern `nachricht-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| nachricht | Ist erledigt `nachricht-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| nachricht | Aufgabe an 0 Abteilungen `nachricht-aufgabe-dran` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| nachricht | 0 Abteilungen jetzt erinnern `nachricht-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| nachricht | Ist schon erledigt `nachricht-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| nachricht | Neue Frist geben `nachricht-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| nachricht | An eine andere Abteilung geben `nachricht-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| nachricht | Geht wieder weiter `nachricht-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| nachweis | Nachweis anfordern `nachweis-anfordern` | ◉ | ◉ |  |  |  |  |  |  |  |  |  | ◉ |  |  |  |
| nachweis | Freies Bett eintragen `nachweis-uk-bett-frei` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| nachweis | Richtiges Bett wählen `nachweis-uk-bett-gilt` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| nachweis | In ein anderes Haus umziehen `nachweis-uk-haus-wechsel` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| nachweis | Problem ist behoben `nachweis-uk-problem-fertig` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| nachweis | Problem übernehmen `nachweis-uk-problem-nehmen` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| nachweis | Auszug für alle eintragen `nachweis-uk-vertrag-auszug` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| nachweis | Vertrag verlängern `nachweis-uk-vertrag-bis` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| nachweis | Jetzt erinnern `nachweis-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| nachweis | Ist erledigt `nachweis-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| nachweis | Schulungstermin eintragen `schulung-termin` | ● | ● |  |  |  |  |  |  |  |  |  | ● |  |  |  |
| nachweis | Neues Datum eintragen `nachweis-datum` | ◉ | ◉ |  |  |  |  |  |  |  |  |  | ◉ |  |  |  |
| nachweis | Ist geprüft `nachweis-geprueft` | ● | ● |  |  |  |  |  |  |  |  |  | ● |  |  |  |
| nachweis | Neues Datum eintragen `nachweis-stueck-datum` | ● | ● |  |  |  |  |  |  |  |  |  | ● |  |  |  |
| nachweis | Nicht verlängern `nachweis-uk-vertrag-ende` | ● | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |
| nachweis | Ist schon erledigt `nachweis-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| nachweis | Neue Frist geben `nachweis-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| nachweis | An eine andere Abteilung geben `nachweis-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| nachweis | Geht wieder weiter `nachweis-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| niemand | Teamleitung zuständig machen `niemand-passend` | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ |
| niemand | Jetzt erinnern `niemand-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| niemand | Ist erledigt `niemand-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| niemand | Ist schon erledigt `niemand-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| niemand | Neue Frist geben `niemand-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| niemand | An eine andere Abteilung geben `niemand-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| niemand | Geht wieder weiter `niemand-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| niemand | Andere wählen `niemand-wahl` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| niemand | Einsatzleitung zuständig machen `niemand-zweite` | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ |
| offen | Bestätigen `offen-bestaetigen` | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ |
| offen | Beste Lösung übernehmen `offen-beste-loesung` | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  |  |
| offen | Jetzt erinnern `offen-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| offen | Ist erledigt `offen-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| offen | Aufgabe an 0 Abteilungen `offen-aufgabe-dran` | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ● |
| offen | 0 Abteilungen jetzt erinnern `offen-erinnern` | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ |
| offen |  `offen-loesung-2` | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  |  |
| offen |  `offen-loesung-3` | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  |  |
| offen | Ist schon erledigt `offen-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| offen | Neue Frist geben `offen-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| offen | An eine andere Abteilung geben `offen-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| offen | Geht wieder weiter `offen-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| person | Beste Lösung übernehmen `person-beste-loesung` | ◉ | ◉ |  | ◉ |  |  |  |  |  |  |  |  |  |  |  |
| person | Jetzt erinnern `person-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| person | Ist erledigt `person-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| person |  `person-loesung-2` | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  |  |
| person |  `person-loesung-3` | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  |  |
| person | Ist schon erledigt `person-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| person | Neue Frist geben `person-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| person | An eine andere Abteilung geben `person-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| person | Geht wieder weiter `person-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| plan | Plan senden `plan-senden` | ◉ | ◉ |  | ◉ |  |  |  |  |  |  |  |  |  |  |  |
| plan | Jetzt erinnern `plan-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| plan | Ist erledigt `plan-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| plan | Ist schon erledigt `plan-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| plan | Neue Frist geben `plan-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| plan | An eine andere Abteilung geben `plan-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| plan | Geht wieder weiter `plan-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| projekt | Projekt dafür anlegen `projekt-anlegen` | ● | ● |  |  |  |  | ● | ● |  |  |  |  |  |  |  |
| projekt | Aus dem Plan ergänzen `projekt-ergaenzen` | ● | ● |  |  |  |  | ● | ● |  |  |  |  |  |  |  |
| projekt | Jetzt erinnern `projekt-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| projekt | Ist erledigt `projekt-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| projekt | Projekt verlängern `projekt-ende` | ● | ● |  |  |  |  | ● | ● |  |  |  |  |  |  |  |
| projekt | Nachtrag erfassen `projekt-nachtrag` | ◉ | ◉ |  |  |  |  |  | ◉ |  |  |  |  |  |  |  |
| projekt | Vertragsstunden eintragen `projekt-stunden` | ● | ● |  |  |  |  | ● | ● |  |  |  |  |  |  |  |
| projekt | Ist schon erledigt `projekt-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| projekt | Neue Frist geben `projekt-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| projekt | An eine andere Abteilung geben `projekt-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| projekt | Geht wieder weiter `projekt-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| projekt | Vertragswert eintragen `projekt-wert` | ● | ● |  |  |  |  | ● | ● |  |  |  |  |  |  |  |
| projekt | Einem Projekt zuordnen `projekt-zuordnen` | ● | ● |  |  |  |  | ● | ● |  |  |  |  |  |  |  |
| projekt | Nachtrag prüfen lassen `vertrag-nachtrag` | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ |
| pruefen | Beleg ansehen und freigeben `pruefen-beleg-freigeben` | ● | ● |  |  |  |  |  |  |  | ● |  |  |  |  |  |
| pruefen | Fehlende Nachweise anfordern `pruefen-nachweis` | ◉ | ◉ |  |  |  |  |  |  |  |  |  | ◉ |  |  |  |
| pruefen | Rückgabe ablehnen `pruefen-rueckgabe-ablehnen` | ◉ | ◉ |  | ◉ |  |  |  |  |  |  |  |  | ◉ |  |  |
| pruefen | Rückgabe annehmen `pruefen-rueckgabe-annehmen` | ◉ | ◉ |  | ◉ |  |  |  |  |  |  |  |  | ◉ |  |  |
| pruefen | Tankgeld freigeben `pruefen-tankgeld-freigeben` | ◉ | ◉ |  |  |  |  |  |  |  | ◉ |  |  |  |  |  |
| pruefen | Jetzt erinnern `pruefen-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| pruefen | Ist erledigt `pruefen-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| pruefen | Beleg ablehnen `pruefen-beleg-ablehnen` | ● | ● |  |  |  |  |  |  |  | ● |  |  |  |  |  |
| pruefen | Rückfrage zum Beleg senden `pruefen-beleg-fragen` | ● | ● |  |  |  |  |  |  |  | ● |  |  |  |  |  |
| pruefen | Tankanfrage ablehnen `pruefen-tankgeld-ablehnen` | ◉ | ◉ |  |  |  |  |  |  |  | ◉ |  |  |  |  |  |
| pruefen | Mit Betrag und Begründung freigeben `pruefen-tankgeld-betrag` | ● | ● |  |  |  |  |  |  |  | ● |  |  |  |  |  |
| pruefen | Rückfrage zur Tankanfrage senden `pruefen-tankgeld-fragen` | ● | ● |  |  |  |  |  |  |  | ● |  |  |  |  |  |
| pruefen | Ist schon erledigt `pruefen-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| pruefen | Neue Frist geben `pruefen-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| pruefen | An eine andere Abteilung geben `pruefen-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| pruefen | Geht wieder weiter `pruefen-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| rechnung | Rechnung zuordnen oder schreiben lassen `rechnung-loesen` | ◉ | ◉ |  |  |  |  |  |  |  |  |  |  |  | ◉ |  |
| rechnung | Jetzt erinnern `rechnung-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| rechnung | Ist erledigt `rechnung-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| rechnung | Fehlende Leistungsnachweise anfordern `rechnung-nachweise` | ● | ● | ◉ |  |  |  |  |  |  |  |  |  |  | ● |  |
| rechnung | Rechnungsnummer eintragen `rechnung-nummer` | ◉ | ◉ |  |  |  |  |  |  |  |  |  |  |  | ◉ |  |
| rechnung | Ist schon erledigt `rechnung-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| rechnung | Neue Frist geben `rechnung-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| rechnung | An eine andere Abteilung geben `rechnung-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| rechnung | Geht wieder weiter `rechnung-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| recht | Jemandem mit Recht geben `recht-person` | ◉ | ◉ | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| recht | Jetzt erinnern `recht-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| recht | Ist erledigt `recht-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| recht | Administrator um das Recht bitten `recht-bitten` | ◉ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| recht | Recht geben `recht-geben` |  | ◉ |  |  |  |  |  |  |  |  |  |  |  |  |  |
| recht | Ist schon erledigt `recht-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| recht | Neue Frist geben `recht-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| recht | An eine andere Abteilung geben `recht-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| recht | Geht wieder weiter `recht-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| recht | Person selbst wählen `recht-wahl` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| rueckgabe | Material zurückfordern `rueckgabe-erinnern` | ◉ | ◉ |  | ● |  |  |  |  |  |  |  |  | ◉ |  |  |
| rueckgabe | Miete als beendet eintragen `rueckgabe-miete` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| rueckgabe | Rückgabe ablehnen `rueckgabe-rueckgabe-ablehnen` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| rueckgabe | Rückgabe annehmen `rueckgabe-rueckgabe-annehmen` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| rueckgabe | Jetzt erinnern `rueckgabe-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| rueckgabe | Ist erledigt `rueckgabe-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| rueckgabe | Rückgabe ins Lager buchen `rueckgabe-buchen` | ◉ | ◉ |  | ◉ |  |  |  |  |  |  |  |  | ◉ |  |  |
| rueckgabe | Miete verlängern `rueckgabe-verlaengern` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| rueckgabe | Material als verloren buchen `rueckgabe-verloren` | ◉ | ◉ |  | ◉ |  |  |  |  |  |  |  |  | ◉ |  |  |
| rueckgabe | Ist schon erledigt `rueckgabe-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| rueckgabe | Neue Frist geben `rueckgabe-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| rueckgabe | An eine andere Abteilung geben `rueckgabe-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| rueckgabe | Geht wieder weiter `rueckgabe-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| sakra | Freie Sakra einteilen `sakra-einteilen` | ◉ | ◉ |  | ◉ |  |  |  |  |  |  |  |  |  |  |  |
| sakra | Jetzt erinnern `sakra-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| sakra | Ist erledigt `sakra-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| sakra | Ist schon erledigt `sakra-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| sakra | Neue Frist geben `sakra-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| sakra | An eine andere Abteilung geben `sakra-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| sakra | Geht wieder weiter `sakra-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| sakra | Sakra auswählen `sakra-waehlen` | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  |  |
| spaet | Erledigt, bestätigen `spaet-bestaetigen` | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ● | ◉ | ◉ | ◉ |
| spaet | Beste Lösung übernehmen `spaet-beste-loesung` | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  |  |
| spaet | Jetzt erinnern `spaet-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| spaet | Ist erledigt `spaet-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| spaet | Aufgabe an 0 Abteilungen `spaet-aufgabe-dran` | ● | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ● |
| spaet | 0 Abteilungen jetzt erinnern `spaet-erinnern` | ● | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ |
| spaet |  `spaet-loesung-2` | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  |  |
| spaet |  `spaet-loesung-3` | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  |  |
| spaet | Ist schon erledigt `spaet-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| spaet | Neue Frist geben `spaet-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| spaet | An eine andere Abteilung geben `spaet-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| spaet | Geht wieder weiter `spaet-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| stunden | Ist-Zeiten anfordern `stunden-anfordern` | ● | ● |  | ● |  |  |  |  | ● |  |  |  |  |  |  |
| stunden | Ist-Stunden übernehmen `stunden-ist` | ◉ | ◉ |  |  |  |  |  |  | ◉ |  |  |  |  |  |  |
| stunden | Jetzt erinnern `stunden-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| stunden | Ist erledigt `stunden-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| stunden | Unter 8 Stunden: mit Grund übernehmen `stunden-ist-grund` | ● | ● |  |  |  |  |  |  | ● |  |  |  |  |  |  |
| stunden | Bei der Person nachfragen `stunden-nachfragen` | ● | ● |  |  |  |  |  |  | ● |  |  |  |  |  |  |
| stunden | Geplante Stunden übernehmen `stunden-plan` | ◉ | ◉ |  |  |  |  |  |  | ◉ |  |  |  |  |  |  |
| stunden | Ist schon erledigt `stunden-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| stunden | Neue Frist geben `stunden-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| stunden | An eine andere Abteilung geben `stunden-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| stunden | Geht wieder weiter `stunden-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| termin | Nachweis anfordern `termin-anfordern` | ◉ | ◉ |  |  |  |  |  |  |  |  |  | ◉ |  |  |  |
| termin | Fahrzeug geben `termin-bedarf-geben` | ◉ | ◉ |  |  |  |  |  |  |  |  | ◉ |  |  |  |  |
| termin | Beste Lösung übernehmen `termin-beste-loesung` | ◉ | ◉ |  | ◉ |  |  |  |  |  |  |  |  |  |  |  |
| termin | Neuen Führerschein anfordern `termin-schein-fragen` | ◉ | ◉ |  |  |  |  |  |  |  |  | ◉ |  |  |  |  |
| termin | Neuen TÜV eintragen `termin-tuev` | ◉ | ◉ |  |  |  |  |  |  |  |  | ◉ |  |  |  |  |
| termin | TÜV-Termin vormerken `termin-tuev-aufgabe` | ◉ | ◉ |  |  |  |  |  |  |  |  | ◉ |  |  |  |  |
| termin | Jetzt erinnern `termin-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| termin | Ist erledigt `termin-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| termin | Neues Datum eintragen `termin-datum` | ◉ | ◉ |  |  |  |  |  |  |  |  |  | ◉ |  |  |  |
| termin | Ist geprüft `termin-geprueft` | ● | ● |  |  |  |  |  |  |  |  |  | ● |  |  |  |
| termin |  `termin-loesung-2` | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  |  |
| termin |  `termin-loesung-3` | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  |  |
| termin | Neuen Führerschein eintragen `termin-schein` | ◉ | ◉ |  |  |  |  |  |  |  |  | ◉ |  |  |  |  |
| termin | Ist schon erledigt `termin-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| termin | Neue Frist geben `termin-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| termin | An eine andere Abteilung geben `termin-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| termin | Geht wieder weiter `termin-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| todo | Ist erledigt, mit Nachweis `todo-nachweis` | ◉ | ◉ | ● | ◉ | ◉ | ◉ | ● | ● | ◉ | ◉ | ◉ | ● | ◉ | ◉ | ● |
| todo | Jetzt erinnern `todo-vorgang-erinnern` | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ |
| todo | Ist erledigt `todo-vorgang-erledigt` | ● | ● | ● | ● | ◉ | ● | ● | ● | ● | ● | ◉ | ◉ | ◉ | ◉ | ● |
| todo | Ist schon erledigt `todo-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| todo | Neue Frist geben `todo-vorgang-frist` | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ |
| todo | An eine andere Abteilung geben `todo-vorgang-geben` | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ |
| todo | Geht wieder weiter `todo-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| uebergabe | Letzte Ausgabe stornieren `uebergabe-stueck-storno` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| uebergabe | Ist doch angekommen `uebergabe-uebergabe-doch` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| uebergabe | Jetzt erinnern `uebergabe-uebergabe-erinnern` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| uebergabe | Fehlende Menge neu ausgeben `uebergabe-uebergabe-neu` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| uebergabe | Jetzt erinnern `uebergabe-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| uebergabe | Ist erledigt `uebergabe-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| uebergabe | Nicht angekommen `uebergabe-uebergabe-nicht` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| uebergabe | Ist schon erledigt `uebergabe-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| uebergabe | Neue Frist geben `uebergabe-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| uebergabe | An eine andere Abteilung geben `uebergabe-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| uebergabe | Geht wieder weiter `uebergabe-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| uebernahme | Jetzt erinnern `uebernahme-erinnern` | ◉ | ◉ |  |  |  |  |  |  |  |  | ◉ |  |  |  |  |
| uebernahme | Jetzt erinnern `uebernahme-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| uebernahme | Ist erledigt `uebernahme-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| uebernahme | Ist schon erledigt `uebernahme-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| uebernahme | Neue Frist geben `uebernahme-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| uebernahme | An eine andere Abteilung geben `uebernahme-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| uebernahme | Geht wieder weiter `uebernahme-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| uebernahme | Zuteilung aufheben `uebernahme-weg` | ◉ | ◉ |  |  |  |  |  |  |  |  | ◉ |  |  |  |  |
| uhrzeit | Uhrzeit wie bei der letzten Schicht `uhrzeit-letzte` | ◉ | ◉ |  | ◉ |  |  |  |  |  |  |  |  |  |  |  |
| uhrzeit | Jetzt erinnern `uhrzeit-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| uhrzeit | Ist erledigt `uhrzeit-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| uhrzeit | Beginn und Ende eintragen `uhrzeit-eintragen` | ◉ | ◉ |  | ◉ |  |  |  |  |  |  |  |  |  |  |  |
| uhrzeit | Ist schon erledigt `uhrzeit-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| uhrzeit | Neue Frist geben `uhrzeit-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| uhrzeit | An eine andere Abteilung geben `uhrzeit-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| uhrzeit | Geht wieder weiter `uhrzeit-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| unfall | Fehlende Angaben anfordern `unfall-angaben` | ◉ | ◉ |  |  |  |  |  |  |  |  |  | ◉ |  |  |  |
| unfall | Jetzt erinnern `unfall-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| unfall | Ist erledigt `unfall-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| unfall | Als bearbeitet abschließen `unfall-fertig` | ◉ | ◉ |  |  |  |  |  |  |  |  |  | ◉ |  |  |  |
| unfall | Ist schon erledigt `unfall-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| unfall | Neue Frist geben `unfall-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| unfall | An eine andere Abteilung geben `unfall-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| unfall | Geht wieder weiter `unfall-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| zahlung | Beim Kunden nachfassen `zahlung-nachfassen` | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ |
| zahlung | Jetzt erinnern `zahlung-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| zahlung | Ist erledigt `zahlung-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| zahlung | Als bezahlt eintragen `zahlung-bezahlt` | ◉ | ◉ |  |  |  |  |  |  |  |  |  |  |  | ◉ |  |
| zahlung | Zahlungserinnerung vorbereiten `zahlung-schreiben` | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ |
| zahlung | Ist schon erledigt `zahlung-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| zahlung | Neue Frist geben `zahlung-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| zahlung | An eine andere Abteilung geben `zahlung-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| zahlung | Geht wieder weiter `zahlung-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| zuordnung | Vorschlag annehmen `zuordnung-annehmen` | ◉ | ◉ |  |  |  |  | ◉ |  |  |  |  |  |  |  |  |
| zuordnung | Jetzt erinnern `zuordnung-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| zuordnung | Ist erledigt `zuordnung-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| zuordnung | Auf alle Baustellen verteilen `zuordnung-alle` | ● | ● |  |  |  |  | ● |  |  |  |  |  |  |  |  |
| zuordnung | Andere Baustelle `zuordnung-ort` | ◉ | ◉ |  |  |  |  | ◉ |  |  |  |  |  |  |  |  |
| zuordnung | Ist schon erledigt `zuordnung-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| zuordnung | Neue Frist geben `zuordnung-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| zuordnung | An eine andere Abteilung geben `zuordnung-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| zuordnung | Geht wieder weiter `zuordnung-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| zusage | Jetzt erinnern `zusage-erinnern` | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ | ◉ |
| zusage | Jetzt erinnern `zusage-fahrt-erinnern` | ◉ | ◉ |  | ◉ |  | ◉ |  |  |  |  | ◉ |  |  |  |  |
| zusage | Letzte Ausgabe stornieren `zusage-stueck-storno` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| zusage | Ist doch angekommen `zusage-uebergabe-doch` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| zusage | Jetzt erinnern `zusage-uebergabe-erinnern` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| zusage | Fehlende Menge neu ausgeben `zusage-uebergabe-neu` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| zusage | Jetzt erinnern `zusage-vorgang-erinnern` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| zusage | Ist erledigt `zusage-vorgang-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| zusage | Zusage selbst eintragen `zusage-bestaetigen` | ◉ | ◉ |  | ◉ |  |  |  |  |  |  |  |  |  |  |  |
| zusage | Ersatz suchen `zusage-ersatz` | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  |  |
| zusage | Fährt mit, eintragen `zusage-fahrt-eintragen` | ◉ | ◉ |  | ◉ |  | ◉ |  |  |  |  | ◉ |  |  |  |  |
| zusage | Plan senden `zusage-plan-senden` | ◉ | ◉ |  | ◉ |  |  |  |  |  |  |  |  |  |  |  |
| zusage | Nicht angekommen `zusage-uebergabe-nicht` | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  |  |
| zusage | Ist schon erledigt `zusage-vorgang-doch-erledigt` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| zusage | Neue Frist geben `zusage-vorgang-frist` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| zusage | An eine andere Abteilung geben `zusage-vorgang-geben` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| zusage | Geht wieder weiter `zusage-vorgang-weiter` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
