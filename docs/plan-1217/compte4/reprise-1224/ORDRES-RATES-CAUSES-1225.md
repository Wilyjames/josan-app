# ORDRES : ratés par cause, sur le cinquième gardé (S5, 25.12.2026)

4031 façons libres de donner un ordre, jamais apprises, `c4/wily-suite-1224` d502ff61b921a3bab0931e5bcc013a1275ab7397, lecteur entraîné allumé, IA éteinte. Mesuré dans les essais, pas dans l’app montée. Tout est inventé.

## La façon de faire

| | Avant (3061a05cd61) | Maintenant |
|---|---|---|
| Bonne carte | 2811 | 2961 |
| Bonne carte avec toutes les valeurs dites | 2754 | 2904 |
| Wily redemande ce qui était dit | 7 | 7 |
| Fini avec un seul « Ja » | 2272 | 2422 |
| Fini en deux gestes au plus | 3236 (80,3 %) | 3377 (83,8 %) |
| Pas fini | 795 | 654 |

« Une règle passe devant » : 229 avant, 93 maintenant.

## Les causes, maintenant

| Cause | Phrases |
|---|---|
| le lecteur hésite (la bonne carte est dans ses trois premières) | 269 |
| le lecteur se trompe | 250 |
| une règle passe devant | 93 |
| bonne carte, un détail perdu | 57 |
| la garde l’arrête | 29 |
| carte absente | 4 |

Qui répare : « une règle passe devant », « un détail perdu », « la garde » et « carte absente » : la fenêtre du module. « le lecteur » : MA-1 (poids).

| Module | Fenêtre | règle | hésite | se trompe | détail | garde | carte absente |
|---|---|---|---|---|---|---|---|
| A1a | A1 | 6 | 10 | 9 | 5 | 0 | 0 |
| A1b | A1 | 11 | 16 | 15 | 6 | 5 | 4 |
| A4a | A4 | 6 | 39 | 26 | 3 | 0 | 0 |
| A4b | A4 | 6 | 17 | 29 | 3 | 0 | 0 |
| A6 | A6 | 6 | 20 | 19 | 6 | 4 | 0 |
| K7a | K7 | 11 | 39 | 32 | 0 | 0 | 0 |
| K7b | K7 | 2 | 25 | 30 | 0 | 0 | 0 |
| MA-3a | MA-3 | 7 | 8 | 2 | 3 | 3 | 0 |
| MA-3b | MA-3 | 4 | 9 | 3 | 10 | 9 | 0 |
| SMART-1 | SMART-1 | 21 | 31 | 38 | 3 | 2 | 0 |
| Z1a | Z1 | 2 | 24 | 20 | 3 | 2 | 0 |
| Z1b | Z1 | 8 | 19 | 15 | 9 | 2 | 0 |
| Z2 | Z2 | 3 | 12 | 12 | 6 | 2 | 0 |

## A1a (A1)

| Cause | Carte voulue | Phrase | Ce que Wily fait |
|---|---|---|---|
| Regel | antrag_nachfragen | Hak bei Elif wegen dem Antrag nach, ob Überstunden gemeint sind, und kopier mich rein. | Antwort statt Karte: pers-f33 |
| Regel | antrag_nachfragen | Frog da Linus zu seim Antrag, wer 'n vertritt | Antwort statt Karte: plan-f32 |
| Regel | krank_ende | Hallo, gute Nachricht vom Sverre, der Rücken macht wieder mit, du kannst seine Krankmeldung also abschließen | andere Karte: g:krank_eintragen (Krankmeldung eintragen) |
| Regel | po_person_zeit | Grüß dich, die Cleo hat Donnerstag vormittags noch Erste-Hilfe-Kurs, setz ihren Beginn bitte auf elf Uhr | andere Karte: g:ist-aendern (Arbeitszeit korrigieren) |
| Regel | po_storno | Hallo, leider hat der Auftraggeber die Genehmigung nicht bekommen, deshalb bitte Modellingen am Montag vollständig stornieren | andere Karte: g:po_wieder (Absage zurücknehmen) |
| Regel | po_wer_frei | Du, der Kunde ruft gleich zurück – wen könnt ich am Mittwoch noch hinschicken? | Antwort statt Karte: wissen:stamm_kunden |
| Angabe weg | au_erinnern | erinnere ar vid an die krank meldung vom arzt | Arvid Brachfeld |
| Angabe weg | krank_ende | beende die krank meldung von ar vid | fragt nach wer: Arvid Brachfeld |
| Angabe weg | po_funktion | Die Cleo hat jetzt den Schein, also trag Cleo für Donnerstag als BÜP ein statt SA. | 31.12.2026 |
| Angabe weg | po_kann_nicht | Da Linus ko am Mändig ned, find oan anderen | 28.12.2026 |
| Angabe weg | po_kann_nicht | Arvid kann Donnerstach nich, kiek ma wer für den ran kann | 31.12.2026 |
| Leser zögert | einsatz_freigeben | Von unserer Seite steht Bruno seinem Urlaub nix im Weg, den brauchen wir nicht draußen | andere Karte: g:urlaub_stornieren (Antrag stornieren) |
| Leser zögert | po_ein | Enno Montag zum Gbf | andere Karte: g:pl_versetze (Person im Plan versetzen) |
| Leser zögert | po_ersatz | Der Name am Mittwoch stimmt nicht mehr, wo Sverre steht muss Dario hin | Antwort statt Karte: plan-f1 |
| Leser zögert | po_funktion | Funktion Linus auf SAS | andere Karte: g:funktion_aendern (Funktion ändern) |
| Leser zögert | po_person_tag | die schicht von alba test mann vom neun und zwanzigsten auf den dreißigsten | Antwort statt Karte: wissen:wochenplan |
| Leser zögert | po_versatz | Testdorf Montag 30 Minuten früher | andere Karte: g:fg_versatz (Abfahrt verschieben) |
| Leser zögert | po_versatz | Schieb in Teschtdorf am Mändig älles a Stond nach hinta | andere Karte: g:po_tag (Schicht auf einen anderen Tag legen) |
| Leser zögert | po_wieder | Du, Kunde Zwei hat eben angerufen, der Bagger ist repariert, also reaktivier bitte die abgesagte Mittwochschicht in Beispielhausen | andere Karte: g:po_storno (Schicht absagen) |
| Leser zögert | urlaub_aenderung | Also beim Joris die geänderten Urlaubstage, sorry, das muss ich ablehnen, in der Woche brennt's. | andere Karte: g:urlaub_entscheiden (Antrag entscheiden) |
| Leser zögert | urlaub_aenderung | Hallo, der Arvid wollte ja seinen Urlaub umlegen, leider sind wir da zu knapp, lehn das bitte ab | andere Karte: g:urlaub_entscheiden (Antrag entscheiden) |
| Leser irrt | einsatz_freigeben | Ich hab keine Einwände, dass Cleo vom 1.2. bis 5.2. weg ist, vermerk das so. | Rückfrage: |
| Leser irrt | po_dazu | Am Freitag, 1.1., wird jetzt doch auch im Übungstal gearbeitet, das steht noch nirgends. | Antwort statt Karte: wissen:material_bestand |
| Leser irrt | po_dazu | Mach am Gbf Donnerstag eine neue Schicht auf, und frag Piet, ob er die nimmt. | in zwei Bitten geteilt |
| Leser irrt | po_funktion | ähm der dario mittwoch der ist essah nicht essih | Antwort statt Karte: wissen:frage_person |
| Leser irrt | po_reicht | testdrof 5.1 langen drei leute | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Haben wir näch |
| Leser irrt | po_wer_frei | Wer ist am Dienstag frei und wie sieht es mit Kombi 3 aus | Antwort statt Karte: fz-f1 |
| Leser irrt | po_wieder | Testdorf Montag findet statt | andere Karte: g:po_storno (Schicht absagen) |
| Leser irrt | po_wieder | Der Kunde hat sich das mit der Absage für Musterstadt am Mittwoch anders überlegt | andere Karte: g:ablehnung-grund (Grund der Ablehnung ändern) |
| Leser irrt | urlaub_aenderung | Bruno möchte nachträglich den Urlaub verkürzen, das passt mir, so soll es sein | andere Karte: g:urlaub_entscheiden (Antrag entscheiden) |

## A1b (A1)

| Cause | Carte voulue | Phrase | Ce que Wily fait |
|---|---|---|---|
| Regel | erinnern | Kannst du den Joris anpiepsen, dass er seine Schicht noch quittieren muss? | Antwort statt Karte: wissen:wochenplan |
| Regel | erinnern | Von Enno fehlt für Montag immer noch der grüne Haken, schubs ihn mal | Antwort statt Karte: was_fehlt |
| Regel | leute-anfragen | Mir hend am Zeischtig z'wenig Leit, frog no mehr a. | antwortet: „Verstanden, heute fehlen Leute. / Soll ich zeigen, wer frei ist?“ |
| Regel | ohne:Nach der Verfügbarkeit fragen | Frog dr Dario, ob r am Mentig schaffa kaa. | andere Karte: verfuegbarkeit-fragen (Nach der Verfügbarkeit fragen) |
| Regel | ohne:Nach der Verfügbarkeit fragen | Nachricht Piet, Mittwoch Zeit ja nein. | Antwort statt Karte: kom-f1 |
| Regel | ohne:Nach der Verfügbarkeit fragen | Arvid Sonntag Zeit haben, du ihn fragen | andere Karte: verfuegbarkeit-fragen (Nach der Verfügbarkeit fragen) |
| Regel | plan-a10 | Wochenplan übernehmen für KW 3 | antwortet: „Diese Woche ist im Plan nicht angelegt.“ |
| Regel | plan-a2 | Also nimm die Einteilung von Montag und leg die eins zu eins auf den 4. Januar. | in zwei Bitten geteilt |
| Regel | plan-a2 | Dä Plan vum Mondaach deihs de noch ens op dä Meddwoch | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Was hat sich s |
| Regel | plan-a2 | Ich will den Samstag nicht von Hand bauen, nimm einfach, was Donnerstag drinsteht | nicht verstanden |
| Regel | urlaub_oeffnen | Arvid Urlaub Nein weg, noch mal prüfen | andere Karte: g:urlaub_entscheiden (Antrag entscheiden) |
| Angabe weg | ohne:Nach der Verfügbarkeit fragen | Frag mal nach, ob er am Montag Zeit hat. | 28.12.2026 |
| Angabe weg | pl_raus_woche | Enno KW 53 raus | 28.12.2026-03.01.2027 |
| Angabe weg | plan-a10 | woche kopiern kw53 nach kw1 | 28.12.2026-03.01.2027 |
| Angabe weg | plan-a2 | tag montg kopiern nach donerstag | 28.12.2026 |
| Angabe weg | plan-a4 | Stopf d Löcher im Plan für Mändig | 28.12.2026 |
| Angabe weg | plan-a4 | offene posten donners tag automatisch zu teilen | 31.12.2026 |
| Wache | erinnern | Schubs Elif wegen der Bestätigung an, und Bruno gleich hinterher. | die Wache fragt: „Was mit Bruno Probst-Probe passieren soll, habe ich nicht verstanden.“ (Erinnere Elif Übungsberg an die Bestätigung) |
| Wache | krank_eintragen | krank meldung arvid acht und zwanzigster bis ein und dreißigster | die Wache fragt: „Die 8 finde ich in „Krankmeldung eintragen“ nicht wieder.“ (Trag eine Krankmeldung für Arvid Brachfeld ein, von 28.12.2026 bis 31.12.2026) |
| Wache | pl_letztes | Was du gerade reingeschrieben hast, wollte ich gar nicht | andere Karte: oeffnen (Öffnen und zeigen) |
| Wache | plan-a4 | fülle die offenen posten der ka we drei und fünfzig | die Wache fragt: „Die 3 finde ich in „Im Plan ausführen“ nicht wieder.“ (fülle die offenen posten der ka we dreiundfünfzig) |
| Wache | wetter | wie kalt wirds am 4.1 im tunel | andere Karte: oeffnen (Öffnen und zeigen) |
| Karte fehlt | wetter | Frost heute Nacht? | Rückfrage: ⇢unt-f17 Frost heute Nacht? / ⇢zw-f7 Frost heute Nacht? |
| Karte fehlt | wetter | Sach ma, pisst et Dienstach in Probeheim? | Rückfrage: ⇢plan-f1 Sach ma, pisst et Dienstag in Probeheim? / ⇢fg-f10 Sach ma, pisst et Dienstag in |
| Karte fehlt | wetter | wie viel grad hats diens tag im übungs tal | Antwort statt Karte: plan-f25 |
| Karte fehlt | wetter | Kann man Mittwoch in Testdorf draußen stehen, ohne zu erfrieren | Rückfrage: ⇢plan-f2 Kann man Mittwoch in Testdorf draußen stehen, ohne zu erfrieren / ⇢g:po_runde Kan |
| Leser zögert | antrag_entscheiden | Dem Dario sein Vorschuss lehnsch ab, des hatte mer erscht. | andere Karte: g:vorschuss-nein (Vorschuss ablehnen) |
| Leser zögert | antrag_wieder_pruefen | Bei Bruno seinem Tausch hab ich Nein geklickt, bevor ich den Grund kannte, der gehört zurück auf den Tisch | andere Karte: ohne:Im Plan schreiben (Im Plan schreiben) |
| Leser zögert | krank_gesagt | Einer von uns hat sich krankgemeldet. | Antwort statt Karte: plan-f8 |
| Leser zögert | leute-anfragen | uns felen leute am 2.1 | Antwort statt Karte: plan-f6 |
| Leser zögert | leute-anfragen | Uns fehla am Mändig Leit, frog no welche a | antwortet: „Verstanden, am Montag, 28.12.2026 fehlen Leute. / Soll ich zeigen, wer frei ist?“ |
| Leser zögert | leute-anfragen | Bisher haben für Sonntag nur zwei zugesagt, ich brauch fünf | Rückfrage: ⇢plan-f40 Bisher haben für Sonntag nur zwei zugesagt, ich brauch fünf / ⇢plan-f4 Bisher ha |
| Leser zögert | leute-anfragen | Dienstag wir brauchen noch Männer, du rufen | andere Karte: g:po_dazu (Posten im Plan anlegen) |
| Leser zögert | ohne:Nach der Verfügbarkeit fragen | Hätte Sverre am 6.1. Luft für eine Schicht? Klopf an. | Antwort statt Karte: plan-f29 |
| Leser zögert | pl_versetze | Versetz Bruno nach Testdorf. | andere Karte: g:po_ein (Im Plan einplanen) |
| Leser zögert | pl_versetze | Verfrachte ma den Joris Mittwoch nach Probeheim, wa | andere Karte: g:po_ein (Im Plan einplanen) |
| Leser zögert | plan-a4 | Am Samstag sind noch Plätze leer, pack da wen rein, egal wen, der kann | Antwort statt Karte: fg-f5 |
| Leser zögert | plan-senden | Die Einteilung für Mittwoch ist fertig, die Kollegen wissen aber noch von nichts – ändere das. | Antwort statt Karte: plan-f24 |
| Leser zögert | resturlaub_excel | ähm eine ex zell liste wer noch wie viel urlaub hat | Antwort statt Karte: pers-f5 |
| Leser zögert | urlaub_kurz | Gib Dario am 4.1. Urlaub und nimm Dario aus der Schicht. | in zwei Bitten geteilt |
| Leser zögert | urlaub_kurz | Moin, die Cleo hat sich die Pause verdient nach dem Tunnel, gib ihr die komplette nächste Woche Urlaub | andere Karte: g:po_ein (Im Plan einplanen) |
| Leser zögert | urlaub_stornieren | Joris nicht Urlaub jetzt, Joris arbeiten. | Antwort statt Karte: plan-f1 |
| Leser irrt | antrag_entscheiden | Den Vorschuss kannst du genehmigen | andere Karte: g:vorschuss-ja (Vorschuss genehmigen) |
| Leser irrt | pl_letztes | Halt, falsche Baustelle erwischt beim letzten Mal, weg damit aus dem Plan | abgelehnt: Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen. Es ist nichts ge |
| Leser irrt | pl_raus_woche | Piet de hele Week, de tokamen, ut'n Plan | Rückfrage: Kopiere die Woche auf die folgende / ⇢g:ist-nach-plan Piet de hele Week, de tokamen, ut'n |
| Leser irrt | pl_schicht | beispiel hausen diens tag ähm nacht dienst zwei si null bis acht uhr | andere Karte: g:po_zeit (Uhrzeit der Schicht ändern) |
| Leser irrt | pl_schicht | Die Gleise in Übungstal sind am Montag nur nachts frei, da muss zwischen 23 und 4 Uhr ein SI ran | andere Karte: g:po_zeit (Uhrzeit der Schicht ändern) |
| Leser irrt | pl_versetze | Cleo arbeitet am 2.1. woanders, nämlich in Beispielhausen. | andere Karte: g:po_ein (Im Plan einplanen) |
| Leser irrt | pl_versetze | elif am ein und dreißigsten rüber nach probe heim | andere Karte: g:po_ein (Im Plan einplanen) |
| Leser irrt | pl_versetze | Bruno wohnt ums Eck von Beispielhausen, da wär er Dienstag besser aufgehoben als wo er jetzt steht | andere Karte: g:uk_einzug (Einzug verschieben) |
| Leser irrt | pl_versetze | Moin, weil die Cleo am Donnerstag kein Auto hat, setz sie lieber nach Beispielhausen, das erreicht sie mit dem Zug | Antwort statt Karte: fz-f6 |
| Leser irrt | team | Alle, die im Übungstal stehen, sollen lesen: Ausweise nicht vergessen. | Rückfrage: |
| Leser irrt | team | Für Musterstadt am Mittwoch: die sollen alle ihren Ausweis dabeihaben, sonst lässt der Kunde sie nicht rein | sagt, dass es nichts tut |
| Leser irrt | team-melden | Ois do am Gbf, kannst durchgebn. | andere Karte: g:ma_nachricht (Nachricht an die Disposition) |
| Leser irrt | urlaub_entscheiden | elif den ur laub am dreißigsten zwölften be willigen | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Elif Üb |
| Leser irrt | urlaub_oeffnen | Cleos Absage für die Februarwoche war voreilig, die Sache ist wieder in der Schwebe. | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Cleo Mu |
| Leser irrt | urlaub_stornieren | Cleo hat es sich anders überlegt und arbeitet vom 18. bis 20. Januar ganz normal. | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wer arbeitet a |

## A4a (A4)

| Cause | Carte voulue | Phrase | Ce que Wily fait |
|---|---|---|---|
| Regel | fg_adresse | Joris sitzt am Steuer und hat keine Ahnung, in welche Straße er in Beispielhausen muss | in zwei Bitten geteilt |
| Regel | fg_mitnehmen | Hallo Wily, der Dario hat mich eben ganz verzweifelt angerufen, kein Zug am Montag, schau bitte, bei wem er nach Übungstal mitfahren kann | andere Karte: g:po_ein (Im Plan einplanen) |
| Regel | fg_problem_ok | du, das mit der Tour nach Modellingen hat sich erledigt, Piet fährt jetzt selber | andere Karte: g:aufgabe_stand (Aufgabe weiterführen) |
| Regel | fg_treffpunkt_alle | der Parkplatz ist gesperrt, jeder Wagen soll ab Dienstag an der Feuerwache sammeln | Antwort statt Karte: fz-f6 |
| Regel | fg_wagen | du, der Bus 5 ist in der Werkstatt, gib den Probeheimern den Bus 6 | in zwei Bitten geteilt |
| Regel | pj_notiz | Damit bei Übung Eins später jeder Bescheid weiß: der Kunde zahlt Nachtzuschläge nur mit Voranmeldung | andere Karte: g:meldungag (Meldung an den Auftraggeber) |
| Angabe weg | fg_wagen | bei der test dorf tour kast den wagen eins statt bus fünf | fragt nach wagen: Kastenwagen 1 |
| Angabe weg | uk_klaerung | miete wohnung mo dell in klärung setzen | Wohnung Modell |
| Angabe weg | unterschrift | Gbf braucht noch Kundenunterschrift | Musterstadt Gbf |
| Leser zögert | besatzung | sag der besazung von arvid das der zaun offen is | andere Karte: nachricht-senden (Nachricht senden) |
| Leser zögert | besatzung | Alle, die mit Joris am Montag eingeteilt sind, sollen wissen: Beginn eine Stunde später | andere Karte: g:gr_tag (An alle von einem Tag schreiben) |
| Leser zögert | besatzung | Kollegen Musterstadt bitte Nachricht: Toilette kaputt, andere im Bahnhof | Antwort statt Karte: kom-f1 |
| Leser zögert | fg_abholen | Arvid Alba unterwegs einsammeln | andere Karte: g:fg_stopp (Zwischenstopp mitteilen) |
| Leser zögert | fg_adresse | du, der Linus weiß nicht wohin, schick ihm die Anschrift von Modellingen aufs Handy | andere Karte: g:uk_adresse (Adresse der Unterkunft schicken) |
| Leser zögert | fg_erinnern | Nicht dass Bruno morgen die Abfahrt verschläft, meld dich bei ihm | Antwort statt Karte: unt-f3 |
| Leser zögert | fg_erinnern | Bei den Fahrten sind noch lauter offene Häkchen, die Leute sollen einen Schubs kriegen | sagt, dass es nichts tut |
| Leser zögert | fg_mitnehmen | Brunos Karre springt nicht an, der Mann muss Dienstag irgendwo zusteigen können | Antwort statt Karte: plan-f32 |
| Leser zögert | fg_mitnehmen | organisier für bruno ne mit fahr gelegenheit probe heim dienstag | andere Karte: g:fg_neu (Fahrt anlegen) |
| Leser zögert | fg_neu | Fahrt Tunnel: Fahrer Piet | andere Karte: g:fg_fahrer (Fahrer wechseln) |
| Leser zögert | fg_problem_ok | fahr problem probe heim ab haken schlüssel ist wieder da | andere Karte: g:uk_problem_ok (Problem abhaken) |
| Leser zögert | fg_problem_ok | Mach den Haken ans Problem der Testdorf-Fahrt und gib den Mitfahrern die neue Zeit durch | in zwei Bitten geteilt |
| Leser zögert | fg_stopp | Gib den Mitfahrern nach Testdorf den Halt am Bauhof durch und schreib mir, wer alles drinsitzt | in zwei Bitten geteilt |
| Leser zögert | fg_verspaetung | Testdorf-Wagen kommt 25 Minuten nach | andere Karte: g:fg_versatz (Abfahrt verschieben) |
| Leser zögert | fg_verspaetung | die Tour nohm Gbf hängk fass, ne halve Stund späder | andere Karte: g:fg_versatz (Abfahrt verschieben) |
| Leser zögert | fg_voll | Sverre hat nach Musterstadt am 29. den letzten Sitz vergeben | andere Karte: g:po_ein (Im Plan einplanen) |
| Leser zögert | fg_wagen | Nach Testdorf am Montag nemmet se de Bus 6 statt dem andre | andere Karte: g:fz_fahrt (Anderes Fahrzeug für die Fahrt) |
| Leser zögert | fg_wagen | Die Fahrt nach Modellingen am Montag braucht ein anderes Auto, tausch das | andere Karte: g:fz_fahrt (Anderes Fahrzeug für die Fahrt) |
| Leser zögert | pj_baustelle | du, die Strecke in Probeheim, die läuft mit unter Projekt Eins, trag die da ein | andere Karte: g:auftrag_projekt (Auftrag einem Projekt zuordnen) |
| Leser zögert | pj_baustelle | schreib Beispielhausen beim Projekt Zwei dabei, wa | andere Karte: g:pj_notiz (Notiz zum Projekt) |
| Leser zögert | pj_baustelle | Projekt Eins neu Ort Beispielhausen, du eintragen | Antwort statt Karte: frei-f5 |
| Leser zögert | pj_notiz | also zu Übung Drei, halt mal fest, die wollen Wochenberichte per Mail | andere Karte: g:bericht (Wochenbericht senden) |
| Leser zögert | pj_notiz | Halte zu Übung Drei fest, dass die Stundenzettel täglich abgezeichnet werden müssen | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du: / Wie steht Ubung Drei beim Budget? |
| Leser zögert | pj_notiz | ähm zum projekt übung eins auf schreiben ansprech partner hat gewechselt | andere Karte: g:pj_feld (Projekt ändern) |
| Leser zögert | uk_bett_tausch | Linus und Sverre wollen ihre Schlafplätze gegenseitig übernehmen | Antwort statt Karte: wissen:unterkunft_betten |
| Leser zögert | uk_bett_tausch | Dä Piet un dä Sverre maache Bettetuusch, donn dat ändere | andere Karte: g:uk_bett (Bett wechseln) |
| Leser zögert | uk_bett_tausch | Der Dario nimmt dat Bett vom Bruno und andersrum, mach dat ma | andere Karte: g:uk_bett (Bett wechseln) |
| Leser zögert | uk_bett_tausch | tausche die bet ten von enno und arvid | andere Karte: ohne:Im Plan schreiben (Im Plan schreiben) |
| Leser zögert | uk_bett_tausch | Linus will mit jemandem das Bett tauschen, trag das ein | andere Karte: g:uk_bett (Bett wechseln) |
| Leser zögert | uk_bewohner | schreib wohnung modell das der vermiter kommt | andere Karte: g:uk_notiz (Notiz zur Unterkunft) |
| Leser zögert | uk_einzug | Dä Piet trick eets Diensdaach en de Wohnung Modell en, donn dat verschiebe | andere Karte: g:uk_umzug (Umzug in ein anderes Haus) |
| Leser zögert | uk_klaerung | Der Vermieter der Pension Probe behauptet, es sei nichts angekommen, unser Konto sagt was anderes | Antwort statt Karte: unt-f2 |
| Leser zögert | uk_noch_da | dr Bruno isch no drin en seim Zimmer | andere Karte: g:uk_einzug (Einzug verschieben) |
| Leser zögert | uk_noch_da | Sverre verlängert nicht und geht nicht, er ist schlicht weiter dort gemeldet und vor Ort | Antwort statt Karte: plan-f4 |
| Leser zögert | uk_notiz | Halt ma bei Haus Übungsblick fest, der Vermieter is bis Dreikönig wech | andere Karte: g:uk_vertrag_bis (Mietvertrag verlängern) |
| Leser zögert | uk_problem | wohnung modell kulschrank defkt | Antwort statt Karte: wissen:unterkunft_betten |
| Leser zögert | uk_problem_ok | Wohnung Modell, Wasser läuft | andere Karte: g:uk_problem (Problem in der Unterkunft melden) |
| Leser zögert | unterschrift | Der Leistungsnachweis Musterstadt braucht noch den Namen vom Kunden unten drauf | Antwort statt Karte: ln-f1 |
| Leser zögert | unterweisung | Sverre soll bis Jahresende seine vorgeschriebenen Schulungen auf dem Handy haben | Antwort statt Karte: pers-f30 |
| Leser irrt | auftrag_projekt | Die Stunden von A-9005 laufen ab sofort auf Übung Drei | Antwort statt Karte: pro-f20 |
| Leser irrt | auftrag_projekt | Wily, die Projektleiterin hat eben angerufen, sie will den A-9005 ab sofort beim Projekt Übung Drei sehen, regel das bitte für mich | sagt, dass es nichts tut |
| Leser irrt | besatzung | sach ma den Kumpels am Gbf, der Bauleiter kommt um zehne | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wie steht es u |
| Leser irrt | besatzung | Informier die Crew in Modellingen über Gleiswechsel und trag beim Projekt eine Notiz ein | in zwei Bitten geteilt |
| Leser irrt | fahrt | Alba fährt sicher mit | andere Karte: g:fg_dazu (Mitfahrer eintragen) |
| Leser irrt | fahrt | fahrt dario beispiel beispiel hausen acht und zwanzigster zwölfter be stätigen | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wer fährt morg |
| Leser irrt | fahrt | Von Enno kam ein Daumen hoch zur Mitfahrt nach Musterstadt, in der App steht er aber noch offen | abgelehnt: Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen. Es ist nichts ge |
| Leser irrt | fg_abholen | der Linus sackt den Bruno unnawegs ein, Dienstach | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist linus b |
| Leser irrt | fg_mitnehmen | wer nimmt Dario mit? | Antwort statt Karte: fg-f1 |
| Leser irrt | fg_mitnehmen | kuck ens, wer dr Linus morje metnemme kann | Antwort statt Karte: tageslage |
| Leser irrt | fg_neu | Alba fährt Dienstag sowieso raus nach Testdorf, das sollte als Fahrt sichtbar sein | Rückfrage: |
| Leser irrt | fg_problem_ok | Die Sache mit de Beispielhausen-Fuhre is nu jeklärt, fahrn halt zwanzig Minuten eher | andere Karte: g:fg_versatz (Abfahrt verschieben) |
| Leser irrt | fg_versatz | Tunnel Montag erst 6:30 | andere Karte: g:po_versatz (Uhrzeit der Schicht ändern) |
| Leser irrt | fg_voll | Fünf Mann plus Werkzeug nach Modellingen, mehr geht am Dienstag nicht in die Kiste | andere Karte: g:po_dazu (Posten im Plan anlegen) |
| Leser irrt | fg_voll | das auto nach muster stadt ist aus gebucht montag | andere Karte: g:fg_gefahren (Fahrt als gefahren eintragen) |
| Leser irrt | fg_wagen | Linus braucht mehr Kofferraum, seine Tour soll mit Kastenwagen 2 laufen | andere Karte: g:fahrzeug (Fahrzeug zuweisen) |
| Leser irrt | fg_wagen | XX-UE 103 hat Winterreifen, XX-UE 102 nicht, also soll Testdorf morgen den mit den Reifen bekommen | Antwort statt Karte: koo-f7 |
| Leser irrt | pj_notiz | Übung Zwei: Abrechnung monatlich | andere Karte: g:kunde_regel (Regel für einen Kunden) |
| Leser irrt | pj_notiz | zu ubung zwei: termin am 12.1. mit kunde | andere Karte: g:kundentermin (Kundentermin vorbereiten) |
| Leser irrt | uk_bett_tausch | Der Linus pennt ab jetzt oben und der Joris unten, vorher war es genau verkehrt | Antwort statt Karte: unt-f3 |
| Leser irrt | uk_bewohner | ich will allen im Übungsblick frohe Feiertage wünschen, schick das raus | andere Karte: nachricht-senden (Nachricht senden) |
| Leser irrt | uk_bewohner | schrieb dä Lück em Übungsblick, se sulle nit em Flur roche | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wer wohnt gera |
| Leser irrt | uk_notiz | Der Hausmeister vom Haus Übungsblick ist nur dienstags da, gut zu wissen für alle im Büro | andere Karte: g:uk_bewohner (Bewohnern schreiben) |
| Leser irrt | uk_problem | Zimmer Pension, Bett gebrochen | Antwort statt Karte: unt-f20 |
| Leser irrt | uk_problem_ok | Der Abfluss in der Wohnung Modell ist frei, und notier die Rechnung dazu | in zwei Bitten geteilt |
| Leser irrt | uk_schluessel | Cleo hett den Slötel för de Pension Probe nu | Antwort statt Karte: wissen:unterkunft_betten |

## A4b (A4)

| Cause | Carte voulue | Phrase | Ce que Wily fait |
|---|---|---|---|
| Regel | fahrtunterkunft | Nu, für Probeheim, rechne Sprit jegen Pension, ick will wissen, wat günstiger is | Antwort statt Karte: wissen:unterkunft_betten |
| Regel | fg_weg | du, der Linus hat sich krankgemeldet, nimm den aus dem Auto für morgen | andere Karte: g:fz_weg (Fahrzeug wegnehmen) |
| Regel | lektion | also was wir aus Beispielhausen mitnehmen: Rottenwarngeräte vorher testen, halt das fest | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Was geht heute |
| Regel | machbar | Kunde Eins fragt acht Posten für Probeheim in KW 1 an, bevor ich zusage, will ich wissen, ob Leute und Qualifikationen reichen | abgelehnt: „Qualifikationen“ gehört nicht zu deinem Bereich. |
| Regel | uk_auszug | Linus heute raus, eintragen | andere Karte: g:pl_raus (Person aus dem Plan nehmen) |
| Regel | uk_storno | unter kunft für elif ab sagen komplett kommt nicht | Antwort statt Karte: unt-f3 |
| Angabe weg | nachtrag | Modellingen Kunde will mehr Leute, Nachtrag schreiben, 700 Euro | Modellingen Hbf |
| Angabe weg | nt_angabe | N-004 Euro falsch, richtig achthundert | betrag 800 |
| Angabe weg | uk_buchen | Sverre Bett Pension Probe 29. und 30., bitte | 29.12.2026-30.12.2026 |
| Leser zögert | fahrtunterkunft | Die Pension will 55 Euro, der Sprit nach Beispielhausen kostet auch, ich brauche beide Summen im Vergleich | antwortet: „Geld zum Tanken beantragt der Fahrer in seiner App, im Bereich Tank. / Soll ich der Kraftstoff-Abteilung Besch“ |
| Leser zögert | fg_abfahrt | Nu, schreib de Beispielhausen-Truppe, wann se am Dienstag anne Karre sein müssn | andere Karte: g:besatzung (Besatzung informieren) |
| Leser zögert | fg_abfahrt | Keiner aus der Probeheim-Fahrt am Montag weiß bisher, wann er am Treffpunkt stehen muss | Antwort statt Karte: plan-f45 |
| Leser zögert | fg_angaben | Die Abfahrt nach Modellingen muss geändert werden | Antwort statt Karte: fg-f3 |
| Leser zögert | fg_aufloesen | Der Einsatz Übungstal am Dienstag ist abgesagt, da fährt also gar keiner hin | andere Karte: g:po_storno (Schicht absagen) |
| Leser zögert | fg_dazu | Für Alba ist auf der Rückbank Richtung Tunnel noch Platz, buch sie dort | Rückfrage: |
| Leser zögert | nt_schritt | Dä N-003 han se afjelehnt, donn dä su stelle | andere Karte: g:nt_angabe (Nachtrag ändern) |
| Leser zögert | pj_feld | du, das Projekt Zwei verlängert sich, schreib als Ende den 30. April rein | andere Karte: g:po_laufzeit (Baustelle verlängern) |
| Leser zögert | scanzu | also der Scan von vorhin, das ist der Lieferschein für Modellingen, sortier den ein | andere Karte: g:mt_lieferschein (Lieferschein drucken) |
| Leser zögert | uk_adresse | Bruno braucht die Anschrift vom Übungsblick, Elif auch | in zwei Bitten geteilt |
| Leser zögert | uk_pruefen | beim Übungsblick steht nix zu Kosten und Vertrag, hol die Infos ein | Antwort statt Karte: unt-f20 |
| Leser zögert | uk_pruefen | Fordere die Angaben zur Wohnung Modell an und setz mir Montag eine Erinnerung | in zwei Bitten geteilt |
| Leser zögert | uk_storno | Du, der Dario wurde auf eine Baustelle direkt vor seiner Haustür umgeplant, nimm die Unterkunftsbuchung für ihn bitte wieder zurück | Antwort statt Karte: unt-f3 |
| Leser zögert | uk_storno_haus | Es kommen nach Neujahr vier Mann weniger als gedacht, die reservierten Plätze in der Pension Probe können zurück | andere Karte: g:uk_buchen (Unterkunft buchen) |
| Leser zögert | var_annehmen | Nu, die gespeicherte Variante vom Projekt Übung Zwei is es, mach die fest | andere Karte: g:variante (Variante speichern) |
| Leser zögert | variante | Den Entwurf mit zwei Schichten zu je drei Leuten bei Übung Drei will ich später noch vergleichen können, er soll nicht verloren gehen | antwortet: „Verstanden, ihr kommt später. / Welcher Baustelle soll ich Bescheid geben?“ |
| Leser zögert | zp_nimm | den ersten plan so ein tragen bitte | andere Karte: ohne:Nach der Verfügbarkeit fragen (Nach der Verfügbarkeit fragen) |
| Leser irrt | fg_abfahrt | Nicht dass am 4. wieder einer verschläft, die Beispielhausen-Leute brauchen die Uhrzeit schwarz auf weiß | Antwort statt Karte: plan-f1 |
| Leser irrt | fg_angaben | Tunneltour ab Bauhof, Montag | andere Karte: g:fg_treffpunkt_alle (Treffpunkt für alle ändern) |
| Leser irrt | fg_aufloesen | Die Fahrt von Cleo fällt ganz weg, leg dafür eine neue mit Dario an | Antwort statt Karte: fg-f1 |
| Leser irrt | fg_autos | fahr gemein schaften samstag bilden | nicht verstanden |
| Leser irrt | fg_autos | Für Montag haben wir acht Köpfe und drei Fahrzeuge und null Einteilung | Antwort statt Karte: wissen:fuhrpark_fahrzeuge |
| Leser irrt | fg_dazu | Dä Piet küt am Diensdaach met noh Probeheim, donn dä op de Liss vum Waare | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Piet En |
| Leser irrt | fg_dazu | Für den Kleinwagen 8 nach Modellingen hat sich Cleo gemeldet, ein Sitz ist ja noch frei | Antwort statt Karte: fg-f5 |
| Leser irrt | fg_weg | Dä Piet kannste vum Waare noh Probeheim runnernemme | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Piet En |
| Leser irrt | nt_angabe | also der N-006, da waren's am Ende 18 Stunden, korrigier das | andere Karte: g:ist-aendern (Arbeitszeit korrigieren) |
| Leser irrt | pj_feld | Auftraggeber von Übung Zwei ist eigentlich Kunde Drei, da steht was Falsches | Rückfrage: ⇢pro-f22 Auftraggeber von Übung Zwei ist eigentlich Kunde Drei, da steht was Falsches / ⇢g |
| Leser irrt | pj_feld | Die Nummer im Projekt Übung Zwei ist falsch getippt, sie lautet P-9012 | Antwort statt Karte: wissen:kf_projekte |
| Leser irrt | projektab | Beispielhausen ist seit gestern Geschichte, trotzdem taucht es noch in der Planung auf | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wie steht es u |
| Leser irrt | scanzu | den letzten skän an projekt übung drei hängen | Antwort statt Karte: pro-f20 |
| Leser irrt | scanzu | Scan neu für Projekt Zwei, bitte rein | andere Karte: g:projektneu (Projekt anlegen) |
| Leser irrt | uk_adresse | der Sverre hat die Adresse vom Übungsblick verloren, sende sie ihm nochmal | sagt, dass es nichts tut |
| Leser irrt | uk_adresse | Joris ist am Haus Übungsblick vorbeigefahren und irrt im Ort herum | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wer wohnt gera |
| Leser irrt | uk_bett | Bei Arvid steht Bett 6, tatsächlich liegt Arvid seit gestern in der 4 | Antwort statt Karte: unt-f3 |
| Leser irrt | uk_neu | Seit heute mieten wir auch das Haus Übungsblick, das fehlt noch in der Liste der Häuser | Antwort statt Karte: unt-f9 |
| Leser irrt | uk_pruefen | du, bei der Pension Probe fehlt noch die Hälfte, fordere das beim Vermieter an | Antwort statt Karte: wissen:unterkunft_betten |
| Leser irrt | uk_pruefen | Ohne Bettenpreis und Vertragsende vom Übungsblick komm ich nicht weiter, besorg das | sagt, dass es nichts tut |
| Leser irrt | uk_pruefen | Die Pension Probe hat uns nur den Namen geschickt, den Rest müssen die noch liefern | Antwort statt Karte: wissen:unterkunft_betten |
| Leser irrt | uk_storno | Cleo wurde auf eine Baustelle vor der Haustür versetzt, die Pensionsnächte entfallen alle | Antwort statt Karte: unt-f3 |
| Leser irrt | uk_storno | Der Einsatz für Arvid ist geplatzt, die Nächte vom 29. bis 31. sind damit sinnlos | Antwort statt Karte: plan-f9 |
| Leser irrt | uk_storno_haus | En dä Wohnung Modell sare mer ei Bett af, donn dat | Antwort statt Karte: unt-f20 |
| Leser irrt | uk_verlaengern | Sverres Abreise rutscht auf den 10. Januar, die Buchung muss mitwandern | antwortet: „Das habe ich. / Auf welche Baustelle soll Sverre Morgental?“ |
| Leser irrt | uk_vertrag_ende | den Übungsblick gem ma auf, zum letzten März, gell | Rückfrage: Kopiere die Woche auf die folgende / ⇢g:monat-abschluss den Übungsblick gem ma auf, zum le |
| Leser irrt | zp_nimm | So wie im letzten der drei Entwürfe besetzen wir das | Rückfrage: ⇢plan-f26 So wie im letzten der drei Entwürfe besetzen wir das / ⇢g:var_annehmen So wie im |
| Leser irrt | zp_ziel | Probeheim will sechs Mann von 22 bis 6 Uhr, zeig mir verschiedene Besetzungen | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Welche Baustel |
| Leser irrt | zp_ziel | Kunde Eins will ab Montag die ganze Woche vier Posten im Übungstal von sieben bis sechzehn Uhr, zeig mir wie wir das besetzen | Antwort statt Karte: wissen:stamm_funktionen |

## A6 (A6)

| Cause | Carte voulue | Phrase | Ce que Wily fait |
|---|---|---|---|
| Regel | bs_monat_auf | Ich komm an die Büro-Zeiten vom Oktober nicht mehr ran, weil abgeschlossen, da muss was geändert werden | abgelehnt: „Änderungen im System“ gehört nicht zu deinem Bereich. Sehen kann es: Qualitätsmanagement. |
| Regel | bs_weg | Bei Piet stehen am 16.12. Bürostunden, die es nie gegeben hat | Rückfrage: ⇢g:bs_anders Bei Piet stehen am 16.12. Bürostunden, die es nie gegeben hat |
| Regel | ist-frei | Die Kontrolle ist durch und bei Joris passt jede Minute, bitte gib die Arbeitszeiten dieser Woche für die Lohnstelle frei | in zwei Bitten geteilt |
| Regel | lohn-freigeben | Enno wartet aufs Novembergeld, rechnerisch ist alles in Ordnung | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Enno Sa |
| Regel | lohn-monat-auf | Ich weiß, der ist offiziell durch, aber für eine nachträgliche Spesenbuchung brauch ich den Lohnmonat Oktober wieder offen, bitte | andere Karte: g:monat-abschluss (Monat abschließen) |
| Regel | sonderfall-neu | du, der Joris stand gestern im Vollstau wegen nem Unfall, mach da nen Sonderfall draus | antwortet: „Zuerst helfen. Bei einer schweren Verletzung sofort 112 anrufen. / Die verletzte Person meldet den Unfall in i“ |
| Angabe weg | bs_monat_auf | öffne den büromonat ähm oktober nein november doch oktober noch mal | 01.10.2026-31.10.2026 |
| Angabe weg | durchfuehrung | Schicht Übungstal Montag ausgefallen | 21.12.2026 |
| Angabe weg | klaerung-fragen | Frog amol beim Enno in dr Klärung noch, wo der am Mittwoch gschafft hot | 23.12.2026 |
| Angabe weg | lohn-freigeben | Schöne Bescherung wäre es, wenn Joris über Weihnachten ohne Geld dasteht, also bitte den Lohn für November jetzt freigeben | 01.11.2026-30.11.2026 |
| Angabe weg | lohn-monat-auf | Nu mach den Lohnmonat November wieder uff, Mensch | 01.11.2026-30.11.2026 |
| Angabe weg | vorschuss-ja | ähm kleo vorschuss ist okay ge nehmigt | Cleo Musterfeld |
| Wache | bs_anders | Bei Enno steht am Montag im Büro 8 bis 16, er ist aber schon um 14 Uhr heim, stell das richtig | andere Karte: g:ist-aendern (Arbeitszeit korrigieren) |
| Wache | ist-aendern | Bei Joris steht gestern Feierabend 14 Uhr, in Wahrheit war er bis 19 Uhr draußen, stell es um | die Wache fragt: „Die 14 finde ich in „Arbeitszeit korrigieren“ nicht wieder.“ (Korrigiere die Arbeitszeit von Joris Fernbach am 23.12.2026: bis 19:00 Uhr) |
| Wache | ist-aendern | Mach bei Arvid die Arbeitszeit von jestern uff acht bis achtzehn Uhr | die Wache fragt: „Die 8 finde ich in „Arbeitszeit korrigieren“ nicht wieder.“ (Korrigiere die Arbeitszeit von Arvid Brachfeld am 23.12.2026: bis 18:00 Uhr) |
| Wache | vorschuss-weg | loesch den vorschuss alba 100 euro | andere Karte: g:vorschuss-ja (Vorschuss genehmigen) |
| Leser zögert | abzug-weg | Elif soll den Vorschuss diesen Monat doch nicht zurückzahlen müssen, das Geld darf nicht einbehalten werden | andere Karte: g:vorschuss-ja (Vorschuss genehmigen) |
| Leser zögert | abzug-weg | storniere den ab zug von joris | andere Karte: g:uk_storno (Aufenthalt stornieren) |
| Leser zögert | azk-ausgleichen | Gleich Cleos Novemberminus aus dem Konto aus und bereite dann den Monatsabschluss vor | andere Karte: g:monat-abschluss (Monat abschließen) |
| Leser zögert | azk-regler | Piets Guthaben auf dem Zeitkonto soll nach und nach runtergefahren werden, richte das ein | andere Karte: g:azk-korrektur (Zeitkonto korrigieren) |
| Leser zögert | bs_anders | äh, Piet, Büro, letzten Freitag, mach da neun bis vierzehn draus | andere Karte: g:bs_rein (Büro-Stunden eintragen) |
| Leser zögert | bs_anders | Bruno Büro Montag 7-14 | andere Karte: g:bs_rein (Büro-Stunden eintragen) |
| Leser zögert | checkin_korrigieren | Grüß dich, kurze Sache noch vor Feierabend: beim Joris steht vom Dienstag ein falscher Check-in, es war in Wahrheit 05:45, machst du das? | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Welche Aufgabe |
| Leser zögert | durchfuehrung | äh, die Nachtschicht am Übungstal Tunnel vom 18., die haben wir gemacht, vermerk das | andere Karte: g:ln-erwartung (Leistung bestätigen) |
| Leser zögert | ist | Holsch mir die Ischt-Zeita von dr KW 52 bei de Leit ei | Antwort statt Karte: wissen:zeitbefund |
| Leser zögert | ist-aendern | Ennos Montag hat erst um zehn begonnen und um 18 Uhr geendet, so muss es in den Zeiten stehen | andere Karte: g:po_person_zeit (Uhrzeit der Schicht ändern) |
| Leser zögert | ist-aendern | Bruno Montag 6-15 Uhr | andere Karte: g:po_zeit (Uhrzeit der Schicht ändern) |
| Leser zögert | klaerung-neu | Du, bei Alba blick ich vom Dienstag nicht durch, zwei verschiedene Endzeiten, mach dafür bitte eine Klärung auf, ich kümmer mich nach Weihnachten | Rückfrage: |
| Leser zögert | klaerung-verwerfen | Klärung von Bruno verwerfen, und bei Enno lass sie offen | andere Karte: g:klaerung-holen (Klärung zurückholen) |
| Leser zögert | klaerung-verwerfen | Die Klärung von Dienstag kann in den Papierkorb | andere Karte: g:korb_zeigen (Papierkorb zeigen) |
| Leser zögert | klaerung-verwerfen | Hau die Klärung vom Linus in d'Tonn, hod se erledigt | andere Karte: g:klaerung-geklaert (Klärung entscheiden) |
| Leser zögert | lohn-regel | zäl im lohn nur freigegeben zeiten | Antwort statt Karte: lohn-f16 |
| Leser zögert | vorschuss-abzug | Die 80 Euro, die Piet vorgestreckt bekam, sollen beim nächsten Gehalt fehlen | andere Karte: g:einbehaltung (Einbehaltung vorschlagen) |
| Leser zögert | vorschuss-nein | Dem Arvid singe Vorschoss donn mer nit jenehmije | andere Karte: g:vorschuss-ja (Vorschuss genehmigen) |
| Leser zögert | wochenstunden | Änner mo beim Sverre die Woche uff 38 Stunn | andere Karte: g:ist-aendern (Arbeitszeit korrigieren) |
| Leser zögert | zeit-notiz | Schriev beim Sverre singer Zigg vum Mondaach dobei: ein Stund Waardezigg | Rückfrage: |
| Leser irrt | abrechnung-gesehen | Die Meldung über Joris' verbuchte Stunden ist bei mir angekommen, sie muss nicht mehr aufleuchten | sagt, dass es nichts tut |
| Leser irrt | abrechnung-gesehen | Cleos abgerechnete Zeit hab ich durchgelesen, passt, kein Handlungsbedarf, nur abhaken | Rückfrage: |
| Leser irrt | abzug-weg | Cleo bekommt die weggerechneten 50 Euro doch voll ausgezahlt | Rückfrage: |
| Leser irrt | abzug-weg | Ennos Vorschuss wird erst im Januar verrechnet, der jetzige Abzug darf nicht stehen bleiben | andere Karte: g:vorschuss-abzug (Vorschuss vom Lohn abziehen) |
| Leser irrt | bs_rein | Joris war heute nicht draußen, sondern von 8 bis 13 Uhr bei uns am Rechner | andere Karte: g:ist-aendern (Arbeitszeit korrigieren) |
| Leser irrt | checkin_korrigieren | Beim Enno steht als Kommzeit vom Montag 10 Uhr, das kann nicht sein, um sechs stand Enno am Gleis | Antwort statt Karte: wissen:ueberblick |
| Leser irrt | checkin_korrigieren | Sverre Telefon kaputt, drücken spät. Du machen Anfang 6 Uhr heute | Antwort statt Karte: pers-f30 |
| Leser irrt | einbehaltung | Die Tankquittung von Joris über 80 Euro war privat, reg an, dass wir das vom Lohn zurückhalten | andere Karte: g:kf_lohn (Abzug vom Lohn) |
| Leser irrt | klaerung-fragen | bruno in der klär ung nach fragen wer hat den wagen gefahren | abgelehnt: „Wer fährt was“ gehört nicht zu deinem Bereich. Sehen können es: Fuhrpark oder Einsatzleit |
| Leser irrt | klaerung-neu | klärung da rio zwei und zwanzigster zwölfter ort falsch | andere Karte: g:klaerung-geklaert (Klärung entscheiden) |
| Leser irrt | lohn-freigabe-weg | frei gabe bruno wieder auf heben | Antwort statt Karte: wissen:abwesenheit |
| Leser irrt | lohn-regel | Abgerechnet wird ab sofort nur noch, was die Teamleiter abgenickt haben | Rückfrage: |
| Leser irrt | lohnabrechnung-da | Für Linus ist das Lohndokument eingetroffen, eine Nachricht dazu wäre gut | Antwort statt Karte: kom-f1 |
| Leser irrt | monat-abschluss | Fang mal mit dem Abschluss an, du weißt, für welchen Monat | andere Karte: g:abschlusssim (Abschluss simulieren) |
| Leser irrt | praesenz | Der Kunde bestätigt, dass Linus beim Termin am 18. vor Ort war, das soll festgehalten sein | abgelehnt: Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen. Es ist nichts ge |
| Leser irrt | sonderfall-neu | Ennos Montag lief außer der Reihe: Evakuierung am Bahnhof, niemand kam rein | Rückfrage: |
| Leser irrt | sonderfall-neu | Hallo, wegen des Unwetters am Dienstag konnte Alba gar nicht anfangen, das soll nicht zu Albas Lasten gehen, leg bitte einen Sonderfall an | Rückfrage: |
| Leser irrt | vorschuss-ja | Linus wartet auf meine Antwort zum Vorschuss, sie lautet ja | Antwort statt Karte: zw-f1 |
| Leser irrt | zeit-notiz | Kritzel ma bei Brunon zum Montach dran: zwanzich Minuten länger | Antwort statt Karte: wissen:frage_person |

## K7a (K7)

| Cause | Carte voulue | Phrase | Ce que Wily fait |
|---|---|---|---|
| Regel | dokumenttyp_neu | Du, wegen dem neuen Kunden müssen wir Sicherheitspässe verwalten, kannst du das als Dokumentart neu einrichten? | Antwort statt Karte: dok-f1 |
| Regel | gr_nachweis | Wer demnächst keinen gültigen SiPo mehr hat, soll von uns einen Hinweis bekommen | Antwort statt Karte: pers-f12 |
| Regel | nk-bewerten | Wie schwer wiegt Testdorf: meiner Meinung nach erheblich, hinterleg das | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wie steht es u |
| Regel | nk-bewerten | Musterstadt-Abweichung: mittel | sagt, dass es nichts tut |
| Regel | nk-fragen | Bevor wir Modellingen bewerten, soll Dario seine Version liefern | Antwort statt Karte: pro-f3 |
| Regel | psa_geliefert | die rotten warn geräte sind ein getroffen bestellung ab haken | Antwort statt Karte: mat-f25 |
| Regel | sch-hol | Hallo, mir ist da ein Malheur passiert, ich habe die Gleisschulung von Arvid entfernt obwohl sie stimmt, kannst du sie zurückholen? | Antwort statt Karte: pers-f8 |
| Regel | sch-weg | Du, der Anbieter hat den Lehrgang komplett gecancelt, deshalb entfern bei Sverre bitte den Schulungseintrag zur Höhenrettung | Antwort statt Karte: pers-f8 |
| Regel | vertragsart | Elif kann wegen dem Kind nur noch halbtags | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Elif Üb |
| Regel | verwaltung_zurueckholen | Den SAS-Schein vom Arvid tust wieder rei, der hätt ned weg ghört | andere Karte: g:funktion_aendern (Funktion ändern) |
| Regel | verwaltung_zurueckholen | Schein Erste Hilfe Sverre falsch weg, bitte wieder da | Antwort statt Karte: plan-f8 |
| Leser zögert | datei_neu | Der Piet soll sei Führerschei nomol fotografiere, ma sieht nix | andere Karte: g:fz_schein (Führerschein anfordern) |
| Leser zögert | datei_neu | Bruno Bild Führerschein dunkel, er noch einmal machen | Antwort statt Karte: fz-f4 |
| Leser zögert | datei_stand | Sicherungsplan Probeheim in Arbeit | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wie steht es u |
| Leser zögert | datei_stand | angebot kunde drei status erle digt | Antwort statt Karte: pro-f8 |
| Leser zögert | datei_stand_weg | Lageplan Testdorf wieder freigeben | sagt, dass es nichts tut |
| Leser zögert | datei_stand_weg | Liste Material, da Zeichen arbeiten, soll weg | Antwort statt Karte: mat-f9 |
| Leser zögert | funktion_aendern | cleo musterfled zusatzlich bup eintargen | andere Karte: g:po_posten (Posten im Plan anlegen) |
| Leser zögert | nachweis_eintragen | trag cleo atest ein vom 22.12 | andere Karte: g:krank_eintragen (Krankmeldung eintragen) |
| Leser zögert | nk-ergebnis | Maßnahme Testdorf: hat geklappt | andere Karte: g:wirkung (Wirkung einer Maßnahme eintragen) |
| Leser zögert | nk-ergebnis | ergeb nis der maß nahme muster stadt unter weisung durch geführt alle unter schrieben | andere Karte: g:nk-erledigt (Maßnahme erledigt melden) |
| Leser zögert | nk-f-zurueck | Rückfrage Linus streichen | andere Karte: g:klaerung-verwerfen (Klärung verwerfen) |
| Leser zögert | nk-f-zurueck | Die eine Rückfrage soll weg, die ist überflüssig | andere Karte: g:klaerung-verwerfen (Klärung verwerfen) |
| Leser zögert | nk-mangel | Am Bahnsteig in Beispielhausen haben zwei Leute ohne Warnweste gearbeitet | andere Karte: g:mm_verlust (Verlust buchen) |
| Leser zögert | nk-schliessen | Probeheim Fall abschließen | andere Karte: g:planungsfall (Planungsfall abschließen) |
| Leser zögert | nk-schliessen | Schließ die Abweichung Testdorf und erstell dafür das Nachweis-Paket | andere Karte: g:nachweispaket (Nachweis-Paket erstellen) |
| Leser zögert | nk-sofort | modellingen sofortig ge streut zur abweichung ein tragen | andere Karte: g:abweichung (Abweichung erfassen) |
| Leser zögert | nk-ursache | Warum Übungstal: keine Einweisung | Antwort statt Karte: pers-f4 |
| Leser zögert | nk-ursache | abweichung test dorf grund ein bagger hat das gitter weg ge schoben | andere Karte: g:nk-mangel (Abweichung erfassen) |
| Leser zögert | nk-wirksam | test dorf maßnahme nicht wirk sam gitter schon wieder offen | Antwort statt Karte: qm-f6 |
| Leser zögert | nk-wirksam | Bestätige dass die Maßnahme in Testdorf wirkt und schließ die Abweichung | andere Karte: g:nk-schliessen (Abweichung schließen) |
| Leser zögert | person_feld | ähm kleider größe von alba ist jetzt äh x l | Antwort statt Karte: koo-f7 |
| Leser zögert | psa_bestand | Warnleuchte: Lager jetzt 55 | Antwort statt Karte: mat-f9 |
| Leser zögert | psa_bestand | bestand warn leuchte auf fünf und zwanzig | andere Karte: g:mm_bestand (Bestand ändern) |
| Leser zögert | psa_bestand | Hab grad durchgezählt, im Regal liegen genau 22 Warnwesten | andere Karte: g:mm_bestand (Bestand ändern) |
| Leser zögert | psa_bestellen | 10 Helme nachbestellen | andere Karte: g:mt_bestellen (Material nachbestellen) |
| Leser zögert | psa_bestellen | Handschuhe nachordern, 40 Paar | andere Karte: g:mt_bestellen (Material nachbestellen) |
| Leser zögert | psa_bestellen | 50x gehorschutz nachbetellen | andere Karte: g:mt_bestellen (Material nachbestellen) |
| Leser zögert | psa_bestellen | Bitte 7 Stück nachbestellen | andere Karte: g:mt_bestellen (Material nachbestellen) |
| Leser zögert | psa_geliefert | warnwesten sind engetroffen | andere Karte: g:mm_lieferung (Lieferung buchen) |
| Leser zögert | psa_geliefert | Die Stirnlampen vom Lieferanten sind jetzt bei uns | Antwort statt Karte: koo-f7 |
| Leser zögert | psa_geliefert | Spedition war da, die Absperrbaken sind vollzählig abgeladen | andere Karte: g:mm_lieferung (Lieferung buchen) |
| Leser zögert | psa_rueckgabe | Rückgabe Sverre: Handlampe | andere Karte: g:rueckgabe (Rückgabe anmahnen) |
| Leser zögert | sch-gilt | Elif Erste Hilfe: 2029 | andere Karte: g:nachweis_eintragen (Nachweis eintragen) |
| Leser zögert | sch-hol | Elif Kurs Erste Hilfe weg, falsch, bitte zurück | andere Karte: g:sch-weg (Schulung entfernen) |
| Leser zögert | vertragsart | Dario ist ab 01.01. fest und ohne Enddatum angestellt | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Dario B |
| Leser zögert | vertragsart | Beim Dario muss der Vertrag geändert werden | sagt, dass es nichts tut |
| Leser zögert | verwaltung_loeschen | Bei Enno muss ein Dokument raus | Antwort statt Karte: dok-f1 |
| Leser zögert | verwaltung_zurueckholen | Stell das Attest von Bruno wieder her, und das von Piet auch | in zwei Bitten geteilt |
| Leser zögert | verwaltung_zurueckholen | Dem Enno singe Führerschein-Nachweis muss widder her, dä wor net doppelt | andere Karte: g:datei_neu (Neues Dokument anfordern) |
| Leser irrt | datei_stand | Angebot Kunde Eins: offen | Antwort statt Karte: pro-f8 |
| Leser irrt | datei_stand | Die Unterweisung Testdorf ist komplett unterschrieben, das Blatt kann als fertig gelten | sagt, dass es nichts tut |
| Leser irrt | datei_stand | Servus, weil am Montag der Kunde nachfragt, markier das Konzept Projekt Übung Zwei schon mal als in Bearbeitung | sagt, dass es nichts tut |
| Leser irrt | datei_stand_weg | Moin, die Kollegin wartet seit heute früh auf den Dienstplan Januar, nimm da bitte mal die Bearbeitungsmarke raus, da arbeitet niemand | sagt, dass es nichts tut |
| Leser irrt | dokument_pflicht | Die Datenschutzerklärung soll bei jedem als fehlend auftauchen, solange sie nicht da ist | sagt, dass es nichts tut |
| Leser irrt | dokumenttyp_neu | Für die Ortskunde Tunnel gibt es noch keine Kategorie, in die man den Zettel stecken kann | Antwort statt Karte: ln-f1 |
| Leser irrt | funktion_aendern | funk zion für elif übungs berg es a es ergänzen | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Elif Üb |
| Leser irrt | funktion_aendern | Du pass auf, weil wir in Testdorf zu wenig BÜPs haben, nimm den Arvid bitte mit in die Funktion auf | andere Karte: g:po_dazu (Posten im Plan anlegen) |
| Leser irrt | gr_fahrer | Fahrer: heute früher tanken | sagt, dass es nichts tut |
| Leser irrt | motiv_eintragen | SW für Sverre gestern | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Sverre |
| Leser irrt | nk-ergebnis | ubungstal ergebis beleuchtung ausreichned | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wie steht es u |
| Leser irrt | nk-ergebnis | Beispielhausen Aufgabe Ende: Licht geht wieder | sagt, dass es nichts tut |
| Leser irrt | nk-ergebnis | Arvid sagt, seine Kontrolle in Testdorf ergab keine weiteren Schäden | Rückfrage: |
| Leser irrt | nk-erledigt | beim Tunnel kannst du Vollzug melden, die Lampen hängen | Rückfrage: |
| Leser irrt | nk-f-zurueck | Was ich Cleo zu dem Vorfall in Übungstal wissen lassen wollte, will ich doch nicht mehr beantwortet haben | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Cleo Mu |
| Leser irrt | nk-f-zurueck | Die Nachfrage bei Elif wegen dem Tunnel hat sich durch den Bericht vom Vorarbeiter erübrigt | Antwort statt Karte: pro-f4 |
| Leser irrt | nk-mangel | ähm, Meldung aus dem Tunnel, das Rottenwarngerät hat nicht ausgelöst, leg da was an | andere Karte: g:nichterhalten (Meldung zum Material erledigen) |
| Leser irrt | nk-mangel | Musterstadt Gbf: die Absperrung endet fünf Meter zu früh, da kann jeder ins Gleis laufen | sagt, dass es nichts tut |
| Leser irrt | nk-schliessen | Die Kiste Beispielhausen kann zu, ham wa abjefrühstückt | Rückfrage: ⇢g:lehre-zu Die Kiste Beispielhausen kann zu, ham wir abgefrühstückt / ⇢unt-f18 Die Kiste |
| Leser irrt | nk-schliessen | modellingen vor gang be enden und schließen | andere Karte: g:kt-start (Kette vorbereiten) |
| Leser irrt | nk-sofort | In Modellingen hammer die Leit glei runter vom Gleis gschickt, trog des ei | Rückfrage: |
| Leser irrt | nk-ursache | Du, ich habs rausgefunden, der Mangel in Probeheim kommt daher, dass die Checkliste morgens nicht abgearbeitet wurde, notier das | sagt, dass es nichts tut |
| Leser irrt | nk-wirksam | In Modellingen ist trotz Unterweisung wieder einer ohne Helm erwischt worden, die Aktion hat also versagt | andere Karte: g:nk-ergebnis (Ergebnis der Maßnahme) |
| Leser irrt | nk-wirksam | Beispielhausen Lösung nicht gut, Problem noch da, so eintragen | sagt, dass es nichts tut |
| Leser irrt | nk-wirksam | In Probeheim liegen die Kabel trotz unserer Aktion wieder rum, gebracht hat die gar nichts | Antwort statt Karte: qm-f4 |
| Leser irrt | person_entfernen | Elif ist nach Hause zurückgezogen und hat bei uns Schluss gemacht | in zwei Bitten geteilt |
| Leser irrt | person_name | Mein Kollege Arvid, falsch geschrieben, richtig Arwid | Antwort statt Karte: kom-f1 |
| Leser irrt | psa_ausgabe | Der Helm der im Regal fehlt sitzt seit eben auf Sverres Kopf | antwortet: „Verstanden: Helm fehlt. / Soll ich der Materialwirtschaft Bescheid geben?“ |
| Leser irrt | psa_bestellen | Der Händler soll uns 30 Paar warme Socken schicken | andere Karte: g:mt_bestellen (Material nachbestellen) |
| Leser irrt | sch-gilt | Beim Motorsägenkurs von Joris ist am 05.05.2030 Schluss, dann braucht Joris einen neuen | Rückfrage: |
| Leser irrt | sch-hol | die ladungs sicherung von bruno aus papier korb | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Bruno P |
| Leser irrt | verwaltung_loeschen | Hallo, ich räum gerade Akten auf und sehe, dass bei Linus der SA-Nachweis versehentlich angelegt wurde, pack den bitte in den Papierkorb | Antwort statt Karte: koo-f1 |

## K7b (K7)

| Cause | Carte voulue | Phrase | Ce que Wily fait |
|---|---|---|---|
| Regel | dokumonat | Fass zusammen, was im November alles im Lager und beim Material passiert ist, als Abteilungsunterlage zum Ablegen | in zwei Bitten geteilt |
| Regel | einladung | Du, damit die Stundenzettel nicht wieder auf Papier kommen, hol den Arvid doch endlich per Einladung mit ins System | abgelehnt: Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen. Es ist nichts ge |
| Leser zögert | abweichung | In Testdorf lief beinahe einer vor den Zug, weil das Signal zu spät kam, das muss ins System | andere Karte: g:bw-neu (Vorfall erfassen) |
| Leser zögert | abweichung | Musterstadt Problem: Loch im Boden, gefährlich, bitte melden | andere Karte: g:uk_problem (Problem in der Unterkunft melden) |
| Leser zögert | aufnahme | Neu Mann Bruno Probst-Probe, du rein machen Firma | andere Karte: g:kunde_neu (Kunde anlegen) |
| Leser zögert | befund-neu | Du, die Kontrolle heute in Probeheim hat ergeben, dass die Ladegeräte offen im Regen stehen, nimm das als neuen Befund auf | andere Karte: g:abweichung (Abweichung erfassen) |
| Leser zögert | befund-neu | Befund anlegen: Modellingen, Feuerlöscher | Antwort statt Karte: koo-f7 |
| Leser zögert | befund-neu | Musterstadt Kontrolle nicht gut, Feuer Löscher alt, neu Befund | andere Karte: g:qa-befund-zu (Befund abschließen) |
| Leser zögert | bw-antwort | stellung nahme joris fern bach das gitter war schon kaputt | andere Karte: g:abweichung (Abweichung erfassen) |
| Leser zögert | bw-loeschen | Sverre steht mit einem Vorfall drin, der eigentlich zu einer anderen Firma gehört, der hat bei uns nichts zu suchen | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Sverre |
| Leser zögert | bw-punkt | Enno Minus: unrasiert | abgelehnt: Das habe ich nicht gemacht, es ist nichts geändert. „Marge eines Auftrags“ gehört nicht zu |
| Leser zögert | bw-schuld | Beim Material vergesse isch d Alba schuld, trag des so ei | Antwort statt Karte: mat-f4 |
| Leser zögert | dokument | Vom Enno braucha ma no den Führerschein, frog an o | andere Karte: g:fz_schein (Führerschein anfordern) |
| Leser zögert | dokumonat | Für die Ablage fehlt noch der Monatsnachweis der Unterkunft aus dem August | andere Karte: g:nachweise-monat (Nachweise des Monats) |
| Leser zögert | konto_rolle | Joris führt ab Montag eine eigene Kolonne und soll in Wily dieselben Möglichkeiten wie die anderen Teamleiter haben | Antwort statt Karte: wissen:kraftstoff_anfragen |
| Leser zögert | korb_holen | Was ich gerade im Lager weggeklickt habe, war falsch, das soll wieder da sein | Antwort statt Karte: koo-f1 |
| Leser zögert | kt-abbrechen | Kunde Drei hat Übungstal nachbestellt, die Baustelle wird also gar nicht abgeschlossen und die Kette braucht keiner | andere Karte: g:po_storno (Schicht absagen) |
| Leser zögert | kt-abbrechen | Brich die Kette Probeheim ab und bereite dafür die von Testdorf vor | andere Karte: g:kt-start (Kette vorbereiten) |
| Leser zögert | kt-start | Probeheim geht zu Ende und bisher hat keiner den Ablauf zum Fertigmachen angestoßen | andere Karte: g:kt-abbrechen (Kette abbrechen) |
| Leser zögert | massnahme | Maßnahme Musterstadt: nachstreuen | andere Karte: g:nk-frist (Frist der Maßnahme ändern) |
| Leser zögert | qa-freigabe | Am Lageplan Musterstadt hat das QM nichts mehr zu meckern, die Leute dürfen damit arbeiten | sagt, dass es nichts tut |
| Leser zögert | qa-freigabe | QM-Okay für Übergabeprotokoll | andere Karte: g:qa-freigabe-weg (QM-Freigabe zurückziehen) |
| Leser zögert | qa-freigabe | Gib die Vorlage Stundenzettel QM-mäßig frei und schick sie an die Vorarbeiter | in zwei Bitten geteilt |
| Leser zögert | qa-freigabe-weg | Freigabe Vorlage Bericht zurück, nicht gut | sagt, dass es nichts tut |
| Leser zögert | qa-freigabe-weg | frigabe fur vorlage einweisung wieder raus | sagt, dass es nichts tut |
| Leser zögert | qm-nachfassen | Bei Arvid muss man nochmal nachhaken | andere Karte: erinnern (Erinnern) |
| Leser zögert | recht-setzen | QM darf Schulungen sehen | Antwort statt Karte: pers-f8 |
| Leser irrt | befund-neu | Bei der Begehung in Probeheim hat der Prüfer bemängelt, dass die Unterweisungsliste fehlt, nimm das ins QM auf, zuständig Verwaltung | Antwort statt Karte: qm-f5 |
| Leser irrt | bw-erledigt | Sverres Fall soll nicht länger bei den offenen Vorfällen auftauchen, er bleibt aber in der Akte | Antwort statt Karte: fz-f7 |
| Leser irrt | bw-neu | Cleo unentschuldigt gefehlt, erfassen | andere Karte: g:praesenz (Anwesenheit eintragen) |
| Leser irrt | bw-punkt | Cleo Pluspunkt, Überstunden gemacht | abgelehnt: „Überstunden im Plan“ gehört nicht zu deinem Bereich. Sehen können es: Lohnbuchhaltung ode |
| Leser irrt | bw-punkt | Sverre bekommt ein Minus, das Werkzeug lag über Nacht draußen | Antwort statt Karte: plan-f9 |
| Leser irrt | bw-punkt-weg | Dä Abzoch beim Enno wor ne Fähler, maach dä röckjängich | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Enno Sa |
| Leser irrt | bw-punkt-weg | Enno hat zu Unrecht einen Punkt weniger, weil ich die falsche Zeile erwischt habe | Rückfrage: ⇢plan-f5 Enno hat zu Unrecht einen Punkt weniger, weil ich die falsche Zeile erwischt habe |
| Leser irrt | bw-schuld | Nach allem was ich gehört habe war das eindeutig Linus sein Versäumnis | Rückfrage: ⇢pers-f15 Nach allem was ich gehört habe war das eindeutig Linus sein Versäumnis / ⇢g:bw-a |
| Leser irrt | bw-schuld | Sverre ist in dem Fall aus dem Schneider, der Fehler lag bei der Disposition | Antwort statt Karte: wissen:einsatzsteuerung |
| Leser irrt | bw-vorschlag | cleo vorshclag ubernehmen | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Cleo Mu |
| Leser irrt | dokument | Ennos unterschriebene Datenschutzerklärung liegt uns immer noch nicht vor | Antwort statt Karte: pers-f37 |
| Leser irrt | dokument | Bei Joris liegt kein Impfnachweis vor, Joris soll ihn uns zukommen lassen | Rückfrage: |
| Leser irrt | einladung | Dario braucht zum ersten Mal einen Weg, sich bei Wily anzumelden | andere Karte: g:po_frei (Aus dem Plan nehmen) |
| Leser irrt | import-namen | Seit der Excel-Übernahme gibt es Geisterleute, die eigentlich unsere eigenen Kollegen mit Tippfehlern sind | nicht verstanden |
| Leser irrt | konto_passwort | Piet tippt dauernd das Falsche ein und erinnert sich nicht, womit Piet sich anmelden soll | andere Karte: erinnern (Erinnern) |
| Leser irrt | korb_zeigen | Führ mir vor Augen, was wir beim Material weggeworfen haben | Antwort statt Karte: wissen:material_bestand |
| Leser irrt | kt-start | Kunde Zwei will Beispielhausen zum Jahresende übergeben haben, die Schritte dafür fehlen noch | Antwort statt Karte: pro-f2 |
| Leser irrt | massnahme | Maßnahme Testdorf: Zaun nachsehen | andere Karte: g:nk-wirksam (Wirksamkeit prüfen) |
| Leser irrt | nachweispaket | Der Auftraggeber in Modellingen will schwarz auf weiß sehen, dass alle dort qualifiziert sind, bündle das | Antwort statt Karte: wissen:stamm_kunden |
| Leser irrt | person_notfall | Linus hat sich getrennt, bei Unfällen soll nun der beste Freund Bescheid kriegen, 0160 5551234 | Antwort statt Karte: wissen:frage_person |
| Leser irrt | person_notfall | Du, für die Nachtschicht im Tunnel will ich das vollständig haben, beim Joris ist als Notfallkontakt die Mutter mit 0160 4040404 einzutragen | Antwort statt Karte: plan-f1 |
| Leser irrt | person_notfall | ähm, Elif hat mir ihren Mann genannt für Notfälle, 0170 0000107 | Antwort statt Karte: pers-f15 |
| Leser irrt | person_notfall | Wenn am Enno wos passiert, ruafst sei Oide o, 0171 0000110, schreib des nei | Rückfrage: |
| Leser irrt | person_notfall | Sverres Partnerin ist diejenige, die wir bei einem Unfall informieren, 0176 0000116 | antwortet: „Zuerst helfen. Bei einer schweren Verletzung sofort 112 anrufen. / Die verletzte Person meldet den Unfall in i“ |
| Leser irrt | qa-befund-zu | den be fund test dorf zu machen nach weis foto liegt vor | Antwort statt Karte: wissen:dokumente_ablauf |
| Leser irrt | qa-befund-zu | Der Befund zu Testdorf taucht noch in der Statistik als offen auf, obwohl längst gestreut ist | andere Karte: g:befund-neu (Befund anlegen) |
| Leser irrt | qa-freigabe | ähm sperr plan beispiel hausen äh frei gabe q m | Antwort statt Karte: pro-f3 |
| Leser irrt | qa-freigabe | vor lage über gabe proto koll ist frei gegeben ein tragen | andere Karte: ohne:Nach der Verfügbarkeit fragen (Nach der Verfügbarkeit fragen) |
| Leser irrt | qa-freigabe-weg | ähm check liste fuhr park q m frei gabe äh auf heben | Antwort statt Karte: wissen:abwesenheit |
| Leser irrt | qm-nachfassen | also die Krankmeldung von Dario hängt irgendwo, hak da nach | Antwort statt Karte: lohn-f3 |

## MA-3a (MA-3)

| Cause | Carte voulue | Phrase | Ce que Wily fait |
|---|---|---|---|
| Regel | ma_material_verlust | Ähm, ein Gitter von meinen fehlt beim Abbau, keine Ahnung wo | antwortet: „Das meldest du der Materialwirtschaft. / Geh auf Team, „Anträge & Belege“, „Problem melden“, „Material“. / Hat“ |
| Regel | ma_schein_da | Servus, ich wollt nur kurz nachhören, weil die Post über Weihnachten so lahm ist, ob mein Krankenschein schon bei euch liegt | antwortet: „Meinst du „Ich bin krank“ oder „Habe ich neue Nachrichten?“? / Tippe an, was du meinst.“ |
| Regel | ma_schein_da | guck mal ob mein Krankenschein da ist und sag mir wann ich wieder eingeteilt bin | in zwei Bitten geteilt |
| Regel | ma_schein_da | krankschreibung da? hab sie gestern geschikt | andere Karte: g:ma_schein (Krankenschein senden) |
| Regel | ma_tausch_ja | Schicht wechseln okay für mich | andere Karte: g:ma_tausch (Schicht tauschen) |
| Regel | ma_uebergabe_nein | Du, Dario wollte mir vorhin das Rottenwarngerät weiterreichen, bei dem fehlt aber das Ladekabel, so übernehme ich das nicht | andere Karte: g:ma_kollege_fehlt (Kollege fehlt) |
| Regel | ma_unterkunft | Wo wir übernachten, sind die Bettlaken seit zwei Wochen nicht gewechselt | Antwort statt Karte: ma-f7 |
| Angabe weg | ma_abteilung | auf meiner abrechnung stehen hundertachtzig euro weniger, das sollen die von der Lohnbuchhaltung erklären | betrag 180 |
| Angabe weg | ma_schein_da | habt ihr das at test von mir bekommen ich hab das gestern ab geschickt | 23.12.2026 |
| Angabe weg | ma_zeit_falsch | Gestern 9 Stunde, da steht 7, falsch | 23.12.2026 |
| Wache | ma_material_verlust | jemand muss das Warngerät aus dem offenen Bus geklaut haben | andere Karte: g:ma_auto (Fahrzeug anfragen) |
| Wache | ma_panne | am Kaschtawaga eins isch a Reifa platt | die Wache fragt: „Den Kastenwagen 1 finde ich in „Fahrzeug melden“ nicht wieder.“ (Am Auto ist ein Schaden: Am Kaschtawaga eins ist eine Reifa platt) |
| Wache | ma_psa | Helm, Weste, Schuhe, Gehörschutz, nichts fehlt bei mir | andere Karte: g:ma_material (Material nicht erhalten) |
| Leser zögert | ma_aufgabe | erledigt meldn | andere Karte: g:ma_feierabend (Feierabend melden) |
| Leser zögert | ma_fahrt_problem | Arvid hat verschlafen und ich häng in Testdorf fest | andere Karte: g:ma_spaeter (Verspätung melden) |
| Leser zögert | ma_schein | Du, ich hab das Attest hier in der Hand, wie krieg ich das zu euch, mach mal auf | Antwort statt Karte: ma-f15 |
| Leser zögert | ma_tag_fehlt | Ich bin Heiligabend früh eingesprungen und das muss noch in meine Abrechnung rein | Antwort statt Karte: ma-f13 |
| Leser zögert | ma_tank_zurueck | tank an frage stor nieren | andere Karte: g:ma_tank_notfall (Notfall-Tankung melden) |
| Leser zögert | ma_tausch_nein | den schicht tausch am acht und zwanzigsten ab lehnen | andere Karte: g:ma_tausch (Schicht tauschen) |
| Leser zögert | ma_uebergabe_ja | ab heute bin ich für das Gerät verantwortlich, hab es von Linus | andere Karte: g:ma_uebergabe_nein (Übergabe ablehnen) |
| Leser zögert | ma_zeit_falsch | gestern Zeit nicht richtig, ich bis achtzehn Uhr | andere Karte: g:ma_ist (Ist-Zeiten melden) |
| Leser irrt | ma_aufgabe | als er ledigt melden | nicht verstanden |
| Leser irrt | ma_uebergabe_teil | fünf Lampe sagen, ich haben drei | antwortet: „Meinst du „Hier fehlt Material“ oder „Schreib der Disposition: Fünf Lampe sagen, ich haben drei“? / Tippe an, “ |

## MA-3b (MA-3)

| Cause | Carte voulue | Phrase | Ce que Wily fait |
|---|---|---|---|
| Regel | ma_abend_aus | Du, weil ich jetzt Urlaub habe und abends meine Ruhe möchte, kündige mal diese tägliche Meldung für mich | andere Karte: g:ma_abend (Jeden Abend Bescheid geben) |
| Regel | ma_nachricht | Wer die Schichten einteilt, muss erfahren, dass der Kunde hier bis 18 Uhr verlängern will | Antwort statt Karte: ma-f1 |
| Regel | ma_urlaub | ur laub be antragen vom elften bis fünf zehnten januar | andere Karte: g:ma_nachricht (Nachricht an die Disposition) |
| Regel | ma_urlaub | Von meinen Resttagen möchte ich den 30. nehmen | andere Karte: g:ma_nachricht (Nachricht an die Disposition) |
| Angabe weg | ma_beleg | ähm die quittung vom tanken neun und dreißig euro neunzig | betrag 39,90 |
| Angabe weg | ma_beleg | hier der Bon von der Zapfsäule, Bus 6 | Bus 6 |
| Angabe weg | ma_beleg | Tankquittung 41,30 | betrag 41,30 |
| Angabe weg | ma_beleg | Für die Abrechnung vom Sprit am Montag reich ich den Nachweis nach | 21.12.2026 |
| Angabe weg | ma_beleg | Tanken Papier, hier 30 Euro | betrag 30 |
| Angabe weg | ma_ist | i han geschtern von sechse bis viere gschafft | 23.12.2026 |
| Angabe weg | ma_ist | Ich will meine Arbeitszeit von gestern melden | fragt nach wann: 23.12.2026 |
| Angabe weg | ma_spaeter | heute 1 Stunde mehr spät ich | menge 60 |
| Angabe weg | ma_team | Unsere Gruppe in Modellingen ist ohne Lücke am Platz | Modellingen Hbf |
| Angabe weg | ma_urlaub | will urlaub am 29 | fragt nach wann: 29.12.2026 |
| Wache | ma_gelesen | Hallo, ich habe mir vorhin in Ruhe alles durchgesehen, die App zeigt aber immer noch vierzehn neue an, setz die bitte auf gelesen | die Wache fragt: „Die 14 finde ich in „Glocke leeren“ nicht wieder.“ (Markiere alle Benachrichtigungen als gelesen) |
| Wache | ma_gelesen | Du, da stehen zwanzig Hinweise bei mir, setz die alle auf gelesen | die Wache fragt: „Die 20 finde ich in „Glocke leeren“ nicht wieder.“ (Markiere alle Benachrichtigungen als gelesen) |
| Wache | ma_ist | Ick hab von achte bis um sechse malocht | die Wache fragt: „Den 08.01. finde ich in „Ist-Zeiten melden“ nicht wieder.“ (Melde meine Ist-Zeiten für heute: 08:00 bis 18:00) |
| Wache | ma_ja | Hallo, ich habe gerade die neue Schicht am Mittwoch in Übungstal bekommen und wollte sagen, dass ich sie übernehme | die Wache fragt: „Übungstal Tunnel finde ich in „Schicht bestätigen“ nicht wieder.“ (Bestätige meine Schicht am Mittwoch) |
| Wache | ma_ruhe | handy ruhe bis sieben und zwanzigster zwölfter | die Wache fragt: „Die 7 finde ich in „Nicht stören“ nicht wieder.“ (Benachrichtigungen stumm) |
| Wache | ma_ruhe | über die Weihnachtstage will ich bis zum siebenundzwanzigsten nichts von der Firma aufs Handy | die Wache fragt: „Den 27.12. finde ich in „Nicht stören“ nicht wieder.“ (Benachrichtigungen stumm) |
| Wache | ma_team_schreiben | Sag allen aus der Schicht, der Zaun fehlt, und melde es auch der Dispo | die Wache fragt: „Du meinst alle, die Nachricht ginge nur an Team der Schicht 24.12.2026 · 07:00–15:00 · Musterstadt Gbf: Bruno Probst-Probe.“ (Sag allen aus de |
| Wache | ma_urlaub | Du, ich hätt gern Urlaub in der ersten Februarwoche | die Wache fragt: „Den 01.01. finde ich in „Urlaub beantragen“ nicht wieder.“ (Ich möchte Urlaub vom 01.02.2027 bis 05.02.2027) |
| Wache | ma_verf_nein | ähm vom elften bis dreizehnten januar nicht ein planen nicht verfügbar | die Wache fragt: „Den 13.01. finde ich in „Nicht verfügbar“ nicht wieder.“ (Ich bin am 11.1. nicht verfügbar) |
| Leser zögert | ma_ja | schicht be stätigen acht und zwanzigster zwölfter | andere Karte: g:ma_ist (Ist-Zeiten melden) |
| Leser zögert | ma_material | die Absperrgiddor sin ni gegomm, nu | andere Karte: g:ma_problem (Problem melden) |
| Leser zögert | ma_nachricht | Gib der Planung weiter, dass Sverre und ich nur ein Funkgerät haben | andere Karte: g:ma_uebergabe_teil (Übergabe teilweise annehmen) |
| Leser zögert | ma_ruhe | Du, ich liege mit Migräne im Dunkeln, sorg doch dafür, dass mich bis morgen Mittag nichts anklingelt | andere Karte: g:ma_krank (Krank melden) |
| Leser zögert | ma_ruhe_aus | be nach richtigungen ein schalten | andere Karte: g:ma_nachricht (Nachricht an die Disposition) |
| Leser zögert | ma_tausch | Morgen andere Kollege, ich anderes Tag | andere Karte: g:ma_nachricht (Nachricht an die Disposition) |
| Leser zögert | ma_team | trag ein wer von meinem Team da ist | antwortet: „Meinst du „Wer fehlt heute?“ oder „Uns fehlt ein Kollege“? / Tippe an, was du meinst.“ |
| Leser zögert | ma_verf_ja | ich kann mondaachs immer | andere Karte: g:ma_unsicher (Noch unsicher) |
| Leser zögert | ma_verf_ja | Montag bin ich frei | andere Karte: g:ma_urlaub (Urlaub beantragen) |
| Leser irrt | ma_abend | nie weiß ich beim Schlafengehen wohin es früh geht, das soll von selbst kommen | Antwort statt Karte: ma-f7 |
| Leser irrt | ma_abend_aus | täg liche nach richt be enden | andere Karte: g:ma_nachricht (Nachricht an die Disposition) |
| Leser irrt | ma_auto | ich brauche ein au to | andere Karte: g:ma_anliegen (Anliegen senden) |

## SMART-1 (SMART-1)

| Cause | Carte voulue | Phrase | Ce que Wily fait |
|---|---|---|---|
| Regel | ablehnen | De Opgaav mit de Gitters nehm ik nich an, mien Rüch is twei | nicht verstanden |
| Regel | ablehnen | Für die Inventur, die mir da zugeschoben wurde, bin ich wirklich die falsche Person | Antwort statt Karte: koo-f7 |
| Regel | ablehnung-grund | Warum ich die Mitteilung abgelehnt habe, soll jetzt anders lauten: falscher Empfänger | Antwort statt Karte: ln-f2 |
| Regel | ablehnung-grund | Beim Nein von vorhin passt die Erklärung nicht, das Gerät ist schlicht defekt | Antwort statt Karte: mat-f8 |
| Regel | ablehnung-grund | Warum ich Nein gesagt habe, stimmt so nicht mehr: eigentlich liegt es an der fehlenden Unterweisung. | Antwort statt Karte: pers-f4 |
| Regel | abteilung-erinnern | fuhrpakr erinnern bus 6 werkstatt | andere Karte: g:termin (Werkstatt-Termin anlegen) |
| Regel | aufgabe-mir | Ich darf bis Montag nicht vergessen, den Dienstplan fertigzumachen, halt das als meine Aufgabe fest | sagt, dass es nichts tut |
| Regel | aufgabe-mir | Leg mr a Uffgab a: Stundazettel durchgucka. | andere Karte: g:aufgabe (Aufgabe zuweisen) |
| Regel | aufgabe_weg | Die Aufgabe mit den Baken habe ich doppelt angelegt, eine davon muss verschwinden | abgelehnt: Das habe ich nicht gemacht, es ist nichts geändert. „Doppelte und widersprüchliche Daten“ |
| Regel | aufgabe_weg | Das Schlüsselthema hab ich falsch angelegt, vernichte den Eintrag in der Aufgabenliste. | sagt, dass es nichts tut |
| Regel | dauerauftrag-anlegen | Damit mir das nie wieder durchrutscht: jeden Donnerstag die offenen Stundenzettel auf mein Handy | Antwort statt Karte: wissen:zeitbefund |
| Regel | gruppe_schreiben | schreib allen draußen morgen bitte winter kleidung mit bringen | andere Karte: nachricht-senden (Nachricht senden) |
| Regel | josan-wache | Am 4. Januar muss mir jemand ins Ohr flüstern, dass die Pension bezahlt werden will | Antwort statt Karte: unt-f1 |
| Regel | josan-wache | Klingel mir Mittwoch an, det ick den Wagen abhole. | Antwort statt Karte: wissen:fuhrpark_fahrzeuge |
| Regel | ki-schalten | KI wieder an | nicht verstanden |
| Regel | lage-spaeter | Ich hab gerade beide Hände voll, leg die Meldung wegen der Tankkarte bitte weg und hol sie am Montag wieder hoch | in zwei Bitten geteilt |
| Regel | lehre-auf | Was wir aus Probeheim mitgenommen haben, war voreilig abgehakt, da muss nochmal ran | Antwort statt Karte: mat-f1 |
| Regel | nachricht-senden | Schreib mal, dass der Zaun fehlt | sagt, dass es nichts tut |
| Regel | regel-note | Fehlende Leistungsnachweise müssen in der Note richtig wehtun, zieh dafür acht ab | abgelehnt: Das habe ich nicht gemacht, es ist nichts geändert. „Fehlende Leistungsnachweise“ gehört n |
| Regel | regler_frage | Was dät eigentlich bassiere, wenn i d Frist fir Tankbeleg uff oin Dag runterdreh | Antwort statt Karte: wissen:kraftstoff_belege |
| Regel | regler_frage | Wily, ich will nur gucken, nicht ändern: Was hängt alles an der Urlaubsfrist? | Antwort statt Karte: wissen:abwesenheit |
| Angabe weg | aufgabe-mir | Du, mir schwirrt der Kopf, leg mir bitte selber eine Aufgabe an, dass ich vor Silvester die Rechnungen abzeichne | 31.12.2026 |
| Angabe weg | schreiben | Setz Arvids Arbeitsbescheinigung auf und übersetz die Nachricht an Sverre | Sverre Morgental |
| Angabe weg | tb-schwarz | Schwärz amol mein Tagesbericht vom Meendig. | fragt nach wann: 21.12.2026 |
| Wache | nachricht-senden | Schick dem Arvid ma, er soll den Schlüssel mitbringen | die Wache fragt: „Der Text spricht über Arvid, nicht mit ihr.“ (Sag Arvid Brachfeld: Schick dem Arvid ma, er soll den Schlüssel mitbringen) |
| Wache | ziel_stand | ziel inventur nich erreicht melden | die Wache fragt: „„Ziel melden oder beurteilen“ habe ich nicht ausgeführt. Es ist nichts passiert.“ (ziel inventur nich erreicht melden) |
| Leser zögert | abteilung-erinnern | Ähm, Einkauf, die Warnwesten, ping die Abteilung bitte an. | andere Karte: g:fragen (Andere Abteilung fragen) |
| Leser zögert | aufgabe-mir | Bevor ich es wieder verschwitze: ich brauche bei meinen Aufgaben einen Eintrag, die Wohnung Modell für Januar zu verlängern | Antwort statt Karte: wi-f3 |
| Leser zögert | aufgabe_stand | Wily, an der TÜV-Aufgabe sitz ich dran, halt das so fest. | andere Karte: g:aufgabe-mir (Aufgabe für dich) |
| Leser zögert | bericht_anhang | Am gestrigen Bericht klebt eine Datei, die da überhaupt nichts verloren hat | Antwort statt Karte: wissen:abteilungsberichte |
| Leser zögert | dauerauftrag-anlegen | wöchentlich freie Wagen sagen | andere Karte: g:fz_frei (Freies Fahrzeug zuteilen) |
| Leser zögert | erinnerung_absagen | Das Angebot ist längst raus, der geplante Hinweis dazu ist überflüssig | andere Karte: g:datei_stand_weg (Bearbeitungsstand entfernen) |
| Leser zögert | frage-merken | diese frag merken bitte: tankbelege fehlen? | Antwort statt Karte: fuel-f2 |
| Leser zögert | fragen | frage an fuhr park wo ist die tank karte von kombi drei | Antwort statt Karte: fz-f8 |
| Leser zögert | frist | Reifenwechsel Kombi 3 ziehen wir vor, schon morgen fällig. | Antwort statt Karte: koo-f3 |
| Leser zögert | frist-das | Das später, Datum 4 Januar bitte. | andere Karte: g:frist (Aufgabe verschieben) |
| Leser zögert | gruppe_schreiben | Schriev ens all dä Fahrer, se solle hück noch tanke | andere Karte: g:gr_fahrer (An alle Fahrer schreiben) |
| Leser zögert | lage-spaeter | Aus den Augen damit bis morgen früh, ich meine die Sache mit den Führerscheinen. | Antwort statt Karte: fz-f4 |
| Leser zögert | lehre-auf | In Testdorf ist genau derselbe Fehler wieder passiert, wir haben also noch nicht ausgelernt | Antwort statt Karte: qm-f3 |
| Leser zögert | lehre-auf | Mach die Tunnel-Lektion auf, die von Modellingen ebenfalls. | andere Karte: g:lektion (Lektion festhalten) |
| Leser zögert | nachricht-senden | Lass Arvid wissen: Arvids Jacke hängt bei uns im Büro. | abgelehnt: Das habe ich nicht gemacht, es ist nichts geändert. Das liegt in einem anderen Bereich. Fr |
| Leser zögert | regel-standard | Alle unsere Änderungen an den Plus- und Minuspunkten sollen verfallen. | abgelehnt: Das habe ich nicht gemacht, es ist nichts geändert. „Marge eines Auftrags“ gehört nicht zu |
| Leser zögert | regler_frage | Angenommen, Leistungsnachweise müssten noch am selben Tag da sein, wen träfe das dann | Antwort statt Karte: ln-f1 |
| Leser zögert | regler_frage | Folgen bei 48 Stunden anzeigen | sagt, dass es nichts tut |
| Leser zögert | tb-schwarz | Ein Tag in meinem Bericht muss unleserlich werden. | sagt, dass es nichts tut |
| Leser zögert | uebersetzen | Piet auf seiner Sprache: Treffpunkt | Antwort statt Karte: pers-f15 |
| Leser zögert | verlauf-leeren | Gleich nimmt Elif mein Handy, was ich dir bisher geschrieben habe, soll dann nicht mehr dastehen | Antwort statt Karte: pers-f30 |
| Leser zögert | verlauf-leeren | chat verlauf lösschen | Antwort statt Karte: wissen:kf_verlauf |
| Leser zögert | verlauf-leeren | Lösch den Verlauf, aber nur ab einem bestimmten Tag. | andere Karte: g:verlauf-richtig (Verlauf richtigstellen) |
| Leser zögert | verlauf-richtig | In n Verloop steiht Maandag, richtig is Dingsdag | nicht verstanden |
| Leser zögert | verlauf-richtig | Wat da im Verlauf vom Dienstag steht, is Kappes: Et war Kombi 3, nit Kombi 4. | Antwort statt Karte: wissen:frage_person |
| Leser zögert | vorschlag-aufgabe | Dä Vörschlaach met de Baake weed en Opjab, maach dat | andere Karte: g:rr_vorschlag (Vorschlag des Materials) |
| Leser zögert | vorschlag_neu | in meinem vorschlag soll statt kombi der kasten wagen zwei stehen | andere Karte: g:fg_wagen (Auto tauschen) |
| Leser zögert | wirkung | Was wir in Beispielhausen umgestellt haben, hat es eher schlimmer gemacht, halt das an der Maßnahme fest | Antwort statt Karte: dok-f3 |
| Leser zögert | wirkung | Also die zusätzliche Leuchte in Modellingen hat nix geändert, halt das als Ergebnis fest. | andere Karte: g:nk-ergebnis (Ergebnis der Maßnahme) |
| Leser zögert | wort-merken | Wann i Sprinta sog, moan i an Kastenwagen 1, merk da des | Antwort statt Karte: wissen:fuhrpark_fahrzeuge |
| Leser zögert | ziel | setz wochnziel zaun repariren | Rückfrage: Öffne das Wochenziel / ⇢g:nk-frist setz wochnziel zaun repariren |
| Leser irrt | ablehnen | Sag zur Schlüssel-Aufgabe nein und zur Helm-Aufgabe auch. | andere Karte: nachricht-senden (Nachricht senden) |
| Leser irrt | aufgabe | Bruno Arbeit geben: Gitter holen Freitag | andere Karte: g:ausgabe (Material ausgeben) |
| Leser irrt | aufgabe | Enno: Zaun reparieren | Rückfrage: |
| Leser irrt | aufgabe | Gib Alba was zu tun. | Antwort statt Karte: koo-f20 |
| Leser irrt | aufgabe_stand | ähm kran prüfen das hab ich be gonnen | andere Karte: g:nk-wirksam (Wirksamkeit prüfen) |
| Leser irrt | aufgabe_stand | Mit dem Dienstplan habe ich losgelegt, fertig wird er aber erst später | antwortet: „Verstanden, ihr kommt später. / Welcher Baustelle soll ich Bescheid geben?“ |
| Leser irrt | aufgabe_weg | Der Punkt »Kuchen besorgen« soll gar nicht mehr existieren. | Rückfrage: |
| Leser irrt | aufgabe_weg | Die Sache für Dario wird gestrichen, nicht erledigt, einfach raus aus der Liste. | andere Karte: g:klaerung-verwerfen (Klärung verwerfen) |
| Leser irrt | bericht | Was bei uns seit Montag war, muss nach oben: viel Regen, trotzdem alle Schichten besetzt | Antwort statt Karte: plan-f6 |
| Leser irrt | bericht_stand | Nachdem die offenen Sachen aus Elifs Bericht jetzt wirklich geregelt sind, kannst du den als erledigt ablegen | sagt, dass es nichts tut |
| Leser irrt | dauerauftrag-anlegen | Alle zwei Wochen brauche ich von dir die Zahl der freien Betten im Haus Übungsblick | Antwort statt Karte: unt-f2 |
| Leser irrt | dauerauftrag-anlegen | morgens immer Wetter melden | nicht verstanden |
| Leser irrt | feierabend | Meld Feierabend, aber nur für einen Teil von uns. | antwortet: „Feierabend meldest du oben auf dieser Seite mit dem Knopf „Feierabend“. / Der Knopf ist da, wenn du dich vor O“ |
| Leser irrt | frage-merken | Du, das war jetzt praktisch, heb dir doch die Frage auf, wer noch keinen Tagesbericht geschrieben hat | Antwort statt Karte: koo-f22 |
| Leser irrt | frage-merken | Setz »Welche Schlüssel sind draußen« auf meine Vorratsliste zum Antippen. | nicht verstanden |
| Leser irrt | frist-das | lieber erst im Januar, das | nicht verstanden |
| Leser irrt | gruppe_schreiben | Keiner von den Fahrern soll den Bus 5 nehmen, die Bremse spinnt, das müssen die alle lesen | Antwort statt Karte: fz-f25 |
| Leser irrt | gruppe_schreiben | Trommel die Fahrer zusammen: Tanken vor der Rückgabe. | sagt, dass es nichts tut |
| Leser irrt | ki-schalten | Also gestern hatte ich die KI abgedreht, schalt sie wieder ein. | nicht verstanden |
| Leser irrt | lehre-auf | Zu Probeheim will ich im Erfahrungsblatt weiterschreiben, es ist aber zu. | andere Karte: g:dk_senden (Leistungsnachweis an die Sakra senden) |
| Leser irrt | lehre-zu | Zu Probeheim soll im Erfahrungsblatt nichts mehr offen stehen. | andere Karte: g:ln_phase (Stand des Leistungsnachweises) |
| Leser irrt | regel-note | Für saubere Wagen jibbet zwee Pluspunkte, stell det so ein. | sagt, dass es nichts tut |
| Leser irrt | regel-note | Gute Rückmeldung vom Kunden ist mir ab sofort fünf Punkte obendrauf wert. | andere Karte: g:meldungag (Meldung an den Auftraggeber) |
| Leser irrt | schreiben | Mahnschreiben Kunde Drei | antwortet: „Das mache ich nicht: Rechnungen und Mahnungen schreibt ihr in Lexoffice, dorthin schicke ich nichts. / Soll ic“ |
| Leser irrt | schreiben | Arvid muss dem Amt schwarz auf weiß zeigen, seit wann Arvid hier angestellt ist. | Rückfrage: ⇢pers-f15 Arvid muss dem Amt schwarz auf weiß zeigen, seit wann Arvid hier angestellt ist. |
| Leser irrt | tb-schwarz | Maak in mien Dagbericht vun Dingsdag den Verloop swart | Antwort statt Karte: wissen:frage_person |
| Leser irrt | verlauf-leeren | Mach den Verlauf leer, und nächsten Freitag erinner mich, das wieder zu tun. | andere Karte: josan-wache (Dich erinnern) |
| Leser irrt | verlauf-richtig | Was gestern als erledigt drinsteht, ist gar nicht passiert, der Zaun steht immer noch nicht | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Was ist gester |
| Leser irrt | verlauf-richtig | Im Valauf steht a Schmarrn, da Piet war krank, ned im Urlaub. | andere Karte: g:urlaub_entscheiden (Antrag entscheiden) |
| Leser irrt | verlauf-richtig | Was da über Arvid am 21. vermerkt ist, gehört so nicht: Arvid hatte frei. | Antwort statt Karte: wissen:abwesenheit |
| Leser irrt | vorschlag-aufgabe | Der Vorschlag zur Frühbesprechung ist angenommen und darf nicht versanden | Rückfrage: |
| Leser irrt | vorschlag_neu | In meiner eingereichten Idee soll Pension Probe durch Haus Übungsblick ersetzt werden. | andere Karte: g:uk_umzug (Umzug in ein anderes Haus) |
| Leser irrt | wirkung | Die zweite Absperrreihe in Probeheim hat leider gar nichts verändert | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wie steht es u |
| Leser irrt | wort-merken | BH ist übrigens Beispielhausen und nichts anderes, für die Zukunft | Antwort statt Karte: wissen:frage_person |
| Leser irrt | wort-merken | Merk: Musti = Musterstadt | Rückfrage: |
| Leser irrt | zwilling-nacht-stoppen | Bis morgen früh soll nichts von allein passieren. | Antwort statt Karte: wi-f30 |
| Leser irrt | zwilling-nacht-stoppen | Ich möchte nicht, dass in den nächsten Stunden bis zum Morgen irgendwas selbstständig verschickt oder gebucht wird. | Antwort statt Karte: wissen:zeitbefund |
| Leser irrt | zwilling-nacht-stoppen | Über Nacht Hände weg, alles wartet auf mich. | Antwort statt Karte: zw-f1 |

## Z1a (Z1)

| Cause | Carte voulue | Phrase | Ce que Wily fait |
|---|---|---|---|
| Regel | ke_falsch | Du, der Sverre hat mich angerufen, auf seinem Tankbeleg ist was schiefgelaufen, die Summe war 71 Euro, änder das bitte | andere Karte: g:aufgabe (Aufgabe zuweisen) |
| Regel | kg_woche | Du, warum wir in der 51 so viel getankt haben: zwei Baustellen gleichzeitig, schreib das dazu | sagt, dass es nichts tut |
| Angabe weg | fz_statt | Joris soll den Kombi 3 abgeben und dafür den Bus 6 nehmen | Bus 6 |
| Angabe weg | kb_entscheiden | gib den beleg von al ba test mann frei | Alba Testmann |
| Angabe weg | ke_export | Zum Jahresabschluss wäre es super, wenn ich sämtliche Tankungen von Oktober bis Dezember als eine Datei bekommen könnte | 01.10.2026-31.12.2026 |
| Wache | fz_frei | Such für Cleo einen Wagen raus, der heute niemandem gehört | andere Karte: g:fz_weg (Fahrzeug wegnehmen) |
| Wache | fz_tuev | trag tüv ein kasten wagen eins bis zehnten januar zwanzig neun und zwanzig | die Wache fragt: „Die 20 finde ich in „TÜV eintragen“ nicht wieder.“ (Trag den TÜV für Kastenwagen 1 ein, gültig bis 10.01.2027) |
| Leser zögert | fz_behoben | Kurze gute Nachricht zum Feierabend, der Steinschlag am Bus 5 wurde heute Mittag ausgebessert, der Eintrag kann geschlossen werden | andere Karte: g:fz_schaden (Schaden eintragen) |
| Leser zögert | fz_behoben | Der Kastenwagen 2 läuft wieder einwandfrei, die Delle ist rausgezogen | andere Karte: g:fz_ganz (Fahrzeug wieder verfügbar) |
| Leser zögert | fz_bussgeld | Mit dem Kombi 3 ist Elif bei Rot drüber, kostet 90 Euro, muss erfasst werden | andere Karte: g:fahrzeug (Fahrzeug zuweisen) |
| Leser zögert | fz_notiz | Auto Kombi 3 schreiben: Licht hinten komisch | andere Karte: g:fz_schaden (Schaden eintragen) |
| Leser zögert | fz_tausch_zwei | Enno Auto für Piet, Piet Auto für Enno | andere Karte: g:fz_frei (Freies Fahrzeug zuteilen) |
| Leser zögert | fz_tausch_zwei | Hör mal, der Dario hat Rücken und kommt in den hohen Wagen nicht rein, also lass ihn mit Elif das Fahrzeug tauschen | Antwort statt Karte: fz-f6 |
| Leser zögert | fz_tausch_zwei | Die beiden haben mich gerade zusammen gefragt und ich finds okay, Bruno und Joris dürfen ihre Autos tauschen, trag das ein | Antwort statt Karte: fz-f6 |
| Leser zögert | fz_tausch_zwei | Alba, Cleo: Wagen wechseln | andere Karte: g:fz_tausch (Fahrzeug tauschen) |
| Leser zögert | kb_entscheiden | Den Zettel von Dario winkste durch, is okee | andere Karte: g:ln_ja (Leistungsnachweis annehmen) |
| Leser zögert | kb_entscheiden | Was Linus da eingereicht hat vom Tanken, übernehmen wir nicht, das war eine Privatfahrt | Antwort statt Karte: fuel-f1 |
| Leser zögert | kb_nachsehen | Dä Beleg vum Dario tanke, dä is kumisch, heff dä för späder op | Antwort statt Karte: fuel-f10 |
| Leser zögert | kb_nachsehen | Hundertvierzig Liter beim Enno in einen Kleinwagen, das will ich mir noch genauer anschauen | Antwort statt Karte: fz-f15 |
| Leser zögert | kb_nachsehen | Arvid hat am Sonntag getankt, komisch, das soll mir später nicht durchrutschen | antwortet: „“ |
| Leser zögert | kb_projekt | Der Sverre war nur für Drei unterwegs, also sein Tankzettel da drauf | Antwort statt Karte: fuel-f10 |
| Leser zögert | ke_km | kombi drei kilo meter stand ein und sechzig tausend fünf hundert | Antwort statt Karte: wissen:ueberblick |
| Leser zögert | ke_km | Ich will den Kilometerstand vom Kleinwagen 7 eintragen | Antwort statt Karte: fz-f9 |
| Leser zögert | mm_miete | Leih-Absperrgitter, Miete bis 8.1. | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Welche Geräte |
| Leser zögert | mm_neu | Leg den Artikel Spanngurt mit Bestand 20 an und setz den Preis auf 6 Euro | in zwei Bitten geteilt |
| Leser zögert | mm_neu | neuen atrikel regenjacke 18 stück | abgelehnt: Das habe ich nicht gemacht, es ist nichts geändert. Das liegt in einem anderen Bereich. Fr |
| Leser zögert | rr_beleg_weg | Kloppste den doppelten Tankbeleg vonne Alba wech | Antwort statt Karte: fuel-f5 |
| Leser zögert | rr_beleg_weg | Ennos Tankung vom Montag steht zweimal da, getankt wurde nur einmal | andere Karte: g:kb_doppelt (Doppelten Beleg entscheiden) |
| Leser zögert | rr_beleg_weg | Gleiche Uhrzeit, gleiche Liter, zweimal Joris, das Duplikat soll verschwinden | andere Karte: g:kb_doppelt (Doppelten Beleg entscheiden) |
| Leser zögert | rr_beleg_weg | Doppelten Bon Alba verwerfen | andere Karte: g:kb_doppelt (Doppelten Beleg entscheiden) |
| Leser zögert | tankbeleg-setzen | Also der Linus ist ja nur wegen Musterstadt gefahren, der Bon gehört dahin | andere Karte: g:fg_gefahren (Fahrt als gefahren eintragen) |
| Leser irrt | fz_behoben | Spiegel Kleinwagen 7 gemacht | andere Karte: g:fz_schaden (Schaden eintragen) |
| Leser irrt | fz_bussgeld | Dä Kombi 3 hät widder e Ticket, sechzich Euro, donn dat endraare | Rückfrage: ⇢g:mt_zurueck Dä Kombi 3 hät wieder eine Ticket, sechzig Euro, donn dat endraare |
| Leser irrt | kb_entscheiden | Joris kriegt sein Spritgeld, die Quittung ist sauber | Antwort statt Karte: fuel-f5 |
| Leser irrt | kb_entscheiden | Entscheide über den Beleg von Enno | andere Karte: g:kb_wieder (Beleg wieder öffnen) |
| Leser irrt | kb_km | Sverre hat beim Tanken, ähm, keine km angegeben, hak nach | andere Karte: g:beleg (Tankbelege anfordern) |
| Leser irrt | kb_wieder | Bei Dario ist der Haken dran, nimm ihn runter, damit ich korrigieren kann | Rückfrage: |
| Leser irrt | ke_km | Am Armaturenbrett vom Bus 6 leuchtet 98100 heute | antwortet: „XX-UE 105 fällt aus. / Soll der Fuhrpark ein Ersatzfahrzeug stellen?“ |
| Leser irrt | ke_km | Kombi 4 steht bei 91000, und erinner Joris an den Ölwechsel | in zwei Bitten geteilt |
| Leser irrt | kg_rueck | Dor Linus had sei Dankgäld zurigggegäbn | Rückfrage: ⇢fuel-f2 Dor Linus had sei Dankgäld zurigggegäbn / ⇢g:tank_entscheiden Dor Linus had sei D |
| Leser irrt | kg_woche | Der hohe Verbrauch diese Woche kommt von den Leerlaufstunden bei Frost, das gehört erklärt | antwortet: „“ |
| Leser irrt | kg_woche | Für KW 49 schreibste als Jrund, dat ständig Stau war | Antwort statt Karte: wissen:ueberblick |
| Leser irrt | mm_alles_lager | Modellingen ist abgeschlossen, da soll im System nichts mehr draußen stehen | andere Karte: g:projektab (Projekt abschließen) |
| Leser irrt | mm_neu | leg megafon an bestnd 3 | andere Karte: g:psa_artikel_neu (Artikel anlegen) |
| Leser irrt | mt_lieferschein | in Musterstadt wollen sie beim Abladen nen Zettel sehen was alles auf dem Wagen ist | Antwort statt Karte: fz-f7 |
| Leser irrt | mt_lieferschein | Kunde Drei will schwarz auf weiß haben, was wir denen liefern, druck das mal aus | Antwort statt Karte: wissen:stamm_kunden |
| Leser irrt | rr_archiv | Alles aus KW 47 ist bezahlt und geklärt, das Kapitel kann zu und weggelegt werden | andere Karte: g:bw-erledigt (Vorfall erledigt) |
| Leser irrt | rr_archiv | KW 47 will ich nicht mehr in der aktuellen Liste sehen, leg sie dauerhaft ab | nicht verstanden |
| Leser irrt | rr_archiv | Mach die 50 zu und verstau sie bei den alten Sachen | nicht verstanden |
| Leser irrt | rueckgabe | Von der Elif kommt und kommt nix zurück, sie soll eine Erinnerung kriegen | Antwort statt Karte: mat-f13 |
| Leser irrt | tankbeleg-setzen | Dn Zeddl vom Dario schiebst off Musterstadd | Rückfrage: ⇢g:ln_ja Dn Zeddl vom Dario schiebst off Musterstadt / ⇢g:ln-um Dn Zeddl vom Dario schiebs |

## Z1b (Z1)

| Cause | Carte voulue | Phrase | Ce que Wily fait |
|---|---|---|---|
| Regel | fm_anfrage | Elif möchte ein Auto fürs Wochenende, das ist leider nicht drin | Antwort statt Karte: fz-f6 |
| Regel | fm_tuev | tüf klein wagen acht neu bis ersten märz neun und zwanzig | Antwort statt Karte: fz-f3 |
| Regel | fm_tuev | De TÜV vum Kombi vier geht bis de 3. April 2028, schreib's uff. | Antwort statt Karte: fz-f3 |
| Regel | fz_ganz | Also die Bremse am Kleinwagen 7 ist gemacht, nimm die Sperre raus. | andere Karte: g:fz_behoben (Schaden behoben) |
| Regel | fz_tuev_neu | Da Kombi 4 hod den TÜV gschafft, bis Juli 2028 | Antwort statt Karte: fz-f3 |
| Regel | kf_lohn | Joris bekommt diesen Monat weniger ausgezahlt, nämlich um die falsche Tankung von 70 Euro. | andere Karte: g:stundensatz (Stundensatz eintragen) |
| Regel | material-anfragen | Mein Trupp steht in Probeheim und hat für die halbe Strecke keine Gitter | antwortet: „Verstanden: Material fehlt. / Soll ich der Materialwirtschaft Bescheid geben?“ |
| Regel | tank_entscheiden | Wir haben ja ausgemacht, dass nach Monatsende nichts mehr rausgeht, deshalb weis bitte die Anfrage von Linus zum Tanken zurück | Antwort statt Karte: fuel-f1 |
| Angabe weg | bedarf | Leg fir Probeheim dr Bedarf a, zwölf Lampe bis am achta Januar. | fragt nach ort: Probeheim Strecke |
| Angabe weg | fm_anfrage | lehn die fahr zeug anfrage von pit ab gerade ist keins frei | Piet Entwurf |
| Angabe weg | fz_versicherung | versicherung kasten wagen eins ein tragen | fragt nach wagen: Kastenwagen 1 |
| Angabe weg | fz_weg | Ab Januar fährt Arvid mit der Bahn, sein Auto ist dann nicht mehr seins | 01.01.2027 |
| Angabe weg | kf_lex | Hau ma die Zettel von die KW 51 nach Lexoffice rüber | KW 51 |
| Angabe weg | kf_lex | schick die belege von dezember an lex office | 12.2026 |
| Angabe weg | kf_lex | Dezemberbelege zu Lexoffice | 12.2026 |
| Angabe weg | kf_lex | Du, die Belege vom Dezember müssen noch rüber zu Lexoffice. | 12.2026 |
| Angabe weg | kf_lex | Schick die Dezemberbelege an Lexoffice und sag mir, wenn's durch ist. | 12.2026 |
| Wache | fz_arbeit | Dä Kastewage 1 hät am 21. neue Reife kräje, schriev dat als Wartung | andere Karte: g:termin (Werkstatt-Termin anlegen) |
| Wache | mt_bestellen | Damit wir nach den Feiertagen nicht mit leeren Händen dastehen, gib heute noch 18 Handlampen in die Bestellung | die Wache fragt: „„heute“ finde ich in „Material nachbestellen“ nicht wieder.“ (Bestell 18 Handlampen) |
| Leser zögert | ausgabe_geben | Gib Cleo 3 Handlampen aus und mahne danach bei Enno die Rückgabe an | andere Karte: g:rueckgabe (Rückgabe anmahnen) |
| Leser zögert | fm_neu | Damit die Kollegen ihn ab Januar buchen können, erfass bitte den neuen Pritschenwagen mit der Zulassung XX-UE 155 | Rückfrage: |
| Leser zögert | fm_neu | Du, leg mal den Bus 9 an, Kennzeichen ist XX-UE 109. | andere Karte: g:fz_kennzeichen (Kennzeichen ändern) |
| Leser zögert | fm_permis | Du, der Sverre hat jetzt den BE gemacht, trag den Führerschein ein, gültig bis 03.03.2031. | andere Karte: g:nachweis_eintragen (Nachweis eintragen) |
| Leser zögert | fm_termin | Dä Termin för dä Kastewage 2 leje mer op dä 21.01. | andere Karte: g:termin (Werkstatt-Termin anlegen) |
| Leser zögert | fz_kaputt | bus 6 liegn geblieben bei modelingen | Antwort statt Karte: fz-f20 |
| Leser zögert | fz_kaputt | Der Kleinwagen 8 muss abgeschleppt werden, das Getriebe macht nichts mehr. | Rückfrage: |
| Leser zögert | fz_kosten | Also ich hab hier ne Quittung, 36 Euro AdBlue für den Bus 6. | andere Karte: g:ke_eigen (Getankt) |
| Leser zögert | fz_sperren | Bus 5 nicht mehr rausgeben | andere Karte: g:fz_weg (Fahrzeug wegnehmen) |
| Leser zögert | fz_versicherung | Wir haben zum Jahreswechsel umgestellt, deshalb erfass für den Kastenwagen 1 bitte den Vertrag V-190, gültig bis 31.03.2028 | andere Karte: g:uk_vertrag_bis (Mietvertrag verlängern) |
| Leser zögert | fz_weg | Joris hat den Schlüssel vom Bus 6 abgegeben und bekommt keinen Ersatz | andere Karte: g:fz_tausch (Fahrzeug tauschen) |
| Leser zögert | fz_weg | Dem Piet nimmste dat Auto ab, dä fährt nit mih. | andere Karte: g:fg_weg (Mitfahrer herausnehmen) |
| Leser zögert | kf_lohn | Da Cleo ziagst de 30 Euro vom Lohn ob. | andere Karte: g:vorschuss-abzug (Vorschuss vom Lohn abziehen) |
| Leser zögert | material-anfragen | Uns gehn die Lampn aus am Bahnübergang Testdorf, forder welche o. | andere Karte: g:mm_transfer (Material umlagern) |
| Leser zögert | mm_meldung | Elif meldet die Lampe als weg, aber ich hab das Ding gerade selber im Regal gesehen | Antwort statt Karte: koo-f1 |
| Leser zögert | mt_bestellen | Helm fehlen, bestellen acht Stück bitte | andere Karte: g:psa_bestellen (Schutzausrüstung bestellen) |
| Leser zögert | mt_preis | Der Händler verlangt für jede Leuchte inzwischen 10,50, so soll sie bei uns bewertet sein. | nicht verstanden |
| Leser zögert | mt_zurueck | Bruno steht gerade am Lagertor und stellt seine ganzen Sachen wieder ins Regal | in zwei Bitten geteilt |
| Leser zögert | tank_entscheiden | Elif will volltanken, obwohl der Wagen über die Feiertage nur rumsteht, das muss nicht sein | Antwort statt Karte: fz-f6 |
| Leser irrt | fm_anfrage | Dass Arvid einen Wagen haben möchte, wird nichts, die sind alle unterwegs. | Antwort statt Karte: fz-f6 |
| Leser irrt | fm_kontrolle | Bei Joris ist die halbjährliche Sichtung durch, nichts zu beanstanden | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wo ist Joris F |
| Leser irrt | fm_kontrolle | Damit die rote Erinnerung verschwindet, vermerk bitte, dass ich beim Dario gestern Nachmittag den Führerschein persönlich überprüft habe | Antwort statt Karte: fz-f24 |
| Leser irrt | fm_neu | Die Cleo sagt, der Kleinwagen 14 ist noch nicht erfasst, leg den bitte an. | Rückfrage: |
| Leser irrt | fm_termin | Ich habe eben mit dem Autohaus gesprochen und wir haben uns geeinigt, dass der Bus 5 nun am 8. Januar um halb acht kommt | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wann kommt Bus |
| Leser irrt | fz_arbeit | wartung kombi 4 eintargen inspektion 21.12. | andere Karte: g:termin (Werkstatt-Termin anlegen) |
| Leser irrt | fz_arbeit | Die Klimaanlage vom Kombi 3 wurde am 17.12. neu befüllt, halt das bei dem Auto fest. | Rückfrage: |
| Leser irrt | fz_schaden | Der Fahrersitz im Kombi 4 hat jetzt ein Brandloch | Rückfrage: ⇢fz-f6 Der Fahrersitz im Kombi 4 hat jetzt ein Brandloch / ⇢fz-f15 Der Fahrersitz im Kombi |
| Leser irrt | fz_termin_weg | Wir schaffen es mit dem Kombi 4 nicht in die Werkstatt und einen neuen Tag brauchen wir erst mal nicht | andere Karte: g:termin (Werkstatt-Termin anlegen) |
| Leser irrt | fz_tuev_neu | kastenwagn 1 tuev neu 03.2029 | Antwort statt Karte: fz-f3 |
| Leser irrt | fz_weg | Du, das war das dritte Mal mit leerem Tank zurückgestellt, ich will, dass Dario das Fahrzeug erst mal entzogen wird | Antwort statt Karte: wissen:frage_person |
| Leser irrt | mm_korr | Cleo bekam zwei Helme | andere Karte: g:psa_ausgabe (Schutzausrüstung ausgeben) |
| Leser irrt | mm_storno | Vier Gitter, die wir ausgebucht hatten weil unauffindbar, stehen am Bahnhof Beispielhausen, also zurück damit in den Bestand. | andere Karte: g:mm_verlust (Verlust buchen) |
| Leser irrt | mm_transfer | Sächs Warnwästn machsde von Ibungsdal nach Musterstadd riwwer | Antwort statt Karte: wissen:frage_person |
| Leser irrt | mm_verbrauch | En Probeheim sen 5 Handlampe opjebruch, schriev dat fott | Rückfrage: Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere? / Wie viel haben |

## Z2 (Z2)

| Cause | Carte voulue | Phrase | Ce que Wily fait |
|---|---|---|---|
| Regel | dk_feld | Bei Probeheim muss als Bemerkung rein: Nachtschicht, haste det? | Antwort statt Karte: plan-f40 |
| Regel | ln-prio | Der Zettel Musterstadt kann bis Februar liegen, das soll man ihm ansehen | Antwort statt Karte: ln-f4 |
| Regel | ln-zeit-um | Ich hab mich beim Erfassen verklickt, der ganze Leistungszeitraum der KW 51 von Testdorf sollte bei Beispielhausen liegen, häng ihn bitte dorthin | andere Karte: g:ln-zeit (Leistungszeitraum übernehmen) |
| Angabe weg | dk_senden | LN Tunnel an Sakra | Übungstal Tunnel |
| Angabe weg | kunde_regel | Ich komme gerade aus dem Gespräch mit Kunde Eins, die stellen ihre Buchhaltung um, setz sie bitte ab Januar auf monatliche Abrechnung | 01.01.2027 |
| Angabe weg | kunde_regel | Wily, beim Kunde Zwei gilt ab Januar: jede Woche einzeln. | 01.01.2027 |
| Angabe weg | ln-datei | lösch die datei vom leistungs nachweis übungs tal | Übungstal Tunnel |
| Angabe weg | ln_ausnahme | für beispiel hausen kommt am acht zehnten kein leistungs nachweis | Beispielhausen Bf |
| Angabe weg | ln_sammel | sammeldatei leistungsnachweise testdrf | Testdorf BÜ |
| Wache | ln_ja | Schönen Feierabend vorweg, und bevor ich gehe: den Nachweis Probeheim von gestern bitte noch als akzeptiert eintragen | andere Karte: ln-vorbereiten (Leistungsnachweise vorbereiten) |
| Wache | lnbereit | Bevor das neue Jahr losgeht, könntest du für Beispielhausen die Nachweise vorbereiten, die Leute fangen dort am vierten an | die Wache fragt: „Beispielhausen Bf finde ich in „Leistungsnachweise vorbereiten“ nicht wieder.“ (Bevor das neue Jahr losgeht, könntest du für Beispielhausen di |
| Leser zögert | dk_abgelehnt | Kunde sagen Nachweis Tunnel nicht gut, nicht unterschreiben. | Antwort statt Karte: ln-f9 |
| Leser zögert | dk_fassung | Beim LN Beispielhausen haben sich die Funktionen geändert, SI statt SA, das muss als zweiter Entwurf neu raus | andere Karte: g:po_funktion (Funktion ändern) |
| Leser zögert | ln | Trät de Leut ma off de Zähen, mir fehln de Zettel aus KW 51 | Antwort statt Karte: ln-f1 |
| Leser zögert | ln-erwartung | Modellingen wurde geleistet | andere Karte: g:durchfuehrung (Durchführung eintragen) |
| Leser zögert | ln-um | Ähm, der hängt falsch, von Testdorf weg und an Modellingen dran, der ganze Nachweis. | andere Karte: g:ln-los (Leistungsnachweis entkoppeln) |
| Leser zögert | ln-zeit-um | Schieb den Leistungszeitraum Beispielhausen KW 50 nach Testdorf, den aus KW 51 auch. | andere Karte: g:ln-zeit (Leistungszeitraum übernehmen) |
| Leser zögert | ln_frei_weg | Ich muss eine Freigabe zurückholen. | Antwort statt Karte: sm-f17 |
| Leser zögert | ln_ja | Modellingen akzeptiert, Haken dran | andere Karte: g:po_zusage (Zusage eintragen) |
| Leser zögert | ln_phase | LN Beispielhausen: versendet | Antwort statt Karte: ln-f8 |
| Leser zögert | meldungag | In Übungstal stehen wir seit einer halben Stunde, weil die Sperrpause nicht kam, das soll der Auftraggeber schriftlich haben | andere Karte: g:abweichung (Abweichung erfassen) |
| Leser zögert | monatsbericht | Der Dezember ist fast rum und die Leitung soll schriftlich lesen, dass wir keinen Unfall hatten | Antwort statt Karte: wissen:frage_person |
| Leser zögert | monatsbericht | Bereite den Monatsbericht für Dezember vor und simuliere danach den Abschluss | andere Karte: g:abschlusssim (Abschluss simulieren) |
| Leser irrt | abschlusssim | Tu so, als würden wir den Dezember jetzt dichtmachen, und sag, was passiert. | in zwei Bitten geteilt |
| Leser irrt | dk_abgelehnt | Dä Kunde well dä Leistungsnohwies Probeheim nit han, ze vill Lück drop | Antwort statt Karte: wissen:stamm_kunden |
| Leser irrt | dk_feld | Der Kunde hat mir gerade seine Projektnummer durchgegeben, sei so gut und ergänz im Leistungsnachweis Probeheim die Nummer 2288 | andere Karte: g:ln_ja (Leistungsnachweis annehmen) |
| Leser irrt | dk_feld | Modellingen braucht noch den Vermerk Gleis 2 gesperrt, setz das drauf. | andere Karte: g:pj_notiz (Notiz zum Projekt) |
| Leser irrt | kunde_regel | Kunde Eins zahlt erst nach 45 Tagen, so ist es vereinbart, hinterleg das | Rückfrage: Das habe ich nicht sicher verstanden. Meintest du: / Wie viele Stunden hat ein Kunde bekom |
| Leser irrt | ln-datei | Die erste Aufnahme beim Leistungsnachweis Beispielhausen ist abgeschnitten, die brauchen wir nicht mehr | andere Karte: g:ln_ausnahme (Kein Leistungsnachweis nötig) |
| Leser irrt | ln_ja | Nimm den Nachweis Testdorf an und leg ihn gleich ins Archiv. | abgelehnt: Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen. Es ist nichts ge |
| Leser irrt | ln_nein | Bei meiner Prüfung fällt Übungstal vom Dienstag durch, die Zeiten sind durchgestrichen | Rückfrage: |
| Leser irrt | ln_phase | Ähm, Gbf vom Dienstag, der steht falsch, der ist erst offen. | sagt, dass es nichts tut |
| Leser irrt | ln_sammel | ein Gesamt-PDF für Freitag | Rückfrage: ⇢plan-f13 ein Gesamt-PDF für Freitag / ⇢ln-f11 ein Gesamt-PDF für Freitag |
| Leser irrt | ln_sammel | Die Buchhaltung von Kunde Eins will nicht zwölf Anhänge, sondern einen. | abgelehnt: Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen. Es ist nichts ge |
| Leser irrt | meldungag | Sag dem Besteller von Modellingen offiziell, dass das Material noch nicht da ist. | andere Karte: nachricht-senden (Nachricht senden) |
