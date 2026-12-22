/* Alle Gebäude mit ihren echten Räumen aus der App. Dinge = Beispiele: art|Name|Angabe|Zustand (ok, w wartet, x blockiert, b in Arbeit, s ruht). */
const HAUS = {
  einsatzleitung: { n: 'Einsatzleitung', q: 'Steht die Woche?', o: 'prof.einsatzleiter', ein: 'projekte', aus: 'baustelle', r: [
    ['Bedarf', 'tafel', 'Hier steht, welche Schicht gebraucht wird.', ['schicht|06:00|Baustelle A · Sipo · eine Person fehlt|x', 'schicht|21:30|Baustelle D · zwei Sipo|ok', 'schicht|22:00|Baustelle E · Bahnerder|ok']],
    ['Besetzung', 'bank', 'Hier bekommt jede Schicht ihre Personen.', ['mensch|Lina K.|frei · eingewiesen · 12 Min. entfernt|w', 'mensch|Mika R.|frei · mit Minibus und Zimmer|ok', 'mensch|Tom B.|steht auf Baustelle B|b']],
    ['Bestätigung', 'telefon', 'Hier sagt jede eingeteilte Person zu.', ['brief|Zusage Emil H.|Donnerstag 21:30 · zugesagt|ok', 'brief|Anfrage Nora F.|Freitag 22:00 · Antwort fehlt seit 2 Std.|w']],
    ['Bereitstellung', 'schluessel', 'Fahrzeug, Fahrt und Unterkunft stehen bereit.', ['wagen|V-12|5 Plätze · bereit für Baustelle A|ok']],
    ['Durchführung', 'gleis', 'Hier wird gearbeitet und eingetragen, was stattgefunden hat.', ['helm|Team B|4 von 4 vor Ort seit 05:55|ok', 'schicht|05:30|Baustelle B läuft bis 13:30|b']],
    ['Nachweis', 'akten', 'Hier wird jede gearbeitete Stunde belegt.', ['blatt|LN 118|Montag · 15 Std. · unterschrieben|ok', 'blatt|LN 119|Montag · Unterschrift fehlt|x']]] },
  wochenplan: { n: 'Wochenplan', q: 'Ist jede Schicht dieser Woche vollständig?', o: 'prof.einsatzleiter', ein: 'projekte', aus: 'berichte', r: [
    ['Bedarf', 'tafel', 'Hier steht, welche Schicht wann gebraucht wird.', ['schicht|Mo 06|Baustelle A · 7,5 Std.|x', 'schicht|Do 21|Baustelle D · 15 Std.|ok']],
    ['Besetzung', 'tafel', 'Niemand darf abwesend oder doppelt eingeteilt sein.', ['schicht|Mi 22|Baustelle E · eine Person offen|w', 'mensch|Ida M.|eingeteilt Mittwoch|ok']],
    ['Bestätigung', 'telefon', 'Hier sagt jede eingeteilte Person zu.', ['brief|3 Zusagen|heute angekommen|ok', 'brief|2 Antworten|fehlen noch|w']],
    ['Vorbereitung', 'regal', 'Einweisung, Material, Bett und Fahrt werden geklärt.', ['funk|Funkgeräte|2 von 8 fehlen am Donnerstag|w', 'schluessel|Zimmer 4|frei ab Mittwoch|ok']],
    ['Bereit zur Abfahrt', 'schluessel', 'Hier wartet, was vollständig ist.', ['wagen|V-03|Baustelle D · Abfahrt 20:40|ok']],
    ['Einsatz', 'gleis', 'Hier wird gearbeitet.', ['helm|Team B|vor Ort|b', 'helm|Team C|vor Ort|b']],
    ['Nachweis', 'pruef', 'Hier wird jede Stunde belegt.', ['blatt|LN 119|Unterschrift fehlt|x', 'blatt|LN 120|in Prüfung|w']],
    ['Ablage', 'akten', 'Hier liegt, was vollständig abgeschlossen ist.', ['mappe|KW 51|abgeschlossen|s']]] },
  baustelle: { n: 'Baustelle A', q: 'Kann hier um 06:00 gearbeitet werden?', o: 'bs.A', offen: 1, ein: 'einsatzleitung', aus: 'berichte', r: [
    ['Bedarf', 'container', 'Der Kunde braucht zwei Sipo von 06:00 bis 13:30.', ['schicht|06:00|zwei Sipo · 15 Std. gesamt|w']],
    ['Besetzung', 'bank', 'Hier steht, wer eingeteilt ist.', ['mensch|Emil H.|eingeteilt|ok', 'mensch|Platz 2|frei: Person fehlt|x']],
    ['Bestätigung', 'telefon', 'Jede Person sagt zu.', ['brief|Emil H.|zugesagt|ok', 'brief|Platz 2|Antwort fehlt|w']],
    ['Vorbereitung', 'regal', 'Einweisung, Material, Bett und Fahrt.', ['funk|6 Funkgeräte|gepackt|ok', 'horn|Signalhorn|geprüft|ok', 'weste|Warnwesten|6 Stück|ok']],
    ['Bereit zur Abfahrt', 'parkplatz', 'Hier kommen die Fahrzeuge an.', ['wagen|V-12|5 Plätze · Ankunft 05:52|ok']],
    ['Einsatz', 'kran', 'Hier wird am Gleis gearbeitet.', ['helm|Emil H.|Sipo · am Posten|ok', 'leiter|Leiter|gesichert|ok']],
    ['Nachweis', 'container', 'Der Sakra reicht den Nachweis vom Telefon ein.', ['blatt|LN 124|7,5 Std. · Unterschrift offen|w', 'foto|Foto|Gleis 3 · 13:28|ok']],
    ['Ablage', 'ablage', 'Hier liegt, was abgeschlossen ist.', ['mappe|KW 51|vollständig|s']]] },
  mitarbeiter: { n: 'Mitarbeiter', q: 'Weiß jeder, was er als Nächstes tun muss?', o: 'prof.mitarbeiter', ein: 'verwaltung', aus: 'wochenplan', r: [
    ['Abwesend', 'spind', 'Wer diese Woche genehmigt abwesend ist.', ['mensch|Jan P.|abwesend bis Mittwoch|s', 'mensch|Eva S.|Urlaub bis 03.01.|s']],
    ['Wartet auf eine Schicht', 'bank', 'Wer verfügbar ist und noch keine Schicht hat.', ['mensch|Lina K.|verfügbar ab sofort|ok', 'mensch|Mika R.|verfügbar ab sofort|ok']],
    ['Einteilung', 'tafel', 'Hier bekommt jede Person ihre Schicht.', ['schicht|Do 21|Ida M. · Baustelle D|ok']],
    ['Bestätigung', 'telefon', 'Jede Person antwortet vom Telefon.', ['brief|Nora F.|Antwort fehlt seit 2 Std.|w', 'brief|Emil H.|zugesagt|ok']],
    ['Einsatzbereit', 'schluessel', 'Fahrt, Bett und Einweisung sind geklärt.', ['schluessel|Zimmer 1|Emil H.|ok', 'schild|Einweisung|gelesen|ok']],
    ['Heute im Einsatz', 'gleis', 'Wer gerade arbeitet.', ['helm|Tom B.|Baustelle B|b', 'helm|Paul S.|Baustelle B|b', 'helm|Ida M.|Baustelle C|b']],
    ['Nachweis', 'postfach', 'Nach der Schicht kommt der Nachweis.', ['blatt|2 Nachweise|heute abgegeben|ok']],
    ['Woche erledigt', 'akten', 'Alles abgeschlossen.', ['mappe|KW 51|vollständig|s']]] },
  sakra: { n: 'Sakra vor Ort', q: 'Wer ist da, und ist der Nachweis unterwegs?', o: 'prof.sakra', ein: 'wochenplan', aus: 'berichte', r: [
    ['Sakra bestimmen', 'tafel', 'Jede Schicht bekommt ihren Sakra.', ['mensch|Paul S.|Sakra Baustelle B|ok']],
    ['Vor der Schicht', 'spind', 'Ausrüstung und Einweisung prüfen.', ['funk|Funkgeräte|6 geprüft|ok', 'weste|Westen|vollständig|ok', 'schild|Einweisung|4 von 4|ok']],
    ['Heute vor Ort', 'gleis', 'Hier führt der Sakra seine Schicht.', ['helm|Team B|4 von 4 da|ok', 'helm|Tom B.|am Posten|ok']],
    ['Nachweis einholen', 'buero', 'Der Kunde unterschreibt auf dem Telefon.', ['blatt|LN 119|Unterschrift fehlt|x', 'foto|Foto|Gleis 1|ok']],
    ['LN-Management', 'pruef', 'Das Büro prüft.', ['blatt|LN 118|in Prüfung|w']],
    ['Nachweis angenommen', 'akten', 'Fertig.', ['blatt|LN 117|angenommen|ok']]] },
  berichte: { n: 'LN-Management', q: 'Ist jede gearbeitete Stunde belegt?', o: 'prof.lnb', ein: 'baustelle', aus: 'finanzen', r: [
    ['Noch nicht fällig', 'bank', 'Hier wartet der Nachweis, bis die Schicht vorbei ist.', ['blatt|LN 124|Baustelle A · heute 13:30|s', 'blatt|LN 125|Baustelle D · Donnerstag|s'], 4],
    ['Rückstand', 'regal', 'Offene Nachweise früherer Wochen.', ['blatt|LN 97|KW 50 · seit 9 Tagen|x']],
    ['Tagesberichte', 'buero', 'Hier schreibt das Büro seine Tagesberichte.', ['mappe|Bericht|gestern · Teamleiter|w']],
    ['Nachweis einholen', 'postfach', 'Hier wird der fehlende Nachweis geholt.', ['blatt|LN 119|Unterschrift fehlt|x', 'brief|Erinnerung|an Paul S.|w']],
    ['LN-Management', 'pruef', 'Hier wird jeder Nachweis geprüft.', ['blatt|LN 118|15 Std. · passt zum Plan|ok', 'blatt|LN 120|Zeit weicht 30 Min. ab|w']],
    ['Korrektur', 'ablage', 'Hier liegt, was zurückkam.', ['blatt|LN 112|vom Kunden zurück|x']],
    ['Archiv', 'akten', 'Vollständig und angenommen.', ['mappe|KW 51|38 Nachweise|s']]] },
  projektmanager: { n: 'Projektmanager', q: 'Bleibt jedes Projekt im Vertrag?', o: 'prof.projektmanager', ein: 'verwaltung', aus: 'finanzen', r: [
    ['Vertragsaufnahme', 'schalter', 'Hier fehlt etwas, damit gemessen werden kann.', ['mappe|Projekt F|Stunden im Vertrag fehlen|w']],
    ['Projektbüro', 'zeichen', 'Projekte im Vertrag.', ['plan|Projekt A|62 % verbraucht|ok', 'plan|Projekt B|48 % verbraucht|ok']],
    ['Kostenraum', 'tafel', 'Fast aufgebraucht.', ['mappe|Projekt C|93 % verbraucht · reicht bis 14.01.|w']],
    ['Klärung', 'runde', 'Über dem Vertrag.', ['mappe|Projekt D|12 Std. über dem Vertrag|x']],
    ['Nachtragsbüro', 'postfach', 'Nachträge sind unterwegs.', ['brief|Nachtrag 4|beim Kunden seit 3 Tagen|w']]] },
  projekte: { n: 'Projekte', q: 'Was läuft, was ruht, was wird abgerechnet?', o: 'prof.projektmanager', ein: 'verwaltung', aus: 'finanzen', r: [
    ['Projekt aufsetzen', 'zeichen', 'Ein Auftrag bekommt Nummer, Zeitraum und Stunden.', ['plan|Neuer Auftrag|60 Std. bis 28.12.|w']],
    ['Ohne Schicht diese Woche', 'regal', 'Hier wartet ein Projekt ohne Schicht.', ['mappe|Projekt G|pausiert bis Januar|s']],
    ['Läuft diese Woche', 'tafel', 'Hier wird diese Woche gearbeitet.', ['plan|Projekt A|15 Std. diese Woche|ok', 'plan|Projekt B|60 Std. diese Woche|ok']],
    ['Nachtrag vorbereiten', 'buero', 'Hier wird die Mehrleistung belegt.', ['mappe|Behinderung|Gleis gesperrt · 4 Std.|w']],
    ['Nachtrag beim Kunden', 'runde', 'Der Kunde entscheidet.', ['brief|Nachtrag 4|Antwort fehlt|w']],
    ['Nachtrag abrechnen', 'kasse', 'Bestätigt, noch nicht berechnet.', ['rechnung|Nachtrag 3|bestätigt|ok']],
    ['Abgeschlossen', 'akten', 'Fertig.', ['mappe|Projekt H|abgeschlossen|s']]] },
  teamleiter: { n: 'Teamleiter', q: 'Läuft im Team alles weiter?', o: 'prof.teamleiter', ein: 'mitarbeiter', aus: 'einsatzleitung', r: [
    ['Eingang', 'postfach', 'Hier kommt an, was das Team braucht.', ['brief|Frage|Ida M. · Schuhe|w', 'signal|Verzug|Ablauf „Neue Baustelle“|x']],
    ['Aufgaben', 'tafel', 'Aufgaben nach ihrer Wirkung.', ['mappe|Checkliste|Baustelle D · bis Donnerstag|w', 'mappe|Aushang|2 von 14 ungelesen|w']],
    ['Abläufe', 'pult', 'Wo steht welcher Ablauf, und wer hält auf?', ['uhr|Neue Baustelle|Schritt 4 von 9 · seit 2 Tagen|w', 'uhr|Eintritt|Schritt 7 von 8|ok']],
    ['Abnahme', 'runde', 'Erledigtes wird gemeinsam abgenommen.', ['mappe|Einweisung|bereit zur Abnahme|ok']],
    ['Tagesbericht', 'buero', 'Der Bericht ist mit den Fakten des Tages vorausgefüllt.', ['blatt|Bericht 22.12.|vorausgefüllt|b']],
    ['Erledigt', 'akten', 'Fertig.', ['mappe|KW 51|21 Aufgaben|s']]] },
  antraege: { n: 'Anträge', q: 'Wer wartet auf eine Antwort?', o: 'prof.teamleiter', ein: 'mitarbeiter', aus: 'wochenplan', r: [
    ['Annahme', 'schalter', 'Hier wird jeder Antrag gestellt.', ['brief|Urlaub|zwei Tage · Ida M.|w']],
    ['Besprechungsraum', 'runde', 'Beim Kollegen: Tausch anfragen.', ['brief|Tausch|Freitag · Paul S. gefragt|w']],
    ['Prüfbüro', 'buero', 'Wirkung auf die Schichten prüfen.', ['schicht|Fr 21|fehlt dann eine Person|x']],
    ['Planungsraum', 'tafel', 'Genehmigt, noch nicht im Plan.', ['blatt|Urlaub|Eva S. · eintragen|w']],
    ['Archiv', 'regal', 'Beantwortet.', ['mappe|9 Anträge|diese Woche beantwortet|s']]] },
  fuhrpark: { n: 'Fuhrpark', q: 'Kann jedes Fahrzeug heute fahren?', o: 'prof.fuhrpark', halle: 1, ein: 'wochenplan', aus: 'fahrgemeinschaft', r: [
    ['Anfrage beantworten', 'schalter', 'Hier wird jede Anfrage nach einem Fahrzeug beantwortet.', ['brief|Anfrage|Baustelle E · Mittwoch|w']],
    ['Bereit zur Übergabe', 'parkplatz', 'Fahrzeuge, die ohne Fahrer bereit sind.', ['wagen|V-12|5 Plätze · TÜV bis 05/2027 · vollgetankt|ok', 'wagen|V-15|5 Plätze · TÜV bis 11/2027|ok', 'bus|B-2|8 Plätze · bereit|ok']],
    ['Im Einsatz', 'schluessel', 'Schlüssel der Fahrzeuge, die unterwegs sind.', ['wagen|V-03|Paul S. · Baustelle B · zurück 14:00|b'], 4],
    ['Prüfen und verlängern', 'pruef', 'TÜV, Versicherung und Führerschein.', ['wagen|V-07|TÜV läuft heute ab|x']],
    ['Panne und Werkstatt', 'werkstatt', 'Pannen klären und reparieren.', ['wagen|V-09|Bremse · fertig am 23.12.|w']],
    ['Außer Dienst', 'parkplatz', 'Fahrzeuge, die nicht mehr eingesetzt werden.', ['wagen|V-01|stillgelegt seit 02.12.|s']]] },
  fahrgemeinschaft: { n: 'Fahrgemeinschaft', q: 'Hat jeder eine Fahrt?', o: 'prof.fahrgemeinschaft', halle: 1, ein: 'fuhrpark', aus: 'baustelle', r: [
    ['Ohne Fahrt', 'tafel', 'Einsätze, für die keine Fahrt eingetragen ist.', ['mensch|Nora F.|Freitag ohne Fahrt|w', 'mensch|Emil H.|Fahrt bestätigt|ok']],
    ['Vorschlag entscheiden', 'buero', 'Vorschläge bestätigen oder ablehnen.', ['plan|Route 2|4 Personen · 38 km gespart|w']],
    ['Fahrt anpassen', 'pult', 'Probleme klären und Fahrten ändern.', ['signal|V-07 fällt aus|5 Mitfahrer betroffen|x']],
    ['Zusagen holen', 'telefon', 'Hier sagen die Mitfahrer zu.', ['brief|4 Zusagen|da|ok', 'brief|1 Zusage|fehlt|w']],
    ['Bereit zur Abfahrt', 'parkplatz', 'Fahrten, die losfahren können.', ['bus|B-2|5 von 8 Plätzen belegt · 06:31|ok', 'wagen|V-15|4 von 5 Plätzen · 20:40|ok']],
    ['Gefahren', 'akten', 'Hier wird eingetragen, dass die Fahrt stattgefunden hat.', ['mappe|12 Fahrten|diese Woche|s']]] },
  kraftstoff: { n: 'Kraftstoff', q: 'Passt jeder Tankbeleg zur Fahrt?', o: 'prof.kraftstoff', halle: 1, ein: 'mitarbeiter', aus: 'verwaltung', r: [
    ['Angefragt', 'schalter', 'Hier wird entschieden, wer Tankgeld bekommt.', ['brief|Anfrage|V-15 · Donnerstag|w']],
    ['Geld freigegeben', 'tresor', 'Das freigegebene Geld wartet auf die Fahrt.', ['ausweis|Freigabe|Fahrt am 24.12.|ok']],
    ['Tankbeleg fehlt', 'zapf', 'Hier wird auf den Beleg gewartet.', ['beleg|V-03|getankt, Beleg fehlt seit gestern|x']],
    ['Tankbeleg prüfen', 'pruef', 'Beleg, Fahrt und Verbrauch werden verglichen.', ['beleg|V-12|passt zur Fahrt|ok', 'foto|Foto|vom Telefon · 10:02|ok']],
    ['Rückzahlung offen', 'kasse', 'Geld ohne Beleg kommt zurück.', ['beleg|Rest|Rückzahlung offen|w']],
    ['Abgeschlossen', 'akten', 'Fertig und abgelegt.', ['mappe|17 Belege|diese Woche|s']]] },
  unterkunft: { n: 'Unterkunft', q: 'Hat jeder ein Bett, und ist keines leer bezahlt?', o: 'prof.unterkunft', ein: 'wochenplan', aus: 'einsatzleitung', r: [
    ['Bedarf klären', 'tafel', 'Hier steht, wo Betten gebraucht werden.', ['schicht|Mi–Fr|zwei Betten · Baustelle E|w']],
    ['Bett zuweisen', 'schluessel', 'Jede Person bekommt ein Bett für ihre Nächte.', ['schluessel|Zimmer 4|frei ab heute|ok', 'schluessel|Zimmer 6|reserviert|w']],
    ['Bewohnt', 'bett', 'Die belegten Betten.', ['bett|Zimmer 1|Emil H. · bis Freitag|b', 'bett|Zimmer 2|Tom B. · bis Mittwoch|b', 'bett|Zimmer 4|frei|ok']],
    ['Aufenthalt bestätigen', 'telefon', 'Wohnt noch jemand hier?', ['brief|Zimmer 3|Antwort fehlt|w']],
    ['Problem klären', 'bett', 'Gemeldete Probleme werden beantwortet.', ['bett|Zimmer 5|zwei Personen, ein Bett|x', 'bett|Zimmer 7|bezahlt und leer|w']],
    ['Auszug', 'postfach', 'Auszug, Schließung und Vertragsende.', ['schluessel|Zimmer 8|Schlüssel zurück|ok', 'mappe|Vertrag|endet am 31.12.|w']]] },
  material: { n: 'Materialwirtschaft', q: 'Liegt alles am richtigen Ort?', o: 'prof.material', halle: 1, ein: 'wochenplan', aus: 'baustelle', r: [
    ['Bedarf klären', 'tafel', 'Was die Baustellen brauchen und noch nicht haben.', ['funk|Funkgeräte|8 gebraucht, 6 da|x', 'weste|Westen|vollständig|ok']],
    ['Nachbestellen', 'buero', 'Was unter dem Mindestbestand liegt.', ['mappe|Bestellung 31|2 Funkgeräte · kommt heute|w', 'horn|Signalhörner|unter Mindestbestand|w']],
    ['Im Lager bereit', 'regal', 'Was ausgegeben werden kann.', ['funk|Funkgeräte|6 geladen|ok', 'leiter|Leitern|3 geprüft|ok', 'horn|Signalhorn|4 Stück|ok', 'paket|Akkus|12 Stück|ok']],
    ['Übergabe offen', 'schalter', 'Übergaben warten auf die Bestätigung der Person.', ['paket|Paket A|6 Funkgeräte · Lina K.|w']],
    ['Auf der Baustelle', 'parkplatz', 'Was auf den Baustellen ist.', ['wagen|V-03|Geräte für Baustelle B|b', 'paket|Baustelle B|4 Funkgeräte · 2 Leitern|b', 'paket|Baustelle C|gemietet bis 30.12.|w']],
    ['Rückgabe prüfen', 'pruef', 'Zurückgegebenes Material wird geprüft.', ['paket|Paket 17|von Baustelle C|w']],
    ['Defekt oder verloren', 'regal', 'Hier liegt, was gesperrt ist.', ['funk|Funkgerät 9|Akku defekt|x', 'leiter|Leiter 2|gesperrt|x']]] },
  verwaltung: { n: 'Verwaltung', q: 'Sind alle Papiere gültig?', o: 'prof.verwaltung', ein: 'mitarbeiter', aus: 'qm', r: [
    ['Empfang', 'schalter', 'Eintritt und Austritt.', ['mensch|Neu|Eintritt am 02.01.|w', 'mappe|Akte|angelegt|ok']],
    ['Prüfbüro', 'buero', 'Noch nicht geprüft.', ['foto|Ausweis|vom Telefon|w', 'ausweis|Führerschein|ungeprüft|w']],
    ['Archiv', 'akten', 'Gültig.', ['mappe|61 Akten|vollständig|ok']],
    ['Fristenraum', 'tafel', 'Läuft in den nächsten 30 Tagen ab.', ['ausweis|Sicherungsschein|noch 12 Tage · 3 Schichten|w', 'uhr|G25|noch 26 Tage|w']],
    ['Erneuerung', 'postfach', 'Läuft diese Woche ab.', ['ausweis|Ersthelfer|bis Freitag|x']],
    ['Klärung', 'runde', 'Abgelaufen.', ['ausweis|Unterweisung|seit gestern abgelaufen|x']]] },
  qm: { n: 'QM', q: 'Wird sicher und richtig gearbeitet?', o: 'prof.qm', ein: 'verwaltung', aus: 'chefin', r: [
    ['Einweisungsraum', 'schulung', 'Vor dem Einsatz wird eingewiesen.', ['schild|Baustelle D|4 von 6 eingewiesen|w']],
    ['Annahme', 'hilfe', 'Hier kommt jede Meldung an.', ['signal|Unfall|Baustelle F · 11:14|x']],
    ['Bewertungsbüro', 'buero', 'Bewertet, Maßnahme fehlt.', ['mappe|Befund 12|Absperrung fehlte|w']],
    ['Werkraum', 'werkstatt', 'Die Maßnahme läuft.', ['werkzeug|Absperrung|wird gesetzt|b']],
    ['Prüfraum', 'pruef', 'Hat die Maßnahme gewirkt?', ['schild|Kontrolle|morgen 08:00|w']],
    ['Archiv', 'akten', 'Geschlossen.', ['mappe|11 Befunde|geschlossen|s']]] },
  kommunikation: { n: 'Kommunikation', q: 'Hat jede Nachricht eine Antwort?', o: 'ort.kanal', ein: 'mitarbeiter', aus: 'einsatzleitung', r: [
    ['Posteingang', 'postfach', 'Ungelesen.', ['brief|Nachricht|Ida M. · 07:12|w', 'brief|Mitteilung|an 14 Personen|ok'], 6],
    ['Antwortbüro', 'telefon', 'Eine Antwort fehlt.', ['brief|Frage|Schuhe Größe 44|w']],
    ['Arbeitsraum', 'antenne', 'Aus der Nachricht wurde eine Aufgabe.', ['mappe|Aufgabe|Bus später melden|b']],
    ['Ablage', 'akten', 'Erledigt.', ['mappe|52 Nachrichten|heute|s']]] },
  finanzen: { n: 'Finanzen', q: 'Kommt für jede belegte Stunde Geld?', o: 'prof.statistiker', ein: 'berichte', aus: 'chefin', r: [
    ['Vertragsraum', 'runde', 'Vertrag und Verbrauch.', ['mappe|Vertrag A|62 % verbraucht|ok']],
    ['Rechnungsbüro', 'buero', 'Rechnung fehlt.', ['blatt|38 Std.|belegt, nicht berechnet|w']],
    ['Posteingang', 'postfach', 'Zahlung erwartet.', ['rechnung|R-204|fällig am 29.12.|ok']],
    ['Mahnbüro', 'schalter', 'Zahlung überfällig.', ['rechnung|R-198|seit 14 Tagen|x']],
    ['Kasse', 'tresor', 'Bezahlt.', ['rechnung|R-196|bezahlt|ok']],
    ['Archiv', 'akten', 'Ohne Zahlung abgeschlossen.', ['mappe|2 Fälle|abgeschlossen|s']],
    ['Auswertung', 'tafel', 'Baustelle im Minus.', ['mappe|Baustelle D|Kosten höher als Erlös|x']]] },
  statistiker: { n: 'Statistiker', q: 'Stimmen die Zahlen, und was sagen sie?', o: 'prof.statistiker', ein: 'finanzen', aus: 'chefin', r: [
    ['Sortierraum', 'postfach', 'Kosten ohne Baustelle.', ['beleg|3 Belege|Baustelle fehlt|w']],
    ['Rechnungsbüro', 'buero', 'Rechnung fehlt: Ergebnis unvollständig.', ['rechnung|Baustelle B|Rechnung fehlt|w']],
    ['Auswertung', 'tafel', 'Im Minus.', ['mappe|Baustelle D|an der Fahrt entstanden|x']],
    ['Klärung', 'runde', 'Ein Befund ist offen.', ['signal|Verbrauch|V-09 zu hoch|w']],
    ['Archiv', 'akten', 'Vollständig.', ['mappe|KW 51|vollständig|s']]] },
  chefin: { n: 'Geschäftsführung', q: 'Was wartet auf meine Entscheidung?', o: 'prof.chefin', ein: 'qm', aus: 'einsatzleitung', r: [
    ['Vorzimmer', 'pult', 'Signale, die das Unternehmen binden.', ['signal|Unfall|Baustelle F|x', 'signal|7,5 Std.|Baustelle A gefährdet|w']],
    ['Finanzraum', 'tresor', 'Geld, das eine Freigabe braucht.', ['rechnung|Mahnung|R-198 · deine Freigabe|w']],
    ['Qualitätsraum', 'tafel', 'Qualität und Sicherheit.', ['schild|Maßnahme|läuft|b']],
    ['Chefbüro', 'runde', 'Entscheidungen auf dem Tisch.', ['blatt|Neuer Auftrag|Termin halten oder Team halten?|w']]] },
  signale: { n: 'Störungen', q: 'Was ist passiert, und bis wann muss es gelöst sein?', o: 'rk.stoerung', ein: 'mitarbeiter', aus: 'einsatzleitung', r: [
    ['Eingang', 'postfach', 'Ohne Frist.', ['signal|Hinweis|Zaun Baustelle C|w']],
    ['Warteraum', 'bank', 'In den nächsten Tagen.', ['uhr|TÜV V-15|in 9 Tagen|ok', 'uhr|Vertrag Haus 2|in 9 Tagen|w']],
    ['Leitstand', 'pult', 'Heute.', ['signal|Abwesenheit|Baustelle A · 06:00|x', 'signal|TÜV V-07|heute|x']],
    ['Krisenraum', 'runde', 'Überfällig.', ['signal|LN 97|seit 9 Tagen|x']]] },
  administrator: { n: 'Administrator', q: 'Kann jeder arbeiten, der es soll?', o: 'prof.master', ein: 'verwaltung', aus: 'zwilling', r: [
    ['Leitstand', 'server', 'Signale des Systems.', ['signal|Sicherung|heute 03:00 erfolgreich|ok']],
    ['Empfang', 'schalter', 'Mitarbeiter ohne Zugang.', ['ausweis|Neu|Zugang fehlt|w']],
    ['Verknüpfung', 'buero', 'Konto ohne Personalakte.', ['ausweis|Konto 71|ohne Akte|x']],
    ['Klärung', 'runde', 'Zwei Konten für eine Person.', ['ausweis|Konto 34|doppelt|w']]] },
  lohn: { n: 'Lohnbuchhaltung', q: 'Bleibt außen: sichtbar, nie gespielt, nie einstellbar.', o: 'prof.lohn', ein: 'berichte', aus: 'berichte', r: [
    ['Stunden kommen an', 'postfach', 'Freigegebene Stunden und Abwesenheiten kommen hier an.', ['blatt|45 Std.|freigegeben|ok', 'blatt|30 Std.|noch offen|w']],
    ['Lohnberechnung', 'geschlossen', 'Geschlossen. Der Zwilling liest keine Lohnabrechnung und ändert nichts.', [], 0, 1],
    ['Rückfrage', 'schalter', 'Nur eine Frage zu Stunden, nie ein Betrag.', ['brief|Frage|Pause am 18.12.|w']]] },
  zwilling: { n: 'Der Zwilling', q: 'Was sieht er, was schlägt er vor, was hat er getan?', o: 'zw.tuerme', ein: 'signale', aus: 'einsatzleitung', r: [
    ['Sinne', 'pult', 'Messen, was im Betrieb wirklich passiert.', ['signal|117 Signale|werden gelesen|ok', 'uhr|Quellen|34 von 36 · 12:49|ok', 'signal|Nicht gelesen|2 Quellen|w']],
    ['Vorausschau', 'radar', 'Schaut 28 Tage nach vorn.', ['uhr|Funkgeräte|Donnerstag|w', 'uhr|Zimmer|ab KW 3|w']],
    ['Vorschläge', 'tafel', 'Macht aus jeder Abweichung wenige Wege.', ['blatt|3 Wege|Ersatz Baustelle A|b']],
    ['Probe', 'probe', 'Probiert vorher aus, ohne zu ändern.', ['plan|Kopie 05:41|nichts geschrieben|b']],
    ['Hände', 'hand', 'Tut, was erlaubt ist, und meldet das Ergebnis.', ['hand|3 gefragt|Ersatz Baustelle A|ok', 'hand|Erinnert|LN 119|ok']],
    ['Stimme', 'stimme', 'Josan sagt jedem, was zu tun ist.', ['brief|14 Mitteilungen|heute|ok']],
    ['Gedächtnis', 'akten', 'Behält, was war und was es gebracht hat.', ['mappe|Lehre 6|früher nachfragen hilft|ok']],
    ['Regler', 'regler', 'Hält das Ziel und die Stufen 0 bis 4.', ['schild|Stufe 2|fragt, dann handelt|ok']]] },
};

/* Bahnhöfe, Brücken und Fundament */
const BHF = { g1: ['Beauftragt', 'Der Kunde beauftragt die Stunde.', 82.5], g2: ['Geplant', 'Eine Person, ein Ort, ein Tag.', 82.5], g3: ['Bestätigt', 'Der Mitarbeiter sagt zu.', 75], g4: ['Durchgeführt', 'Die Stunde ist geleistet.', 75], g5: ['Nachgewiesen', 'Der Nachweis ist unterschrieben zurück.', 60], g6: ['Freigegeben', 'Die Stunde ist freigegeben.', 45], g7: ['Bilanz', 'Was am Ende angekommen ist.', null] };
Object.entries(BHF).forEach(([id, [n, t, v]]) => { HAUS[id] = { n: 'Bahnhof ' + id[1] + ' · ' + n, q: t, o: id, offen: 1, f: '#63f7ce', bahnhof: +id[1], ein: id === 'g1' ? 'projektmanager' : 'g' + (id[1] - 1), aus: id === 'g7' ? 'chefin' : 'g' + (+id[1] + 1), r: [
  ['Kommt an', 'bahnsteig', 'Diese Stunden sind angekommen.', ['schicht|Mo 05|Baustelle B · 30 Std.|ok', 'schicht|Mo 06|Baustelle A · 15 Std.|' + (id === 'g3' ? 'w' : 'ok')]],
  ['Hier hakt es', 'schranke', id === 'g3' ? 'Eine Zusage fehlt: 7,5 Std. warten.' : id === 'g5' ? 'Eine Unterschrift fehlt: 15 Std. warten.' : id === 'g7' ? 'Zwei Rechnungen fehlen, darum noch keine Bilanz.' : 'Hier wartet gerade nichts.', id === 'g3' ? ['schicht|7,5 Std.|Baustelle A · Zusage fehlt|x'] : id === 'g5' ? ['blatt|LN 119|Unterschrift fehlt|x'] : id === 'g7' ? ['rechnung|2 fehlen|Baustelle B und D|w'] : [], 0, ['g3', 'g5', 'g7'].includes(id) ? 1 : 0],
  ['Geht weiter', 'bahnsteig', 'Diese Stunden sind durch.', ['schicht|weiter|' + (v == null ? 'noch nicht gelesen' : String(v).replace('.', ',') + ' Std.') + '|ok']]] }; });
const BRK = { person_regel: ['Person in Regel', 'Ruhezeit und Höchstdauer passen.', 'mitarbeiter'], einweisung: ['Person eingewiesen', 'Die Einweisung ist gelesen und gültig.', 'qm'], fahrzeug: ['Fahrzeug und Fahrer', 'Fahrzeug mit TÜV, Fahrer mit Führerschein.', 'fuhrpark'], fahrt: ['Fahrt', 'Jede Person hat einen Platz.', 'fahrgemeinschaft'], unterkunft: ['Unterkunft', 'Ein freies Bett für jede Nacht.', 'unterkunft'], material: ['Material', 'Geräte und Ausrüstung sind da.', 'material'], kraftstoff: ['Kraftstoff', 'Das Fahrzeug ist getankt.', 'kraftstoff'], system: ['System', 'App, Rechte und Daten sind da.', 'administrator'] };
const BRK_DING = { person_regel: ['mensch|Paul S.|11 Std. Ruhe · passt|ok', 'uhr|Ida M.|nur 9 Std. Ruhe|x'], einweisung: ['schild|Baustelle A|alle eingewiesen|ok', 'schild|Baustelle D|2 fehlen|w'], fahrzeug: ['wagen|V-12|bereit|ok', 'wagen|V-07|TÜV läuft ab|x'], fahrt: ['bus|B-2|5 von 8 Plätzen|ok', 'mensch|Nora F.|ohne Fahrt|w'], unterkunft: ['schluessel|Zimmer 4|frei|ok', 'schluessel|Zimmer 5|doppelt|x'], material: ['funk|6 Geräte|bereit|ok', 'funk|2 Geräte|fehlen Donnerstag|w'], kraftstoff: ['beleg|V-12|vollgetankt|ok', 'beleg|V-03|Beleg fehlt|w'], system: ['ausweis|61 Konten|in Ordnung|ok', 'ausweis|Konto 71|ohne Akte|w'] };
Object.entries(BRK).forEach(([k, [n, t, h]]) => { HAUS['bed.' + k] = { n: 'Brücke · ' + n, q: t, o: 'bed.' + k, offen: 1, f: '#83baff', ein: h, aus: 'baustelle', r: [
  ['Geprüft', 'pruef', 'Der Zwilling prüft jede Schicht der nächsten 28 Tage.', [BRK_DING[k][0]]], ['Schranke', 'schranke', 'Fehlt etwas, bleibt die Schranke unten. Sie nennt den Grund und wer hilft.', [BRK_DING[k][1]], 0, 1], ['Frei', 'gleis', 'Die Schicht darf über die Brücke.', ['schicht|23 von 24|Schichten sind frei|ok']]] }; });
const FUND = { netz: ['Netz der Abläufe', '705 Abläufe, 17 Funktionen: wo steht welcher?', [['Startet', 'pult', 'Ein Signal startet den Ablauf.', 'signal|Neue Baustelle|heute gestartet|ok'], ['Läuft', 'tafel', 'Schritt für Schritt, mit Frist.', 'uhr|23 Abläufe|im Plan|ok'], ['Hängt', 'schranke', 'Jemand hält auf. Der Zwilling erinnert.', 'uhr|Eintritt|seit 2 Tagen bei Verwaltung|x'], ['Fertig', 'akten', 'Jeder Schritt ist belegt.', 'mappe|41 Abläufe|diese Woche|s']]],
  kat: ['Katalog', '1535 Zeilen: wer bekommt was?', [['Meldungen', 'postfach', 'Was gesagt wird.', 'brief|Mitteilung|an ein Profil|ok'], ['Entscheidungen', 'runde', 'Wer entscheiden darf.', 'blatt|Freigabe|Geschäftsführung|ok'], ['Aktionen', 'hand', 'Was der Zwilling tun darf.', 'hand|Erinnern|Stufe 2|ok'], ['Empfänger', 'telefon', 'Jeder bekommt nur seinen Teil.', 'mensch|17 Profile|eigene Sicht|ok']]],
  'ort.fenster': ['Fenster der App', 'Jedes Fenster und sein Verhalten.', [['Zeigt', 'pult', 'Was das Fenster zeigt.', 'plan|52 Module|in der Stadt|ok'], ['Spielt vor', 'probe', 'Was es vorher durchspielt.', 'plan|Vorschau|vor dem Speichern|b'], ['Geschützt', 'schranke', 'Was nur mit Recht geht.', 'schild|Lohn|bleibt außen|s'], ['Erledigt', 'akten', 'Was gespeichert ist.', 'mappe|Verlauf|jede Änderung|s']]],
  'ort.zeit': ['Zeit', 'Stunde, Tag, Woche, Monat.', [['Stunde', 'pult', 'Was in der nächsten Stunde zählt.', 'uhr|05:55|Zusage Baustelle A|w'], ['Tag', 'tafel', 'Heute.', 'uhr|3 Fristen|heute|w'], ['Woche', 'tafel', 'Diese Woche.', 'schicht|KW 52|24 Schichten|ok'], ['Monat', 'radar', 'Lernen und Ziele.', 'mappe|Monat 12|Auswertung am 02.01.|s']]],
  'ort.umsetzung': ['Werkstatt', 'Was noch gebaut wird.', [['Idee', 'runde', 'Ein Vorschlag aus dem Betrieb.', 'blatt|Idee 8|wartet|w'], ['Im Bau', 'werkstatt', 'Wird gerade gebaut.', 'werkzeug|Regel 4|in Arbeit|b'], ['Probe', 'probe', 'Wird ausprobiert.', 'plan|Regel 3|im Probelauf|b'], ['In Betrieb', 'akten', 'Läuft in seinem Viertel.', 'mappe|Regel 1|in Betrieb|ok']]] };
Object.entries(FUND).forEach(([id, [n, q, r]]) => { HAUS[id] = { n, q, o: id, f: '#7fa0b8', ein: 'zwilling', aus: 'zwilling', r: r.map(([a, b, c, d]) => [a, b, c, [d], 0, b === 'schranke' ? 1 : 0]) }; });
/* 52 Module: jedes ein eigenes Haus in der Straße seines Gebäudes */
const MODART = { car: ['wagen', 'parkplatz'], bed: ['schluessel', 'bett'], doc: ['blatt', 'pruef'], user: ['mensch', 'telefon'], money: ['rechnung', 'tresor'], stock: ['paket', 'regal'], clock: ['uhr', 'tafel'], shield: ['schild', 'schulung'], chat: ['brief', 'telefon'], chart: ['mappe', 'tafel'], fuel: ['beleg', 'zapf'], memo: ['mappe', 'akten'], warn: ['signal', 'pult'], flag: ['plan', 'zeichen'], check: ['blatt', 'buero'] };
const MODIC = { einsatzsteuerung: 'clock', bestaetigung: 'user', durchfuehrung: 'check', zeitbefund: 'clock', zeitMeldung: 'clock', abwesenheit: 'user', antraege: 'chat', dispoteam: 'chat', ma_heute: 'user', ma_einreichen: 'doc', ma_profil: 'shield', ma_kraftstoff: 'fuel', ma_fahrgemeinschaft: 'car', ma_lesen: 'shield', anforderungen: 'check', arbeitsunfall: 'warn', bautagebuch: 'flag', ln: 'doc', postfach: 'doc', projekte: 'flag', projektierung: 'flag', anschlaege: 'shield', ablaeufe: 'clock', ketten: 'clock', koordination: 'check', aufgaben: 'check', tagesbericht: 'doc', kraftstoff: 'fuel', zuordnung: 'money', kosten: 'chart', wirtschaft: 'chart', defizit: 'warn', monat: 'clock', quartal: 'clock', bilanz: 'chart', fuhrpark: 'car', fahrgemeinschaft: 'car', material: 'stock', unterkunft: 'bed', stammdaten: 'user', datencenter: 'doc', audit: 'shield', notation: 'check', rechte_konto: 'shield', verlauf: 'memo', notifications: 'chat', chat: 'chat', assistent: 'chat', erfahrung: 'memo', diagnose: 'chart' };
MODULE.forEach(([id, n, haus, tut], k) => { const a = MODART[MODIC[id] || 'check'], [fig, mb] = a; HAUS['mod.' + id] = { n, q: tut, o: haus, modul: 1, ic: MODIC[id] || 'check', fig, r: [
  ['Kommt an', 'postfach', 'Neu aus der App, mit Quelle und Uhrzeit.', [fig + '|Neu|gerade eingegangen|w', 'brief|Hinweis|dazu|ok']], ['Der Zwilling prüft', mb === 'pruef' ? 'pult' : 'pruef', tut, [fig + '|In Prüfung|wird verglichen|b']], ['Entscheidung', mb, 'Wer entscheiden darf, sieht den Grund und die Wirkung.', [fig + '|Offen|wartet auf Antwort|w'], 0, k % 3 === 0 ? 1 : 0], ['Erledigt', 'akten', 'Belegt und im Verlauf.', ['mappe|Diese Woche|abgeschlossen|s']]] }; });
HAUS.projekte.r.forEach(r => { if (r[1] === 'kasse') r[1] = 'tresor'; }); HAUS.kraftstoff.r.forEach(r => { if (r[1] === 'kasse') r[1] = 'tresor'; });
