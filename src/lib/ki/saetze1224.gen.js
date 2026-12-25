// WILY · COMMENT LES GENS LE DISENT (S5, 24.12.2026). Écrit à partir des essais du dépôt (scripts/ki-1224/ernten.md) : chaque phrase y est déjà lue juste. PUR.
//  « numéro phrase », une par ligne ; le numéro porte le droit de la question. Noms : des jetons. L'IA reçoit la plus proche de chaque numéro.
const zeilen = (t) => t.trim().split("\n").map((z) => { const i = z.indexOf(" "); return [z.slice(0, i), z.slice(i + 1)]; });
export const FRAGEN_GESAGT = Object.freeze(zeilen(`
tageslage Wer ist frei?
tageslage Wer arbeitet?
tageslage Wer am 23.12.2026?
tageslage Wer kommt morgen an?
tageslage Wen kann ich anrufen?
tageslage Wer kann die SA machen?
dok-f3 Wer hat das geändert?
dok-f3 Was wurde heute geändert?
dok-f3 Wer hat gestern was angefasst?
dok-f3 Welche Änderungen gab es gestern und wer war das?
wissen:wochenplan Wie sieht der Wochenplan aus?
wissen:wochenplan Wie kann ich eine Schicht löschen?
wissen:wochenplan Fehlt mir noch etwas für die Schicht?
ma-f10 Wie mache ich das?
ma-f10 Wo sage ich meine Schicht zu?
ma-f10 Wo lade ich den Tankbeleg hoch?
ma-f10 Wie bestätige ich meine Schicht?
ma-f10 Kann ich meine Schicht tauschen?
ma-f10 Wie kann ich eine Schicht löschen?
pro-f4 Welche Nachträge sind offen?
pro-f4 Welche Nachträge müssen raus?
pro-f4 Wie lege ich einen Nachtrag an?
pro-f4 Was können wir noch nachfordern?
pro-f4 Welche Nachträge liegen noch beim Kunden?
pro-f4 Welche Nachträge muss ich noch schreiben?
wissen:fuhrpark_fahrzeuge Wie viele Fahrzeuge?
wissen:fuhrpark_fahrzeuge Welche Transporter fehlen?
wissen:fuhrpark_fahrzeuge Welche Fahrzeuge haben wir?
wissen:fuhrpark_fahrzeuge Was wartet auf den Fuhrpark?
wissen:fuhrpark_fahrzeuge Wie weise ich ein Fahrzeug zu?
wissen:fuhrpark_fahrzeuge Wie viele Autos fahren morgen?
wissen:aufgaben Welche Aufgaben sind blockiert?
wissen:aufgaben Wie verteile ich Aufgaben im Team?
fg-f1 Wer holt mich ab?
fg-f1 Wer fährt morgen?
fg-f1 Wer fährt allein?
fg-f1 Wer fährt mit wem?
fg-f1 Wer nimmt mich mit?
fg-f1 Hat jeder eine Fahrt?
wer_kann Wer springt heute für ⟦P1⟧ ein?
wer_kann Wer kann morgen für ⟦P1⟧ einspringen?
wer_kann Wer kann am 2.10.2027 von 22 bis 6 Uhr die SA machen?
wer_kann Wer kann am 17.12.2026 von 22:00 bis 06:00 Uhr die 100 SI in ⟦B1⟧ übernehmen?
simulation Wer kann ⟦P1⟧ ersetzen?
simulation Was wäre wenn ⟦B1⟧ stoppt?
simulation Was wäre, wenn ⟦P1⟧ ausfällt?
simulation Was passiert, wenn ben ausfällt?
simulation Was passiert, wenn der Sprinter kaputt ist?
simulation Was wäre wenn wir die Reihenfolge der Varianten ändern?
plan-f1 Wer arbeitet auf ⟦B1⟧?
plan-f1 Wer war gestern in ⟦B1⟧?
plan-f1 Wo arbeitet ⟦P1⟧ morgen?
plan-f1 Wer arbeitet nächste Woche?
plan-f1 Wer kommt morgen nach ⟦B1⟧?
plan-f1 Wer arbeitet am Wochenende?
wissen:frage_person Hat Gross frei?
wissen:frage_person Und was verdient er?
wissen:frage_person Hat Jonas Weber Urlaub?
wissen:frage_person Hat Schwarz mann Urlaub?
wissen:frage_person Wer kann Xaver ersetzen?
anomalie Gibt es Auffälligkeiten?
ma-f90 Wie wird das Wetter?
ma-f90 Kann ich früher gehen?
ma-f90 Bis wann geht mein Vertrag?
ma-f90 Was steht in meinem Vertrag?
plan-f8 Wer fehlt?
plan-f8 Wer ist krank?
plan-f8 Wer hat Urlaub?
plan-f8 Hat ⟦P1⟧ Urlaub?
plan-f8 Wer ist heute abwesend?
plan-f8 Wann kommt ⟦P1⟧ wieder?
wi-f10 Wer hat noch nicht bezahlt?
wi-f10 Welche Rechnungen sind offen?
wi-f10 Gibt es noch offene Rechnungen?
wi-f10 Welcher Kunde schuldet uns Geld?
wi-f10 Welche Rechnungen kommen noch rein?
wi-f10 Wie viele offene Rechnungen haben wir?
ma-f15 Wie melde ich mich krank?
ma-f15 Ich bin krank, was muss ich tun?
ma-f15 Wem sage ich, dass ich krank bin?
ma-f15 Wo gebe ich meine Krankmeldung ab?
wissen:bestaetigung Ist der Plan bestätigt?
wissen:bestaetigung Warum ist Bestätigt rot?
wissen:bestaetigung Kannst du prüfen, ob alle bestätigt haben?
ma-f3 Wer fehlt morgen?
ma-f3 Was fehlt für morgen?
ma-f3 Fehlt bei mir noch was?
ma-f3 Was braucht ⟦B1⟧ morgen?
ma-f3 Ist morgen alles bereit?
ma-f3 Bitte sag mir, wer fehlt?
pers-f2 Wer ist gesperrt?
pers-f2 Wer ist nicht planbar?
pers-f2 Wer darf nicht arbeiten?
pers-f2 Wer kann morgen einplanen?
pers-f2 Bei wem fehlt ein Nachweis?
pers-f2 Wen darf ich nicht einplanen?
wissen:hilfe Was kannst du?
qm-f1 Was ist im QM offen?
qm-f1 Gibt es offene Mängel?
qm-f1 Welche Mängel sind noch offen?
qm-f1 Welche Abweichungen sind im November offen?
qm-f1 Was ist an Abweichungen noch nicht erledigt?
qm-f1 Welche Abweichungen haben wir noch nicht geschlossen?
qm-f2 Welche Maßnahme ist zu spät?
qm-f2 Welche Maßnahmen sind zu spät?
qm-f2 Welche Maßnahmen sind über der Frist?
plan-f28 Was ist Montag los?
plan-f28 Was fehlt für morgen?
plan-f28 Ist morgen alles bereit?
plan-f28 Ist die Schicht am Montag möglich?
plan-f28 Ist der Plan für nächste Woche fertig?
wissen:zwilling_vorausblick Was droht?
wissen:zwilling_vorausblick Was kommt diese Woche?
plan-f24 Ist der Plan für Sonntag gesendet?
plan-f24 Ist der Plan für nächste Woche raus?
plan-f12 Wie viele Stunden hat ⟦P1⟧ diese Woche?
plan-f12 Wie viele Stunden ist eine Person geplant?
ma-f5 Wie viele Stunden von ⟦B1⟧?
ma-f5 Wie viele Stunden sind blockiert?
ma-f5 Wie viele Personen arbeiten heute?
ma-f5 Wie viele Fahrzeuge sind unterwegs?
ma-f5 Wie viele Stunden habe ich im März?
ma-f5 Wie viele Leute arbeiten am Samstag?
pers-f1 Bei wem läuft was ab?
pers-f1 Wer fällt am Montag aus?
pers-f1 Wessen Nachweis läuft ab?
pers-f1 Welche Dokumente laufen ab?
pers-f1 Welche Dokumente sind ungeprüft?
pers-f1 Läuft bei jemandem ein Schein ab?
frei-f1 Wer hat das gemacht?
frei-f1 Wie ist die Auslastung?
frei-f1 Wann geht es morgen los?
frei-f1 Habe ich morgen Schicht?
wissen:stamm_kunden Welche Baustelle oder welcher Kunde?
plan-f4 Wer hat abgesagt?
plan-f4 Wer muss noch zusagen?
plan-f4 Wer hat nicht bestätigt?
plan-f4 Von wem fehlt noch die Zusage?
plan-f4 Haben alle für morgen zugesagt?
plan-f4 Gibt es Schichten ohne Bestätigung?
ma-f11 Wer muss noch zusagen?
ma-f11 Wer hat nicht bestätigt?
ma-f11 Von wem fehlt mir noch die Zusage?
ma-f11 Gibt es Schichten ohne Bestätigung?
ma-f11 Wie viele haben noch nicht bestätigt?
abweichungen Welche Abweichungen gibt es in Kandel?
abweichungen Welche Abweichung riecht nach Lakritz?
ma-f1 Wann arbeite ich?
ma-f1 Bin ich morgen Sipo?
ma-f1 Was mache ich morgen?
ma-f1 Wo arbeite ich morgen?
ma-f1 Wo muss ich heute hin?
wissen:meine_antraege Ist mein Urlaub genehmigt?
ma-f6 Habe ich noch Urlaub?
ma-f6 Ist mein Urlaub genehmigt?
ma-f6 Wer muss noch Urlaub nehmen?
ma-f6 Wie viel Resturlaub hat ⟦P1⟧?
ma-f6 Wie viele Leute sind im Urlaub?
ma-f6 Wer hat noch Urlaubstage übrig?
plan-f6 Wo fehlen mir noch Leute?
plan-f6 Wo haben wir Lücken im Plan?
plan-f6 Ist ⟦B1⟧ morgen voll besetzt?
plan-f6 Welche Schichten sind unbesetzt?
plan-f6 Haben wir genug Leute für morgen?
plan-f6 Was ist KW 52 noch nicht besetzt?
wissen:schichten_problem Welche Schichten haben ein Problem?
lohn-f4 Ist-Zeiten KW 50 komplett?
lohn-f4 Gibt es offene Ist-Zeiten?
lohn-f4 Sind noch Ist-Zeiten offen?
lohn-f4 Welche Stundenzettel fehlen?
lohn-f4 Bei wem fehlen noch Stunden?
lohn-f4 Wer muss noch Stunden melden?
wissen:durchfuehrung Welche Schichten sind nicht durchgeführt?
wissen:bautagebuch Wie steht das Bautagebuch?
wissen:mein_tagesbericht Wie vollständig ist mein Tagesbericht?
wissen:abteilungsberichte Welche Berichte sind offen?
pers-f6 Wer möchte Urlaub?
pers-f6 Gibt es neue Anträge?
pers-f6 Wer hat Urlaub beantragt?
pers-f6 Welche Urlaubsanträge sind offen?
pers-f6 Wer hat noch offene Urlaubsanträge?
koo-f3 Was liegt zu lange?
koo-f3 Was haben wir verpasst?
koo-f3 Was ist liegen geblieben?
koo-f3 Was ist schon überfällig?
koo-f3 Welche Aufgaben sind zu spät?
koo-f3 Welche Aufgaben sind über der Frist?
wissen:entscheidungsliste Was steht in der Entscheidungsliste?
wissen:einsatzsteuerung Wie ist die Nummer der Einsatzleitung?
wissen:einsatzsteuerung Was ist in der Einsatzsteuerung zu tun?
kom-f1 Hat jemand geschrieben?
kom-f1 Was gibt es Neues im Chat?
kom-f1 Habe ich ungelesene Nachrichten?
kom-f1 Was gab es gestern im Chat zu ⟦B1⟧?
kom-f1 Hat ⟦P1⟧ eine Nachricht geschrieben?
kom-f1 Was wurde im Chat von ⟦B1⟧ geschrieben?
wissen:benachrichtigungen Wie viele Benachrichtigungen habe ich?
plan-f9 Wer hat Nachtschicht?
plan-f9 Wer hat am wenigsten Nächte?
plan-f9 Wer arbeitet diese Woche nachts?
plan-f9 Wie viele Nachtdienste hatte ⟦P1⟧?
plan-f9 Habe ich nächste Woche Nachtschicht?
wissen:meine_schicht Wann arbeite ich?
wissen:meine_schicht Wo arbeite ich morgen?
wissen:meine_schicht Wie bestätige ich meine Schicht?
wissen:ueberblick Was ist offen?
wissen:ueberblick Was ist der Engpass?
wissen:ueberblick Welche Befunde sind offen?
ma-f24 Was ist offen?
ma-f24 Was soll ich tun?
ma-f24 Was muss ich heute erledigen?
ma-f24 Muss ich heute noch etwas machen?
frei-f5 Welche Projekte laufen gerade?
frei-f5 Welche Projekte haben keinen Plan?
frei-f5 Welches Projekt hat die meisten Stunden?
frei-f5 Welche Projektierungen warten auf Prüfung?
frei-f5 Welche Aufträge haben wir von diesem Kunden?
qm-f7 Welche Anforderungen sind offen?
ln-f1 Welche LN fehlen?
ln-f1 Von wem fehlt der LN?
ln-f1 Welche LN stehen noch aus?
ln-f1 Fehlt noch ein LN von mir?
ln-f1 Welche Baustelle hat keinen LN?
ln-f1 Sind alle Leistungsnachweise da?
wissen:kf_ln_postfach Was liegt im LN-Postfach?
wissen:kf_ln_postfach Welche Rückläufe sind zu prüfen?
wissen:kf_ln_pruefscore Welche LN haben einen schlechten Prüfscore?
lohn-f2 Was ist im Lohn offen?
lohn-f2 Ist der letzte Monat zu?
lohn-f2 Ist der November fertig?
lohn-f2 Was blockiert den Abschluss?
lohn-f2 Kann ich den Dezember zumachen?
lohn-f2 Was hält den Monatsabschluss auf?
lohn-f1 Ist der Lohn im November sauber?
lohn-f1 Gibt es im Lohn Auffälligkeiten?
lohn-f1 Passt beim Lohn im November alles?
lohn-f1 Welche Anomalien prüft der Lohn-Prüfassistent?
lohn-f1 Schau mal über den November, stimmt da was nicht?
ma-f13 Wann kommt mein Geld?
ma-f13 Was ist im Lohn offen?
ma-f13 Wie viel verdiene ich?
ma-f13 Welche Abrechnung fehlt?
ma-f13 Stimmt der Lohn von ⟦P1⟧?
wissen:kf_notation Welche Notenvorschläge sind offen?
wissen:kf_qm Was steht im Qualitätsmanagement?
wi-f11 Welche Rechnungen fehlen?
fz-f3 Wann ist der nächste TÜV?
fz-f3 Hat der Sprinter noch TÜV?
fz-f3 Wann muss der Vito zum TÜV?
fz-f3 Welche Autos müssen zum TÜV?
fz-f3 Welche Prüfplakette läuft ab?
fz-f3 Welche Fahrzeuge haben TÜV fällig?
fz-f4 Wer darf fahren?
fz-f4 Wer hat keinen Führerschein?
fz-f4 Wer hat keinen Führerschein hochgeladen?
fz-f4 Bei wem läuft der Lappen ab?
fz-f4 Wessen Führerschein läuft ab?
fz-f4 Welche Führerscheine müssen erneuert werden?
fz-f4 Bei wem muss ich den Führerschein kontrollieren?
fuel-f1 Wer will tanken?
fuel-f1 Wer will Tankgeld?
fuel-f1 Hat jemand Geld für Sprit angefragt?
fuel-f1 Welche Tankungen muss ich freigeben?
fuel-f1 Hat jemand eine Tankanfrage gestellt?
fuel-f1 Wie viele Kraftstoff-Anfragen sind offen?
wissen:kraftstoff_plausibel Wie ist die Plausibilität?
unt-f2 Ist noch ein Bett frei?
unt-f2 Welches Haus steht leer?
unt-f2 Wie viele Betten sind frei?
unt-f2 Haben wir noch Betten frei?
unt-f2 Welche Unterkunft ist voll?
unt-f2 Welche Unterkünfte sind leer?
unt-f1 Wer braucht ein Bett?
unt-f1 Wer ist ohne Unterkunft?
unt-f1 Wer braucht eine Unterkunft?
unt-f1 Wer hat noch keine Unterkunft?
unt-f1 Wer hat am Montag noch kein Bett?
unt-f1 Wer muss nächste Woche übernachten?
wissen:material_bestand Ist Material da?
wissen:material_bestand Wie viel Material ist im Lager?
wissen:material_bestand Wie viele Funkgeräte sind im Lager?
wissen:material_bestand Welche Schicht braucht Material am Freitag?
mat-f7 Was wird im Lager knapp?
mat-f7 Was muss ich nachbestellen?
mat-f7 Was geht im Lager zur Neige?
mat-f7 Was muss nachbestellt werden?
mat-f7 Was müssen wir nachbestellen?
mat-f7 Welche Artikel sind unter dem Mindestbestand?
wissen:dokument_auffaelligkeiten Gibt es Dubletten?
wissen:postfach Was liegt im Postfach?
wissen:pflicht_vor_einsatz Welche Pflichten sind offen?
ma-f14 Wessen Nachweis läuft ab?
ma-f14 Bei wem läuft der Lappen ab?
ma-f14 Welche Nachweise fehlen mir?
ma-f14 Sind meine Papiere noch gültig?
ma-f14 Wann läuft mein Führerschein ab?
ma-f14 Welche Nachweise laufen bald ab?
wissen:stamm_mitarbeiter Wie viele aktive Mitarbeiter?
wissen:stamm_mitarbeiter Sind die Stammdaten vollständig?
wissen:stamm_funktionen Bin ich morgen Sipo?
wissen:stamm_funktionen Welche Funktionen gibt es?
wissen:stamm_baustellen Welche Baustellen sind aktiv?
pro-f7 Welche Kunden haben wir?
pro-f7 Wer ist unser größter Kunde?
pro-f7 Wie viele Aufträge hat ⟦K1⟧?
pro-f7 Wie viele Aufträge haben wir?
pro-f7 Welcher Kunde bringt am meisten?
pro-f7 Welcher Kunde hat die wenigsten Aufträge?
fz-f6 Wer hat das Auto?
fz-f6 Hat ⟦P1⟧ ein Auto?
fz-f6 Wer hat den Sprinter?
fz-f6 Wer fährt welches Fahrzeug?
fz-f6 Mit welchem Auto fährt ⟦P1⟧?
fz-f6 Wer sitzt diese Woche im Sprinter?
ma-f8 Wer darf fahren?
ma-f8 Wer holt mich ab?
ma-f8 Wer fährt morgen?
ma-f8 Wer fährt allein?
ma-f8 Wer fährt mit wem?
ma-f8 Wer nimmt mich mit?
mat-f4 Wer hat das Material?
mat-f4 Wo steckt das GSM-R 7?
mat-f4 Hat ⟦P1⟧ noch Material?
mat-f4 Bei wem liegt die Warnbake?
mat-f4 Welches Material ist auf ⟦B1⟧?
mat-f4 Wer hat die Warnbake mitgenommen?
fuel-f5 Wer hat zu viel getankt?
fuel-f5 Hat jemand doppelt getankt?
fuel-f5 Ist beim Tanken etwas komisch?
fuel-f5 Gibt es etwas Seltsames beim Tanken?
fuel-f5 Welche Tankanfragen sind unplausibel?
wissen:zwilling_stundenkette Wo verlieren wir Stunden?
wissen:zwilling_mein_offen Was ist für mich offen?
wissen:zwilling_mein_offen Fehlt bei mir noch was?
wissen:zwilling_regler Welche Stufe der Selbstständigkeit gilt?
wissen:zwilling_regler Welche Stufe hat Ersatz bestätigen im Regler?
wissen:zwilling_erfahrung Welche Lehren gelten diese Woche?
pro-f5 Was läuft auf ⟦B1⟧?
pro-f5 Welche Ketten laufen?
pro-f5 Wie steht es um ⟦B1⟧?
wissen:zwilling_netz Welche Signale bekomme ich?
wissen:zwilling_bilanz Wie ist die Wochenbilanz?
wissen:zwilling_diagnose Wie aktuell ist der digitale Zwilling?
wissen:zeitbefund Welche Stunden sind noch offen?
wissen:zeitbefund Wie viele Stunden sind blockiert?
wissen:zeitbefund Gibt es Stunden außerhalb des LV?
wissen:zeitbefund Stimmen die Ist-Zeiten von KW 50?
wissen:zeitbefund Welche Bedingungen blockieren Stunden?
wissen:zwilling_ketten Soll und Ist der Kette?
koo-f1 Wo schlafe ich heute?
koo-f1 Was soll ich heute tun?
koo-f1 Muss ich heute arbeiten?
koo-f1 Was steht heute bei mir an?
koo-f1 Was habe ich heute geprüft?
koo-f1 Was muss ich heut noch schicken?
koo-f6 Was sind meine Ziele?
koo-f6 Sind die Wochenziele abgeschlossen?
koo-f6 Wie weit sind wir mit den Wochenzielen?
koo-f6 Wie stehen die Wochenziele letzte Woche?
wissen:abwesenheit Habe ich noch Urlaub?
wissen:abwesenheit Wie melde ich mich krank?
wissen:abwesenheit Wo ist noch ein Platz frei?
koo-f4 Was wartet auf die Chefin?
koo-f4 Was muss ich heute entscheiden?
koo-f4 Was muss die Chefin entscheiden?
koo-f4 Welche Entscheidungen sind offen?
koo-f4 Was muss heute entschieden werden?
koo-f4 Welche Anträge muss ich entscheiden?
lohn-f15 Welche Vorschüsse sind offen?
lohn-f15 Ist mein Vorschuss genehmigt?
lohn-f15 Habe ich einen Vorschuss offen?
lohn-f15 Wie beantrage ich einen Vorschuss?
ma-f16 Welche Vorschüsse sind offen?
ma-f16 Ist mein Vorschuss genehmigt?
ma-f16 Habe ich einen Vorschuss offen?
wissen:kraftstoff_belege Wo ist mein Tankbeleg?
wissen:kraftstoff_belege Wo lade ich den Tankbeleg hoch?
wissen:kraftstoff_belege Welche Tankbelege sind ungeprüft?
ma-f12 Welche Belege fehlen?
ma-f12 Fehlt noch ein Tankbeleg?
ma-f12 Wer hat den Beleg vergessen?
ma-f12 Welche Tankbelege stehen aus?
ma-f12 Welche Tankbelege fehlen noch?
ma-f12 Welche Belege muss ich prüfen?
fuel-f7 Welche Belege muss ich prüfen?
fuel-f7 Welche Belege sind nicht an Lexoffice gesendet?
fz-f7 Gibt es offene Schäden?
fz-f7 Welche Schäden sind offen?
fz-f7 Welches Auto hat eine Beule?
fz-f7 Ist ein Fahrzeug beschädigt?
fz-f7 Welche Reparaturen stehen an?
fz-f7 Ist an einem Auto etwas kaputt?
mat-f3 Was fehlt im Lager?
mat-f3 Ist das Material bereit?
mat-f3 Ist für ⟦B1⟧ alles gepackt?
mat-f3 Haben wir genug Material für ⟦B1⟧?
mat-f3 Hat die Schicht ⟦B1⟧ genug Material?
mat-f3 Haben wir alles Material für morgen?
mat-f2 Welche Geräte sind überfällig?
mat-f2 Welches Gerät ist zu spät zurück?
mat-f2 Welches Mietmaterial ist verspätet?
mat-f2 Welches Werkzeug ist noch nicht wieder da?
mat-f2 Wer hat sein Werkzeug nicht zurückgebracht?
mat-f2 Welches Material hätte längst zurück sein müssen?
wissen:unterkunft_fehlt Welche Schichten haben keine Unterkunft?
qm-f4 Hat die Maßnahme gewirkt?
qm-f4 Welche Wirksamkeit ist zu prüfen?
pers-f3 Ist ⟦P1⟧ planbar?
pers-f3 Hat ⟦P1⟧ alle Nachweise?
pers-f3 Warum ist ⟦P1⟧ gesperrt?
pers-f3 Was spricht gegen ⟦P1⟧ am Montag?
pers-f3 Welche Dokumente fehlen bei ⟦P1⟧?
pers-f3 Was fehlt ⟦P1⟧, um planbar zu sein?
ma-f25 Welche LN fehlen?
ma-f25 Fehlt noch ein LN von mir?
ma-f25 Wo ist der Leistungsnachweis?
ma-f25 Sind alle Leistungsnachweise da?
ma-f25 Welche Leistungsnachweise fehlen?
fuel-f2 Welche Belege fehlen?
fuel-f2 Fehlt noch ein Tankbeleg?
fuel-f2 Wer hat den Beleg vergessen?
fuel-f2 Welche Tankbelege stehen aus?
fuel-f2 Welche Tankbelege fehlen noch?
fuel-f2 Wo fehlt noch eine Tankquittung?
qm-f6 Was kommt?
qm-f6 Welche Fehler kommen immer wieder?
qm-f6 Wie oft ist der gleiche Fehler passiert?
wissen:kf_monatsabschluss Wie steht der Monatsabschluss?
fz-f1 Welche Autos sind frei?
fz-f1 Ist der Bus 6 heute frei?
fz-f1 Ist morgen ein Auto frei?
fz-f1 Welches Auto steht heute rum?
fz-f1 Wie viele Autos haben wir frei?
fz-f1 Habe ich morgen ein freies Auto?
plan-f13 Was ist für ⟦B1⟧ geplant?
plan-f13 Wie viele Schichten haben wir?
plan-f13 Wie viele Schichten hat der Mond?
plan-f13 Wie viele Schichten hat ⟦P1⟧ diese Woche?
plan-f13 Wie viele Mitarbeiter hatten wir im November?
plan-f11 Welche Baustelle endet zuerst?
plan-f11 Welche Baustelle beginnt diese Woche?
plan-f11 Wie viele Stunden haben wir diese Woche?
plan-f11 Wie viele Baustellen haben wir in KW 40?
plan-f11 Wie viele Baustellen gibt es diese Woche?
plan-f11 Welche Baustellen haben wir nächste Woche?
plan-f14 Welche Adresse hat ⟦B1⟧?
plan-f14 Wie ist die Adresse von ⟦B1⟧?
plan-f15 Wer ist der Ansprechpartner bei ⟦K1⟧?
plan-f15 Wer ist der Ansprechpartner auf ⟦B1⟧?
pers-f11 Welche E-Mail hat ⟦P1⟧?
pers-f11 Wer hat keine Telefonnummer?
pers-f11 Bei wem fehlt die Handynummer?
pers-f11 Wie ist die Telefonnummer von ⟦P1⟧?
pers-f13 Wer ist unser Einsatzleiter?
pers-f13 Wie viele Büro-Leute haben wir?
pers-f13 Wer ist für das Material zuständig?
pers-f13 Wen rufe ich für Fragen zum Lohn an?
pers-f12 Wer hat einen Sipo-Schein?
pers-f12 Hat ⟦P1⟧ den Erste-Hilfe-Kurs?
pers-f12 Wer hat keinen Ausweis abgegeben?
pers-f12 Wer hat keinen Kettensägen-Schein?
mat-f11 Was haben wir ausgegeben?
mat-f11 Was ist noch nicht zurück?
mat-f11 Wer schuldet mir noch Material?
unt-f10 Was kostet uns die Miete?
unt-f10 Was kosten die Unterkünfte?
unt-f10 Welche Mietpreise haben wir?
unt-f10 Wie hoch sind die Mietpreise?
unt-f10 Welches Hotel ist am billigsten?
unt-f10 Welche Unterkunft ist am teuersten?
unt-f7 Wann endet der Mietvertrag?
unt-f7 Welche Unterkunft läuft bald aus?
unt-f7 Welche Buchungen enden diese Woche?
pro-f3 Wie liegt ⟦B1⟧ im Plan?
pro-f3 Sind wir auf ⟦B1⟧ im Soll?
pro-f3 Soll gegen Ist von A-9002?
pro-f3 Wem muss ich hinterherlaufen?
pro-f3 Welches Projekt ist über dem Soll?
pro-f3 Wie viele Stunden sind noch übrig?
pro-f10 Zu welchem Projekt gehört ⟦B1⟧?
plan-f16 Wer arbeitet mit ⟦P1⟧?
plan-f17 Ist ⟦P1⟧ heute frei?
plan-f17 Hat ⟦P1⟧ am Montag Zeit?
plan-f17 Wann fängt ⟦P1⟧ morgen an?
plan-f17 Wann arbeitet ⟦P1⟧ wieder?
plan-f17 Ist ⟦P1⟧ am 22.12. im Urlaub?
plan-f17 Kann ⟦P1⟧ am Montag arbeiten?
pers-f15 Wer hat Jubiläum?
pers-f15 Hat ⟦P1⟧ einen Vertrag?
pers-f15 Wann hat ⟦P1⟧ Geburtstag?
pers-f15 Seit wann ist ⟦P1⟧ bei uns?
pers-f15 Wer ist zuerst eingetreten?
pers-f15 Welche Personalnummer hat ⟦P1⟧?
pers-f16 Wer hat Geburtstag?
unt-f3 Wo schläft ⟦P1⟧?
unt-f3 Wann zieht ⟦P1⟧ aus?
unt-f3 Wo ist ⟦P1⟧ untergebracht?
unt-f3 In welchem Hotel ist ⟦P1⟧?
plan-f18 Wer hat am meisten gearbeitet?
plan-f18 Wer hat diese Woche mehr als 48 Stunden?
plan-f19 Wer ist der Kunde von ⟦B1⟧?
plan-f19 Welche Nummer hat die Baustelle ⟦B1⟧?
pers-f14 Wie viele Sipos haben wir?
unt-f9 Gibt es offene Mieten?
unt-f9 Wann muss ich die Miete zahlen?
unt-f9 Wann ist die nächste Miete fällig?
unt-f9 Welche Miete ist noch nicht bezahlt?
mat-f1 Was geht heute raus?
mat-f1 Wer arbeitet heute mit mir?
mat-f1 Was brauche ich für morgen?
mat-f1 Was muss ich heute ausgeben?
mat-f1 Was brauchen wir im Februar?
mat-f1 Was muss heute aus dem Lager?
ma-f17 Wer arbeitet heute mit mir?
ma-f17 Wer ist heute in meinem Team?
frei-f2 Wer ist mein Ansprechpartner?
frei-f2 Wo fehlt der Ansprechpartner?
frei-f2 Wo ist morgen der Treffpunkt?
frei-f2 Was ist der Treffpunkt in ⟦B1⟧?
frei-f2 Welche Schichten sind am Donnerstag offen?
frei-f2 Welche Baustellen haben keinen Treffpunkt?
ma-f20 Wer ist mein Ansprechpartner?
ma-f20 Welche Adresse hat meine Baustelle?
dok-f1 Fehlen Unterlagen für ⟦B1⟧?
dok-f1 Was fehlt an Papieren für ⟦B1⟧?
dok-f1 Ist die Mappe von ⟦B1⟧ vollständig?
dok-f1 Welche Dokumente fehlen für eine Baustelle?
dok-f2 Wo ist der Mietvertrag?
dok-f2 Wo ist mein Leistungsnachweis?
dok-f2 Wo finde ich die Unterweisung GSM-R?
dok-f4 Was beweist der LN ⟦B1⟧?
dok-f4 Was beweist der Sipo-Schein?
dok-f4 Was beweist der Mietvertrag Transporter?
wissen:dokumente_ablauf Ist der Vertrag da?
wissen:dokumente_ablauf Bis wann geht mein Vertrag?
wissen:dokumente_ablauf Was steht in meinem Vertrag?
wissen:dokumente_ablauf Wer hat noch keinen Nachweis?
wissen:dokumente_ablauf Sind meine Papiere noch gültig?
dok-f5 Welche Dokumentation hat der Fuhrpark?
plan-f2 Wer ist nächste Woche frei?
plan-f2 Wer hat am Wochenende frei?
pers-f5 Bei wem verfällt Urlaub?
pers-f5 Wer muss noch Urlaub nehmen?
pers-f5 Wie viel Resturlaub hat ⟦P1⟧?
pers-f5 Wer hat noch Urlaubstage übrig?
pers-f5 Wer hat keinen Resturlaub mehr?
pers-f5 Wer hat noch Urlaub zu bekommen?
ma-f7 Wo schlafe ich?
ma-f7 Wo schläft ⟦P1⟧?
ma-f7 Wo muss ich schlafen?
ma-f7 Wo wohne ich auf ⟦B1⟧?
ma-f7 Wo ist meine Unterkunft?
fg-f2 Wer hat keine Fahrt?
fg-f2 Wer kommt morgen nicht hin?
fg-f2 Wie kommt ⟦P1⟧ morgen nach ⟦B1⟧?
fg-f2 Wer hat morgen keinen Platz im Auto?
fg-f2 Welche Schichten haben noch keine Fahrt?
wi-f15 Welche Baustelle ist die teuerste?
wi-f15 Was hat uns ⟦B1⟧ im November gekostet?
ma-f2 Wo muss ich hin?
ma-f2 Wo treffen wir uns?
ma-f2 Wo ist morgen der Treffpunkt?
ma-f2 Wo steigt mich der Fahrer ein?
ma-f2 Was ist der Treffpunkt in ⟦B1⟧?
ma-f2 Wohin muss ich morgen früh kommen?
frei-f8 Welche Funktion fehlt am Freitag?
frei-f8 Wie viele Sipos brauche ich am Freitag?
frei-f8 Wie viele Leute brauchen wir noch für KW 51?
frei-f4 Wo passieren die meisten Fehler?
frei-f4 Welche Abweichung ist die schlimmste?
frei-f4 Wie viele Abweichungen haben wir geschlossen?
frei-f3 Welche LN kann ich abrechnen?
frei-f3 Welche LN sind älter als zwei Wochen?
frei-f3 Wie viele Leistungsnachweise hatten wir im November?
unt-f8 Wer zieht heute aus?
unt-f8 Wer zieht am Montag ein?
unt-f8 Wer reist diese Woche ab?
unt-f8 Welcher Einzug steht morgen an?
unt-f8 Welcher Einzug war letzte Woche?
frei-f6 Ist die Fahrt nach ⟦B1⟧ bestätigt?
qm-f14 Welche Abweichung ist am ältesten?
qm-f14 Wie viele Abweichungen gab es im Dezember?
koo-f7 Wer spricht Polnisch?
koo-f7 Wer hat eine Pfändung?
koo-f7 Wessen Probezeit endet?
koo-f7 Welche Schalter sind an?
koo-f7 Was ist eine Aufstockung?
koo-f7 Welche Version haben wir?
ma-f4 Welcher LN ist unterschrieben?
ma-f4 Muss ich noch was unterschreiben?
ma-f4 Habe ich noch etwas zu unterschreiben?
ma-f4 Welche Unterschrift fehlt noch von mir?
ma-f4 Auf welche Unterschrift warten wir noch?
ma-f4 Wer hat noch keinen Vertrag unterschrieben?
pro-f13 Welche Betra haben wir?
pro-f13 Wo ist die Betra für ⟦B1⟧?
pro-f13 Wo finde ich die Betra von ⟦B1⟧?
pro-f13 Sind für ⟦B1⟧ alle Sperrpausen da?
fuel-f4 Wie teuer ist der Diesel gerade?
fuel-f4 Wie viel Diesel ging für ⟦B1⟧ drauf?
fuel-f4 Was hat der Diesel auf ⟦B1⟧ gekostet?
fuel-f4 Wie viel haben wir diesen Monat getankt?
fuel-f4 Was hat das Tanken im Dezember gekostet?
fuel-f4 Was haben wir für ⟦B1⟧ an Diesel bezahlt?
pers-f9 Wie viele Leute sind wir?
pers-f9 Wie viele Mitarbeiter gibt es?
pers-f9 Wie groß ist unsere Mannschaft?
unt-f12 Wer schläft allein?
unt-f12 Wer wohnt nächste Woche wo?
unt-f12 Wer wohnt in welcher Unterkunft?
unt-f12 Wie viele Leute wohnen gerade in Unterkünften?
unt-f12 Wer ist noch im Haus, obwohl er keine Schicht hat?
unt-f16 Welche Unterkünfte haben wir?
unt-f16 Welche Unterkunft ist in ⟦B1⟧?
unt-f16 Welche Unterkunft gehört zur Baustelle ⟦B1⟧?
unt-f16 Gibt es eine Unterkunft in der Nähe von ⟦B1⟧?
fg-f5 Welche Autos sind voll?
fg-f5 Welches Auto ist überfüllt?
fg-f5 Welche Fahrgemeinschaft ist voll?
fg-f5 Wer kann noch jemanden mitnehmen?
fg-f3 Welche Fahrten passen nicht mehr zum Plan?
fg-f3 Welche Fahrt ist nach Planänderung falsch?
fg-f9 Wie viele Autos brauchen wir morgen?
nb-f5 Wie viele Leute sitzen im Auto von ⟦P1⟧?
kom-f3 Hat ⟦P1⟧ die Planänderung gelesen?
kom-f3 Wer hat die Änderung nicht gesehen?
kom-f3 Wer hat die Nachricht nicht gelesen?
kom-f3 Wer hat eine Planänderung nächste Woche noch nicht gelesen?
plan-f5 Wo wird die Ruhezeit verletzt?
plan-f5 Bei wem passt die Ruhezeit nicht?
plan-f5 Wer hat nächste Woche zu wenig Ruhe?
plan-f5 Hat jemand weniger als elf Stunden Pause?
plan-f5 Wer schläft zu wenig zwischen zwei Diensten?
plan-f5 Hat jemand zu wenig Pause zwischen den Schichten?
plan-f10 Was ist neu im Plan?
plan-f10 Wer hat am Plan gedreht?
plan-f10 Wer hat den Plan geändert?
plan-f10 Hat sich mein Plan geändert?
plan-f10 Hat jemand den Plan verändert?
plan-f10 Welche Schichten wurden verschoben?
pers-f4 Wem fehlt die Einweisung?
pers-f4 Wer hat keine Unterweisung?
pers-f4 Sind auf ⟦B1⟧ alle eingewiesen?
pers-f4 Welche Unterweisung fehlt in ⟦B1⟧?
pers-f4 Wer ist auf ⟦B1⟧ nicht unterwiesen?
pers-f4 Welche Unterweisungen fehlen für ⟦B1⟧?
ln-f2 Welche LN kamen zurück?
ln-f2 Welcher LN wurde abgelehnt?
ln-f2 Welche LN sind abgelehnt worden?
ln-f2 Was hat der Kunde zurückgewiesen?
ln-f2 Welchen LN will der Kunde nicht annehmen?
ln-f2 Was hat die ⟦K1⟧ am Leistungsnachweis auszusetzen?
ln-f4 Ist der LN für ⟦B1⟧ da?
ln-f4 Wie weit ist der LN von ⟦B1⟧?
ln-f4 Wann kommt der LN von ⟦B1⟧ zurück?
ln-f4 Hat der Kunde für ⟦B1⟧ schon unterschrieben?
ln-f4 Wo steht der Leistungsnachweis einer Baustelle?
lohn-f7 Welche Belege fehlen für den Lohn?
lohn-f7 Welche Quittungen fehlen dem Lohnbüro?
mat-f12 Wo ist das GSM-R 7?
mat-f12 Wer hat die Warnbake?
mat-f12 Wo sind die Warnbaken?
mat-f12 Wer hat das Funkgerät?
mat-f12 Wie viele Warnwesten haben wir noch?
wi-f2 Wo verlieren wir Geld?
wi-f2 Warum läuft ⟦B1⟧ ins Minus?
wi-f2 Welche Baustelle macht Verlust?
wi-f2 Warum machen wir bei ⟦B1⟧ Verlust?
wi-f2 Warum ist die Marge auf ⟦B1⟧ so mies?
wi-f2 Warum verdienen wir auf ⟦B1⟧ so wenig?
wi-f5 Wo geben wir ungewöhnlich viel aus?
wi-f5 Ist bei den Kosten etwas auffällig?
wi-f5 Sind irgendwo die Kosten explodiert?
wi-f5 Gibt es Kosten, die komisch aussehen?
wi-f5 Welche Kosten sind im Oktober auffällig?
plan-f30 Wer ist überlastet?
plan-f30 Wer macht zu viele Stunden?
plan-f30 Wer arbeitet nächste Woche zu viel?
kom-f2 Wem muss ich noch antworten?
kom-f2 Wer wartet im Chat auf Antwort?
kom-f2 Wer wartet noch auf eine Antwort?
kom-f2 Hat jemand keine Antwort bekommen?
kom-f2 Wem haben wir noch nicht geantwortet?
sys-f1 Läuft alles?
sys-f1 Was ist kaputt?
sys-f1 Ist die App gesund?
sys-f1 Läuft die App normal?
sys-f1 Was ist nicht angekommen?
sys-f1 Gibt es Fehler im System?
sys-f3 Wer hat welche Rechte?
sys-f3 Was darf ein Disponent?
sys-f3 Was darf der Fuhrparkleiter?
sys-f3 Was darf die Lohnbuchhaltung sehen?
sys-f3 Darf der Teamleiter Rechnungen sehen?
sys-f4 Wer ist gerade online?
sys-f4 Wer war gestern angemeldet?
sys-f4 Wer hat sich heute eingeloggt?
sys-f4 Wer hat sich zuletzt angemeldet?
pers-f8 Welche Schulungen stehen an?
pers-f8 Wie lange geht der Kurs noch?
pers-f8 Wann muss ⟦P1⟧ zur Nachschulung?
pers-f8 Welche Schulung ist als nächstes?
pers-f8 Welche Schulungen sind im Januar?
pers-f8 Wer braucht eine neue Unterweisung?
ln-f3 Welche Post ist neu?
ln-f3 Welcher Scan ist unklar?
ln-f3 Gibt es Scans ohne Baustelle?
ln-f3 Welche Scans konnte Wily nicht zuordnen?
ln-f3 Welche eingescannten Zettel gehören noch nirgends hin?
lohn-f6 Wo liegt Ist unter Plan?
lohn-f6 Wer liegt unter seinen Sollstunden?
lohn-f6 Wer hat weniger Stunden als im Plan?
lohn-f6 Bei wem weicht die Zeit vom Plan ab?
lohn-f6 Wer hat im Dezember zu wenig Stunden?
lohn-f6 Wessen Stunden sind höher als geplant?
fz-f2 Fehlen Übergabeprotokolle?
fz-f2 Bei welchem Auto fehlt das Protokoll?
fz-f2 Bei welchen Autos fehlt das Protokoll?
fz-f2 Wo ist das Übergabeprotokoll noch offen?
fz-f5 Was kostet uns der Sprinter?
fz-f5 Was kosten die Fahrzeuge im Monat?
fz-f5 Wie teuer ist der Sprinter im Monat?
fz-f5 Welches Fahrzeug kostet am wenigsten?
wi-f7 Was hat Wily eingespart?
pro-f2 Was fehlt für ⟦B1⟧?
pro-f2 Was brauchen wir für A-1234 noch?
sys-f5 Gibt es doppelte Personen?
sys-f5 Welche Daten sind doppelt?
sys-f5 Gibt es jemanden zweimal im System?
sys-f5 Gibt es Datensätze, die sich widersprechen?
ma-f9 Was heißt SiPla?
ma-f9 Was bedeutet HIB?
ma-f9 Was bedeutet Sakra?
ma-f9 Was bedeutet Betra?
ma-f9 Was ist eine Aufstockung?
ma-f9 Was bedeutet Quantenflux?
plan-f7 Welche Schicht hat keine Uhrzeit?
plan-f7 Bei welcher Schicht fehlt der Treffpunkt?
plan-f7 Ist der Plan für morgen fertig ausgefüllt?
plan-f7 Welche Schichten haben noch keinen Treffpunkt?
plan-f7 Welche Schichten sind am Donnerstag auf ⟦B1⟧ unvollständig?
pers-f7 Was ist noch bestellt?
pers-f7 Wer braucht neue Schuhe?
pers-f7 Welche PSA wurde bestellt?
pers-f7 Welche Lieferung kommt heute?
pers-f7 Welche Lieferung ist nicht da?
pers-f7 Wer braucht noch Arbeitskleidung?
ln-f5 Was fehlt noch beim LN ⟦B1⟧?
ln-f5 Was hält den LN-Entwurf auf?
ln-f5 Was fehlt dem Entwurf von ⟦B1⟧?
ln-f5 Warum kann der LN ⟦B1⟧ nicht raus?
ln-f5 Welcher Kunde wartet noch auf den LN?
ln-f5 Welche LN kann ich an den Kunden schicken?
lohn-f5 Wie hoch ist der Nachtzuschlag?
lohn-f5 Wie werden Nachtzuschläge berechnet?
lohn-f5 Was gibt es für Sonntagsarbeit extra?
lohn-f5 Wie setzt sich der Nachtzuschlag bei ⟦P1⟧ zusammen?
fg-f4 Wie viel Fahrstrecke sparen wir?
fg-f4 Wie viel spart eine Fahrgemeinschaft?
fg-f4 Wie viele Kilometer sparen wir durch Fahrgemeinschaften?
pro-f1 Haben wir genug Leute für einen neuen Auftrag?
qm-f5 Sind wir bereit für das Audit?
qm-f5 Was findet der Prüfer auf ⟦B1⟧?
qm-f5 Was würde bei einem Audit auffallen?
qm-f5 Was würde der Auditor auf ⟦B1⟧ bemängeln?
qm-f5 Was würde ein Prüfer morgen in ⟦B1⟧ finden?
qm-f5 Was würde bei einer Kontrolle auf ⟦B1⟧ auffallen?
wissen:unterkunft_betten Wo ist meine Unterkunft?
wissen:unterkunft_betten In welchem Hotel bin ich?
wissen:unterkunft_betten In welcher Unterkunft bin ich?
unt-f6 Was wissen wir über frühere Unterkünfte?
ln-f6 Wer lehnt unsere LN dauernd ab?
ln-f6 Welcher Kunde macht am meisten Ärger mit den LN?
lohn-f3 Stimmt der Lohn von ⟦P1⟧?
lohn-f3 Hat ⟦P1⟧ zu wenig Lohn bekommen?
lohn-f3 Warum hängt die Abrechnung von ⟦P1⟧?
lohn-f3 Was fehlt noch bei ⟦P1⟧ für den Lohn?
lohn-f3 Was blockiert die Abrechnung von ⟦P1⟧?
lohn-f3 Was blockiert die Abrechnung einer Person?
mat-f5 Was wurde nicht geliefert?
mat-f5 Welches Material kam nicht an?
mat-f5 Wer hat sein Geld noch nicht bekommen?
wi-f4 Welche Kosten gehören zu keiner Baustelle?
wi-f4 Welche Rechnungen hängen an keiner Baustelle?
wi-f4 Welche Ausgaben sind keinem Auftrag zugeordnet?
wi-f4 Welche Kosten sind im Oktober nicht zugeordnet?
lohn-f14 Wer hat Überstunden?
lohn-f14 Hat ⟦P1⟧ Überstunden?
lohn-f14 Welche Abzüge gibt es?
lohn-f14 Wie viel verdient ⟦P1⟧?
lohn-f14 Welche Abzüge hat ⟦P1⟧?
lohn-f8 Wer hat zu viele Minusstunden?
lohn-f8 Wie viele Überstunden haben wir?
lohn-f8 Was steht auf dem Stundenkonto von ⟦P1⟧?
fuel-f3 Wer schuldet uns noch Spritgeld?
fuel-f3 Wer muss noch Geld für Sprit zurückzahlen?
wi-f1 Hat sich ⟦B1⟧ gelohnt?
wi-f1 Was bleibt bei ⟦B1⟧ übrig?
wi-f1 Wie ist die Marge von ⟦B1⟧?
wi-f1 Wie viel verdienen wir mit ⟦B1⟧?
wi-f1 Wie ist die Marge eines Auftrags?
wi-f1 Welcher Auftrag bringt am meisten?
koo-f5 Wer hat zu viel auf dem Tisch?
koo-f5 Wer hat am wenigsten Aufgaben?
koo-f5 Bei wem stapeln sich die Aufgaben?
was_fehlt Was fehlt?
was_fehlt Welche Unterschrift fehlt noch von mir?
wi-f6 Wie viele Stunden von ⟦B1⟧?
wi-f6 Wie viele Stunden gingen an die ⟦K1⟧?
wi-f6 Wie viele Stunden stecken in der ⟦K1⟧?
plan-f22 Wer ist nächste Woche nicht da?
plan-f22 Wer ist heute zu spät gekommen?
plan-f22 Wer hat sich noch nicht gemeldet?
plan-f22 Wer hat sich morgen vor Ort gemeldet?
dok-f6 Welche Scans sind noch nicht zugeordnet?
plan-f29 Haben wir morgen genug Leute?
plan-f29 Haben wir am Montag genug Sakras?
plan-f29 Können wir im Februar noch was annehmen?
plan-f29 Haben wir im Januar noch Luft für einen Auftrag?
qm-f3 Was wurde auf ⟦B1⟧ bemängelt?
qm-f3 Welche Abweichungen gibt es auf ⟦B1⟧?
qm-f3 Welche Baustelle hat die meisten Abweichungen?
ma-f29 Was soll ich mitnehmen?
ma-f29 Was muss ich alles anziehen?
ma-f29 Was brauche ich für die Schicht?
ma-f29 Welche PSA muss ich morgen tragen?
ma-f29 Welche PSA brauche ich am Samstag?
ma-f29 Welche Schutzkleidung brauche ich morgen?
ma-f21 Was muss ich zurückgeben?
pers-f22 Bei wem fehlt die Krankmeldung?
pers-f22 Wer hat seine Krankmeldung nicht abgegeben?
pers-f22 Wer hat auf die Schicht noch nicht reagiert?
ln-f7 Welche LN muss ich heute prüfen?
ln-f7 Wie viele LN sind diese Woche gekommen?
ln-f7 Wie viele LN haben wir letzte Woche geprüft?
ln-f7 Welche Leistungsnachweise muss ich noch prüfen?
ln-f7 Welche Leistungsnachweise sind heute eingegangen?
fz-f8 Wo ist der Caddy?
fz-f8 Wie viele Autos haben wir?
fz-f8 Welches Auto ist in der Werkstatt?
fz-f8 Welche Autos stehen in der Werkstatt?
wi-f16 Welche Kosten fehlen?
wi-f16 Wo fehlen noch Beträge?
wi-f16 Wo fehlt noch der Preis?
wi-f16 Sind alle Kosten eingetragen?
wi-f16 Welche Artikel haben keinen Preis?
wi-f16 In welchen Bereichen fehlen Kosten?
qm-f8 Wer hat sich beschwert?
qm-f8 Gibt es Beschwerden vom Kunden?
qm-f8 Welche Reklamation ist noch offen?
lohn-f18 Welche Stunden sind reklamiert?
qm-f9 Wann kommt der Prüfer?
qm-f10 Wie viele Arbeitsunfälle gab es?
qm-f10 Wie viele Unfälle hatten wir dieses Jahr?
lohn-f13 Wessen Lohn ist gestiegen?
lohn-f13 Warum hat ⟦P1⟧ mehr bekommen?
lohn-f13 Warum ist das Netto von ⟦P1⟧ kleiner?
lohn-f13 Wer verdient mehr als im letzten Monat?
lohn-f13 Sind die Lohnkosten höher als im Oktober?
lohn-f13 Warum hat sich der Lohn von ⟦P1⟧ geändert?
lohn-f16 Bei wem fehlt die Freigabe?
lohn-f16 Welche Löhne sind noch offen?
lohn-f16 Sind die Löhne schon bezahlt?
lohn-f16 Wer ist noch nicht freigegeben?
lohn-f16 Wer ist im November freigegeben?
lohn-f17 Wer hat keinen Stundensatz?
lohn-f17 Was kostet ⟦P1⟧ pro Stunde?
lohn-f17 Welchen Stundenlohn hat ⟦P1⟧?
lohn-f17 Warum bekommt ⟦P1⟧ null Euro?
lohn-f17 Welche Schichten zählen mit 0 €?
lohn-f17 Wie viel kostet eine Stunde von ⟦P1⟧?
lohn-f10 Wer hat keine DATEV-Nummer?
lohn-f10 Ist der Export DATEV aktuell?
lohn-f10 Wann war der letzte DATEV-Export?
lohn-f10 Wann wurde die DATEV-Datei zuletzt erstellt?
lohn-f11 Hat ⟦P1⟧ einen Stundennachweis?
lohn-f12 Welche Klärungen sind offen?
pers-f18 Wer hat keinen Vertrag?
pers-f18 Welche Verträge gibt es?
pers-f18 Welcher Vertrag läuft aus?
pers-f18 Welche Verträge laufen aus?
pers-f18 Wann endet der Vertrag mit ⟦P1⟧?
pers-f18 Bis wann läuft der Vertrag von ⟦P1⟧?
lohn-f21 Welche Zuschläge hat ⟦P1⟧?
lohn-f21 Wer bekommt diesen Monat Zuschläge?
lohn-f21 Wie viel Nachtzuschlag bekommt ⟦P1⟧?
lohn-f21 Was kosten die Zuschläge im Dezember?
lohn-f21 Wie viele Nachtstunden hatte ⟦P1⟧ im November?
lohn-f21 Wer hat im November Sonntagszuschlag bekommen?
lohn-f22 Wer arbeitet am Sonntag?
lohn-f22 Wer hat an Feiertagen gearbeitet?
lohn-f22 Wer hat im November Sonntagsarbeit gemacht?
lohn-f20 Welche Abrechnung fehlt?
lohn-f20 Wer hat noch keine Abrechnung?
lohn-f20 Hat ⟦P1⟧ die Abrechnung bekommen?
lohn-f20 Welche Abrechnungen fehlen noch für November?
lohn-f20 Hat ⟦P1⟧ seine Lohnabrechnung schon bekommen?
lohn-f19 Welche Spesen gibt es?
lohn-f19 Wie viel VMA bekommt ⟦P1⟧?
lohn-f19 Wie viel Spesen hat ⟦P1⟧ bekommen?
lohn-f19 Wie hoch sind die Spesen im November?
pers-f20 Wer hat unbezahlten Urlaub?
ma-f26 Ist mein Antrag genehmigt?
ma-f26 Ist meine Anfrage angekommen?
ma-f27 Wo ist mein Tankbeleg?
ma-f28 Wann ist die Unterweisung?
ma-f28 Welche Schulungen stehen an?
ma-f23 Welche PSA habe ich bekommen?
ma-f23 Habe ich meine Schutzkleidung bekommen?
ma-f23 Welche Schuhgröße habe ich eingetragen?
ma-f22 Wen kann ich anrufen?
ma-f22 Wie ist die Nummer der Einsatzleitung?
ma-f22 Wen rufe ich an, wenn ich mich verspäte?
ln-f9 Welcher LN ist unterschrieben?
ln-f9 Wie lange warten wir schon auf den Kunden?
ln-f9 Was hat der Kunde noch nicht unterschrieben?
ln-f9 Sind alle LN aus KW 51 vom Kunden unterschrieben?
dok-f7 Was wurde am Dienstag hochgeladen?
mat-f6 Was brauchte der letzte vergleichbare Auftrag für ⟦B1⟧?
dok-f8 Was habe ich gestern geändert?
dok-f8 Was habe ich diese Woche alles gemacht?
wi-f17 Was hat das Mietmaterial gekostet?
wi-f17 Was kostet das gemietete Material?
wi-f17 Was kostet das Mietmaterial im November?
wi-f17 Wie hoch sind die Kosten für das Mietmaterial?
sm-f9 Was heißt SiPla?
sm-f9 Was bedeutet Sakra?
sm-f9 Was bedeutet Betra?
sm-f9 Was bedeutet Ausfallschicht?
nb-f1 Wer ist am längsten nicht eingeplant?
nb-f2 Wann ist Schichtende heute?
nb-f2 Wie lange geht die Schicht in ⟦B1⟧?
nb-f2 Wann fängt die Schicht in ⟦B1⟧ morgen an?
nb-f4 Welcher Mitarbeiter hat noch nie in ⟦B1⟧ gearbeitet?
nb-f3 Wie viele Nächte war ⟦P1⟧ im Hotel?
nb-f8 Wie viele Tankanfragen gab es diese Woche?
nb-f9 Welche Belege sind doppelt?
nb-f10 Welche Baustelle hat die meisten offenen LN?
ln-f11 Ist KW 50 komplett?
ln-f11 Wie viele LN im Dezember?
nb-f13 Welche Rolle darf den Plan schreiben?
nb-f16 Welche Lehren haben wir gezogen?
nb-f17 Welche Projekte sind fertig?
ma-f30 Hat sich mein Plan geändert?
pro-f15 Gibt es für ⟦B1⟧ einen Vertrag?
pro-f15 Welche Aufträge haben wir von ⟦K1⟧?
pro-f15 Welche Projekt-Nr. hat Halle Probe?
pro-f15 Welche Verträge laufen im Januar aus?
pro-f15 Wann läuft der Vertrag mit Probe GmbH aus?
wi-f8 Wie viel Geld kommt diesen Monat rein?
wi-f8 Wie viel Umsatz haben wir diesen Monat?
wi-f8 Wie hoch war der Umsatz von Jan bis März?
wi-f9 Was kostet uns der Dezember?
wi-f9 Was sind die größten Kosten?
wi-f9 Was haben wir im November ausgegeben?
wi-f9 Wie hoch sind die Kosten im November?
wi-f9 Was haben wir letzten Monat ausgegeben?
wi-f9 Wie viel haben wir letzte Woche ausgegeben?
pers-f21 Wer hat gekündigt?
wissen:kf_projekte Welche Aufträge hat ⟦K1⟧?
wissen:kf_projekte Welchen Auftrag meinst du?
fg-f6 Wer hat die Fahrt noch nicht bestätigt?
fz-f12 Welche Autos sind nicht versichert?
fz-f13 Was hat die Reparatur gekostet?
fz-f14 Hat jemand ein Bußgeld bekommen?
fz-f11 Wer hat den Bus abgeholt?
fz-f15 Wie viele Plätze hat der Caddy?
fz-f15 Welches Auto schluckt am meisten?
wi-f14 Hat Probebau schon bezahlt?
wi-f14 Wie hoch war die letzte Rechnung?
wi-f14 Ist ⟦B1⟧ letzte Woche schon abgerechnet?
wi-f14 Wie viel Geld ist diese Woche reingekommen?
pro-f14 Welches Projekt läuft bald über das Leistungsverzeichnis?
pro-f16 Wie viel sind die offenen Nachträge wert?
pro-f16 Hat der Kunde den Nachtrag schon genehmigt?
wissen:kf_rechnungen Welche Rechnungen von diesem Monat sind noch offen?
fuel-f8 Wie teuer war der Liter?
fuel-f8 Wie hoch ist der Spritpreis?
fuel-f8 Wie viel kostet der Liter im Schnitt?
fuel-f8 Wie viel Liter haben wir im Dezember getankt?
fuel-f6 Wer tankt zu oft?
fuel-f6 Was hat ⟦P1⟧ getankt?
fuel-f6 Wer hat zuerst getankt?
fuel-f6 Wie viel hat ⟦P1⟧ vertankt?
ln-f10 Hat ⟦P1⟧ ihren LN abgegeben?
ln-f10 Wer schuldet mir noch einen LN?
ln-f10 Wer liefert die LN immer zu spät?
ln-f12 Kann ich die Rechnung schreiben?
ln-f13 Welcher LN hat keine A-Nummer?
ln-f8 Was wurde schon verschickt?
ln-f8 Wann wurde der letzte LN verschickt?
ln-f8 Welche Leistungsnachweise haben wir verschickt?
pers-f19 Wie hoch ist der Krankenstand?
pers-f19 Wie hoch ist die Krankenquote?
pers-f19 Wie viele Krankheitstage hatten wir im Dezember?
wissen:antraege_sonstige Kann ich meine Schicht tauschen?
plan-f21 Hat jemand für morgen zwei Schichten?
plan-f23 Wie viele Sipos habe ich morgen?
plan-f23 Welcher Sipo ist am Montag frei?
sys-f6 Wer hat kein Konto?
sys-f6 Wie viele Konten gibt es?
sys-f6 Wie viele Nutzer haben wir?
sys-f6 Wer war noch nie angemeldet?
sys-f6 Welche Benutzer haben kein Konto?
sys-f7 Wer darf das sehen?
mat-f8 Welches Gerät ist kaputt?
mat-f8 Wer hat Material verloren?
mat-f8 Welches Gerät muss geprüft werden?
mat-f8 Welche Geräte müssen geprüft werden?
mat-f13 Was kommt heute zurück?
wissen:material_ausgabe Was muss ich zurückgeben?
wissen:material_ausgabe Was wurde gestern ausgegeben?
wissen:material_ausgabe Wer hat die Rückgabe gebucht?
mat-f14 Welches Material ist seit Wochen draußen?
mat-f16 Was brauchen wir für Aufträge ohne Plan?
mat-f16 Welche Projekte sind noch nicht im Wochenplan?
pro-f11 Welches Projekt ist neu?
pro-f8 Welche Angebote haben wir verloren?
pro-f12 Wer ist auf dem Projekt eingeplant?
pro-f6 Welche Projekte starten bald?
pro-f6 Wann beginnt der nächste Auftrag?
pro-f6 Was muss diese Woche fertig werden?
pro-f6 Was muss diesen Monat fertig werden?
qm-f12 Wer ist für die Maßnahme verantwortlich?
qm-f13 Was hat der Prüfer bemängelt?
wi-f12 Welcher Monat war der beste?
wi-f12 Wie entwickelt sich der Kraftstoff?
wi-f13 Welcher Kunde zahlt am besten?
wi-f3 Wo sparen wir am meisten?
wi-f3 Was war im Oktober anders?
wi-f3 Ist der Dezember besser als der November?
plan-f26 Wie viel Prozent der Schichten sind besetzt?
plan-f25 Welche Baustelle ist am größten?
plan-f25 Welche Baustelle braucht die meisten Leute?
plan-f25 Welche Baustelle hat diese Woche die wenigsten Leute?
pers-f10 Wer kommt neu ins Team?
pers-f10 Wer fängt im Januar an?
pers-f10 Wie viele Neue haben wir dieses Jahr?
unt-f15 Welche Wohnung kann ich kündigen?
unt-f13 Wer ist der Vermieter?
unt-f17 Was zahlen wir pro Nacht?
unt-f14 Wo ist der Schlüssel?
unt-f14 Wer hat den Schlüssel?
pers-f17 Welche PSA ist ausgegeben?
pers-f17 Welche PSA hat ⟦P1⟧ bekommen?
pers-f17 Wer hat keine Warnweste bekommen?
pers-f17 Hat ⟦P1⟧ schon Schutzausrüstung bekommen?
pers-f23 Wer hat kein Foto?
pers-f23 Hat ⟦P1⟧ ein Profilfoto?
mat-f9 Wie viele Warnbaken haben wir?
mat-f9 Wie viel haben wir von einem Artikel?
fz-f9 Wie viele Kilometer hat der Vito?
fz-f9 Wie viele Kilometer hat mein Auto?
fz-f9 Wie viele km hat der Sprinter drauf?
fz-f9 Wie ist der Kilometerstand vom Sprinter?
fz-f9 Welches Fahrzeug hat die wenigsten Kilometer?
fz-f10 Wann muss der Sprinter in die Werkstatt?
qm-f11 Welche Maßnahmen haben nichts gebracht?
ma-f18 Wie viele Kilometer hat mein Auto?
sm-f1 Welche Dossiers sind offen?
sm-f2 Welche Wörter kennst du?
sm-f3 Welche Daueraufträge laufen?
ma-f91 Welche Daueraufträge laufen?
sm-f4 Was hast du dir gemerkt?
sm-f4 Was habe ich zuletzt gefragt?
ma-f92 Was hast du dir gemerkt?
ma-f92 Was habe ich zuletzt gefragt?
sm-f5 Wer ist gerade dran?
sm-f5 Welche Anfragen sind bei mir?
sm-f5 Was hat die Verwaltung geantwortet?
sm-f5 Hat der Fuhrpark schon geantwortet?
sm-f6 Ist die KI an?
ma-f93 Ist die KI an?
sm-f8 Was ist heute erledigt worden?
sm-f8 Welche Aufträge warten auf mein Ja?
sm-f10 Was ist mit ⟦P1⟧ verbunden?
sm-f7 Warum ist diese Zahl so hoch?
sm-f7 Wie kommt der Betrag zustande?
sm-f11 Was läuft bald ab?
sm-f12 Was blockiert ⟦B1⟧?
sm-f12 Was ist offen zu ⟦B1⟧?
sm-f13 Was ist nicht zugeordnet?
sm-f14 Was lief beim letzten Mal schief?
sm-f15 Was fehlt bei den 26 Fällen?
sm-f15 Welche Fälle sind nicht beurteilbar?
wissen:kf_projektierung Welchen Betrag meinst du?
sm-f16 Wie war die letzte Audit-Probe?
plan-f31 Bei welchem Kunden läuft es schlecht?
plan-f31 Welche Baustelle macht die meisten Probleme?
plan-f31 Welcher Kunde macht uns gerade die meisten Probleme?
unt-f4 Was kostet ⟦B1⟧ mit Unterkunft gegen Fahrt?
zw-f1 Was wartet auf mein Ja?
zw-f2 Was hat der Zwilling heute getan?
zw-f3 Was tut der Zwilling gerade von allein?
zw-f4 Welche Abläufe hängen?
zw-f5 Bei wem liegt der nächste Schritt?
zw-f6 Was soll ich bei „Schicht“ tun?
sys-f9 Welche Stufe hat der Zwilling?
dok-f2 Wo liegt ein bestimmtes Dokument?
dok-f3 Was wurde gestern geändert, und von wem?
dok-f4 Was beweist ein Dokument?
dok-f5 Welche Dokumentation hat eine Abteilung?
dok-f6 Welche Dateien sind nicht zugeordnet?
dok-f7 Was wurde heute hochgeladen?
dok-f8 Was habe ich heute gemacht?
dok-f20 Wer hat heute etwas geändert?
fg-f1 Wer fährt morgen von wo?
fg-f2 Wer hat keinen Platz im Auto?
fg-f3 Welche Fahrt ist nach einer Planänderung zu prüfen?
fg-f4 Wie viele Kilometer spart die Woche?
fg-f5 In welchem Auto ist noch ein Platz frei?
fg-f6 Welche Fahrt ist noch nicht bestätigt?
fg-f7 Welche Fahrt fällt aus?
fg-f8 Wer fährt am meisten?
fg-f9 Passen alle in ein Auto?
fg-f20 Bei welcher Fahrt fehlt der Treffpunkt?
fg-f21 Sind in einem Auto zu viele?
fg-f23 Wie viele Autos fahren nach ⟦B1⟧ morgen?
frei-f1 Für welchen Kunden arbeiten wir morgen?
frei-f1 Was hat ⟦P1⟧ diese Woche gemacht?
frei-f2 Welche Schichten haben keine Uhrzeit?
frei-f3 Wer muss den LN von ⟦B1⟧ schicken?
frei-f4 Welche Maßnahme wartet auf Prüfung?
frei-f5 Welcher Auftrag endet diesen Monat?
frei-f5 Was kostet Projekt Übung Eins?
frei-f6 Gibt es Probleme bei den Fahrten?
frei-f7 Welche Mitarbeiter haben keine Telefonnummer?
frei-f8 Wie viele Leute brauchen wir für ⟦B1⟧?
fuel-f1 Welche Tankanfragen sind offen?
fuel-f2 Welche Tankbelege fehlen?
fuel-f3 Wer schuldet noch einen Beleg oder einen Betrag?
fuel-f4 Wie viel hat der Kraftstoff einer Baustelle gekostet?
fuel-f5 Was ist beim Kraftstoff auffällig?
fuel-f6 Wer hat am meisten getankt?
fuel-f7 Welche Tankbelege muss ich prüfen?
fuel-f8 Wie viele Liter haben wir getankt?
fuel-f9 Welche Tankanfragen wurden abgelehnt?
fuel-f10 Wie viele Tankbelege sind eingegangen?
fuel-f20 Was haben wir diesen Monat getankt?
fz-f1 Welche Fahrzeuge sind an einem Tag frei?
fz-f2 Welche Übergabe-Protokolle fehlen?
fz-f3 Welcher TÜV läuft demnächst ab?
fz-f4 Wessen Führerschein läuft demnächst ab?
fz-f5 Was kostet ein Fahrzeug im Monat?
fz-f6 Wer fährt in dieser Woche welches Fahrzeug?
fz-f7 Welche Ereignisse sind offen?
fz-f8 Welche Fahrzeuge sind in der Werkstatt?
fz-f9 Welches Fahrzeug hat die meisten Kilometer?
fz-f10 Welcher Termin steht in der Werkstatt an?
fz-f11 Wann wurde ein Fahrzeug übergeben?
fz-f12 Welche Fahrzeuge sind nicht versichert?
fz-f13 Was haben die Reparaturen gekostet?
fz-f14 Welche Bußgelder gibt es?
fz-f15 Wie viele Sitze hat ein Fahrzeug?
fz-f15 Wie viel verbraucht Bus 5 auf 100 Kilometer?
fz-f20 Wann kommt Bus 5 aus der Werkstatt?
fz-f20 Ist an Bus 5 ein Schaden gemeldet?
fz-f20 Was hat Bus 5 gekostet?
fz-f20 Welche Versicherung hat Bus 5?
fz-f20 Wer hat Bus 5?
fz-f21 Wer hat dieses Jahr einen Schaden gemacht?
fz-f22 Welches Fahrzeug steht ungenutzt herum?
fz-f23 Wer hatte gestern Bus 5?
fz-f24 Wessen Führerschein wurde noch nicht kontrolliert?
fz-f25 Welches Auto hat keinen Fahrer?
kom-f1 Was ist seit gestern im Chat einer Baustelle passiert?
kom-f2 Welche Frage ist seit Stunden unbeantwortet?
kom-f3 Wer hat eine Planänderung noch nicht gelesen?
kom-f20 Wer hat die Nachricht noch nicht gelesen?
koo-f1 Was ist heute meins?
koo-f2 Was wartet auf eine andere Abteilung?
koo-f3 Was ist überfällig?
koo-f4 Welche Entscheidung wartet auf die Geschäftsführung?
koo-f5 Wer hat zu viele Aufgaben?
koo-f6 Wie stehen die Wochenziele?
koo-f20 Welche Aufgaben von ⟦P1⟧ sind offen?
koo-f21 Was ist heute passiert?
ln-f1 Welche Leistungsnachweise fehlen für eine Woche?
ln-f2 Welche Leistungsnachweise sind abgelehnt, und warum?
ln-f3 Welche Scans sind keiner Baustelle zugeordnet?
ln-f5 Was fehlt einem Entwurf, damit er hinausgeht?
ln-f6 Welche Kunden lehnen am häufigsten ab?
ln-f7 Welche Leistungsnachweise muss ich prüfen?
ln-f8 Welche Leistungsnachweise sind schon verschickt?
ln-f9 Wo fehlt noch die Unterschrift des Kunden?
ln-f10 Wer schuldet mir noch einen Leistungsnachweis?
ln-f11 Wie viele Leistungsnachweise gibt es in einem Monat?
ln-f12 Welche Leistungsnachweise sind bereit für die Rechnung?
ln-f13 Wo fehlt die A-Nummer?
lohn-f1 Prüfe einen Monat und sag mir, was auffällt.
lohn-f2 Was blockiert den Abschluss des Monats?
lohn-f4 Welche Ist-Zeiten fehlen noch?
lohn-f5 Erklär mir die Zuschläge einer Person.
lohn-f6 Wer hat Ist unter Plan ohne genannten Grund?
lohn-f7 Welche Belege fehlen für die Abrechnung?
lohn-f8 Wie viele Überstunden hat ein Team?
lohn-f9 Was unterscheidet die Büro-Abrechnung von der Baustelle?
lohn-f10 Ist die DATEV-Datei aktuell?
lohn-f11 Für wen fehlt der Stundennachweis?
lohn-f12 Welche Lohn-Klärungen sind offen?
lohn-f13 Warum hat sich der Lohn einer Person geändert?
lohn-f14 Wie hoch ist die Abrechnung einer Person?
lohn-f15 Welcher Vorschuss ist offen?
lohn-f16 Wessen Lohn ist noch nicht freigegeben?
lohn-f17 Wem fehlt der Stundensatz?
lohn-f18 Welche Stunden-Reklamationen sind offen?
lohn-f19 Wie hoch sind die Spesen im Monat?
lohn-f20 Wer hat seine Abrechnung schon bekommen?
lohn-f21 Wer bekommt Zuschläge?
lohn-f22 Wer hat sonntags gearbeitet?
lohn-f30 Was zahlen wir im Monat insgesamt an Lohn?
lohn-f31 Welchen Stundensatz hat ⟦P1⟧?
ma-f1 Was ist heute meine Schicht?
ma-f2 Wo ist der Treffpunkt?
ma-f3 Was fehlt mir noch für morgen?
ma-f4 Was muss ich unterschreiben?
ma-f5 Wie viele Stunden habe ich in diesem Monat?
ma-f6 Wie viel Urlaub habe ich noch?
ma-f7 Wo wohne ich auf dieser Baustelle?
ma-f8 Wer fährt mit mir?
ma-f9 Was bedeutet ein Fachbegriff aus meiner Unterweisung?
ma-f10 Wie mache ich etwas in der App?
ma-f11 Was muss ich noch bestätigen?
ma-f12 Welche Belege fehlen von mir?
ma-f13 Ist meine Lohnabrechnung da?
ma-f14 Läuft ein Nachweis von mir ab?
ma-f15 Ich möchte mich krank melden
ma-f16 Was ist mit meinem Vorschuss?
ma-f17 Mit wem arbeite ich?
ma-f18 Welches Auto habe ich?
ma-f19 Wann habe ich wieder frei?
ma-f20 Wo ist meine Baustelle, und wer ist dort mein Ansprechpartner?
ma-f21 Welches Material habe ich noch?
ma-f22 Welche Nummer kann ich anrufen?
ma-f23 Welche Schutzausrüstung habe ich bekommen?
ma-f24 Was ist für mich noch offen?
ma-f25 Wo sind meine Leistungsnachweise?
ma-f26 Wurde mein Antrag genehmigt?
ma-f27 Ist mein Tankgeld genehmigt?
ma-f28 Wann ist meine nächste Schulung?
ma-f29 Welche PSA brauche ich?
ma-f30 Wurde meine Schicht abgesagt?
ma-f42 Wie viele Tage war ich krank?
ma-f90 Bis wann muss ich den Krankenschein abgeben?
ma-f90 Wie viele Plusstunden habe ich?
ma-f90 Wie viel Zuschlag bekomme ich in der Nacht?
ma-f90 Wird die Pause abgezogen?
ma-f90 Gibt es eine neue Nachricht vom Büro?
ma-f90 Wann kommt meine Jacke?
mat-f1 Was geht heute hinaus?
mat-f2 Was ist überfällig zurück?
mat-f3 Was fehlt einer Schicht an Material?
mat-f4 Wer hat ein bestimmtes Gerät?
mat-f5 Was wurde als nicht erhalten gemeldet?
mat-f6 Was brauchte der letzte vergleichbare Auftrag?
mat-f7 Welche Artikel liegen unter dem Mindestbestand?
mat-f8 Welches Material ist defekt oder verloren?
mat-f10 Wie viele Artikel haben wir im Lager?
mat-f11 Was ist gerade ausgegeben?
mat-f12 Wo ist ein bestimmter Artikel?
mat-f13 Welches Material kommt heute zurück?
mat-f14 Welches Material ist am längsten draußen?
mat-f15 Welche Baustelle hat am meisten Material?
mat-f16 Welches Material brauchen Aufträge, die noch nicht im Plan stehen?
mat-f20 Welche Geräte sind gemietet?
mat-f21 Wo liegt das Material im Lager?
mat-f22 Was ist unser Lager wert?
mat-f23 Was wurde im Lager zuletzt gebucht?
mat-f24 Welches Material liegt in ⟦B1⟧?
mat-f25 Welche Bestellungen sind offen?
nb-f2 Wann fangen wir morgen an?
nb-f3 Wie viele Nächte war Sverre im November auswärts?
nb-f6 Was habe ich heute genehmigt?
nb-f7 Welche Tankungen sind ohne Schicht?
nb-f9 Gibt es Belege, die doppelt eingereicht wurden?
nb-f14 Welche Daten fehlen?
pers-f1 Welche Nachweise laufen demnächst ab?
pers-f2 Wer ist nicht planbar, und warum?
pers-f3 Was fehlt einer Person, um planbar zu sein?
pers-f4 Welche Unterweisungen fehlen für eine Baustelle?
pers-f5 Wer hat noch Resturlaub?
pers-f6 Welche Anträge sind offen?
pers-f7 Was kostet uns die Schutzausrüstung in diesem Jahr?
pers-f8 Welche Schulung endet wann?
pers-f9 Wie viele Mitarbeiter haben wir?
pers-f10 Wer ist neu bei uns?
pers-f11 Welche Telefonnummer hat eine Person?
pers-f12 Wer hat Erste Hilfe?
pers-f13 Wer ist im Büro wofür zuständig?
pers-f14 Wie viele Personen haben eine Funktion?
pers-f15 Seit wann ist eine Person bei uns?
pers-f16 Wer hat bald Geburtstag?
pers-f17 Welche Schutzausrüstung ist ausgegeben?
pers-f18 Bei wem fehlt der Vertrag?
pers-f19 Wie viele Krankheitstage gab es?
pers-f20 Wer hat unbezahlt frei?
pers-f21 Wer ist ausgetreten?
pers-f22 Bei wem fehlt die Bescheinigung vom Arzt?
pers-f23 Wer hat kein Profilfoto?
pers-f30 Welche Adresse hat ⟦P1⟧?
pers-f30 Welche Telefonnummer hat ⟦P1⟧?
pers-f30 Welcher Notfallkontakt ist bei ⟦P1⟧ eingetragen?
pers-f30 Welche E-Mail-Adresse hat ⟦P1⟧?
pers-f30 Wer hat diesen Monat Geburtstag?
pers-f31 Welche Nachweise von ⟦P1⟧ laufen bald ab?
pers-f32 Wie viele Tage war ⟦P1⟧ krank?
pers-f34 Wie viele Urlaubstage hat ⟦P1⟧ genommen?
pers-f35 Was fehlt in der Akte von ⟦P1⟧?
pers-f37 Wer hat seine Unterweisung noch nicht gemacht?
pers-f38 Welche Schutzhelme sind noch im Bestand?
plan-f1 Wer arbeitet an einem bestimmten Tag?
plan-f2 Wer ist an einem bestimmten Tag frei?
plan-f3 Wer kann eine Funktion auf einer Baustelle übernehmen?
plan-f4 Wer hat seine Schicht noch nicht bestätigt?
plan-f5 Wer hat in dieser Woche zu wenig Ruhezeit?
plan-f6 Welche Posten sind in einer Kalenderwoche offen?
plan-f7 Welche Schichten sind unvollständig?
plan-f8 Wer ist in der nächsten Woche abwesend?
plan-f9 Wie viele Nächte hat eine Person in diesem Monat?
plan-f10 Was hat sich seit gestern im Plan geändert?
plan-f11 Wie viele Baustellen haben wir diese Woche?
plan-f13 Wie viele Schichten gibt es in einem Zeitraum?
plan-f14 Welche Adresse hat eine Baustelle?
plan-f15 Wer ist der Ansprechpartner auf der Baustelle?
plan-f16 Mit wem arbeitet eine Person?
plan-f17 Ist eine Person an einem Tag frei?
plan-f18 Wer hat die meisten Stunden im Plan?
plan-f19 Welcher Kunde und welche A-Nummer gehören zu einer Baustelle?
plan-f20 Welche Schicht hat keinen Sakra?
plan-f21 Wer hat zwei Schichten am selben Tag?
plan-f22 Wer hat sich heute vor Ort gemeldet?
plan-f23 Welcher Sakra ist frei?
plan-f24 Ist der Plan schon verschickt?
plan-f25 Welche Baustelle hat die meisten Leute?
plan-f26 Wie viel Prozent der Posten sind besetzt?
plan-f27 Wie viele Ausfälle hatten wir?
plan-f28 Ist diese Woche alles bereit?
plan-f29 Haben wir nächste Woche genug Leute?
plan-f30 Wer arbeitet diese Woche zu viel?
plan-f31 Welcher Kunde macht die meisten Probleme?
plan-f32 Wer kann morgen einspringen?
plan-f40 Wie viele Stunden hat ⟦P1⟧ diesen Monat gearbeitet?
plan-f43 Reicht die Ruhezeit von ⟦P1⟧?
plan-f44 Auf welchen Baustellen wird heute gearbeitet?
plan-f45 Wo ist der Treffpunkt in ⟦B1⟧?
plan-f46 Wer ist diese Woche zu spät gekommen?
pro-f1 Können wir einen Auftrag annehmen?
pro-f2 Was fehlt uns für diesen Auftrag?
pro-f3 Wie steht Soll gegen Ist auf einer Baustelle?
pro-f4 Welche Nachträge sind fällig?
pro-f5 Welche Ketten laufen auf einer Baustelle?
pro-f6 Welches Projekt endet als Nächstes?
pro-f7 Welcher Kunde hat die meisten Aufträge?
pro-f8 Welche Angebote sind offen?
pro-f9 Welche Projektanfragen sind neu?
pro-f10 Welche Baustellen gehören zu einem Projekt?
pro-f11 Wie laufen unsere Projekte?
pro-f12 Wer ist auf einem Projekt eingeplant?
pro-f13 Welche Betra steht im Plan?
pro-f14 Welches LV wird knapp?
pro-f15 Welche Aufträge haben wir von einem Kunden?
pro-f16 Welche Nachträge hat der Kunde genehmigt?
pro-f21 Welche Projekte liegen über den Soll-Stunden?
qm-f1 Welche Abweichungen sind offen?
qm-f2 Welche Maßnahmen sind überfällig?
qm-f3 Welche Abweichungen gibt es auf einer Baustelle?
qm-f4 Wessen Wirksamkeit ist noch zu prüfen?
qm-f5 Was würde ein Prüfer auf einer Baustelle finden?
qm-f6 Was wiederholt sich auf vergleichbaren Baustellen?
qm-f7 Wie steht die DB-Erklärung (R1 bis R17)?
qm-f8 Welche Reklamationen sind offen?
qm-f9 Wann ist das nächste Audit?
qm-f10 Gab es einen Arbeitsunfall?
qm-f11 Welche Maßnahme hat nicht gewirkt?
qm-f12 Wer ist für welche Maßnahme verantwortlich?
qm-f13 Was hat ein Audit ergeben?
qm-f14 Welche Abweichungen sind neu?
qm-f15 Welche Kontrollen fehlen?
qm-f16 Was fehlt, um eine Abweichung zu schließen?
qm-f20 Welche Baustelle hat die meisten Mängel?
sys-f1 Wie geht es dem System?
sys-f2 Was hat sich seit gestern geändert?
sys-f3 Welche Rechte hat eine Rolle?
sys-f4 Wer war heute angemeldet?
sys-f5 Welche Daten sind doppelt oder widersprüchlich?
sys-f6 Wie viele Konten haben wir?
sys-f7 Wer darf den Lohn sehen?
sys-f8 Wer hat die Rechte geändert?
sys-f9 Welche Stufe hat der Zwilling in der Planung?
sys-f20 Welches Konto hat ⟦P1⟧?
sys-f21 Gibt es doppelte Mitarbeiter?
unt-f1 Wer braucht in der nächsten Woche ein Bett?
unt-f2 Welche Häuser sind frei?
unt-f3 Wo wohnt eine Person gerade?
unt-f4 Was kostet eine Baustelle mit Unterkunft gegen Fahrt?
unt-f5 Welche Entscheidungen hat die Prüfung vorbereitet?
unt-f6 Was war beim letzten Aufenthalt zu beachten?
unt-f7 Welche Unterkunft endet bald?
unt-f8 Welcher Auszug steht diese Woche an?
unt-f9 Welche Miete ist noch offen?
unt-f10 Was kosten die Unterkünfte im Monat?
unt-f11 Welche Adresse hat eine Unterkunft?
unt-f12 Wer wohnt gerade in den Unterkünften?
unt-f13 Wer ist der Vermieter einer Unterkunft?
unt-f14 Welche Kaution haben wir bezahlt?
unt-f15 Welche Unterkunft kann ich kündigen?
unt-f16 Wie weit ist die Unterkunft von der Baustelle?
unt-f17 Was kostet eine Nacht in der Unterkunft?
unt-f21 Wie ist die Auslastung der Unterkünfte?
unt-f22 Hat jeder in ⟦B1⟧ ein Bett?
unt-f23 Wer wohnt mit ⟦P1⟧ zusammen?
unt-f24 Welche Pension ist günstiger?
wi-f2 Woher kommt eine schlechte Marge?
wi-f3 Vergleiche zwei Monate bei einer Kostenart.
wi-f4 Welche Kosten sind keiner Baustelle zugeordnet?
wi-f5 Welche Kosten sind auffällig?
wi-f6 Wie viele Stunden hat ein Kunde bekommen?
wi-f7 Was hat Wily in dieser Woche verhindert?
wi-f8 Wie hoch ist der Umsatz?
wi-f9 Wie hoch sind die Kosten im Monat?
wi-f10 Welche Rechnungen sind noch nicht bezahlt?
wi-f11 Welche Baustellen haben noch keine Rechnung?
wi-f12 Wie entwickeln sich die Kosten je Monat?
wi-f13 Welcher Kunde bringt am meisten Umsatz?
wi-f14 Welche Rechnung ist am längsten offen?
wi-f15 Was hat eine Baustelle im Monat gekostet?
wi-f16 Welche Kosten fehlen noch?
wi-f17 Was kostet das Mietmaterial?
wi-f19 Zeig mir die Rechnungen dahinter
wi-f20 Welche Baustellen sind im Minus?
wi-f21 Woraus besteht die Zahl?
wi-f30 Welche Rechnungen von ⟦K1⟧ sind noch offen?
wi-f31 Wie hoch ist der Umsatz in diesem Jahr?
wi-f32 Auf welchen Baustellen legen wir drauf?
wi-f33 Was sind die größten Kostenposten?
wi-f34 Wie hoch ist der Gewinn in diesem Monat?
`));
export const ORDRES_GESAGT = Object.freeze(zeilen(`
scanzu Lege einen Scan zu seiner Baustelle ab
fahrt Bestätige die Fahrt von ⟦P1⟧ nach ⟦B1⟧ morgen
fahrt Bestätige die Fahrt nach ⟦B1⟧ am 25.12.
massnahme Lege eine Maßnahme zu ⟦B1⟧ an: Kette anbringen
bericht Schreib den Wochenbericht: Alles ruhig
bericht Erstell den Wochenbericht für KW 52
ausgabe Bereite die Ausgabe vor: 2 Helm für ⟦P1⟧ in ⟦B1⟧
dokument Fordere das Dokument Personalausweis von ⟦P1⟧ an
ablehnen Lehn die Aufgabe Vertrag prüfen ab: keine Zeit
termin Lege einen Werkstatt-Termin für B-AB 123 an
protokoll Fordere ein fehlendes Protokoll an.
protokoll Fordere die fehlenden Protokolle an
abweichung Melde eine Abweichung: der Kunde war nicht da
abweichung Melde eine Abweichung in ⟦B1⟧: Die Absperrung fehlt
abweichung Lege eine Abweichung an
tank Bereite die Entscheidung über eine Tankanfrage vor
urlaub_vorbereiten Bereite die Genehmigung eines Urlaubs vor.
krank_eintragen Trag eine Krankmeldung für ⟦P1⟧ ein, ab morgen
krank_eintragen Melde bitte ⟦P1⟧ ab morgen krank
person_feld Setz den Geburtstag von ⟦P1⟧ auf 31.02.1990
person_feld Trag bei ⟦P1⟧ die Telefonnummer 0170 2222222 ein
vertragsart Ändere den Vertrag von ⟦P1⟧ auf Teilzeit 100
wochenstunden Setz die Wochenstunden von ⟦P1⟧ auf 35 ab 01.02.
urlaubskonto Setz den Urlaubsanspruch von ⟦P1⟧ auf 28 Tage
urlaub_entscheiden Lehne den Urlaub von ⟦P1⟧ ab: zu wenig Leute
urlaub_entscheiden Genehmige den Urlaub von ⟦P1⟧ wegen Nachtrag
urlaub_entscheiden Genehmige alle Urlaubsanträge vom Januar
urlaub_entscheiden Bestätige den Urlaub von ⟦P1⟧ im Januar
urlaub_stornieren Storniere den Urlaub von ⟦P1⟧: kommt doch
urlaub_stornieren Nimm die Freigabe vom Urlaub zurück
urlaub_oeffnen Öffne den Urlaub von ⟦P1⟧ im Dezember wieder: falscher Zeitraum
urlaub_eintragen Trag für ⟦P1⟧ Urlaub ein vom 01.03. bis 03.03.
urlaub_eintragen Gib den Urlaub von ⟦P1⟧ frei.
unterschrift Fordere die Unterschrift des Kunden an.
ist Fordere die fehlenden Ist-Zeiten der KW 20 an
beleg Fordere die fehlenden Tankbelege an.
ln Mahne die fehlenden Leistungsnachweise an.
frist Verschieb die Aufgabe Vertrag auf Dienstag
besatzung Informiere die Besatzung nach ⟦B1⟧ am Montag
lnbereit Bereite die Leistungsnachweise der Woche vor.
plan-senden Bereite eine Nachricht mit dem Plan vor
plan-senden Schick dem Team jeden Montag den Plan
fg_abfahrt Schicke dem Fahrer von Bus 6 die Adresse von ⟦B1⟧.
pl_schicht Lege für ⟦B1⟧ in KW 3 eine Nachtschicht an
pl_schicht Leg eine Nachtschicht auf dieselbe Zeile
pl_schicht Lege die Nachtschicht in dieselbe Zeile
nachweise-monat Bereite bitte die Nachweise für den Monat vor
nachweise-monat Erstell die Stundenzettel für den letzten Monat
stundensatz Trag bei ⟦P1⟧ 18 € Stundensatz ein ab Januar
stundensatz Setz den Stundensatz von ⟦P1⟧ auf 18 € ab 15.01.2027
stundensatz Trage die fehlenden Stundensätze ein
monat-abschluss Bereite den Abschluss des Monats vor.
monat-abschluss Schließe den November 2026
monat-abschluss Mach den Monatsabschluss
fg_woche Plane die Fahrgemeinschaften für nächste Woche
fg_woche Bereite die Fahrten für die Woche vor
vs_meldung Erstelle die Versicherungsmeldung für B-AB 123
vs_meldung Bereite die Meldung an die Versicherung vor
tankbeleg-zuordnen Weise den Beleg von ⟦P1⟧ der Baustelle ⟦B1⟧ zu
tankbeleg-zuordnen Ordne einen Beleg seiner Fahrt zu.
kosten-zuordnen Ordne die offenen Kosten für ⟦B1⟧ zu
kosten-zuordnen Ordne die Kosten über 120,50 € zu
kosten-zuordnen Bestätige die Kosten-Vorschläge
monatsbericht Bereite den Monatsbericht für die Geschäftsführung vor.
variante Speichere die Variante für ⟦B1⟧
variante Speicher diese Variante
nachweispaket Erstelle das Nachweis-Paket für ⟦B1⟧, KW 99
nachweispaket Bereite ein Nachweis-Paket vor
meldungag Bereite eine Meldung an den Auftraggeber vor
dokumonat Erstelle die Dokumentation einer Abteilung für den Monat
dokumonat Erstell die Dokumentation Lohnbuchhaltung für November 2026
sicherung Spiel die Sicherung vor der Zurücksetzung ein
sicherung Stell die Sicherung wieder her
lohn-monat-auf Öffne den November wieder
mt_preis Setz den Preis von Warnweste auf 12,50 Euro
fz_kosten Trag für den Bus 6 neue Reifen 280 Euro ein
fz_kosten Trag für Kleinwagen 8 Reparatur 340 Euro vom 3.12. ein
fz_versicherung Trag für Kleinwagen 8 die Versicherung ein
kb_entscheiden Lehn den Beleg ab, der Betrag stimmt nicht
kb_entscheiden Gib den Beleg von ⟦P1⟧ vom 17.12.2026 frei
kb_entscheiden Gib bitte die drei Belege von ⟦P1⟧ frei.
kb_entscheiden Lehn den Beleg ab, weil er doppelt ist
kb_verlust Trag einen Belegverlust für ⟦P1⟧ ein
kb_doppelt Gib den zweiten Beleg von ⟦P1⟧ frei, weil zweimal getankt wurde
kb_papierkorb Stell den gelöschten Beleg wieder her
kb_karte Gib ⟦P1⟧ die freie Tankkarte ab dem 4. Januar.
kf_lex Schick die Belege an Lexoffice
kg_fordern Fordere das Tankgeld von ⟦P1⟧ zurück
projektneu Lege ein neues Projekt an
korb_holen Hol den gelöschten Artikel zurück
korb_holen Hol das aus dem Papierkorb zurück
mt_zurueck Hol die Warnleuchte von ⟦P1⟧ zurück
mt_zurueck Nimm die Rückgabe an
aufgabe Lege eine Aufgabe für ⟦P1⟧ an
pl_letztes Mach die letzte Änderung im Plan rückgängig
pl_letztes Nimm den letzten Vorschlag im Plan zurück
fahrzeug Gib dem Neuen den Schlüssel
ausgabe_geben Gib dem Neuen eine Warnleuchte
mt_bestellen Bestell zehn Warnleuchten nach
mt_bestellen Bestell 2 Helme.
tank_entscheiden Lehn die Tankanfrage von ⟦P1⟧ ab, zu teuer
tank_entscheiden Genehmige die Tankanfrage von ⟦P1⟧ mit 18,50 Euro
tank_entscheiden Gib die Tankanfrage von ⟦P1⟧ frei, weil er nur mitfährt
fz_weg Nimm das Auto weg
team Gib dem Team in ⟦B1⟧ Bescheid: Start um 5 Uhr
team Sag allen Bescheid, dass wir später kommen
team Sag allen in ⟦B1⟧ am Donnerstag Bescheid
rueckgabe Mahne die Rückgabe von ⟦P1⟧ an
bedarf Lege den Bedarf für ⟦B1⟧ an: 5 Absperrgitter bis 30.12.
lektion Schreib eine Lektion für eine Baustelle.
lohn-freigeben Gib alle Löhne im November frei
lohn-freigabe-weg Nimm die Freigabe von ⟦P1⟧ zurück: Stunden fehlen
vorschuss-ja Genehmige den Vorschuss von ⟦P1⟧
vorschuss-nein Lehne den Vorschuss von ⟦P1⟧ ab: der letzte ist noch offen
lohnabrechnung-da Schick allen ihre Lohnabrechnung
abzug-weg Storniere den Abzug von ⟦P1⟧: doppelt abgezogen
fragen Frag die Disposition, ob ich am Samstag tauschen kann.
fragen Frag die Einsatzleitung nach den fehlenden Bestätigungen
fragen Frag die Lohnbuchhaltung: Zur Kenntnis: Zwei Personen fehlen heute
fg_pruefen Prüfe die Fahrten nach dem Ersatz, ⟦P1⟧ fährt
uk_verlaengern Verlängere den Aufenthalt von ⟦P1⟧ um eine Woche
uk_auszug Trag den Auszug von ⟦P1⟧
nachtrag Erstell einen Nachtrag für ⟦B1⟧: Mehr Personal
nachtrag Lege den Nachtrag an
kundentermin Bereite den Kundentermin für ⟦B1⟧ vor
machbar Prüfe die Machbarkeit eines Auftrags.
kontrollbogen Mach die Baustellenkontrolle für ⟦B1⟧ fertig
kontrollbogen Erstell den Kontrollbogen für ⟦B1⟧
kontrollbogen Bereite die Kontrolle für ⟦B1⟧ vor
fg_autos Stell die Fahrgemeinschaft für morgen zusammen
uk_buchen Buche ein Hotel für ⟦P1⟧
`));
