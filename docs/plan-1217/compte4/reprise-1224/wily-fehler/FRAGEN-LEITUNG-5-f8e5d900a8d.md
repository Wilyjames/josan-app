# 80 questions de direction jamais vues sur le premier lecteur du plan (c4/z0-allgemein-1225 @ f8e5d900a8d)

Z0, 25.12.2026, 21:27. Deux correcteurs qui ne connaissent pas le code, chaque valeur comparée à la base inventée. Sans lecteur de MA-1, sans IA.

| | répond juste | question utile | répond à côté | ouvre un écran | rien |
|---|---|---|---|---|---|
| **80 jamais vues** | **21 (26 %)** | 1 | 43 | 1 | 14 |
| dont tapées | 13 sur 40 | 1 | 20 | 0 | 6 |
| dont comme le micro | 8 sur 40 | 0 | 23 | 1 | 8 |

| sujet | justes |
|---|---|
| jours | 1 sur 20 |
| personnes | 7 sur 14 |
| Baustellen | 3 sur 14 |
| argent | 5 sur 14 |
| véhicules | 3 sur 8 |
| divers | 2 sur 10 |

**Mauvais résultat, dit tel quel.** Le lecteur du plan était juste quand il répondait, mais un seul mot inconnu le faisait abandonner : il n'a presque jamais répondu. Il est refait depuis (0aa87df29d1) : il tolère un mot inconnu et connaît 25 formes de plus. Les questions au plan de cette liste ont maintenant une réponse vraie dans mes essais, mais ces phrases sont vues : seule une nouvelle liste le prouvera (elle est prête, elle passe après la suite de tests).

## Les ratés (maintenant vus)

Jours et Baustellen au plan : Z0, repris. Argent, personnes, véhicules, divers : S2.

| n° | métier | sujet | question | étage | ce qui ne va pas, et la vraie valeur |
|---|---|---|---|---|---|
| i1 | chefin | tag | zwischen den jahren, an welchem tag sind am wenigsten leut draussen? | daten | Nennt Sonntag 27.12. (2 Personen), außerhalb Montag bis Donnerstag; richtig: 28.12. und 31.12. mit je 11. |
| i2 | einsatzleiter | tag | wieviel stund liegen zwischen heut letzte schicht un morgen erste | lesen | Listet nur Freitagsschichten; keine Stunden genannt. Wahr: 0 Stunden, Probeheim endet 06:00, Testdorf beginnt 06:00. |
| i3 | einsatzleiter | tag | Geht die Spätschicht am Dienstag bis nach Mitternacht? | wert | Sagt « keine Nachtschicht geplant »; wahr: Dienstag Probeheim Strecke 22:00–06:00, endet Mittwoch um 06:00. |
| i4 | chefin | tag | war letzten do mehr los als heut | lesen | Tagesbericht von heute statt Vergleich; wahr: gleich viele, 17.12. und 24.12. je 11 Personen. |
| i5 | einsatzleiter | tag | wer hat sowohl 1. feiertag als auch neujahr abbekommen | lesen | Nicht verstanden, Vorschläge ohne Bezug; wahr: dieselben acht Personen an beiden Tagen. |
| i6 | chefin | tag | Wann hatten wir zuletzt einen Tag ganz ohne Schicht? | lesen | Zeigt Personenliste von heute; wahr: seit Planbeginn 13.07.2026 kein Tag ganz ohne Schicht. |
| i7 | einsatzleiter | tag | fr sa so noch löcher? | lesen | Bietet Bußgelder und SA an; wahr: Freitag 25.12. fehlt in Testdorf BÜ ein 100 SI. |
| i8 | chefin | tag | kw 53 gibts die überhaupt un was steht da drin | lesen | Nicht verstanden, bietet nur Zahl der Baustellen an; KW 53 gibt es, mit geplanten Schichten. |
| i9 | einsatzleiter | tag | wer muss am 27. raus und am 28. früh gleich wieder | lesen | Lange Liste zur Verfügbarkeit am 27.12., 28.12. fehlt; wahr: niemand, Ida und Jaro arbeiten montags nicht. |
| i10 | chefin | tag | nikolaus warn wir da draussen un mit wieviel mann | daten | Nimmt heute statt 06.12.; wahr: ja, 2 Personen (Ida Fantasius, Jaro Erfunden) im Übungstal Tunnel. |
| i15 | chefin | person | hat dario schon wieder nen gelben schein geschikt oder is das noch der alte | lesen | Nennt SiPo-Schein statt Krankmeldung; wahr: nur die bisherige vom 23.12., genehmigt bis 27.12.2026. |
| i16 | chefin | person | piet probezeit schon rum? | lesen | Probezeit nicht verstanden, Vorschläge ohne Bezug; Probezeit ist nicht eingetragen. |
| i18 | einsatzleiter | baustelle | probeheim gibts da n plan pdf oder sowas hinterlegt | lesen | Nicht verstanden, Vorschläge zum Einsatzplan; zu Probeheim ist kein Dokument abgelegt. |
| i19 | chefin | baustelle | Muss in Testdorf auch ein Bahnübergangsposten stehen oder reichen normale Posten? | lesen | Zählt Funktionen aller Mitarbeiter; wahr: Testdorf ist mit 325 BÜP und 100 SI geplant. |
| i21 | chefin | baustelle | Auf welcher Baustelle passiert seit Tagen gar nichts mehr? | lesen | Nicht verstanden, fragt nach freien Leuten, Fahrzeugen, Häusern; wahr: Modellingen Hbf, zuletzt 22.12., 23.12. storniert. |
| i22 | einsatzleiter | baustelle | tunnel is tag oder nachtschicht | daten | Stunden der ganzen Firma statt Übungstal Tunnel; wahr: Tagschicht, 06:00–14:00. |
| i23 | chefin | baustelle | beispielhausen läuft das unter eignem auftrag oder hängt des an nem andern projekt | lesen | Antwortet zu Ketten; wahr: Projekt P-9001 (Übung Eins), Auftrag A-9002, Kunde Eins. |
| i24 | einsatzleiter | baustelle | musterstadt langen 2 posten oder wollten die 3 | lesen | Zählt Funktionen aller Mitarbeiter; im Plan stehen für Musterstadt zwei 100 SI und eine 150 SA. |
| i28 | chefin | geld | hat bruno sein vorschuss schon zurück gezahlt | lesen | Sucht Rechnungen statt Vorschuss; wahr: für Bruno ist kein Vorschuss eingetragen. |
| i31 | chefin | geld | Sind geleistete Stunden dabei, für die noch keine Rechnung raus ist? | lesen | Nennt alle geleisteten Stunden (1.530 stimmt), sagt nichts dazu, was noch nicht berechnet ist. |
| i32 | einsatzleiter | fahrzeug | bus 5 kommt der dies jahr noch ausser werkstatt | recht | Abgelehnt, obwohl Einsatzleitung den Fuhrpark lesen darf; wahr: in Werkstatt, kein Rückgabetermin eingetragen. |
| i34 | einsatzleiter | fahrzeug | wo steht der kleinwagen 8 grad un wer hat schlüssel | wert | Niemandem zugeordnet stimmt, aber die Frage nach dem Standort bleibt stillschweigend offen. |
| i36 | chefin | gemischt | Läuft die Miete für den Bagger über die Feiertage weiter? | wert | Kein klares Ja; Bagger fehlt in der Datenbank, 250 € passt nicht: 2×10 €×10 Tage = 200 €. |
| i37 | einsatzleiter | gemischt | absperrbaken bestelt oder liegt das noch rum | wert | Nennt nur Bestand; wahr: 12 Stück am 23.12. bestellt, Lieferung bis 26.12.2026. |
| i39 | einsatzleiter | gemischt | welche mängel hab ich noch offen auf mein namen | wert | Zeigt die einzige offene Abweichung, sagt nicht, dass sie niemandem persönlich zugewiesen ist. |
| i40 | chefin | gemischt | Hat FSG auf unser Angebot schon irgendwas gesagt? | wert | Sagt « FSG finde ich nicht »; FSG steht als Kunde in den Stammdaten, nur ein Angebot fehlt. |
| j1 | einsatzleiter | tag | du sag mal wann sin mer eigentlich am zweiten weihnachtstag fertig also die letzte schicht | lesen | Wochenübersicht statt Uhrzeit; wahr: letzte Schicht am 26.12. endet 14:00, Übungstal Tunnel |
| j2 | chefin | tag | äh ist die erste woche im januar voller als die kommende oder wird das eher mau | lesen | Nicht verstanden; wahr: KW 1 und KW 53 gleich voll, je 60 Einsätze |
| j3 | einsatzleiter | tag | wie schaut des aus die nächsten drei tage hab ich da überall einen der fahren kann | lesen | Nicht sicher verstanden, Vorschläge ohne Bezug zu Fahrern je Schicht |
| j4 | chefin | tag | sag mir mal auf welchen wochentag fällt denn eigentlich der dreikönigstag und ist das bei uns ein feiertag | lesen | Mittwoch, 06.01.2027 stimmt; zweite Hälfte (Feiertag bei uns?) nicht verstanden und nicht beantwortet |
| j5 | chefin | tag | wer war denn am montag nein am dienstag diese woche als allererster da | lesen | Liste der Eingeplanten statt erste Anmeldung; wahr: Joris Fernbach, 06:00, Testdorf BÜ |
| j7 | chefin | tag | der karfreitag nächstes jahr wann ist denn der und haben wir da schon irgendwas zugesagt | lesen | Nicht verstanden; wahr: Karfreitag 26.03.2027, noch keine Schicht geplant |
| j8 | einsatzleiter | tag | heute nacht um zwölf wer steht da noch draußen am gleis | daten | Ganze Tagesliste, Nachtschicht nicht sichtbar; wahr: Arvid Brachfeld, Elif Übungsberg, Falk Demowski, Probeheim 22:00–06:00 |
| j9 | einsatzleiter | tag | was hat sich denn seit gestern früh am plan für nächste woche geändert | daten | Nennt Löschung in KW 52, sagt nichts zu KW 53; Löschung « Probe Büro » ungeprüft |
| j10 | chefin | tag | haben wir vor weihnachten mehr stunden gemacht als in der woche davor so vom gefühl her nicht oder | daten | Stunden vom 25./26.12. statt Vergleich; wahr: KW 52 bisher höchstens 345, KW 51 450 Stunden |
| j11 | chefin | person | der sand mark der enno auf wie viel verschiedenen baustellen hat der sich denn dieses jahr rumgetrieben | lesen | Nicht verstanden; wahr: 2026 nur eine Baustelle, Musterstadt Gbf |
| j12 | einsatzleiter | person | sag mal der sverre oder wie der heißt morgen tal kommt der noch auf seine elf stunden ruhe bis montag früh | lesen | FRAGEKARTE: Nachricht an Sverre statt Ruhezeit; wahr: letzte Schicht 22.12. bis 16:00, Ruhe reicht |
| j15 | chefin | person | ja und der tann reich linus ist der schon mal bei nem unfall dabei gewesen | lesen | 112-Hinweis statt Auskunft; wahr: kein Unfallbericht zu Linus Tannreich gefunden |
| j16 | chefin | person | wer sammelt denn die meisten plusstunden an bei uns | lesen | Schichten über 8 Stunden statt höchstes Guthaben auf dem Arbeitszeitkonto; keine Person, kein Kontostand genannt |
| j17 | einsatzleiter | person | der joris fern bach hat der sich beschwert über irgendwas oder hat der mir geschrieben | wert | « Kann ich nicht sagen » und nur Baustellen-Chat; wahr: keine Nachricht von Joris, nur Vorschussantrag 300 € |
| j18 | einsatzleiter | baustelle | in test dorf am bahnübergang wer löst da eigentlich wen ab am montag | lesen | Abgelaufene Scheine statt Ablösung; wahr: am Montag 28.12. steht in Testdorf BÜ niemand |
| j20 | einsatzleiter | baustelle | muster stadt güterbahnhof war da gestern jemand vom kunden da hat einer was aufgeschrieben | lesen | Kundenliste statt Notiz zum Besuch gestern in Musterstadt Gbf; sagt nicht, dass keine da ist |
| j22 | einsatzleiter | baustelle | im übungs tal in dem tunnel müssen die da irgendwas besonderes mitnehmen oder anziehen | lesen | Nicht verstanden; Knöpfe Stand und Treffpunkt treffen Ausrüstung und Schutzkleidung nicht |
| j23 | chefin | baustelle | welche baustelle kommt denn als nächstes neu dazu und wann gehts da los | daten | Nur KW 52 statt danach, dann Fahrten vom 25.12.; wahr: bis 10.01. keine neue Baustelle geplant |
| j24 | einsatzleiter | baustelle | model ingen hauptbahnhof wie viel mann wolltn wir da stellen und wie viel stehn wirklich drin | lesen | Nicht verstanden; wahr: KW 53 Montag bis Mittwoch je 2 Posten, beide besetzt |
| j25 | chefin | geld | ist denn heute noch irgendwo geld eingegangen oder tut sich da nix mehr | lesen | Nicht verstanden, Vorschläge ohne Bezug; wahr: kein Zahlungseingang, 3 Rechnungen offen |
| j26 | chefin | geld | gibts eigentlich rechnungen die ich geschrieben hab aber die sind noch gar nicht rausgeschickt | lesen | Fehlende statt geschriebene, nicht versandte Rechnungen; wahr: UE-1 bis UE-3 geschrieben, kein Versand vermerkt |
| j27 | chefin | geld | ähm bei infra go haben wir denen eigentlich schon mal ne mahnung schicken müssen | daten | Knopf « Welche Mahnungen sind draußen? » verliert InfraGo; keine Antwort; wahr: keine Mahnung in den Daten |
| j28 | chefin | geld | was geht denn im monat so für die ganzen betten drauf | lesen | Bettenbelegung statt Kosten; wahr: 480 + 240 + 360 = 1.080 € im Monat |
| j30 | chefin | geld | diese zuschläge für sonntag und feiertag was hat uns das im dezember schon extra gekostet | lesen | Erklärt Zuschlagsregeln statt Summe für Dezember; kein Betrag genannt |
| j31 | chefin | geld | wie viel müsst ich denn ende dezember an löhnen überweisen so alle zusammen | wert | 10.933 € zählt nur geleistete Schichten; mit Plan bis 31.12. etwa 13.900 € plus Zuschläge |
| j33 | chefin | fahrzeug | haben wir eigentlich autos die nur rumstehen | lesen | Liste aller 8 Fahrzeuge; wahr: Kleinwagen 8 (XX-UE 107) ohne Fahrer, Bus 5 in Werkstatt |
| j34 | einsatzleiter | fahrzeug | wer nimmt denn am montag den piet mit nach probe heim und wie viel plätz sin da noch im auto | daten | Keine Fahrt für Piet am Montag stimmt; freie Plätze aber für Freitag 25.12. statt Montag |
| j35 | chefin | fahrzeug | das kennzeichen mit der hundert eins hinten welcher wagen is das nochmal und wer hat den | daten | Alle 8 Fahrzeuge statt XX-UE 101; wahr: Kastenwagen 2, Linus Tannreich, steht nur in der Liste |
| j37 | chefin | gemischt | liegt bei mir noch irgendwas rum wo ich ja oder nein sagen muss vor den feiertagen | wert | Nur 2 Sachen; es fehlen offene Anträge: Urlaub Oda, Vorschuss Joris 300 €, Tausch Arvid |
| j38 | einsatzleiter | gemischt | wer hat denn meine nachricht wegen äh wegen montag noch gar nicht gelesen | wert | Verweist aufs Öffnen der Nachricht, nennt dann fremde ungelesene Post; keine Mitteilung zu Montag gefunden |
| j39 | chefin | gemischt | was hat denn der prüfer beim letzten audit eigentlich bemängelt | lesen | Eigene Lückenliste statt letztes Audit; wahr: kein Audit-Ergebnis in den Daten |
| j40 | chefin | gemischt | der mietvertrag von der wohnung modell bis wann können wir da eigentlich noch kündigen | lesen | FRAGEKARTE: Vertrag beenden statt Kündigungsfrist; Vertragsende 12.07.2027 stimmt, Frist nicht eingetragen |
