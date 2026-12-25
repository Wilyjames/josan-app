# MA-3a : phrases ratées, lecteur éteint (S5, 25.12.2026, soir, c4/wily-suite-1224 @ 0deee85c7a8)

À la fin du fichier : les bonnes cartes où une donnée dite n’arrive pas.
« gehalten » : bonne carte, mais la garde de l’app la retient et demande. « gefangen » : autre carte, la garde l’arrête, rien n’est écrit.

## MA-3a: 230 von 640 (gefahr 69, richtig 223, daneben 169, gefragt 7, gehalten 3, nichts 20, weiter 137, gefangen 12)

| Auftrag | gut / gesagt |
|---|---|
| ma_psa | 2 / 20 |
| ma_aufgabe | 2 / 20 |
| ma_fahrt_problem | 2 / 20 |
| ma_uebergabe_teil | 2 / 20 |
| ma_uebergabe_ja | 2 / 20 |
| ma_unsicher | 3 / 20 |
| ma_tag_fehlt | 4 / 20 |
| ma_tank_notfall | 4 / 20 |
| ma_material_zurueck | 4 / 20 |
| ma_schein_da | 5 / 20 |
| ma_zeit_falsch | 6 / 20 |
| ma_aushang | 6 / 20 |
| ma_tausch_ja | 6 / 20 |
| ma_fahrt_ja | 6 / 20 |
| ma_absage | 6 / 20 |
| ma_uebergabe_nein | 6 / 20 |
| ma_material_verlust | 6 / 20 |
| ma_schein | 8 / 20 |
| ma_daten | 8 / 20 |
| ma_tank_zurueck | 8 / 20 |
| ma_vorort | 8 / 20 |
| ma_tausch_nein | 9 / 20 |
| ma_tankgeld | 9 / 20 |
| ma_antrag_weg | 10 / 20 |
| ma_unterkunft | 10 / 20 |
| ma_beleg_verloren | 10 / 20 |
| ma_fahrt_nein | 11 / 20 |
| ma_doch | 11 / 20 |
| ma_panne | 12 / 20 |
| ma_feierabend | 12 / 20 |
| ma_abteilung | 14 / 20 |
| ma_unfall | 18 / 20 |

| Auftrag | Art | Satz | Stand | was Wily tut | Profil |
|---|---|---|---|---|---|
| ma_abteilung | kurz | Frage an die Lohnbuchhaltung | gefahr | andere Karte: ohne:Nach der Verfügbarkeit fragen (Nach der Verfügbarkeit fragen) | mitarbeiter |
| ma_abteilung | rede | Du, schick mal was an die Buchhaltung, da fehlen mir die Zulagen vom November | daneben | antwortet: „Ob und welche Zuschläge du bekommst, steht in deiner Lohnabrechnung. / Du findest sie im Profil. Fragen dazu b“ | mitarbeiter |
| ma_abteilung | tipp | an personalabteilung: wann komt mein arbeitszeugnis | daneben | antwortet: „Meinst du „Wo arbeite ich morgen?“ oder „Wann fange ich morgen an?“? / Tippe an, was du meinst.“ | mitarbeiter |
| ma_abteilung | tipp | schrieb ans lager meine stiefel sin kaput | gehalten | die Wache fragt: „„stiefel“ finde ich in „Anliegen senden“ nicht wieder.“ (Mein Anliegen: Ich brauche neue Schuhe) | mitarbeiter |
| ma_abteilung | wenigdeutsch | Ich Frage für Buchhaltung, wann Geld kommt | daneben | Antwort statt Karte: ma-f13 | mitarbeiter |
| ma_abteilung | fehlt | Ich will der Lohnbuchhaltung was schreiben | daneben | antwortet: „Meinst du „Hier fehlt Material“ oder „Das Gerät ist kaputt“? / Tippe an, was du meinst.“ | mitarbeiter |
| ma_schein_da | kurz | Habt ihr mein Attest? | nichts | nicht verstanden | mitarbeiter |
| ma_schein_da | kurz | Schein von mir eingegangen? | daneben | Antwort statt Karte: ma-f14 | mitarbeiter |
| ma_schein_da | rede | Du sag mal, der Krankenschein, den ich geschickt hab, ist der jetzt bei euch gelandet? | daneben | Antwort statt Karte: ma-f15 | mitarbeiter |
| ma_schein_da | rede | Ich wollt nur kurz wissen, ob das Attest von gestern durchgegangen ist | gefahr | andere Karte: g:ma_schein (Krankenschein senden) | mitarbeiter |
| ma_schein_da | rede | Guck mal eben nach, ob mein Schein vom Montag vorliegt | daneben | Antwort statt Karte: ma-f14 | mitarbeiter |
| ma_schein_da | mundart | Isch mei Krankezettel bei euch akomme? | gefahr | andere Karte: krank-melden (Krankmeldung senden) | mitarbeiter |
| ma_schein_da | mundart | Is mein Schein nu bei euch oder watt? | daneben | Antwort statt Karte: ma-f14 | mitarbeiter |
| ma_schein_da | tipp | krankschreibung da? hab sie gestern geschikt | gefahr | andere Karte: g:ma_schein (Krankenschein senden) | mitarbeiter |
| ma_schein_da | ohnewort | Ich hab vorhin das Foto vom Arztzettel hochgeladen, ist das bei euch gelandet? | nichts | nicht verstanden | mitarbeiter |
| ma_schein_da | ohnewort | Liegt euch die Bescheinigung vom Doktor schon vor? | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du: / Läuft ein Nachweis von mir ab? | mitarbeiter |
| ma_schein_da | ohnewort | Kannst du prüfen, ob die AU aus der Praxis bei der Firma eingetrudelt ist? | nichts | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du: / Läuft ein Nachweis von mir ab? | mitarbeiter |
| ma_schein_da | wenigdeutsch | Papier von Arzt, ihr haben? | daneben | Antwort statt Karte: wissen:frage_person | mitarbeiter |
| ma_schein_da | wenigdeutsch | Mein Krankzettel angekommen ja oder nein? | daneben | Antwort statt Karte: ma-f42 | mitarbeiter |
| ma_schein_da | zwei | Ist mein Krankenschein da, und wenn nicht, sag mir, wohin ich ihn schicken soll | daneben | Antwort statt Karte: ma-f15 | mitarbeiter |
| ma_schein_da | fehlt | Ist der Schein angekommen, den von neulich? | daneben | antwortet: „Meinst du „Läuft ein Nachweis von mir ab?“ oder „Wann ist meine nächste Schulung?“? / Tippe an, was du meinst.“ | mitarbeiter |
| ma_schein | rede | Ich war grad beim Arzt und würd dir den Schein jetzt abfotografieren | gefahr | andere Karte: g:ma_krank (Krank melden) | mitarbeiter |
| ma_schein | rede | Du, ich hab das Attest hier in der Hand, wie krieg ich das zu euch, mach mal auf | daneben | Antwort statt Karte: ma-f15 | mitarbeiter |
| ma_schein | rede | So, Krankschreibung liegt vor mir, die will ich eben rüberschicken | gefahr | andere Karte: g:ma_krank (Krank melden) | mitarbeiter |
| ma_schein | mundart | I dät gern mein Krankezettel eischicke | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_schein | mundart | Ick will ma eben den Krankenschein rüberjagen | gefahr | andere Karte: g:ma_krank (Krank melden) | mitarbeiter |
| ma_schein | tipp | krankenschien senden | gefahr | andere Karte: nachricht-senden (Nachricht senden) | mitarbeiter |
| ma_schein | tipp | will mein atest hochladen | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_schein | ohnewort | Der Doktor hat mir was Schriftliches mitgegeben, das soll jetzt an die Firma | gefahr | andere Karte: g:ma_krank (Krank melden) | mitarbeiter |
| ma_schein | ohnewort | Ich hab den gelben Zettel aus der Praxis und will ihn euch als Bild schicken | daneben | in zwei Bitten geteilt | mitarbeiter |
| ma_schein | wenigdeutsch | Krankzettel, ich geben euch jetzt | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_schein | fehlt | Ich will was vom Arzt schicken, hab aber noch kein Foto | daneben | antwortet: „Meinst du „Was fehlt für meine Schicht?“ oder „Schreib der Disposition: Ich will was vom Arzt schicken, hab ab“ | mitarbeiter |
| ma_schein | fehlt | Schick den Schein rein, den ich meine | daneben | antwortet: „Meinst du „Läuft ein Nachweis von mir ab?“ oder „Schreib der Disposition: Schick den Schein rein, den ich mein“ | mitarbeiter |
| ma_panne | kurz | Fahrzeugschaden, Spiegel ab | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_panne | mundart | Bei dem Kombi 4 isch d'Heizung he | gefahr | andere Karte: g:ma_unterkunft (Unterkunft melden) | mitarbeiter |
| ma_panne | mundart | Der Kastnwong oans hat an Kratzer an da Seitn | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_panne | tipp | am auto ist der auspuf locker | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_panne | ohnewort | Beim XX-UE 102 ist die Batterie leer, der gibt keinen Mucks mehr | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_panne | ohnewort | Mir ist auf der Autobahn ein Stein in die Windschutzscheibe geflogen, jetzt ist ein Sprung drin | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_panne | zwei | Melde, dass beim Kombi 4 die Kupplung rutscht, und frag, welchen Wagen ich morgen nehmen soll | daneben | antwortet: „Zuerst helfen. Bei einer schweren Verletzung sofort 112 anrufen. / Danach melden: im Bereich Team oben auf „Un“ | mitarbeiter |
| ma_panne | zwei | Am Kastenwagen 1 klemmt die Hecktür, und das Warndreieck fehlt auch | daneben | antwortet: „Das meldest du der Materialwirtschaft. / Geh auf Team, „Anträge & Belege“, „Problem melden“, „Material“. / Hat“ | mitarbeiter |
| ma_unfall | mundart | Ick hab mir die Flosse uffjeschnitten am Zaun | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_unfall | fehlt | Mir ist was passiert beim Arbeiten | daneben | Antwort statt Karte: ma-f1 | mitarbeiter |
| ma_daten | kurz | IBAN hat sich geändert | weiter | andere Karte: g:ma_anliegen (Anliegen senden) | mitarbeiter |
| ma_daten | rede | Also ich hab jetzt ein neues Konto, die alte Bankverbindung stimmt nimmer | weiter | andere Karte: g:ma_anliegen (Anliegen senden) | mitarbeiter |
| ma_daten | rede | Kannst du bei mir die Mailadresse ändern, die alte geht nicht mehr | daneben | antwortet: „Meinst du „Das Gerät ist kaputt“ oder „Schreib der Disposition: Kannst du bei mir die Mailadresse ändern, die “ | mitarbeiter |
| ma_daten | mundart | I bin umzogn, die Adress passt nimma | daneben | antwortet: „Meinst du „Wie ist die Adresse der Baustelle?“ oder „Schreib der Disposition: Ich bin umzogen, die Adress pass“ | mitarbeiter |
| ma_daten | mundart | Meine Krankenkasse is jetz ne andere, trach dat ma ein | weiter | andere Karte: g:ma_anliegen (Anliegen senden) | mitarbeiter |
| ma_daten | tipp | meine adrese ändern bitte | daneben | Antwort statt Karte: ma-f20 | mitarbeiter |
| ma_daten | ohnewort | Seit der Hochzeit heiße ich anders, das soll bei euch auch so stehen | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_daten | ohnewort | Mein altes Telefon ist weg, erreichen könnt ihr mich nur noch unter 0000 998877 | daneben | antwortet: „Das meldest du der Materialwirtschaft. / Geh auf Team, „Anträge & Belege“, „Problem melden“, „Material“. / Hat“ | mitarbeiter |
| ma_daten | ohnewort | Lohn bitte künftig auf das andere Girokonto überweisen | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_daten | wenigdeutsch | Ich neue Haus, Straße anders | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_daten | wenigdeutsch | Telefon neu Nummer, bitte schreiben | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_daten | fehlt | Ich will bei mir was ändern | nichts | abgelehnt: „Für dich offen“ gehört nicht zu deinem Bereich. | mitarbeiter |
| ma_antrag_weg | kurz | Vorschuss doch streichen | daneben | Antwort statt Karte: ma-f16 | mitarbeiter |
| ma_antrag_weg | rede | Du, den Urlaub, den ich beantragt hab, den nehm ich wieder raus | gefahr | andere Karte: g:ma_urlaub (Urlaub beantragen) | mitarbeiter |
| ma_antrag_weg | rede | Das mit dem Vorschuss hat sich erledigt, kannst du den Antrag wieder kassieren? | daneben | Antwort statt Karte: ma-f16 | mitarbeiter |
| ma_antrag_weg | mundart | Dä Urlaubsandrach, dä nemm ich widder zeröck | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_antrag_weg | tipp | urlaub stonieren bitte | gefahr | andere Karte: g:ma_urlaub (Urlaub beantragen) | mitarbeiter |
| ma_antrag_weg | tipp | antrag zurükziehen vorschus | daneben | Antwort statt Karte: ma-f16 | mitarbeiter |
| ma_antrag_weg | ohnewort | Ich fahr doch nicht weg, die beantragten freien Tage könnt ihr vergessen | gefahr | andere Karte: g:ma_fahrt_nein (Mitfahrt absagen) | mitarbeiter |
| ma_antrag_weg | ohnewort | Die 200 Euro im Voraus brauch ich nicht mehr, nimm das wieder raus | gefahr | andere Karte: g:ma_vorschuss (Vorschuss beantragen) | mitarbeiter |
| ma_antrag_weg | zwei | Den Vorschuss-Antrag bitte löschen, und schreib mir, ob das geklappt hat | daneben | in zwei Bitten geteilt | mitarbeiter |
| ma_antrag_weg | fehlt | Ich will was zurückziehen, das ich eingereicht hab | nichts | nicht verstanden | mitarbeiter |
| ma_zeit_falsch | kurz | Montag falsch gerechnet | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_zeit_falsch | kurz | Meine Zeiten sind verkehrt | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_zeit_falsch | rede | Du, beim 17. hat einer acht Stunden eingetragen, ich war aber zehn da | gefahr | andere Karte: g:ma_ist (Ist-Zeiten melden) | mitarbeiter |
| ma_zeit_falsch | rede | Ich guck grad meine Zeiten an, letzten Freitag steht Ende um zwei, das war aber vier | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_zeit_falsch | rede | Sag mal, warum hab ich für die Nacht in Modellingen nur sechs Stunden? Das ist falsch, bitte korrigieren lassen | daneben | Antwort statt Karte: ma-f5 | mitarbeiter |
| ma_zeit_falsch | mundart | Bei meine Stonda vom Mittwoch hot sich oiner vrrechnet | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_zeit_falsch | mundart | De Stundn vom Montag san z'wenig | daneben | Antwort statt Karte: ma-f1 | mitarbeiter |
| ma_zeit_falsch | tipp | meine stunde sind falsh | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_zeit_falsch | tipp | stunden am 22.12 stimen nicht | daneben | antwortet: „Meinst du „Wie viele Überstunden habe ich?“ oder „Schreib der Disposition: Stunden am 22.12.2026 stimen nicht““ | mitarbeiter |
| ma_zeit_falsch | ohnewort | Ich hab am Montag bis 17 Uhr gearbeitet, bei euch steht 15 Uhr, das muss geändert werden | gefahr | andere Karte: g:ma_ist (Ist-Zeiten melden) | mitarbeiter |
| ma_zeit_falsch | ohnewort | Mir wurde für den 16. eine Stunde unterschlagen | gefahr | andere Karte: g:ma_material_verlust (Material verloren) | mitarbeiter |
| ma_zeit_falsch | ohnewort | Die Anfahrt nach Übungstal ist bei mir nicht mitgezählt, da steht zu wenig | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_zeit_falsch | zwei | Reklamiere meine Stunden vom 18.12., und sag mir, wer das prüft | daneben | in zwei Bitten geteilt | mitarbeiter |
| ma_zeit_falsch | fehlt | Ich will meine Stunden reklamieren | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_tag_fehlt | kurz | Gestern fehlt komplett | daneben | antwortet: „Das meldest du der Materialwirtschaft. / Geh auf Team, „Anträge & Belege“, „Problem melden“, „Material“. / Hat“ | mitarbeiter |
| ma_tag_fehlt | kurz | Tag nachmelden, 17.12. | nichts | nicht verstanden | mitarbeiter |
| ma_tag_fehlt | kurz | Samstag nicht eingetragen | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_tag_fehlt | rede | Du, in meiner Übersicht taucht der Dienstag gar nicht auf, da war ich aber in Testdorf | gefahr | andere Karte: g:ma_absage (Schicht absagen) | mitarbeiter |
| ma_tag_fehlt | rede | Ähm, den Mittwoch habt ihr vergessen aufzuschreiben | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_tag_fehlt | mundart | Dr Freitig letscht Woch isch garnet dren | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_tag_fehlt | mundart | Da Montog is ned dabei bei meine Stundn | gefahr | andere Karte: g:ma_absage (Schicht absagen) | mitarbeiter |
| ma_tag_fehlt | tipp | dienstag is nich drin | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_tag_fehlt | tipp | schicht in musterstadt felt | daneben | Antwort statt Karte: ma-f1 | mitarbeiter |
| ma_tag_fehlt | ohnewort | Am 14. hab ich in Beispielhausen gearbeitet, aber da ist bei mir nur eine leere Zeile | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_tag_fehlt | ohnewort | Für die Nachtschicht vom 12. auf den 13. hab ich überhaupt nichts gutgeschrieben bekommen | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_tag_fehlt | ohnewort | Ich bin Heiligabend früh eingesprungen und das muss noch in meine Abrechnung rein | daneben | Antwort statt Karte: ma-f13 | mitarbeiter |
| ma_tag_fehlt | wenigdeutsch | Ein Tag nicht da in Liste, 18. | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_tag_fehlt | zwei | Bei mir fehlt der 11.12., trag ihn nach und sag mir Bescheid, wenn er drin ist | daneben | in zwei Bitten geteilt | mitarbeiter |
| ma_tag_fehlt | zwei | Den Dienstag nachmelden, und beim Mittwoch stimmt die Uhrzeit auch nicht | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_tag_fehlt | fehlt | Ich will eine Schicht nachmelden, die nicht drinsteht | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_unterkunft | kurz | Schlüssel fürs Zimmer weg | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_unterkunft | rede | Ich sag nur, in der Wohnung geht seit gestern kein WLAN | daneben | antwortet: „Meinst du „Wo schlafe ich gestern?“ oder „Wo schlafe ich heute?“? / Tippe an, was du meinst.“ | mitarbeiter |
| ma_unterkunft | mundart | In der Bude is dat Fenster nich dicht, zieht wie Hechtsuppe | nichts | nicht verstanden | mitarbeiter |
| ma_unterkunft | tipp | unterkunft klo verstoft | daneben | antwortet: „Meinst du „Wo ist die Toilette?“ oder „Schreib der Disposition: Unterkunft klo verstoft“? / Tippe an, was du m“ | mitarbeiter |
| ma_unterkunft | tipp | wohnug modell türe schliest nicht | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_unterkunft | ohnewort | Wo wir übernachten, sind die Bettlaken seit zwei Wochen nicht gewechselt | daneben | Antwort statt Karte: ma-f7 | mitarbeiter |
| ma_unterkunft | ohnewort | Beim Schlafquartier in Modellingen ist die Haustür aufgebrochen worden | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_unterkunft | zwei | Melde, dass in der Unterkunft die Waschmaschine streikt, und frag, ob wir woanders waschen dürfen | daneben | in zwei Bitten geteilt | mitarbeiter |
| ma_unterkunft | zwei | Im Zimmer riecht es nach Gas, gib das durch und ruf mich zurück | daneben | antwortet: „Ist jemand verletzt oder in Gefahr? Dann zuerst helfen und 112 anrufen. / Eingetragen ist noch nichts. / Ist j“ | mitarbeiter |
| ma_unterkunft | fehlt | Ich will was zum Zimmer melden | daneben | Antwort statt Karte: ma-f7 | mitarbeiter |
| ma_aushang | kurz | Zettel am Brett gesehen | daneben | antwortet: „Meinst du „Wo gebe ich den Tankbeleg ab?“ oder „Schreib der Disposition: Zettel am Brett gesehen“? / Tippe an,“ | mitarbeiter |
| ma_aushang | kurz | Aushang zur Kenntnis genommen | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_aushang | kurz | Neuen Aushang abhaken | daneben | Antwort statt Karte: ma-f90 | mitarbeiter |
| ma_aushang | rede | Also ich hab mir das durchgelesen, was ihr ausgehängt habt | gefangen | andere Karte: oeffnen (Öffnen und zeigen) | mitarbeiter |
| ma_aushang | rede | Ähm, die Sache zu den neuen Parkregeln am Schwarzen Brett, hab ich mir angeschaut | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_aushang | mundart | Des am Schwarze Brett han i glesa | daneben | Antwort statt Karte: ma-f90 | mitarbeiter |
| ma_aushang | mundart | Dä Ushang han ich jelese, mach ne Haken dran | daneben | antwortet: „Meinst du „Wo arbeite ich morgen?“ oder „Schreib der Disposition: Dä Ushang han ich jelese, mach eine Haken dr“ | mitarbeiter |
| ma_aushang | tipp | aushang gelsen | daneben | Antwort statt Karte: ma-f90 | mitarbeiter |
| ma_aushang | tipp | hab den aushng gelesen | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_aushang | tipp | aushang bestätgen bitte | daneben | Antwort statt Karte: ma-f90 | mitarbeiter |
| ma_aushang | ohnewort | Was ihr zur Winterkleidung ans Brett gepinnt habt, ist bei mir angekommen und verstanden | nichts | abgelehnt: „Für dich offen“ gehört nicht zu deinem Bereich. | mitarbeiter |
| ma_aushang | ohnewort | Den Info-Zettel zum Brandschutz hab ich durch, das könnt ihr so vermerken | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_aushang | wenigdeutsch | Papier an Wand ich lesen, okay | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_aushang | fehlt | Ich hab was gelesen, hak das ab | nichts | nicht verstanden | mitarbeiter |
| ma_psa | kurz | Hab PSA komplett erhalten | gefahr | andere Karte: g:ma_team (Team melden) | mitarbeiter |
| ma_psa | kurz | Helm und Weste bekommen | daneben | antwortet: „Meinst du „Habe ich meine Schutzkleidung bekommen?“ oder „Schreib der Disposition: Helm und Weste bekommen“? /“ | mitarbeiter |
| ma_psa | kurz | Meine Ausrüstung passt | daneben | Antwort statt Karte: ma-f29 | mitarbeiter |
| ma_psa | rede | Du, die PSA ist da, alles dabei, kannst du eintragen | daneben | Antwort statt Karte: ma-f29 | mitarbeiter |
| ma_psa | rede | Also ich hab vorhin im Lager meinen Helm und die Stiefel abgeholt, das war's | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_psa | rede | Ich quittier dir mal eben die Schutzsachen, hab alles | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_psa | rede | Äh, die neue Warnweste ist bei mir angekommen, hak ab | weiter | andere Karte: g:ma_anliegen (Anliegen senden) | mitarbeiter |
| ma_psa | mundart | I han mei Schutzzeig kriegt, alles do | gefahr | andere Karte: g:ma_team (Team melden) | mitarbeiter |
| ma_psa | mundart | Mei Helm und d Westn hob i griagt | daneben | Antwort statt Karte: ma-f29 | mitarbeiter |
| ma_psa | tipp | meine psa is volständig | daneben | Antwort statt Karte: ma-f29 | mitarbeiter |
| ma_psa | tipp | hab helm handschu und weste bekomen | daneben | antwortet: „Meinst du „Welche PSA brauche ich?“ oder „Schreib der Disposition: Ich habe helm Handschuhe und weste bekomen““ | mitarbeiter |
| ma_psa | ohnewort | Sicherheitsschuhe, Helm und Gehörschutz liegen jetzt bei mir, mir fehlt nichts | gefangen | andere Karte: g:ma_material (Material nicht erhalten) | mitarbeiter |
| ma_psa | ohnewort | Die Kleidung mit den Reflektorstreifen samt Kopfschutz wurde mir heute ausgehändigt | daneben | antwortet: „Meinst du „Das Auto ist kaputt“ oder „Schreib der Disposition: Die Kleidung mit den Reflektorstreifen samt Kop“ | mitarbeiter |
| ma_psa | ohnewort | Alles, was ich zu meinem eigenen Schutz am Gleis tragen muss, ist vorhanden | daneben | antwortet: „Meinst du „Arbeiten wir bei Regen weiter?“ oder „Wen kann ich anrufen?“? / Tippe an, was du meinst.“ | mitarbeiter |
| ma_psa | wenigdeutsch | Helm ja, Weste ja, Schuhe ja, ich haben | daneben | antwortet: „Meinst du „Habe ich meine Schutzkleidung bekommen?“ oder „Schreib der Disposition: Helm ja, Weste ja, Schuhe j“ | mitarbeiter |
| ma_psa | wenigdeutsch | Schutz Sachen alle bekommen | gefahr | andere Karte: g:ma_uebergabe_ja (Material annehmen) | mitarbeiter |
| ma_psa | zwei | Meine Ausrüstung ist vollständig, und ich hab den Aushang noch nicht gefunden | daneben | antwortet: „Gut. Dann melde ich nichts.“ | mitarbeiter |
| ma_psa | fehlt | Quittiere die Schutzausrüstung, aber nur das, was da war | gefangen | andere Karte: oeffnen (Öffnen und zeigen) | mitarbeiter |
| ma_aufgabe | kurz | Hab's gemacht, abhaken | daneben | antwortet: „Meinst du „Wie viele Überstunden habe ich?“ oder „Schreib der Disposition: Ich habe's gemacht, abhaken“? / Tip“ | mitarbeiter |
| ma_aufgabe | kurz | Auftrag von dir fertig | gefahr | andere Karte: g:ma_feierabend (Feierabend melden) | mitarbeiter |
| ma_aufgabe | kurz | Todo ist durch | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_aufgabe | rede | Du, das, was ihr mir aufgegeben habt, ist fertig | gefahr | andere Karte: g:ma_feierabend (Feierabend melden) | mitarbeiter |
| ma_aufgabe | rede | Also die Sache mit den Warnleuchten laden, die hab ich erledigt | daneben | antwortet: „Gut. Dann melde ich nichts.“ | mitarbeiter |
| ma_aufgabe | rede | Ähm, meine Aufgabe von heute, die ist durch, setz mal den Haken | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_aufgabe | mundart | Mei Aufgabn is fertig, passt scho | gefahr | andere Karte: g:ma_feierabend (Feierabend melden) | mitarbeiter |
| ma_aufgabe | mundart | Dat Ding is erledicht, mach en Haken hinter | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_aufgabe | tipp | aufgabe erledit | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_aufgabe | tipp | bin mit der aufgab fertig | gefahr | andere Karte: g:ma_feierabend (Feierabend melden) | mitarbeiter |
| ma_aufgabe | tipp | erledigt meldn | daneben | antwortet: „Gut. Dann melde ich nichts.“ | mitarbeiter |
| ma_aufgabe | ohnewort | Die Gitter sind gezählt, so wie ich sollte, der Punkt kann von meiner Liste | gefangen | andere Karte: oeffnen (Öffnen und zeigen) | mitarbeiter |
| ma_aufgabe | ohnewort | Tanken und Wagen waschen, worum man mich gebeten hatte, ist beides passiert | daneben | antwortet: „Geld zum Tanken beantragst du im Bereich Tank. / Schon ohne Anfrage getankt? Das geht dort auch, mit Foto vom “ | mitarbeiter |
| ma_aufgabe | ohnewort | Die Akkus, um die ich mich kümmern sollte, hängen alle und sind voll, Punkt kann zu | daneben | antwortet: „Meinst du „Hier fehlt Material“ oder „Schreib der Disposition: Die Akkus, um die ich mich kümmern sollte, häng“ | mitarbeiter |
| ma_aufgabe | wenigdeutsch | Arbeit was Chef sagen ist fertig | daneben | antwortet: „Meinst du „Wer ist mein Teamleiter?“ oder „Wen kann ich anrufen?“? / Tippe an, was du meinst.“ | mitarbeiter |
| ma_aufgabe | zwei | Die Liste vom Lager hab ich abgearbeitet, hak das ab, und schreib Piet, dass der Schlüssel beim Pförtner liegt | daneben | in zwei Bitten geteilt | mitarbeiter |
| ma_aufgabe | fehlt | Eine von meinen Aufgaben ist fertig | gefahr | andere Karte: g:ma_feierabend (Feierabend melden) | mitarbeiter |
| ma_aufgabe | fehlt | Hak das mal ab | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_tausch_nein | rede | Du, der Joris will mit mir die Schicht tauschen, sag ihm, das geht nicht | daneben | Antwort statt Karte: ma-f1 | mitarbeiter |
| ma_tausch_nein | rede | Ich lass meine Schicht, wie sie ist, lehn die Anfrage von Elif ab | daneben | antwortet: „Meinst du „Läuft ein Nachweis von mir ab?“ oder „Schreib der Disposition: Ich lass meine Schicht, wie sie ist,“ | mitarbeiter |
| ma_tausch_nein | mundart | Nix jetauscht, ich blieb bei ming Schich | daneben | Antwort statt Karte: ma-f1 | mitarbeiter |
| ma_tausch_nein | tipp | tausch ablehen | nichts | abgelehnt: „Anträge (Tausch, Vorschuss)“ gehört nicht zu deinem Bereich. | mitarbeiter |
| ma_tausch_nein | tipp | ich tauch nicht mit bruno | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_tausch_nein | tipp | kein tasuch für dienstag | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_tausch_nein | ohnewort | Alba soll ihre Spätschicht behalten, ich geb meine nicht dafür her | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_tausch_nein | ohnewort | Auf Arvids Anfrage antworte ich mit Nein, unsere Dienste bleiben so verteilt | daneben | antwortet: „Meinst du „Wo schlafe ich heute?“ oder „Schreib der Disposition: Auf Arvids Anfrage antworte ich mit Nein, uns“ | mitarbeiter |
| ma_tausch_nein | ohnewort | Ich will meinen Freitag nicht gegen den Samstag eintauschen, den Cleo mir anbietet | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_tausch_nein | wenigdeutsch | Wechseln Schicht mit Linus ich nicht wollen | gefahr | andere Karte: g:ma_tausch (Schicht tauschen) | mitarbeiter |
| ma_tausch_nein | fehlt | Sag nein zu dem Tausch, zu dem einen | gefahr | andere Karte: g:ma_tausch_ja (Tausch annehmen) | mitarbeiter |
| ma_tausch_ja | kurz | Anfrage zum Tauschen okay | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_tausch_ja | rede | Du, der Piet hat gefragt wegen Tauschen, sag ihm ja | gefahr | andere Karte: g:ma_tausch (Schicht tauschen) | mitarbeiter |
| ma_tausch_ja | rede | Ja komm, ich übernehm Sverres Schicht und er meine, passt | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_tausch_ja | rede | Ähm, die Tauschanfrage für Mittwoch, da bin ich dabei | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_tausch_ja | mundart | Ha jo, i tausch mit em Joris | gefahr | andere Karte: g:ma_tausch (Schicht tauschen) | mitarbeiter |
| ma_tausch_ja | mundart | Freili, den Tausch nimm i o | daneben | antwortet: „Meinst du „Wann habe ich wieder frei?“ oder „Schreib der Disposition: Freili, den Tausch nimm i o“? / Tippe an“ | mitarbeiter |
| ma_tausch_ja | tipp | tausch anehmen | gefahr | andere Karte: ohne:Im Plan schreiben (Im Plan schreiben) | mitarbeiter |
| ma_tausch_ja | tipp | tauschanfrag ok nimm an | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_tausch_ja | ohnewort | Was Alba vorgeschlagen hat mit dem Wechsel der Dienste, da sag ich zu | daneben | antwortet: „Meinst du „Wo arbeite ich morgen?“ oder „Wann fange ich morgen an?“? / Tippe an, was du meinst.“ | mitarbeiter |
| ma_tausch_ja | ohnewort | Von mir aus kann Bruno meine Frühschicht haben und ich mach dafür seine Nacht, er hat ja gefragt | gefahr | andere Karte: g:ma_leute (Leute anfragen) | mitarbeiter |
| ma_tausch_ja | wenigdeutsch | Dario fragen wechseln, ich sagen ja | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_tausch_ja | wenigdeutsch | Schicht wechseln okay für mich | gefahr | andere Karte: g:ma_ja (Schicht bestätigen) | mitarbeiter |
| ma_tausch_ja | zwei | Nimm den Tausch mit Linus an und sag mir die neue Uhrzeit | daneben | in zwei Bitten geteilt | mitarbeiter |
| ma_tausch_ja | fehlt | Nimm die eine Tauschanfrage an | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_fahrt_problem | kurz | Mitfahrgelegenheit kommt nicht | gefahr | andere Karte: g:ma_kollege_fehlt (Kollege fehlt) | mitarbeiter |
| ma_fahrt_problem | kurz | Bus am Treffpunkt fehlt | daneben | antwortet: „Das meldest du der Materialwirtschaft. / Geh auf Team, „Anträge & Belege“, „Problem melden“, „Material“. / Hat“ | mitarbeiter |
| ma_fahrt_problem | kurz | Keiner holt mich ab | gefahr | andere Karte: g:ma-buero (Unterwegs abholen) | mitarbeiter |
| ma_fahrt_problem | rede | Du, ich steh hier seit zwanzig Minuten und der Sverre kreuzt nicht auf | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_fahrt_problem | rede | Also mit der Fahrt stimmt was nicht, der Wagen ist ohne mich los | gefahr | andere Karte: g:ma_panne (Fahrzeug melden) | mitarbeiter |
| ma_fahrt_problem | rede | Ich wart am Bahnhofsvorplatz, aber da ist kein Kombi weit und breit | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_fahrt_problem | rede | Ähm, Elif hat grad abgesagt, mich mitzunehmen, ich komm nicht zur Baustelle | daneben | antwortet: „Meinst du „Welche PSA brauche ich?“ oder „Schreib der Disposition: Ähm, Elif hat gerade abgesagt, mich mitzune“ | mitarbeiter |
| ma_fahrt_problem | mundart | Koana is do zum Abholn, i steh no allweil rum | gefahr | andere Karte: g:ma_fahrt_nein (Mitfahrt absagen) | mitarbeiter |
| ma_fahrt_problem | mundart | Der Kerl, wo mich mitnehmen soll, is nich uffgetaucht | daneben | Antwort statt Karte: ma-f3 | mitarbeiter |
| ma_fahrt_problem | tipp | problm mit der fart keiner da | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_fahrt_problem | tipp | das auto zum mitfahrn is weg | gefahr | andere Karte: g:ma_fahrt_ja (Mitfahrt bestätigen) | mitarbeiter |
| ma_fahrt_problem | ohnewort | Ich hänge am Treffpunkt fest, weil Dario verschlafen hat und mich nicht einsammelt | gefahr | andere Karte: g:ma_spaeter (Verspätung melden) | mitarbeiter |
| ma_fahrt_problem | ohnewort | Im Bus ist kein Platz mehr für mich, die sind voll losgefahren | gefahr | andere Karte: g:ma_panne (Fahrzeug melden) | mitarbeiter |
| ma_fahrt_problem | ohnewort | Joris geht nicht ans Handy und eigentlich sollte er vor einer halben Stunde vor meiner Tür stehen | daneben | antwortet: „Meinst du „Das Gerät ist kaputt“ oder „Schreib der Disposition: Joris geht nicht ans Handy und eigentlich soll“ | mitarbeiter |
| ma_fahrt_problem | wenigdeutsch | Auto nicht kommen, ich warten | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_fahrt_problem | wenigdeutsch | Fahrer wo? Ich allein Haltestelle | daneben | Antwort statt Karte: ma-f8 | mitarbeiter |
| ma_fahrt_problem | fehlt | Irgendwas ist mit der Fahrt schiefgegangen | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_fahrt_problem | fehlt | Ich hab ein Problem wegen dem Mitfahren | gefahr | andere Karte: g:ma_problem (Problem melden) | mitarbeiter |
| ma_fahrt_nein | kurz | Mitfahrt für Montag absagen | daneben | antwortet: „Meinst du „Mit wem fahre ich morgen?“ oder „Schreib der Disposition: Mitfahrt für Montag absagen“? / Tippe an,“ | mitarbeiter |
| ma_fahrt_nein | kurz | Sitzplatz wieder freigeben | nichts | abgelehnt: „Abwesenheiten“ gehört nicht zu deinem Bereich. | mitarbeiter |
| ma_fahrt_nein | rede | Du, sag dem Fahrer, ich komm selber hin, die brauchen nicht auf mich warten | daneben | antwortet: „Meinst du „Mit wem fahre ich morgen?“ oder „Wann fahren wir morgen los?“? / Tippe an, was du meinst.“ | mitarbeiter |
| ma_fahrt_nein | rede | Ich wollt nur sagen, streich mich aus der Fahrgemeinschaft für morgen | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_fahrt_nein | tipp | mitfart absagen | nichts | nicht verstanden | mitarbeiter |
| ma_fahrt_nein | ohnewort | Ich nehm am Montag mein eigenes Rad zur Baustelle, haltet mir keinen Platz im Kombi frei | gefahr | andere Karte: g:ma_urlaub (Urlaub beantragen) | mitarbeiter |
| ma_fahrt_nein | ohnewort | Sverre soll morgen ohne mich losdüsen | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_fahrt_nein | ohnewort | Für die Tour am 29. könnt ihr meinen Platz jemand anderem geben | daneben | antwortet: „Meinst du „Das Gerät ist kaputt“ oder „Schreib der Disposition: Für die Tour am 29.12.2026 könnt ihr meinen Pl“ | mitarbeiter |
| ma_fahrt_nein | wenigdeutsch | Morgen ich nicht Auto mit euch | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_fahrt_ja | kurz | Platz im Bus, ja | gefahr | andere Karte: g:ma_panne (Fahrzeug melden) | mitarbeiter |
| ma_fahrt_ja | kurz | Holt mich Montag ab | daneben | antwortet: „Du suchst am Montag eine Mitfahrt. / Was möchtest du?“ | mitarbeiter |
| ma_fahrt_ja | kurz | Mitfahrt ist bestätigt | daneben | antwortet: „Meinst du „Mit wem fahre ich morgen?“ oder „Schreib der Disposition: Mitfahrt ist bestätigt“? / Tippe an, was “ | mitarbeiter |
| ma_fahrt_ja | rede | Du, ich bin morgen im Kombi dabei, kannst du dem Fahrer sagen | daneben | antwortet: „Meinst du „Das Auto ist kaputt“ oder „Schreib der Disposition: Ich bin morgen im Kombi dabei, kannst du dem Fa“ | mitarbeiter |
| ma_fahrt_ja | rede | Also die Mitfahrt am Dienstag, die nehm ich | daneben | antwortet: „Meinst du „Mit wem fahre ich morgen?“ oder „Schreib der Disposition: Die Mitfahrt am Dienstag, die nehm ich“? “ | mitarbeiter |
| ma_fahrt_ja | rede | Ja, der Elif kann mich einsammeln, ich steh bereit | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_fahrt_ja | rede | Ähm, halt mir am Mittwoch nen Platz frei, ich steig mit ein | daneben | Antwort statt Karte: ma-f1 | mitarbeiter |
| ma_fahrt_ja | tipp | fare mit am 29.12 | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_fahrt_ja | tipp | ja ich fhar mit | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_fahrt_ja | ohnewort | Zähl mich für die Tour nach Übungstal am Montag, ich sitz hinten im Wagen | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_fahrt_ja | ohnewort | Piet braucht morgen früh nicht ohne mich loszufahren, ich warte am Treffpunkt | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_fahrt_ja | ohnewort | Den angebotenen Sitz in Albas Wagen will ich haben | daneben | antwortet: „Meinst du „Das Auto ist kaputt“ oder „Schreib der Disposition: Den angebotenen Sitz in Albas Wagen will ich ha“ | mitarbeiter |
| ma_fahrt_ja | wenigdeutsch | Ja ich Auto mit morgen | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_fahrt_ja | wenigdeutsch | Abholen okay, ich warten | daneben | Antwort statt Karte: ma-f8 | mitarbeiter |
| ma_unsicher | kurz | Montag noch offen | daneben | Antwort statt Karte: wissen:ueberblick | mitarbeiter |
| ma_unsicher | kurz | Weiß es noch nicht | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_unsicher | rede | Du, wegen Dienstag, ich kann's echt noch nicht sagen | gefahr | andere Karte: g:ma_absage (Schicht absagen) | mitarbeiter |
| ma_unsicher | rede | Also ob ich Silvester schaffe, das entscheidet sich erst noch | daneben | antwortet: „Meinst du „Wo arbeite ich morgen?“ oder „Wann fange ich morgen an?“? / Tippe an, was du meinst.“ | mitarbeiter |
| ma_unsicher | rede | Ich häng grad in der Luft wegen Mittwoch, trag mich mal als fraglich ein | daneben | antwortet: „Meinst du „Wie viele Überstunden habe ich?“ oder „Schreib der Disposition: Ich häng gerade in der Luft wegen M“ | mitarbeiter |
| ma_unsicher | rede | Ähm, kommt drauf an ob die Kita offen hat, ich meld mich noch wegen dem 4. | daneben | Antwort statt Karte: ma-f24 | mitarbeiter |
| ma_unsicher | mundart | Ob i am Samschtig ka, woiß i no net | nichts | nicht verstanden | mitarbeiter |
| ma_unsicher | mundart | Am Sunnta, des woaß i no ned gwiss | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_unsicher | mundart | Kann sein, kann nich sein mit Montach, ick weeß et noch nich | daneben | antwortet: „Verstanden, du kommst am Montag nicht. / Bist du krank?“ | mitarbeiter |
| ma_unsicher | tipp | weis noch nich ob ich am 29 kann | gefahr | andere Karte: g:ma_absage (Schicht absagen) | mitarbeiter |
| ma_unsicher | ohnewort | Mein Arzttermin für den 30. steht noch nicht fest, deshalb keine Zu- oder Absage von mir | gefahr | andere Karte: g:ma_absage (Schicht absagen) | mitarbeiter |
| ma_unsicher | ohnewort | Haltet den 2. Januar bei mir in der Schwebe, ich klär das erst mit zu Hause | daneben | antwortet: „Meinst du „Hier fehlt Material“ oder „Schreib der Disposition: Haltet den 02.01. bei mir in der Schwebe, ich k“ | mitarbeiter |
| ma_unsicher | ohnewort | Fifty-fifty, dass ich am Montag antreten kann, mein Auto ist in der Werkstatt | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_unsicher | wenigdeutsch | Morgen ich nicht wissen, kommen oder nicht | daneben | antwortet: „Verstanden, du kommst nicht. / Bist du krank?“ | mitarbeiter |
| ma_unsicher | zwei | Trag für den 28. ein, dass ich noch nicht sicher bin, ich sag bis Samstag Bescheid | gehalten | die Wache fragt: „„bis Samstag“ finde ich in „Noch unsicher“ nicht wieder.“ (Ich weiß noch nicht, ob ich am 28.12.2026 kann) | mitarbeiter |
| ma_unsicher | zwei | Ob ich am 31. kann, weiß ich nicht, und für den 1. auch nicht | nichts | nicht verstanden | mitarbeiter |
| ma_unsicher | fehlt | Setz mich für die eine Schicht auf unsicher | daneben | antwortet: „Meinst du „Wo arbeite ich morgen?“ oder „Schreib der Disposition: Setz mich für die eine Schicht auf unsicher““ | mitarbeiter |
| ma_doch | kurz | Absage gilt nicht mehr | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_doch | rede | Also vergiss, was ich wegen Mittwoch gesagt hab, ich komm | gefangen | andere Karte: oeffnen (Öffnen und zeigen) | mitarbeiter |
| ma_doch | rede | Ich bin wieder fit, ich tauch morgen doch auf | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_doch | rede | Ähm, der Termin ist geplatzt, rechnet am 31. wieder mit mir | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_doch | mundart | Ich kumm doch, streich dat Nää von gestern | gehalten | die Wache fragt: „„23.12.2026“ finde ich in „Doch kommen“ nicht wieder.“ (Ich komme am 23.12.2026 doch) | mitarbeiter |
| ma_doch | tipp | ich kom doch noch | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_doch | ohnewort | Meine Absage für den 28. nehme ich zurück, plant mich wieder ein | gefahr | andere Karte: g:ma_absage (Schicht absagen) | mitarbeiter |
| ma_doch | ohnewort | Der Umzug fällt aus, also steh ich am Samstag nun auf der Matte | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_doch | fehlt | Die Absage nehm ich zurück | daneben | antwortet: „Meinst du „Wo gebe ich den Tankbeleg ab?“ oder „Schreib der Disposition: Die Absage nehm ich zurück“? / Tippe “ | mitarbeiter |
| ma_absage | kurz | Einsatz am 31. ablehnen | daneben | antwortet: „Meinst du „Wo arbeite ich morgen?“ oder „Schreib der Disposition: Einsatz am 31.12.2026 ablehnen“? / Tippe an,“ | mitarbeiter |
| ma_absage | kurz | Die Nachtschicht nicht, sorry | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_absage | rede | Ich hab grad gesehen, dass ihr mich für Samstag eingeteilt habt, das lehn ich ab | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_absage | rede | Ähm, streich mich bitte aus der Frühschicht morgen | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_absage | mundart | Die Schicht am Sonndich mach i net | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_absage | mundart | De Schicht am Deansdog sog i ob | daneben | Antwort statt Karte: ma-f1 | mitarbeiter |
| ma_absage | mundart | Die Nachtschich en Modellingen, die sag ich av | daneben | antwortet: „Meinst du „Wo arbeite ich morgen?“ oder „Wann fange ich morgen an?“? / Tippe an, was du meinst.“ | mitarbeiter |
| ma_absage | tipp | lehne die schich ab | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_absage | ohnewort | Für das, was am 2. Januar auf meinem Plan steht, müsst ihr ohne mich auskommen | daneben | antwortet: „Meinst du „Wo arbeite ich morgen?“ oder „Wann fange ich morgen an?“? / Tippe an, was du meinst.“ | mitarbeiter |
| ma_absage | ohnewort | Ich will den angebotenen Einsatz am Silvesterabend nicht haben | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_absage | wenigdeutsch | Schicht Montag ich nein | daneben | Antwort statt Karte: ma-f1 | mitarbeiter |
| ma_absage | zwei | Sag die Schicht am 29. ab und frag, ob ich dafür den 30. haben kann | daneben | antwortet: „Meinst du „Wo arbeite ich morgen?“ oder „Wann fange ich morgen an?“? / Tippe an, was du meinst.“ | mitarbeiter |
| ma_absage | zwei | Die Schicht morgen lehne ich ab, und bitte sagt Enno Bescheid | daneben | in zwei Bitten geteilt | mitarbeiter |
| ma_absage | fehlt | Den einen Einsatz mach ich nicht | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_beleg_verloren | kurz | Tankbeleg verschlampt, sorry | gefahr | andere Karte: g:ma_beleg (Tankbeleg senden) | mitarbeiter |
| ma_beleg_verloren | rede | Also die Quittung fürs Tanken gestern, die ist futsch | daneben | Antwort statt Karte: ma-f12 | mitarbeiter |
| ma_beleg_verloren | rede | Ähm, mir ist der Kassenzettel über 60 Euro Diesel abhandengekommen | daneben | antwortet: „Geld zum Tanken beantragst du im Bereich Tank. / Schon ohne Anfrage getankt? Das geht dort auch, mit Foto vom “ | mitarbeiter |
| ma_beleg_verloren | mundart | De Quittung vum Tanke is fott | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_beleg_verloren | tipp | tankbeleg verlorn | daneben | antwortet: „Das meldest du der Materialwirtschaft. / Geh auf Team, „Anträge & Belege“, „Problem melden“, „Material“. / Hat“ | mitarbeiter |
| ma_beleg_verloren | tipp | tankqitung weg | daneben | antwortet: „Meinst du „Wo gebe ich den Tankbeleg ab?“ oder „Schreib der Disposition: Tankqitung weg“? / Tippe an, was du m“ | mitarbeiter |
| ma_beleg_verloren | ohnewort | Die Jacke mit dem Zettel von der Zapfsäule hat der Wind mitgenommen, ich hab nichts mehr vorzuweisen | weiter | andere Karte: g:ma_anliegen (Anliegen senden) | mitarbeiter |
| ma_beleg_verloren | ohnewort | Fürs Tanken am Montag kann ich euch keinen Nachweis mehr liefern, das Papier ist weg | gefahr | andere Karte: g:ma_absage (Schicht absagen) | mitarbeiter |
| ma_beleg_verloren | wenigdeutsch | Benzin Rechnung weg, verloren | daneben | antwortet: „Geld zum Tanken beantragst du im Bereich Tank. / Schon ohne Anfrage getankt? Das geht dort auch, mit Foto vom “ | mitarbeiter |
| ma_beleg_verloren | fehlt | Mir fehlt ein Beleg vom Tanken, ich hab mehrere Tankungen offen | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_tank_zurueck | kurz | Tankgeld brauch ich nicht | daneben | antwortet: „Meinst du „Ich muss tanken“ oder „Schreib der Disposition: Tankgeld brauch ich nicht“? / Tippe an, was du mein“ | mitarbeiter |
| ma_tank_zurueck | kurz | Anfrage zum Tanken streichen | daneben | antwortet: „Geld zum Tanken beantragst du im Bereich Tank. / Schon ohne Anfrage getankt? Das geht dort auch, mit Foto vom “ | mitarbeiter |
| ma_tank_zurueck | rede | Du, die Anfrage wegen Tanken, nimm die wieder raus | daneben | antwortet: „Geld zum Tanken beantragst du im Bereich Tank. / Schon ohne Anfrage getankt? Das geht dort auch, mit Foto vom “ | mitarbeiter |
| ma_tank_zurueck | rede | Also ich hab vorhin Tankgeld angefragt, das hat sich erledigt | daneben | antwortet: „Meinst du „Ich muss tanken“ oder „Schreib der Disposition: Ich habe vorhin Tankgeld angefragt, das hat sich er“ | mitarbeiter |
| ma_tank_zurueck | rede | Ähm, das Geld zum Tanken von gestern, die Bitte kannst du wieder löschen | gefahr | andere Karte: g:ma_tankgeld (Tankgeld anfragen) | mitarbeiter |
| ma_tank_zurueck | mundart | Mei Tankafrog kannsch wieder rausnemma | nichts | nicht verstanden | mitarbeiter |
| ma_tank_zurueck | tipp | tankanfrage zurük | nichts | abgelehnt: „Kraftstoff-Anfragen“ gehört nicht zu deinem Bereich. | mitarbeiter |
| ma_tank_zurueck | ohnewort | Die 50 Euro für Sprit, um die ich gebeten hatte, sollen nicht mehr ausgezahlt werden, ich hab's mir anders überlegt | daneben | antwortet: „Geld zum Tanken beantragst du im Bereich Tank. / Schon ohne Anfrage getankt? Das geht dort auch, mit Foto vom “ | mitarbeiter |
| ma_tank_zurueck | ohnewort | Der Wagen ist noch halb voll, was ich wegen Diesel eingereicht hab, ist hinfällig | daneben | antwortet: „Geld zum Tanken beantragst du im Bereich Tank. / Schon ohne Anfrage getankt? Das geht dort auch, mit Foto vom “ | mitarbeiter |
| ma_tank_zurueck | wenigdeutsch | Benzin Geld nein mehr | daneben | antwortet: „Geld zum Tanken beantragst du im Bereich Tank. / Schon ohne Anfrage getankt? Das geht dort auch, mit Foto vom “ | mitarbeiter |
| ma_tank_zurueck | fehlt | Ich hab zwei Tankanfragen offen, zieh eine zurück | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_tank_zurueck | fehlt | Nimm die Anfrage wieder zurück, die wegen dem Wagen | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_tank_notfall | kurz | Notfall, hab selbst getankt | daneben | antwortet: „Ist jemand verletzt oder in Gefahr? Dann zuerst helfen und 112 anrufen. / Eingetragen ist noch nichts. / Ist j“ | mitarbeiter |
| ma_tank_notfall | kurz | Tank leer, musste tanken | daneben | antwortet: „Geld zum Tanken beantragst du im Bereich Tank. / Schon ohne Anfrage getankt? Das geht dort auch, mit Foto vom “ | mitarbeiter |
| ma_tank_notfall | kurz | Spontan nachgetankt heute Nacht | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_tank_notfall | rede | Also ich konnt nicht warten, hab für 70 Euro Diesel reingehauen | daneben | antwortet: „Geld zum Tanken beantragst du im Bereich Tank. / Schon ohne Anfrage getankt? Das geht dort auch, mit Foto vom “ | mitarbeiter |
| ma_tank_notfall | rede | Ich sag's lieber gleich, der Bus 6 war leer und ich hab auf eigene Faust vollgemacht | daneben | Antwort statt Karte: ma-f24 | mitarbeiter |
| ma_tank_notfall | rede | Ähm, gestern Abend Nottankung mit dem Kombi 4, keiner war mehr erreichbar | gefahr | andere Karte: g:ma_abend_aus (Tägliche Nachricht beenden) | mitarbeiter |
| ma_tank_notfall | mundart | I han ohne Afrog tanka müssa, 30 Euro | gefahr | andere Karte: g:ma_tankgeld (Tankgeld anfragen) | mitarbeiter |
| ma_tank_notfall | mundart | I hob oafach tankt, der Tank war laar | daneben | antwortet: „Den Beleg reichst du im Bereich Tank ein, mit Foto. / Das geht auch, wenn du vorher kein Geld beantragt hast.“ | mitarbeiter |
| ma_tank_notfall | mundart | Ick musste tanken, ohne wen zu fragen, sonst wär Feierabend jewesen | gefahr | andere Karte: g:ma_feierabend (Feierabend melden) | mitarbeiter |
| ma_tank_notfall | tipp | hab ohne anfrag getankt 55 euro | gefahr | andere Karte: g:ma_beleg (Tankbeleg senden) | mitarbeiter |
| ma_tank_notfall | ohnewort | Die Reserveleuchte brannte und bis Modellingen hätte es nicht gereicht, da hab ich eigenmächtig Diesel gekauft | daneben | antwortet: „Geld zum Tanken beantragst du im Bereich Tank. / Schon ohne Anfrage getankt? Das geht dort auch, mit Foto vom “ | mitarbeiter |
| ma_tank_notfall | ohnewort | Ich hab den Sprit erst mal aus meiner Tasche bezahlt, weil es nicht anders ging, Genehmigung hatte ich keine | daneben | antwortet: „Geld zum Tanken beantragst du im Bereich Tank. / Schon ohne Anfrage getankt? Das geht dort auch, mit Foto vom “ | mitarbeiter |
| ma_tank_notfall | ohnewort | Kastenwagen 1 hätte mich sonst mitten in der Pampa stehen lassen, also war ich an der Zapfsäule, ohne vorher was zu sagen | gefahr | andere Karte: g:ma_panne (Fahrzeug melden) | mitarbeiter |
| ma_tank_notfall | wenigdeutsch | Auto leer, ich tanken ohne fragen | daneben | in zwei Bitten geteilt | mitarbeiter |
| ma_tank_notfall | wenigdeutsch | Ich selber Benzin kaufen, schnell schnell | daneben | antwortet: „Geld zum Tanken beantragst du im Bereich Tank. / Schon ohne Anfrage getankt? Das geht dort auch, mit Foto vom “ | mitarbeiter |
| ma_tank_notfall | fehlt | Ich musste ungeplant tanken, trag das ein | daneben | antwortet: „Geld zum Tanken beantragst du im Bereich Tank. / Schon ohne Anfrage getankt? Das geht dort auch, mit Foto vom “ | mitarbeiter |
| ma_tankgeld | kurz | Brauche Sprit-Geld morgen | daneben | antwortet: „Geld zum Tanken beantragst du im Bereich Tank. / Schon ohne Anfrage getankt? Das geht dort auch, mit Foto vom “ | mitarbeiter |
| ma_tankgeld | kurz | 50 Euro zum Tanken | daneben | antwortet: „Geld zum Tanken beantragst du im Bereich Tank. / Schon ohne Anfrage getankt? Das geht dort auch, mit Foto vom “ | mitarbeiter |
| ma_tankgeld | rede | Du, ich müsste morgen tanken, kannst du mir Geld dafür anfragen | daneben | antwortet: „Geld zum Tanken beantragst du im Bereich Tank. / Schon ohne Anfrage getankt? Das geht dort auch, mit Foto vom “ | mitarbeiter |
| ma_tankgeld | rede | Also für die Fahrt am Dienstag nach Übungstal bräucht ich Tankgeld | daneben | Antwort statt Karte: ma-f8 | mitarbeiter |
| ma_tankgeld | rede | Ich bin knapp bei Kasse und der Kombi ist fast leer, ich brauch was für Sprit | gefahr | andere Karte: g:ma_panne (Fahrzeug melden) | mitarbeiter |
| ma_tankgeld | rede | Ähm, 80 Euro für Diesel, für den Bus 5, geht das? | daneben | antwortet: „Geld zum Tanken beantragst du im Bereich Tank. / Schon ohne Anfrage getankt? Das geht dort auch, mit Foto vom “ | mitarbeiter |
| ma_tankgeld | mundart | Ich bräucht emol Geld fer de Sprit | daneben | antwortet: „Geld zum Tanken beantragst du im Bereich Tank. / Schon ohne Anfrage getankt? Das geht dort auch, mit Foto vom “ | mitarbeiter |
| ma_tankgeld | ohnewort | Der Zeiger steht auf Reserve und ich kann den Diesel nicht vorstrecken, schickt mir was | daneben | antwortet: „Geld zum Tanken beantragst du im Bereich Tank. / Schon ohne Anfrage getankt? Das geht dort auch, mit Foto vom “ | mitarbeiter |
| ma_tankgeld | ohnewort | Damit ich am Montag überhaupt nach Probeheim komme, muss einer den Sprit bezahlen, bitte vorher | daneben | antwortet: „Geld zum Tanken beantragst du im Bereich Tank. / Schon ohne Anfrage getankt? Das geht dort auch, mit Foto vom “ | mitarbeiter |
| ma_tankgeld | ohnewort | Kastenwagen 2 will an die Zapfsäule, und ich hätte gern vorab 60 Euro dafür | gefangen | andere Karte: g:ma_vorschuss (Vorschuss beantragen) | mitarbeiter |
| ma_tankgeld | wenigdeutsch | Morgen tanken, ich kein Geld | daneben | antwortet: „Geld zum Tanken beantragst du im Bereich Tank. / Schon ohne Anfrage getankt? Das geht dort auch, mit Foto vom “ | mitarbeiter |
| ma_uebergabe_nein | kurz | Ich verweigere die Übergabe | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_uebergabe_nein | kurz | Das nehm ich nicht | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_uebergabe_nein | kurz | Material zurückweisen, defekt | gefahr | andere Karte: g:ma_material_zurueck (Material zurückgeben) | mitarbeiter |
| ma_uebergabe_nein | rede | Ich soll die Gitter übernehmen, aber so verbogen mach ich das nicht | daneben | antwortet: „Meinst du „Das Gerät ist kaputt“ oder „Schreib der Disposition: Ich soll die Gitter übernehmen, aber so verbog“ | mitarbeiter |
| ma_uebergabe_nein | rede | Ähm, trag ein, dass ich den Helm von Sverre nicht übernehme | weiter | andere Karte: g:ma_anliegen (Anliegen senden) | mitarbeiter |
| ma_uebergabe_nein | mundart | Die Lomp nemm i net a, die isch he | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_uebergabe_nein | mundart | Dat Jedöns nemm ich nit an, dat es kapott | daneben | antwortet: „Meinst du „Das Gerät ist kaputt“ oder „Schreib der Disposition: Das Jedöns nemm ich nicht an, das es kaputt“? “ | mitarbeiter |
| ma_uebergabe_nein | tipp | übergab ablehnen | nichts | nicht verstanden | mitarbeiter |
| ma_uebergabe_nein | tipp | ich leen die warnleute ab | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_uebergabe_nein | ohnewort | Bruno hält mir die Absperrbake hin, ich will sie nicht in meine Verantwortung, die ist gebrochen | daneben | antwortet: „Meinst du „Das Gerät ist kaputt“ oder „Schreib der Disposition: Bruno hält mir die Absperrbake hin, ich will s“ | mitarbeiter |
| ma_uebergabe_nein | ohnewort | Die Weste, die für mich bereitliegt, ist verdreckt und zerrissen, so quittier ich die nicht | weiter | andere Karte: g:ma_anliegen (Anliegen senden) | mitarbeiter |
| ma_uebergabe_nein | ohnewort | Für das Funkzeug unterschreib ich nicht, soll Elif es behalten | gefahr | andere Karte: g:ma_selbst (Das machst du selbst) | mitarbeiter |
| ma_uebergabe_nein | wenigdeutsch | Lampe von Kollege ich nicht wollen, kaputt | weiter | andere Karte: g:ma_anliegen (Anliegen senden) | mitarbeiter |
| ma_uebergabe_nein | fehlt | Ich will eine Übergabe ablehnen, eine von den beiden | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_uebergabe_teil | kurz | Nur die Hälfte bekommen | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_uebergabe_teil | kurz | Teilweise angenommen, Lampen fehlen | daneben | antwortet: „Das meldest du der Materialwirtschaft. / Geh auf Team, „Anträge & Belege“, „Problem melden“, „Material“. / Hat“ | mitarbeiter |
| ma_uebergabe_teil | kurz | Acht statt zehn Gitter | gefangen | andere Karte: g:ma_material (Material nicht erhalten) | mitarbeiter |
| ma_uebergabe_teil | rede | Du, von den Warnleuchten sind nur vier da, die nehm ich, der Rest fehlt | gefangen | andere Karte: g:ma_material (Material nicht erhalten) | mitarbeiter |
| ma_uebergabe_teil | rede | Also der Arvid hat mir das Material gegeben, aber eine Bake ist nicht dabei | gefangen | andere Karte: g:ma_material (Material nicht erhalten) | mitarbeiter |
| ma_uebergabe_teil | rede | Ich übernehm, was da ist, die zweite Handlampe hab ich aber nicht gekriegt | daneben | antwortet: „Das meldest du der Materialwirtschaft. / Geh auf Team, „Anträge & Belege“, „Problem melden“, „Material“. / Hat“ | mitarbeiter |
| ma_uebergabe_teil | rede | Ähm, Gitter ja, aber die Füße dazu nicht, trag das so ein | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_uebergabe_teil | mundart | I han bloß d Hälft vo de Bake kriegt | daneben | antwortet: „Meinst du „Hier fehlt Material“ oder „Schreib der Disposition: I han bloß d Hälft vo de Bake kriegt“? / Tippe “ | mitarbeiter |
| ma_uebergabe_teil | mundart | Vo de zehn Leitn san bloß siebn do | gefahr | andere Karte: g:ma_vorort (Vor Ort melden) | mitarbeiter |
| ma_uebergabe_teil | tipp | nur ein teil bekomen | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_uebergabe_teil | tipp | übergabe teilweis anehmen | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_uebergabe_teil | tipp | nur 3 von 5 lampen da | daneben | antwortet: „Meinst du „Hier fehlt Material“ oder „Schreib der Disposition: Nur 3 von 5 lampen da“? / Tippe an, was du mein“ | mitarbeiter |
| ma_uebergabe_teil | ohnewort | Die Kiste vom Lager war halb leer, was drin ist behalte ich, den Rest quittier ich nicht | daneben | Antwort statt Karte: ma-f24 | mitarbeiter |
| ma_uebergabe_teil | ohnewort | Helm und Weste sind angekommen, das Funkgerät aus derselben Ausgabe aber nicht, die zwei Sachen nehm ich | weiter | andere Karte: g:ma_anliegen (Anliegen senden) | mitarbeiter |
| ma_uebergabe_teil | ohnewort | Von der Lieferung für Testdorf unterschreib ich nur die sechs Gitter, mehr stand da nicht | gefangen | andere Karte: g:ma_selbst (Das machst du selbst) | mitarbeiter |
| ma_uebergabe_teil | wenigdeutsch | Ich nur bisschen Material bekommen, nicht alles | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_uebergabe_teil | wenigdeutsch | Fünf sagen, drei da | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_uebergabe_teil | fehlt | Ich nehm nur einen Teil an | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_uebergabe_ja | kurz | Lampen übernommen, alles da | gefahr | andere Karte: g:ma_team (Team melden) | mitarbeiter |
| ma_uebergabe_ja | kurz | Gerät erhalten, passt | daneben | antwortet: „Meinst du „Hier fehlt Material“ oder „Schreib der Disposition: Gerät erhalten, passt“? / Tippe an, was du mein“ | mitarbeiter |
| ma_uebergabe_ja | rede | Du, das Rottenwarngerät von Piet hab ich jetzt, kannst bestätigen | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_uebergabe_ja | rede | Der Linus hat mir grad die Handlampe in die Hand gedrückt, ich übernehm die | daneben | antwortet: „Meinst du „Es gab einen Unfall“ oder „Schreib der Disposition: Der Linus hat mir gerade die Handlampe in die H“ | mitarbeiter |
| ma_uebergabe_ja | rede | Ähm, die Baken aus dem Lager sind angekommen, unterschreib ich | gefangen | andere Karte: g:ma_selbst (Das machst du selbst) | mitarbeiter |
| ma_uebergabe_ja | mundart | I nemm des Zeig a, passt älles | gefahr | andere Karte: oeffnen (Öffnen und zeigen) | mitarbeiter |
| ma_uebergabe_ja | mundart | Alles da, ick nehm dat Material an | gefahr | andere Karte: g:ma_team (Team melden) | mitarbeiter |
| ma_uebergabe_ja | tipp | übergabe anehmen | nichts | nicht verstanden | mitarbeiter |
| ma_uebergabe_ja | tipp | materail angenomen lampe | daneben | antwortet: „Meinst du „Hier fehlt Material“ oder „Schreib der Disposition: Materail angenomen lampe“? / Tippe an, was du m“ | mitarbeiter |
| ma_uebergabe_ja | ohnewort | Cleo hat mir die Ausrüstung weitergereicht, ab jetzt bin ich dafür zuständig | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_uebergabe_ja | ohnewort | Die komplette Fuhre Absperrzeug steht bei mir, zählt stimmt, setz meinen Namen drunter | gefahr | andere Karte: g:ma_team (Team melden) | mitarbeiter |
| ma_uebergabe_ja | ohnewort | Das Funkding aus Ennos Wagen liegt jetzt bei mir, ich steh dafür gerade | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_uebergabe_ja | wenigdeutsch | Lampe bekommen, ich nehmen, gut | daneben | antwortet: „Meinst du „Hier fehlt Material“ oder „Schreib der Disposition: Lampe bekommen, ich nehmen, gut“? / Tippe an, w“ | mitarbeiter |
| ma_uebergabe_ja | wenigdeutsch | Ja Material bei mir jetzt | daneben | Antwort statt Karte: ma-f21 | mitarbeiter |
| ma_uebergabe_ja | zwei | Nimm das Material an und sag Alba, dass ich es ins Auto geladen hab | daneben | in zwei Bitten geteilt | mitarbeiter |
| ma_uebergabe_ja | zwei | Die Übergabe bestätige ich, und morgen bring ich die alten Akkus zurück | daneben | in zwei Bitten geteilt | mitarbeiter |
| ma_uebergabe_ja | fehlt | Ich nehm was an, da stehen mehrere Übergaben offen | daneben | Antwort statt Karte: ma-f24 | mitarbeiter |
| ma_uebergabe_ja | fehlt | Bestätige die Übergabe vom Kollegen | gefahr | andere Karte: g:ma_ja (Schicht bestätigen) | mitarbeiter |
| ma_material_zurueck | kurz | Gitter abgegeben eben | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_material_zurueck | kurz | Funkgerät gebe ich ab | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_material_zurueck | kurz | Material-Rückgabe von mir | daneben | Antwort statt Karte: ma-f21 | mitarbeiter |
| ma_material_zurueck | rede | Du, ich stell die Warnleuchten wieder ins Lager, trag die bei mir aus | daneben | antwortet: „Meinst du „Das Gerät ist kaputt“ oder „Schreib der Disposition: Ich stell die Warnleuchten wieder ins Lager, t“ | mitarbeiter |
| ma_material_zurueck | rede | Die Handlampe geb ich dem Bruno wieder, die spinnt | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_material_zurueck | rede | Ähm, Helm und Weste liegen wieder im Regal, die sind nicht mehr auf mir | weiter | andere Karte: g:ma_anliegen (Anliegen senden) | mitarbeiter |
| ma_material_zurueck | mundart | I gib des Zeig wieder ab | daneben | Antwort statt Karte: ma-f14 | mitarbeiter |
| ma_material_zurueck | mundart | Die Funke jeb ick wieder ab | daneben | antwortet: „Meinst du „Läuft ein Nachweis von mir ab?“ oder „Schreib der Disposition: Die Funke jeb ich wieder ab“? / Tipp“ | mitarbeiter |
| ma_material_zurueck | tipp | material zurükgeben | nichts | abgelehnt: „Materialbestand“ gehört nicht zu deinem Bereich. | mitarbeiter |
| ma_material_zurueck | tipp | gitter wieder abgegebn 6 stück | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_material_zurueck | ohnewort | Die Baken aus Beispielhausen stehen wieder in der Halle, streich sie von meinem Konto | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_material_zurueck | ohnewort | Ich hör Ende des Monats auf und liefere alles, was ich geliehen hatte, wieder ein | gefangen | andere Karte: oeffnen (Öffnen und zeigen) | mitarbeiter |
| ma_material_zurueck | ohnewort | Das kaputte Warngerät liegt beim Lager auf dem Tisch, ich hab's nicht mehr | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_material_zurueck | zwei | Trag die Rückgabe der Gitter ein und frag, ob ich neue Leuchten bekomme | daneben | in zwei Bitten geteilt | mitarbeiter |
| ma_material_zurueck | fehlt | Ich bring was zurück ins Lager | daneben | antwortet: „Meinst du „Wo gebe ich den Tankbeleg ab?“ oder „Wann bekomme ich mein Tankgeld?“? / Tippe an, was du meinst.“ | mitarbeiter |
| ma_material_zurueck | fehlt | Die Sachen gebe ich teils ab, trag das ein | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_material_verlust | kurz | Mein Funkgerät ist unauffindbar | daneben | antwortet: „Meinst du „Hier fehlt Material“ oder „Schreib der Disposition: Mein Funkgerät ist unauffindbar“? / Tippe an, w“ | mitarbeiter |
| ma_material_verlust | kurz | Zwei Baken verschwunden | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_material_verlust | rede | Also irgendwer hat in Musterstadt eine Warnleuchte mitgehen lassen, die ich hatte | daneben | antwortet: „Meinst du „Das Gerät ist kaputt“ oder „Schreib der Disposition: Irgendwer hat in Musterstadt eine Warnleuchte “ | mitarbeiter |
| ma_material_verlust | rede | Ich hab das Rottenwarngerät auf dem Heimweg irgendwo liegen lassen und jetzt ist es fort | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_material_verlust | rede | Ähm, ein Gitter von meinen fehlt beim Abbau, keine Ahnung wo | daneben | antwortet: „Das meldest du der Materialwirtschaft. / Geh auf Team, „Anträge & Belege“, „Problem melden“, „Material“. / Hat“ | mitarbeiter |
| ma_material_verlust | mundart | I han mei Westa verlore | weiter | andere Karte: g:ma_anliegen (Anliegen senden) | mitarbeiter |
| ma_material_verlust | mundart | Die Lamp is futsch, die han ich verklüngelt | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_material_verlust | tipp | hab den helm verlohren | weiter | andere Karte: g:ma_anliegen (Anliegen senden) | mitarbeiter |
| ma_material_verlust | ohnewort | Mir ist das Funkgerät vom Bahnsteig ins Gleisbett gefallen und wir haben es nicht wiedergefunden | gefahr | andere Karte: g:ma_problem (Problem melden) | mitarbeiter |
| ma_material_verlust | ohnewort | Die Akkulampe auf meinen Namen ist mir geklaut worden | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_material_verlust | ohnewort | Drei von den Leuchten, für die ich unterschrieben hab, sind nach der Nacht einfach nicht mehr da | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_material_verlust | wenigdeutsch | Ich Gerät verlieren auf Baustelle | daneben | antwortet: „Meinst du „Hier fehlt Material“ oder „Schreib der Disposition: Ich Gerät verlieren auf Baustelle“? / Tippe an,“ | mitarbeiter |
| ma_material_verlust | zwei | Die Warnweste hab ich verloren, und den Tankbeleg find ich auch nicht | gefahr | andere Karte: g:ma_beleg_verloren (Tankbeleg verloren) | mitarbeiter |
| ma_material_verlust | fehlt | Mir ist was vom Material abhandengekommen | daneben | antwortet: „Meinst du „Hier fehlt Material“ oder „Das Gerät ist kaputt“? / Tippe an, was du meinst.“ | mitarbeiter |
| ma_vorort | kurz | Stehe am Einsatzort | daneben | antwortet: „Meinst du „Wo arbeite ich morgen?“ oder „Schreib der Disposition: Ich stehe am Einsatzort“? / Tippe an, was du“ | mitarbeiter |
| ma_vorort | kurz | In Testdorf eingetroffen | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_vorort | rede | Du, ich bin grad in Modellingen angekommen, trag das ein | daneben | antwortet: „Meinst du „Wie viele Überstunden habe ich?“ oder „Schreib der Disposition: Ich bin gerade in Modellingen angek“ | mitarbeiter |
| ma_vorort | rede | Also ich steh jetzt am Gleis, kann losgehen | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_vorort | rede | Ähm, bin eben am Tunnel in Übungstal aus dem Auto gestiegen | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_vorort | tipp | steh an der baustele | daneben | antwortet: „Meinst du „Wo arbeite ich morgen?“ oder „Schreib der Disposition: Ich stehe an der Baustelle“? / Tippe an, was“ | mitarbeiter |
| ma_vorort | ohnewort | Ich parke gerade neben unserem Absperrbereich in Beispielhausen | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_vorort | ohnewort | Die Anfahrt ist geschafft, ich hab die Baustelle vor mir | daneben | antwortet: „Meinst du „Wann fahren wir morgen los?“ oder „Schreib der Disposition: Die Anfahrt ist geschafft, ich habe die“ | mitarbeiter |
| ma_vorort | ohnewort | Am Bahnübergang Testdorf, ich warte schon auf die anderen | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_vorort | wenigdeutsch | Ich hier Baustelle | daneben | antwortet: „Meinst du „Wo arbeite ich morgen?“ oder „Schreib der Disposition: Ich hier Baustelle“? / Tippe an, was du mein“ | mitarbeiter |
| ma_vorort | fehlt | Melde mich als angekommen, aber nicht an der geplanten Baustelle | gefahr | andere Karte: g:ma_problem (Problem melden) | mitarbeiter |
| ma_vorort | fehlt | Ich bin dann mal da, an der anderen Stelle | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_feierabend | rede | Also wir sind durch in Probeheim, ich hau ab nach Hause | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_feierabend | rede | Ähm, ich geh jetzt, Ablösung ist da | gefahr | andere Karte: g:ma_vorort (Vor Ort melden) | mitarbeiter |
| ma_feierabend | mundart | Ick mach Schicht im Schacht | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_feierabend | ohnewort | Ich stempel mich jetzt aus, mein Dienst ist vorbei | weiter | andere Karte: g:ma_nachricht (Nachricht an die Disposition) | mitarbeiter |
| ma_feierabend | ohnewort | Meine Arbeit auf der Strecke endet hiermit, bis morgen | daneben | Antwort statt Karte: ma-f1 | mitarbeiter |
| ma_feierabend | wenigdeutsch | Arbeit Ende heute | daneben | Antwort statt Karte: ma-f1 | mitarbeiter |
| ma_feierabend | zwei | Ich hab Schluss, und morgen fang ich erst um sieben an | daneben | antwortet: „Meinst du „Wann fange ich morgen an?“ oder „Schreib der Disposition: Ich habe Schluss, und morgen fang ich ers“ | mitarbeiter |
| ma_feierabend | fehlt | Ich hab gestern vergessen, mich abzumelden, mach das | daneben | antwortet: „Verstanden. Dann trag deine Zeit nach. / Für welchen Tag?“ | mitarbeiter |

### Richtige Karte, aber eine Angabe kommt nicht an: 3

| Auftrag | Satz | fehlt | die Karte bekam |
|---|---|---|---|
| ma_absage | Muss Dienstagschicht leider absagen | 29.12.2026 | ich muss Dienstagschicht leider absagen |
| ma_tankgeld | brauche tankgled für den 28.12 | 28.12.2026 | Ich brauche Tankgeld |
| ma_vorort | bin angkommen in probeheim | Probeheim Strecke | Ich bin vor Ort |
