# 80 autres questions de direction jamais vues (c4/z0-allgemein-1225 @ 4a225b5ea9d, réuni avec le train 56 de 21:42)

Z0, 25.12.2026, 22:20. Deux correcteurs qui ne connaissent pas le code, chaque valeur comparée à la base inventée. Sans lecteur de MA-1, sans IA.

| | répond juste | répond à côté | rien |
|---|---|---|---|
| **80 jamais vues** | **22 (28 %)** | 38 | 20 |
| dont tapées | 14 sur 40 | 18 | 8 |
| dont comme le micro | 8 sur 40 | 20 | 12 |

| sujet | justes |
|---|---|
| jours | 7 sur 20 |
| personnes | 4 sur 14 |
| Baustellen | 1 sur 14 |
| argent | 4 sur 14 |
| véhicules | 2 sur 8 |
| divers | 4 sur 10 |

**C'est moins qu'au passage d'avant (38 %).** Cette liste demande plus souvent des choses sans champ dans l'app : Streckennummer, parking, Abnahme, Krankenkasse, Abmahnung, entretien annuel, deuxième clé, container, Fahrdienstleiter. Près de 30 des 58 ratés sont de ce genre : Wily répond autre chose au lieu de dire « die App führt das nicht ».

Trois fautes venaient de mon lecteur du plan : m15 (nombre d'employés), m17 (Wunschfrei), n16 (dernier entretien, il donnait la dernière Schicht).

## Corrigé depuis par Z0, a832c7fe343 (la suite entière tourne)

- 37 choses sans champ sont reconnues dans la phrase et reçoivent la vraie réponse, dans tous les profils du bureau.
- Un mot long inconnu rend la question à son domaine : le lecteur du plan ne répond plus à sa place.
- m2, m9, n2, n24 lus au plan. Ces phrases sont vues, elles ne prouvent rien : une liste neuve suit.

## Les ratés (maintenant vus)

| n° | métier | sujet | question | étage | ce qui ne va pas, et la vraie valeur |
|---|---|---|---|---|---|
| m2 | einsatzleiter | tag | wer muss nexte woche zwischen mehreren baustelln wechseln | lesen | „nexte“ als Name gelesen; wahr: niemand wechselt in KW 53 |
| m5 | chefin | tag | Hat gestern irgendwo eine Schicht länger gedauert als geplant? | lesen | Sagt „Ja“ und listet Schichten; wahr: keine dauerte länger als geplant |
| m6 | einsatzleiter | tag | gestern pause bei wem nich eingetragn | lesen | Ruhezeit statt Pause beantwortet; nennt keine Person zur Pause |
| m7 | chefin | tag | Wann ist die nächste Betriebsversammlung eingetragen? | lesen | Fragt nach Kosten; wahr: keine Betriebsversammlung eingetragen |
| m8 | einsatzleiter | tag | sa schicht wer hat noch net bestätigt | daten | Ganze Woche statt Samstag; wahr: Ida Fantasius und Jaro Erfunden haben beide bestätigt |
| m9 | chefin | tag | wer war an allen 4 adventsonntagen drausen | lesen | Zeigt Plan von heute; wahr: Ida Fantasius und Jaro Erfunden |
| m10 | einsatzleiter | tag | Welche Stunden von gestern muss ich noch freigeben? | lesen | Staffelstab statt Stunden; wahr offen: Alba Testmann, Cleo Musterfeld, Elif Übungsberg |
| m11 | chefin | person | Welche E-Mail-Adresse haben wir von Cleo? | lesen | Wohnadresse statt E-Mail genannt; wahr: keine E-Mail eingetragen |
| m12 | chefin | person | gesa vertrag unterschriebn zurück?? | lesen | Ablauf von Dokumenten statt Vertrag; wahr: kein Arbeitsvertrag hinterlegt |
| m15 | chefin | person | Wie viele Mitarbeiter haben wir zurzeit überhaupt? | lesen | Nennt 3 gerade Arbeitende; wahr: 24 Mitarbeiter insgesamt |
| m16 | chefin | person | dario welche krankenkase | lesen | Abwesenheiten statt Krankenkasse; wahr: keine Krankenkasse eingetragen |
| m17 | einsatzleiter | person | Hat Linus für Januar Wunschfrei eingetragen? | lesen | Nennt Schichten statt Wunschfrei; wahr: kein Wunsch eingetragen |
| m18 | einsatzleiter | baustelle | modellingen wo könn die leut parken | lesen | Nicht verstanden; wahr: kein Parkplatz hinterlegt |
| m20 | einsatzleiter | baustelle | probeheim streckennr u km von bis | lesen | Stand der Baustelle; wahr: Adresse „Strecke 0000 Probeheim“, Kilometer nicht eingetragen |
| m21 | chefin | baustelle | Will der Kunde in Musterstadt ab Januar mehr Leute haben als jetzt? | lesen | Kundenliste statt Bedarf; nennt 6 Kunden, Stammdaten haben 3; Januar weiter 3 Leute |
| m22 | einsatzleiter | baustelle | Wie schnell fahren die Züge auf dem Nachbargleis in Testdorf? | lesen | Nicht verstanden; wahr: keine Geschwindigkeit hinterlegt |
| m23 | einsatzleiter | baustelle | welche mängel sin über der frist | lesen | Allgemeine Bewertungsfrist; wahr: kein Mangel überfällig, einziger offener hat Frist 28.12. |
| m24 | chefin | baustelle | tunnel wann is abnahme mitm kunden | lesen | „abnahme“ als Name gelesen; wahr: kein Abnahmetermin eingetragen |
| m26 | chefin | geld | was is im 3. quartal unterm strich übrig bliebn | lesen | Nicht verstanden, Vorschläge zu Fahrzeugen und freien Leuten |
| m29 | chefin | geld | Ist der November für Probeheim schon komplett abgerechnet? | lesen | Lohn-Monat statt Rechnungen; wahr: nur UE-2 (1,00 €, 12.12.), ohne Leistungszeitraum |
| m31 | chefin | geld | Welche Rechnungen wurden nur zum Teil bezahlt? | lesen | Listet unbezahlte Rechnungen; wahr: keine ist teilweise bezahlt, Eingang überall 0 |
| m32 | einsatzleiter | fahrzeug | zweitschlüsel kombi 4 wo is der | lesen | Status und Zuordnung statt Zweitschlüssel; wahr: kein Zweitschlüssel eingetragen |
| m33 | chefin | fahrzeug | Was zahlen wir im Jahr an Versicherung für alle Fahrzeuge? | lesen | Panne statt Versicherung; wahr: keine Versicherungsbeiträge eingetragen |
| m35 | chefin | fahrzeug | Mit welchem Auto gab es dieses Jahr die meisten Strafzettel? | lesen | Nicht verstanden, Knöpfe treffen „je Fahrzeug“ nicht; wahr: keine Bußgelder eingetragen |
| m37 | chefin | gemischt | was is an bestellungn grad no unterwegs | wert | Nennt Aufgabe „Material bestellen“; wahr: 12 Absperrbaken, bestellt 23.12., Lieferung bis 26.12. |
| m39 | einsatzleiter | gemischt | wer war zuletzt am lager u was hat er mitgnommen | lesen | Fragt nach Namen; wahr: Arvid Brachfeld, 23.12., 2 Rottenwarngeräte |
| n2 | chefin | tag | die zweite kalender woche im januar wie viel stunden sind denn da äh schon eingeplant so alles zusammen | daten | Ganzer Januar (540 Std.) statt KW 2; für 11.–17.01.2027 ist kein Plan da |
| n5 | chefin | tag | gibts im februar tage wo mir mehr wie zwei leut gleichzeitig im urlaub haben | daten | Februar nicht beantwortet; „kein Urlaubsantrag wartet“ falsch: Oda Skizze, 31.12. bis 04.01., eingereicht |
| n6 | einsatzleiter | tag | am montag nee am dienstag war das wer ist denn da für wen eingesprungen | lesen | Zeigt Tagesplan vom 22.12. statt wer für wen eingesprungen ist |
| n7 | chefin | tag | ähm zwischen den jahren wer hockt denn da am dreißigsten im büro | lesen | Nennt 11 freie Leute statt Bürodienst; dazu ist nichts eingetragen |
| n8 | einsatzleiter | tag | am siebten äh am achten januar brauchen wir da mehr leute als wir überhaupt da haben | daten | Falscher Tag, 07.01. statt 08.01.; auch 07.01. fehlt niemand, alle 11 Posten besetzt |
| n9 | chefin | tag | an welchem wochen tag melden sich die leut denn am meisten krank ist das wirklich immer der montag | lesen | Frage als Auftrag für die Verwaltung genommen, kein Wochentag genannt |
| n12 | einsatzleiter | person | der falk demo ski hat der seinen hör test und den seh test noch gültig | lesen | Nicht verstanden, Vorschläge treffen nicht; Hörtest und Sehtest sind nicht eingetragen |
| n13 | chefin | person | haben wir der cleo muster feld eigentlich mal ne abmahnung geschrieben | lesen | Antwortet über Chats der Baustellen statt Abmahnung; keine Abmahnung eingetragen |
| n14 | einsatzleiter | person | wer wohnt denn von unsere leut am nächsten an test dorf dran falls da mal schnell einer hin muss | lesen | Antwortet über Bettenbedarf statt nächstem Wohnort zu Testdorf BÜ |
| n15 | chefin | person | ja und nächstes jahr hat da einer jubiläum also fünf jahre oder zehn jahre bei uns | lesen | Nicht verstanden; Eintrittsdaten sind nicht eingetragen |
| n16 | chefin | person | mit dem bruno probst äh probe wann hab ich mich da das letzte mal hingesetzt zum mitarbeiter gespräch | lesen | Nennt letzten Arbeitstag statt Mitarbeitergespräch; kein Gespräch eingetragen |
| n18 | einsatzleiter | baustelle | in beispiel hausen haben die da eigentlich nen container zum aufwärmen und ähm ein klo | lesen | Nicht verstanden, Vorschläge treffen nicht; Container und Toilette sind nicht eingetragen |
| n19 | chefin | baustelle | welche baustell hängt denn grad hinterm zeit plan her | lesen | Nennt Stunden über dem Soll (Zahlen stimmen) statt Rückstand im Zeitplan in Tagen |
| n20 | einsatzleiter | baustelle | modell ingen am haupt bahnhof wie erreich ich denn da den fahr dienst leiter | lesen | Nicht verstanden, Vorschläge ohne Fahrdienstleiter; keine Telefonnummer eingetragen |
| n21 | chefin | baustelle | hat sich der kunde vom übungs tal tunnel dieses jahr mal beschwert bei uns | daten | Übungstal Tunnel und Jahr 2026 fehlen, nur „keine offen“; wahr: keine Beschwerde eingetragen |
| n22 | einsatzleiter | baustelle | was bauen die denn da in probe heim grad überhaupt schienen oder äh ober leitung | lesen | Nicht verstanden, Vorschläge treffen nicht; Art der Bauarbeiten ist nicht eingetragen |
| n23 | einsatzleiter | baustelle | test dorf nein muster stadt mein ich wie wird denn da gesichert mit absperrung oder mit posten | lesen | Zeigt Materialbestand statt Sicherungsverfahren; dafür ist nichts eingetragen |
| n24 | chefin | baustelle | von denen die grad laufen welche baustelle ham mer denn da schon am allerlängsten | lesen | Antwortet über Ketten statt der am längsten laufenden Baustelle |
| n25 | chefin | geld | die fremd firmen also die sub unternehmer was haben wir denen dieses jahr bezahlt | lesen | Nicht verstanden, Vorschläge zu Schutzausrüstung und Fahrzeug; keine Nachunternehmerkosten eingetragen |
| n26 | chefin | geld | ähm wann geht denn der lohn für dezember raus an die leut | lesen | Listet fehlende Abrechnungen statt Auszahlungstag; Auszahlungstag ist nicht eingetragen |
| n27 | chefin | geld | was nehmen wir denn so ein pro arbeits stunde sagen wir oktober nee november | lesen | Nennt nur Stunden im November (1.897,5 stimmt), kein Umsatz pro Stunde |
| n28 | chefin | geld | die angebote wo die kunden nein gesagt haben was wär das denn an geld gewesen dieses jahr | wert | „Angebote führt die App nicht“ falsch: 328 Angebote in den Dokumenten, keines abgelehnt |
| n29 | chefin | geld | sag amol das weihnachts geld was hat mich das jetz insgesamt gekostet | lesen | Frage als Auftrag genommen, will Aufgabe aufschreiben; kein Weihnachtsgeld eingetragen |
| n30 | chefin | geld | hat uns eigentlich ein kunde mal ne rechnung gekürzt oder äh reklamiert dieses jahr | lesen | Nennt abgelehnte Leistungsnachweise (2, stimmt) statt Rechnungen; keine Kürzung eingetragen |
| n31 | chefin | geld | schuhe jacken helme das ganze zeug was haben wir da dieses jahr ausgegeben | wert | Sagt nur „kein Artikel angelegt“ (stimmt), nichts zu Ausgaben; keine Bestellung eingetragen |
| n32 | einsatzleiter | fahrzeug | im kombi drei äh im kombi vier ist da der verbands kasten noch gut oder abgelaufen | lesen | Nicht verstanden, Vorschläge treffen nicht; Verbandskasten ist nicht eingetragen |
| n33 | chefin | fahrzeug | der klein wagen acht darf der eigentlich auch privat gefahren werden | lesen | Frage als Auftrag für den Fuhrpark genommen; private Nutzung ist nicht eingetragen |
| n34 | einsatzleiter | fahrzeug | haben wir für den bus fünf jetz nen leih wagen solang der in der werkstatt steht | wert | Sagt nur Werkstatt (stimmt), nichts zum Leihwagen; kein gemietetes Fahrzeug eingetragen |
| n37 | einsatzleiter | gemischt | der linus tann reich mit wem liegt der denn auf dem zimmer | lesen | Nennt Arbeitskollegen statt Unterkunft; wahr: Wohnung Modell mit Cleo Musterfeld und Dario Beispiel |
| n38 | chefin | gemischt | so sachen wo beinah was passiert wär wie viel haben die leut da dieses jahr gemeldet | lesen | Fragt nach einem Gerät statt Beinaheunfällen; keiner eingetragen |
| n39 | einsatzleiter | gemischt | warn westen in l nein in x l wie viel liegen denn da noch im lager | lesen | Fragt nach Artikel, Warnweste fehlt in der Auswahl; keine Warnweste im Lager eingetragen |
| n40 | chefin | gemischt | unser zertifikat vom qualitäts management wie lang gilt das denn noch | lesen | Nennt Scheine der Mitarbeiter statt Firmenzertifikat; dafür ist nichts eingetragen |
