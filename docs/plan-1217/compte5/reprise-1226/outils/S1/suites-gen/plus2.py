B={
'e1':('einsatzleiter','g:po_ein','Setz [P] [T] in [O] ein',dict(P='Hanno',T='am Montag',O='Modellingen')),
'e2':('einsatzleiter','g:po_frei','Nimm [P] [T] aus dem Plan',dict(P='Silas',T='am Mittwoch')),
'e3':('einsatzleiter','g:krank_eintragen','Trag [P] [T] krank ein',dict(P='Lasse',T='für Donnerstag')),
'e4':('einsatzleiter','plan-f1','Wer arbeitet [T] in [O]?',dict(T='am Dienstag',O='Beispielhausen')),
'e5':('einsatzleiter','plan-f54','Wo arbeitet [P] [T]?',dict(P='Dario',T='übermorgen')),
'e6':('einsatzleiter','g:po_zeit','Verschieb den Beginn in [O] [T] auf 5 Uhr',dict(O='Übungstal',T='am Freitag')),
'e7':('einsatzleiter','plan-f6','Welche Posten sind [T] in [O] offen?',dict(T='nächste Woche',O='Testdorf')),
'e8':('einsatzleiter','nachricht-senden','Schreib [P], dass [T] früher Schluss ist',dict(P='Mila',T='morgen')),
'e9':('einsatzleiter','plan-f45','Wo ist [T] der Treffpunkt in [O]?',dict(T='morgen',O='Probeheim')),
'v1':('verwaltung','g:urlaub_eintragen','Trag [P] [T] Urlaub ein',dict(P='Elif',T='am 14. Januar')),
'v2':('verwaltung','pers-f35','Was fehlt in der Akte von [P]?',dict(P='Bruno')),
'v3':('verwaltung','pers-f5','Wie viel Urlaub hat [P] noch?',dict(P='Silas')),
'v4':('verwaltung','pers-f15','Seit wann ist [P] bei uns?',dict(P='Romy')),
'l1':('lohn','g:vorschuss-neu','Gib [P] 120 Euro Vorschuss',dict(P='Lasse')),
'l2':('lohn','lohn-f31','Welchen Stundensatz hat [P]?',dict(P='Bruno')),
'l3':('lohn','lohn-f14','Wie hoch ist die Abrechnung von [P]?',dict(P='Arvid')),
'l4':('lohn','g:stundensatz','Setz den Stundensatz von [P] auf 18 Euro',dict(P='Gesa')),
'f1':('fuhrpark','g:fahrzeug','Gib [P] [T] [D]',dict(P='Romy',T='am Dienstag',D='den Kombi 4')),
'f2':('fuhrpark','fz-f3','Wann muss [D] zum TÜV?',dict(D='Kastenwagen 1')),
'f3':('fuhrpark','g:termin','Bring [D] [T] in die Werkstatt',dict(D='Kombi 3',T='am Donnerstag')),
'f4':('fuhrpark','fz-f6','Wer fährt [D]?',dict(D='Kleinwagen 8')),
'm1':('material','mat-f9','Wie viele [D] haben wir?',dict(D='Funkgeräte')),
'm2':('material','g:mt_bestellen','Bestell 15 [D]',dict(D='Absperrgitter')),
'm3':('material','g:mm_transfer','Schick 6 Warnleuchten nach [O]',dict(O='Übungstal')),
'm4':('material','g:ausgabe_geben','Gib [P] ein Funkgerät',dict(P='Dario')),
'm5':('material','mat-f24','Welches Material liegt in [O]?',dict(O='Modellingen')),
'u1':('unterkunft','g:uk_buchen','Buch für [P] [T] ein Bett in der Pension Probe',dict(P='Joris',T='am Dienstag')),
'u2':('unterkunft','unt-f3','Wo wohnt [P] gerade?',dict(P='Falk')),
'n1':('lnb','ln-f1','Welche Nachweise fehlen [T] für [O]?',dict(T='diese Woche',O='Übungstal')),
'n2':('lnb','g:ln_ja','Nimm den Nachweis von [O] [T] an',dict(O='Modellingen',T='vom Mittwoch')),
'c1':('chefin','wi-f1','Wie ist die Marge in [O]?',dict(O='Beispielhausen')),
'c2':('chefin','wi-f30','Welche Rechnungen von [D] sind offen?',dict(D='Kunde Zwei')),
'c3':('chefin','g:aufgabe','Leg eine Aufgabe für [P] an: Kunde Eins anrufen',dict(P='Gesa')),
'g1':('fahrgemeinschaft','g:fg_dazu','Setz [P] [T] bei Silas ins Auto',dict(P='Oda',T='am Freitag')),
'g2':('fahrgemeinschaft','fg-f1','Wer fährt [T] nach [O]?',dict(T='am Mittwoch',O='Modellingen')),
'q1':('qm','qm-f3','Welche Abweichungen gibt es in [O]?',dict(O='Probeheim')),
't1':('teamleiter','g:krank_eintragen','[P] ist [T] krank',dict(P='Enno',T='heute')),
'p1':('projektmanager','pro-f20','Wie steht [D] beim Budget?',dict(D='Übung Drei')),
's1':('statistiker','plan-f13','Wie viele Schichten hatte [O] [T]?',dict(O='Testdorf',T='im September')),
'z1':('master','g:konto_sperren','Sperr den Zugang von [P]',dict(P='Dario')),
}
X='''anderer_ort
e1|doch in Übungstal|O=Übungstal
e1|falsche Baustelle, Testdorf ist richtig|O=Testdorf
e4|wie sieht es in Modellingen aus?|O=Modellingen
e4|Testdorf?|O=Testdorf
e6|nee, das war für Musterstadt|O=Musterstadt
e6|statt Übungstal bitte Probeheim|O=Probeheim
e7|und drüben in Musterstadt?|O=Musterstadt
e9|der in Beispielhausen?|O=Beispielhausen
e9|und wo in Übungstal?|O=Übungstal
m3|ne, die kommen nach Musterstadt|O=Musterstadt
m3|lieber nach Beispielhausen|O=Beispielhausen
m5|und was in Übungstal?|O=Übungstal
n1|bei Probeheim auch?|O=Probeheim
n1|jetzt Beispielhausen|O=Beispielhausen
n2|Moment, Musterstadt|O=Musterstadt
c1|und wie ist es bei Modellingen?|O=Modellingen
c1|Übungstal dagegen?|O=Übungstal
g2|und wer nach Beispielhausen?|O=Beispielhausen
q1|und auf der Baustelle Testdorf?|O=Testdorf
q1|Musterstadt genauso?|O=Musterstadt
s1|und Übungstal?|O=Übungstal
s1|was war mit Modellingen?|O=Modellingen
tag_dazu
e1|Mittwoch gleich mit|T=am Montag und Mittwoch
e1|und die beiden Tage danach|T=von Montag bis Mittwoch
e1|den Rest der Woche auch|T=von Montag bis Freitag
e2|Donnerstag dann auch|T=am Mittwoch und Donnerstag
e2|und Freitag ebenso raus|T=am Mittwoch und Freitag
e3|am Freitag fehlt er dann auch|T=für Donnerstag und Freitag
e3|plus Freitag|T=für Donnerstag und Freitag
e6|Samstag das Gleiche|T=am Freitag und Samstag
e6|gilt auch für Montag|T=am Freitag und Montag
v1|den 15. bitte auch noch|T=am 14. und 15. Januar
v1|und zusätzlich den 20.|T=am 14. und 20. Januar
v1|bis zum 16. gleich mit|T=vom 14. bis 16. Januar
f1|Mittwoch braucht sie den auch|T=am Dienstag und Mittwoch
f1|und noch einen Tag länger|T=am Dienstag und Mittwoch
f3|Freitag bleibt er auch da|T=am Donnerstag und Freitag
u1|Mittwoch schläft er auch da|T=am Dienstag und Mittwoch
u1|eine Nacht mehr|T=am Dienstag und Mittwoch
n2|und den vom Donnerstag gleich mit|T=vom Mittwoch und Donnerstag
g1|am Samstag fährt sie auch mit|T=am Freitag und Samstag
g1|nächsten Montag wieder|T=am Freitag und nächsten Montag
t1|morgen wird das auch nichts|T=heute und morgen
t1|und morgen noch|T=heute und morgen
person_korrigieren
e1|nicht Hanno, Dario|P=Dario
e1|Mist, Bruno war gemeint|P=Bruno
e2|verschrieben, ich meine Sverre|P=Sverre
e2|nee, die Romy|P=Romy
e3|nein, der andere, Linus|P=Linus
e3|das war Joris, nicht Lasse|P=Joris
e8|nein, an Alba|P=Alba
e8|falsche Person, Enno|P=Enno
v1|ach, es geht um Cleo|P=Cleo
v1|nein, für Falk|P=Falk
l1|halt, der ist für Mila|P=Mila
l1|nicht Lasse, Linus|P=Linus
l4|Entschuldigung, Kira|P=Kira
l4|nein, bei Oda|P=Oda
f1|doch lieber Hanno|P=Hanno
f1|nein, Jaro bekommt den|P=Jaro
m4|ach nein, Silas|P=Silas
m4|Dario hat schon eins, Elif ist es|P=Elif
u1|falsch, Sverre|P=Sverre
c3|nein, das macht Linus|P=Linus
g1|nicht Oda, Alba|P=Alba
t1|nee, Falk|P=Falk
z1|Stopp, Hanno meine ich|P=Hanno
gleiche_aktion_person
e1|Dario kommt mit dazu|P=Dario
e1|Bruno genauso|P=Bruno
e2|Sverre auch raus|P=Sverre
e2|und die Romy ebenfalls|P=Romy
e3|Linus ist auch krank|P=Linus
e3|bei Joris dasselbe|P=Joris
e8|das Gleiche an Alba|P=Alba
e8|Enno auch Bescheid geben|P=Enno
v1|Cleo hat da auch frei|P=Cleo
v1|dasselbe bei Falk|P=Falk
l1|Mila bekommt das auch|P=Mila
l1|für Linus auch 120|P=Linus
l4|Kira kriegt den gleichen|P=Kira
l4|und Oda auch|P=Oda
m4|für Silas auch eins|P=Silas
m4|Elif bitte auch|P=Elif
u1|Sverre muss da auch hin|P=Sverre
c3|Linus soll das auch machen|P=Linus
g1|Alba fährt auch mit|P=Alba
g1|und Hanno noch|P=Hanno
t1|Falk hat es auch erwischt|P=Falk
z1|und den von Hanno|P=Hanno
andere_person
e5|und der Lasse?|P=Lasse
e5|wo ist Mila dann?|P=Mila
e5|Oda?|P=Oda
e5|weißt du das auch von Hanno?|P=Hanno
v2|und bei Kira?|P=Kira
v2|bei Sverre alles da?|P=Sverre
v2|jetzt Alba|P=Alba
v3|und Dario?|P=Dario
v3|wie ist das bei Enno?|P=Enno
v3|und die Ida?|P=Ida
v4|und Joris?|P=Joris
v4|wie lange schon Falk?|P=Falk
l2|und die Mila?|P=Mila
l2|was hat Jaro?|P=Jaro
l2|Oda auch?|P=Oda
l3|und bei Romy?|P=Romy
l3|die von Lasse|P=Lasse
l3|Cleo?|P=Cleo
u2|und Dario?|P=Dario
u2|wo ist Romy untergebracht?|P=Romy
u2|Linus auch da?|P=Linus
anderes_ding
f2|und Kombi 4?|D=Kombi 4
f2|wann der Bus 5?|D=Bus 5
f2|der Kleinwagen 8 auch?|D=Kleinwagen 8
f1|nicht den Kombi, den Bus 6|D=den Bus 6
f1|besser den Kastenwagen 2|D=den Kastenwagen 2
f3|nein, Kastenwagen 1|D=Kastenwagen 1
f3|ich meinte Kombi 4|D=Kombi 4
f4|und Kombi 3?|D=Kombi 3
f4|wer hat Bus 6?|D=Bus 6
m1|und Bohrhämmer?|D=Bohrhämmer
m1|Absperrbaken?|D=Absperrbaken
m1|wie ist das bei Helmen?|D=Helme
m2|ach, Absperrbaken meinte ich|D=Absperrbaken
m2|nein, Warnwesten|D=Warnwesten
c2|und Kunde Eins?|D=Kunde Eins
c2|bei Kunde Drei auch welche?|D=Kunde Drei
p1|und Übung Eins?|D=Übung Eins
p1|wie sieht Übung Fünf aus?|D=Übung Fünf
'''
FREI='''einsatzleiter|plan-f1|Wer arbeitet am Dienstag in Beispielhausen?|nur die mit SI|nur|SI|Wer arbeitet am Dienstag in Beispielhausen als SI?
einsatzleiter|g:po_wer_frei|Wer ist am Montag frei?|nur mit Führerschein|nur|mit Führerschein|Wer ist am Montag frei und hat einen Führerschein?
einsatzleiter|plan-f4|Wer hat seine Schicht noch nicht bestätigt?|von Testdorf nur|nur|Testdorf|Wer hat seine Schicht in Testdorf noch nicht bestätigt?
einsatzleiter|plan-f8|Wer ist nächste Woche abwesend?|ohne die im Urlaub|nur|ohne Urlaub|Wer ist nächste Woche abwesend, aber nicht im Urlaub?
einsatzleiter|plan-f70|Wer hat diese Woche Nachtschicht?|nur am Wochenende|nur|Wochenende|Wer hat diese Woche am Wochenende Nachtschicht?
einsatzleiter|g:plan-senden|Schick den Plan für nächste Woche raus|aber nur an Probeheim|nur|Probeheim|Schick den Plan für nächste Woche nur für Probeheim raus
einsatzleiter|g:gruppe_schreiben|Schreib allen dass es morgen glatt ist|nur den Fahrern|nur|Fahrer|Schreib allen Fahrern dass es morgen glatt ist
lnb|ln-f7|Welche Nachweise muss ich prüfen?|erst mal nur die von Kunde Eins|nur|Kunde Eins|Welche Nachweise von Kunde Eins muss ich prüfen?
lnb|ln-f8|Welche Leistungsnachweise sind schon verschickt?|bloß diese Woche|nur|diese Woche|Welche Leistungsnachweise sind diese Woche schon verschickt?
chefin|pro-f11|Wie laufen unsere Projekte?|nur die großen|nur|große|Wie laufen unsere großen Projekte?
chefin|wi-f33|Was sind die größten Kostenposten?|ohne Lohn|nur|ohne Lohn|Was sind die größten Kostenposten ohne Lohn?
chefin|pers-f6|Welche Anträge sind offen?|nur Urlaub|nur|Urlaub|Welche Urlaubsanträge sind offen?
lohn|lohn-f16|Wessen Lohn ist noch nicht freigegeben?|nur die Teamleiter|nur|Teamleiter|Welcher Teamleiter-Lohn ist noch nicht freigegeben?
lohn|lohn-f22|Wer hat sonntags gearbeitet?|im Dezember reicht mir|nur|Dezember|Wer hat im Dezember sonntags gearbeitet?
material|mat-f2|Was ist überfällig zurück?|zeig nur Warnleuchten|nur|Warnleuchten|Welche Warnleuchten sind überfällig zurück?
fuhrpark|fz-f7|Welche Schäden sind offen?|nur bei den Bussen|nur|Busse|Welche Schäden sind bei den Bussen offen?
qm|qm-f1|Welche Abweichungen sind offen?|nur die schweren|nur|schwer|Welche schweren Abweichungen sind offen?
qm|qm-f2|Welche Maßnahmen sind überfällig?|die von mir reichen|nur|meine|Welche meiner Maßnahmen sind überfällig?
unterkunft|unt-f2|Welche Häuser sind frei?|nur in Testdorf|nur|Testdorf|Welche Häuser in Testdorf sind frei?
verwaltung|pers-f1|Welche Nachweise laufen bald ab?|nur im Januar|nur|Januar|Welche Nachweise laufen im Januar ab?
kraftstoff|fuel-f1|Welche Tankanfragen sind offen?|nur über 100 Euro|nur|über 100 Euro|Welche Tankanfragen über 100 Euro sind offen?
einsatzleiter|plan-f7|Welche Schichten sind unvollständig?|woran liegt das?|warum|das|Warum sind die Schichten unvollständig?
einsatzleiter|plan-f5|Wer hat diese Woche zu wenig Ruhezeit?|warum denn?|warum||Warum hat {p} diese Woche zu wenig Ruhezeit?
einsatzleiter|plan-f10|Was hat sich seit gestern im Plan geändert?|warum wurde das geändert?|warum|das|Warum wurde der Plan seit gestern geändert?
einsatzleiter|plan-f66|Welche Baustelle steht morgen still?|wie kommt das?|warum|das|Warum steht {o} morgen still?
chefin|wi-f8|Wie hoch ist der Umsatz im Dezember?|wieso so niedrig?|warum|so niedrig|Warum ist der Umsatz im Dezember so niedrig?
chefin|plan-f27|Wie viele Ausfälle hatten wir?|warum so viele?|warum|so viele|Warum hatten wir so viele Ausfälle?
chefin|wi-f14|Welche Rechnung ist am längsten offen?|warum zahlt der nicht?|warum|der|Warum zahlt {k} die Rechnung nicht?
chefin|pro-f21|Welche Projekte liegen über den Soll-Stunden?|was ist der Grund dafür?|warum|dafür|Warum liegen die Projekte über den Soll-Stunden?
lohn|lohn-f13|Wie hoch ist der Lohn von Kira im November?|weniger als sonst, warum?|warum|weniger|Warum ist der Lohn von Kira im November niedriger als sonst?
lohn|lohn-f2|Was blockiert den Abschluss vom Dezember?|und wieso?|warum||Warum ist der Abschluss vom Dezember blockiert?
lohn|lohn-f12|Welche Lohn-Klärungen sind offen?|warum ist die noch offen?|warum|die|Warum ist die Lohn-Klärung noch offen?
verwaltung|pers-f2|Wer ist nicht planbar?|aus welchem Grund denn?|warum||Warum ist {p} nicht planbar?
verwaltung|pers-f21|Wer ist ausgetreten?|warum ist er gegangen?|warum|er|Warum ist {p} ausgetreten?
fuhrpark|fz-f22|Welches Fahrzeug steht ungenutzt herum?|warum fährt das keiner?|warum|das|Warum fährt niemand {f}?
fuhrpark|fz-f13|Was haben die Reparaturen gekostet?|warum so teuer?|warum|so teuer|Warum waren die Reparaturen so teuer?
kraftstoff|fuel-f5|Was ist beim Kraftstoff auffällig?|wie erklärst du dir das?|warum|das|Warum ist der Kraftstoff auffällig?
material|mat-f5|Was wurde als nicht erhalten gemeldet?|wieso ist das nicht angekommen?|warum|das|Warum ist {x} nicht angekommen?
lnb|ln-f9|Wo fehlt noch die Unterschrift des Kunden?|warum unterschreibt der nicht?|warum|der|Warum unterschreibt {k} nicht?
statistiker|wi-f36|Wie hoch ist der Krankenstand im November?|warum höher als im Oktober?|warum|höher als im Oktober|Warum ist der Krankenstand im November höher als im Oktober?
unterkunft|unt-f15|Welche Unterkunft kann ich kündigen?|warum gerade die?|warum|die|Warum kann ich {h} kündigen?
einsatzleiter|g:po_ein|Setz Hanno am Montag in Modellingen ein|nein, lass das|abbrechen||Setz niemanden ein, brich den Auftrag ab
einsatzleiter|g:po_ein|Setz Hanno am Montag in Modellingen ein|ich hab es mir anders überlegt|abbrechen||Setz niemanden ein, brich den Auftrag ab
einsatzleiter|g:po_frei|Nimm Silas am Mittwoch aus dem Plan|nein, Silas bleibt drin|abbrechen||Nimm niemanden aus dem Plan, brich den Auftrag ab
einsatzleiter|g:po_frei|Nimm Silas am Mittwoch aus dem Plan|setz ihn wieder rein|abbrechen||Mach die letzte Änderung rückgängig: Silas am Mittwoch wieder in den Plan
einsatzleiter|g:plan-senden|Schick den Plan für nächste Woche raus|noch nicht senden|abbrechen||Schick den Plan nicht, brich den Auftrag ab
einsatzleiter|g:po_zeit|Verschieb den Beginn in Übungstal am Freitag auf 5 Uhr|bleibt wie es war|abbrechen||Verschieb den Beginn nicht, brich den Auftrag ab
verwaltung|g:urlaub_eintragen|Trag Elif am 14. Januar Urlaub ein|storniere das wieder|abbrechen||Mach die letzte Änderung rückgängig: Urlaub von Elif am 14. Januar
verwaltung|g:schulung|Meld Bruno zum Lehrgang an|zieh das zurück|abbrechen||Mach die letzte Änderung rückgängig: Anmeldung von Bruno zum Lehrgang
lohn|g:vorschuss-neu|Gib Lasse 120 Euro Vorschuss|Stopp!|abbrechen||Gib keinen Vorschuss, brich den Auftrag ab
lohn|g:vorschuss-neu|Gib Lasse 120 Euro Vorschuss|das war ein Versehen, bitte zurücknehmen|abbrechen||Mach die letzte Änderung rückgängig: Vorschuss für Lasse
lohn|g:lohn-freigeben|Gib den Lohn von Ida frei|nein, halt, noch nicht freigeben|abbrechen||Gib den Lohn nicht frei, brich den Auftrag ab
fuhrpark|g:fahrzeug|Gib Romy am Dienstag den Kombi 4|dann doch nicht|abbrechen||Gib kein Fahrzeug aus, brich den Auftrag ab
fuhrpark|g:fz_sperren|Sperr Bus 6|Unsinn, zurück|abbrechen||Mach die letzte Änderung rückgängig: Sperre von Bus 6
material|g:mm_transfer|Schick 6 Warnleuchten nach Übungstal|das lassen wir|abbrechen||Schick kein Material, brich den Auftrag ab
unterkunft|g:uk_buchen|Buch für Joris am Dienstag ein Bett in der Pension Probe|vergiss das mit dem Bett|abbrechen||Buch kein Bett, brich den Auftrag ab
chefin|g:urlaub_entscheiden|Genehmige den Urlaub von Mila|nein, warte damit|abbrechen||Genehmige den Urlaub nicht, brich den Auftrag ab
master|g:konto_sperren|Sperr den Zugang von Dario|mach ihn wieder auf|abbrechen||Mach die letzte Änderung rückgängig: Sperre vom Zugang von Dario
lnb|g:ln_nein|Lehn den Nachweis von Testdorf vom Freitag ab|lehn ihn doch nicht ab|abbrechen||Lehn den Nachweis nicht ab, brich den Auftrag ab
qm|g:massnahme|Leg eine Maßnahme an: Schild erneuern|nimm die wieder raus|abbrechen||Mach die letzte Änderung rückgängig: Maßnahme Schild erneuern
einsatzleiter|plan-f6|Welche Posten sind nächste Woche in Testdorf offen?|wer arbeitet da sonst?|bezug_ort|da|Wer arbeitet nächste Woche in Testdorf?
einsatzleiter|plan-f25|Welche Baustelle hat die meisten Leute?|wer leitet die?|bezug_ort|die|Wer leitet die Baustelle {o}?
einsatzleiter|plan-f25|Welche Baustelle hat die meisten Leute?|setz Kira am Montag auch dort ein|bezug_ort|dort|Setz Kira am Montag in {o} ein
einsatzleiter|plan-f54|Wo arbeitet Dario übermorgen?|wer ist sonst noch da?|bezug_ort|da|Wer arbeitet übermorgen in {o}?
einsatzleiter|plan-f54|Wo arbeitet Dario übermorgen?|wie ist die Adresse von da?|bezug_ort|da|Welche Adresse hat die Baustelle {o}?
einsatzleiter|plan-f54|Wo arbeitet Dario übermorgen?|schick Alba auch hin|bezug_ort|hin|Setz Alba übermorgen in {o} ein
einsatzleiter|plan-f47|Wie steht es um Testdorf?|was fehlt dort noch?|bezug_ort|dort|Was fehlt noch in Testdorf?
einsatzleiter|plan-f47|Wie steht es um Testdorf?|bis wann läuft die?|bezug_ort|die|Bis wann ist Testdorf im Plan?
einsatzleiter|plan-f66|Welche Baustelle steht morgen still?|und wann geht es da weiter?|bezug_ort|da|Wann arbeiten wir wieder in {o}?
einsatzleiter|frei-f2|Welche Baustellen haben keinen Treffpunkt?|setz für die erste 5:30 Uhr am Bahnhof|bezug_ort|die erste|Setz für {o} den Treffpunkt 5:30 Uhr am Bahnhof
einsatzleiter|plan-f45|Wo ist morgen der Treffpunkt in Probeheim?|schreib das allen, die da arbeiten|bezug_ort|da|Schreib allen, die morgen in Probeheim arbeiten, den Treffpunkt
material|mat-f15|Welche Baustelle hat am meisten Material?|was liegt da alles?|bezug_ort|da|Welches Material liegt in {o}?
material|mat-f24|Welches Material liegt in Modellingen?|schick noch 5 Handlampen dahin|bezug_ort|dahin|Schick 5 Handlampen nach Modellingen
material|mat-f3|Was fehlt am Montag in Übungstal an Material?|wer kann es dort hinbringen?|bezug_ort|dort|Wer fährt am Montag nach Übungstal und kann das Material mitnehmen?
lnb|nb-f10|Welche Baustelle hat die meisten offenen Nachweise?|welche fehlen da?|bezug_ort|da|Welche Nachweise fehlen für {o}?
lnb|ln-f1|Welche Nachweise fehlen diese Woche für Übungstal?|wer ist dort Ansprechpartner?|bezug_ort|dort|Wer ist der Ansprechpartner in Übungstal?
chefin|wi-f20|Welche Baustellen sind im Minus?|wie viele Leute haben wir auf der ersten?|bezug_ort|der ersten|Wie viele Leute arbeiten in {o}?
chefin|wi-f1|Wie ist die Marge in Beispielhausen?|wer ist da der Kunde?|bezug_ort|da|Welcher Kunde gehört zu Beispielhausen?
chefin|wi-f1|Wie ist die Marge in Beispielhausen?|was hat uns die bis jetzt gekostet?|bezug_ort|die|Was hat Beispielhausen bis jetzt gekostet?
qm|qm-f20|Welche Baustelle hat die meisten Mängel?|zeig mir die Abweichungen dort|bezug_ort|dort|Welche Abweichungen gibt es in {o}?
qm|qm-f20|Welche Baustelle hat die meisten Mängel?|wann war da das letzte Audit?|bezug_ort|da|Wann war das letzte Audit in {o}?
qm|qm-f3|Welche Abweichungen gibt es in Probeheim?|plan dort eine Kontrolle am Freitag|bezug_ort|dort|Plan am Freitag eine Kontrolle in Probeheim
fahrgemeinschaft|fg-f1|Wer fährt am Mittwoch nach Modellingen?|wie weit ist das?|bezug_ort|das|Wie weit ist es nach Modellingen?
fahrgemeinschaft|fg-f1|Wer fährt am Mittwoch nach Modellingen?|muss sonst noch jemand dahin?|bezug_ort|dahin|Wer arbeitet am Mittwoch in Modellingen und hat keine Mitfahrt?
unterkunft|unt-f22|Hat jeder in Testdorf ein Bett?|welches Haus liegt da am nächsten?|bezug_ort|da|Welche Unterkunft liegt am nächsten an Testdorf?
teamleiter|plan-f54|Wo arbeite ich am Montag?|wo ist da der Treffpunkt?|bezug_ort|da|Wo ist am Montag der Treffpunkt in {o}?
teamleiter|plan-f54|Wo arbeite ich am Montag?|wie komme ich dahin?|bezug_ort|dahin|Wer fährt am Montag nach {o}?
statistiker|plan-f25|Welche Baustelle hatte im November die meisten Stunden?|und wie viele Ausfälle gab es da?|bezug_ort|da|Wie viele Ausfälle gab es im November in {o}?
projektmanager|pro-f10|Welche Baustellen gehören zu Übung Zwei?|was läuft auf der ersten gerade?|bezug_ort|der ersten|Was läuft gerade in {o}?'''
R=[];t=None
for l in X.strip().split('\n'):
  if '|' not in l: t=l;continue
  b,s,w=l.split('|');p,k,m,d=B[b];sl,v=w.split('=')
  def fl(d):
    r=m
    for a,c in d.items(): r=r.replace('['+a+']',c)
    return r[0].upper()+r[1:]
  R.append([p,k,fl(d),s,t,v,fl({**d,sl:v})])
R+= [l.split('|') for l in FREI.split('\n')]
assert all(len(r)==7 for r in R)
