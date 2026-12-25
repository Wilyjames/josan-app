// 150 FRAGEN DES ALLTAGS, wie die Leitung sie sagt (S2, 25.12.2026 ; Chef, 17:02 : « er muss zuerst antworten »). Erfundene Namen der Übungswelt.
//   node scripts/wily-tafel-1225/fragen-alltag.mjs > saetze.json   (für saetze-hoeren.mjs und die Bank antwort-zuerst-1225.test.js)
export const TAG = `was kommt am 27. dezember auf uns zu
Was kommt morgen auf uns zu?
sag mir mal was am montag ansteht
was steht heute an
was ist nächste woche los
wie sieht der montag aus
wie schaut's nächste woche aus
wie sieht unser plan für morgen aus
wie ist der plan für montag
was steht am 28.12. im plan
was haben wir am dienstag
gibt es am montag probleme
ist für montag alles geklärt
ist der plan für nächste woche fertig
sind wir für montag gut aufgestellt
haben wir für montag genug leute
fehlt am montag noch jemand
wie viele leute arbeiten am montag
wer arbeitet am 28. dezember
wer ist morgen draußen
wer hat am montag frei
wer kann am dienstag noch arbeiten
wo sind wir am montag überall
auf welchen baustellen sind wir nächste woche
was läuft gerade in Musterstadt
wie läuft es in Testdorf
wann geht es in Musterstadt am montag los
bis wann arbeiten wir am montag in Musterstadt
wer ist am montag in Musterstadt der sakra
wer leitet am montag die baustelle Musterstadt
welche schichten sind noch nicht bestätigt
wer hat noch nicht zugesagt
wer hat abgesagt
welche posten sind nächste woche noch offen
wo fehlen uns leute
kommt Bruno am montag
wo ist Enno heute
was macht Alba am montag
wo arbeitet Alba nächste woche
wie viele stunden hat Enno diese woche
wer arbeitet am wochenende
haben wir an silvester schicht
wer arbeitet an neujahr
was war gestern los
hat gestern alles geklappt
gibt es heute abend noch schichten
wer hat nachtschicht
zeig mir wer morgen arbeitet
sag mir wer am montag fehlt
kannst du mir sagen was am dienstag los ist
erzähl mir was heute wichtig ist
ich will wissen wer am montag fährt
weißt du ob am montag alle da sind
was muss ich heute wissen
gib mir einen überblick über morgen`.split("\n");
export const LEUTE = `wer ist heute krank
wer fehlt heute
wer ist nächste woche im urlaub
wer hat urlaub beantragt
welche anträge sind offen
muss ich noch etwas genehmigen
wer hat zu viele stunden
wer hat zu wenig ruhezeit
wie viele mitarbeiter haben wir
wer ist neu bei uns
wessen vertrag läuft aus
wer hat bald geburtstag
wessen papiere laufen ab
wer hat keine gültige unterweisung
wer kann für Bruno am montag einspringen
wer hat bei uns einen führerschein
ist Alba am montag da
warum fehlt Bruno
wie lange ist Bruno noch krank
hat Enno seinen urlaub schon genehmigt bekommen
wie erreiche ich Enno
wer war diesen monat am meisten krank
wer ist unser bester mann in Musterstadt
wer hat heute noch nicht eingestempelt`.split("\n");
export const GELD = `wie viel umsatz haben wir diesen monat
wie viel geld bekommen wir noch
welche rechnungen sind offen
welche rechnungen sind überfällig
wer hat noch nicht bezahlt
welche baustelle macht verlust
welche baustelle bringt am meisten
was kostet uns der lohn diesen monat
was geben wir für kraftstoff aus
was kosten die unterkünfte
wie steht es um das geld
wie läuft das geschäft
haben wir diesen monat gewinn gemacht
was können wir abrechnen
welche leistungsnachweise fehlen
warum ist die rechnung für Musterstadt noch nicht raus
welcher kunde schuldet uns am meisten
sind die löhne fertig
wann wird der lohn bezahlt
wie teuer ist die baustelle Musterstadt
was hat uns der dezember gekostet
haben wir mehr umsatz als im november
wer bekommt noch tankgeld
welche kosten sind noch nicht zugeordnet`.split("\n");
export const DINGE = `welches auto ist morgen frei
wer hat den Kombi 3
wo steht der Bus 5
welche autos sind kaputt
wann muss der Kombi 3 zum tüv
fahren am montag alle mit
wer fährt am montag nach Musterstadt
hat jeder am montag ein auto
wann fahren wir am montag los
welche betten sind frei
wer braucht nächste woche ein bett
wo schläft Bruno
haben wir genug absperrgitter
was müssen wir bestellen
fehlt material für montag
welche tankbelege fehlen
wo ist das funkgerät
ist die bestellung schon da`.split("\n");
export const FUEHRUNG = `was muss ich heute entscheiden
was ist dringend
was brennt gerade
gibt es etwas neues
was ist heute schon passiert
welche aufgaben sind offen
was habe ich vergessen
wer ist überfällig
welche mängel sind offen
gab es diese woche einen unfall
wann ist das nächste audit
welche projekte laufen
wie steht das projekt Übung Eins
welche projekte sind zu spät
welche nachträge sind offen
was sagt der zwilling
was schlägst du mir vor
was soll ich als erstes machen
wo haben wir gerade ein risiko
was kann morgen schiefgehen
warum ist Musterstadt rot
was hat sich seit gestern geändert
wer hat heute was gemacht
wie geht es der firma
sind wir im zeitplan
was fehlt für montag
wer kümmert sich um Testdorf
was hat der kunde Eins gesagt
habe ich neue nachrichten
welche termine habe ich diese woche`.split("\n");
export const ALLE = [...TAG, ...LEUTE, ...GELD, ...DINGE, ...FUEHRUNG];
if (import.meta.url === `file://${process.argv[1]}`) { const d = (process.argv[2] || "chefin").split(","); process.stdout.write(JSON.stringify(d.flatMap((drole) => ALLE.map((satz, i) => ({ id: `${drole.slice(0, 4)}${i + 1}`, drole, satz }))), null, 0)); }
