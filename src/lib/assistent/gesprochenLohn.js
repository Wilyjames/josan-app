// ============================================================
//  JOSAN · DIE FRAGEN DES LOHNS, WIE MAN SIE STELLT (A5, 24.12.2026 ; clé josan:zwilling_eins_1223 : gesprochen.js la connaît). PUR.
//  Quarante phrases tapées dans l'app par la Lohnbuchhaltung et la Geschäftsführung : celles-ci répondaient à côté, ou pas du tout. Lues avant gesprochenMehr.js.
//  Aucun droit ici : la question visée porte le sien (darfLohnGeld). LOHN : le même mot veut dire autre chose dans un autre métier.
// ============================================================
const MONATE = "(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)";
const LOHN = ["lohn", "chefin", "master"], NOCH = "(?: schon| noch| bereits| gerade| denn)*", ALS = "(?: als .+)?";
export const lohnSaetze = ({ B, Z, ZEIT }) => {
  /** Le mois, dit comme on le dit au Lohn : « im November », « für November », « vom November », « November ». */
  const MUSS = `((?:${ZEIT.slice(4, -3)}| (?:für |vom |von |des )?(?:den |diesen |letzten )?(?:monat )?${MONATE}(?: 20\\d\\d)?))`, M = `${MUSS.slice(0, -1)}?)`;
  const person = (quelle, neu, stelle = 1, nur = null) => [...B(quelle, neu, nur), stelle];
  const GELD = "(?:lohn|gehalt|netto|netto-?lohn|brutto|brutto-?lohn|auszahlung|abrechnung|lohnabrechnung)", ANDERS = "(?:kleiner|größer|niedriger|höher|weniger|mehr|anders|geringer|gesunken|gestiegen|so niedrig|so hoch|so wenig|so viel)";
  return [
    // Der Monat
    B(`(?:ist|sind|wurde)(?: der| die)?(?: lohn| lohn-?monat| monat| abschluss)?(?: für| vom| von)?(?: den)? (${MONATE}(?: 20\\d\\d)?)${NOCH} (?:geschlossen|abgeschlossen|zu|offen|fertig)`, Z("lohn-f2", "geschlossen im $1"), LOHN),
    B(`ist (?:der )?(letzte|dieser)(?: lohn-?)? ?monat${NOCH} (?:geschlossen|abgeschlossen|zu|offen|fertig)`, Z("lohn-f2", "geschlossen $1n monat"), LOHN),
    B(`was (?:muss|soll|kann) ich(?: heute| jetzt| noch| alles)* (?:im|beim|für den|für die) (?:lohn|abrechnung|lohnabrechnung)(?: noch| alles)* (?:machen|tun|erledigen)`, Z("lohn-f2"), LOHN),
    B(`was (?:ist|steht|bleibt|fehlt)(?: heute| jetzt| mir| noch)* (?:im|beim|für den|für die) (?:lohn|abrechnung|lohnabrechnung)(?: noch| alles)*(?: zu tun| zu machen| an| offen)?${M}`, Z("lohn-f2", "$1"), LOHN),
    B(`(?:wer hat|von wem wurde)(?: den| der)?(?: lohn| lohn-?monat| monat)? ?(${MONATE}(?: 20\\d\\d)?)${NOCH} (?:geschlossen|abgeschlossen|zugemacht)`, Z("lohn-f2", "geschlossen wer im $1"), LOHN),
    B(`(?:wann|seit wann) (?:wurde|ist|haben wir)(?: der| den)?(?: lohn| lohn-?monat| monat)? ?(${MONATE}(?: 20\\d\\d)?)${NOCH} (?:geschlossen|abgeschlossen|zugemacht|zu)(?: worden)?`, Z("lohn-f2", "geschlossen wann im $1"), LOHN),
    B(`(?:wann|bis wann) (?:ist|kommt|läuft|startet|muss|soll)(?: der| den| die)?(?: nächste| nächsten)? ?(?:lohnlauf|lohnabrechnung|abrechnung|lohn|lohn-?monat|monat|${MONATE})(?: 20\\d\\d)?(?: (?:spätestens )?(?:abgeschlossen|geschlossen|fertig|zu|durch)(?: sein| werden)?)?`, Z("koo-f7", "lohnlauf"), LOHN),
    B(`(?:wie hoch|was) ist(?: der| unser)?(?: gesetzliche| aktuelle)* mindestlohn(?: gerade| jetzt| aktuell)?`, Z("koo-f7", "mindestlohn")),
    B(`(?:was (?:ist|bedeutet|heißt)|was (?:ist|bedeutet) (?:die|eine)|erklär(?:e)? mir(?: die)?) ?(?:eine |die )?aufstockung(?: auf 8 (?:h|stunden))?`, Z("koo-f7", "aufstockung")),
    B(`(?:wie viele|wieviele) (?:leute|personen|mitarbeiter|kollegen) (?:bekommen|kriegen|haben|stehen)${M}(?: einen| eine| im)? ?(?:lohn|gehalt|geld|abrechnung|lohnabrechnung)${M}`, Z("lohn-f14", "anzahl $1$2"), LOHN),
    B(`wer ist(?: bei uns| gerade| ganz)* neu(?: hier| bei uns| dabei| im team)? und (?:braucht|hat|bekommt)(?: noch)? (?:einen|keinen) (?:vertrag|arbeitsvertrag)`, Z("pers-f18", "ohne"), LOHN),
    B(`wie hoch (?:sind|waren|ist|war)(?: die| unsere| der)? (?:lohnkosten|personalkosten|lohnsumme|löhne|gesamtlohn)${M}(?: insgesamt| zusammen)?`, Z("lohn-f14", "$1"), LOHN),
    B(`(?:sind|waren|ist|war)(?: die| unsere| der)? (?:lohnkosten|personalkosten|lohnsumme|löhne|lohn)(?: im| in)? ?(${MONATE})?(?: 20\\d\\d)? (?:höher|niedriger|gestiegen|gesunken|mehr|weniger|teurer|billiger)(?: geworden)?(?: als (?:im |der |den |in )?(?:${MONATE}|vormonat|letzten monat|monat davor|davor|vorher))?`, Z("lohn-f13", "summe im $1"), LOHN),
    B(`(?:wie viele|wieviele) stunden (?:wurden|sind|haben wir|hat der lohn)${M}(?: insgesamt| zusammen)? (?:abgerechnet|bezahlt|gezählt)${M}`, Z("lohn-f14", "stunden $1$2"), LOHN),
    person(`(?:wie viele|wieviele) (nacht|sonntags|feiertags)stunden (?:hatte|hat|machte|bekam|bekommt) (.+?)${M}(?: gemacht| gearbeitet| bezahlt bekommen)?${M}`, Z("lohn-f21", "art $1 〔$2〕$3$4"), 2, LOHN),
    B(`(?:wer|welche[rs]? (?:mitarbeiter|person|personen|leute)) (?:hat|haben|bekommt|bekam|bekamen|kriegt)${M}(?: einen| den)? (nacht|sonntags|feiertags)zuschlag(?: bekommen| gekriegt| erhalten)?${M}`, Z("lohn-f21", "art $2 $1$3"), LOHN),
    B(`(?:wer|welche[rs]? (?:mitarbeiter|person|personen|leute)) (?:hat|haben|machte|machten)${M} (?:sonntagsarbeit|sonntagsdienst|sonntagsschichten|am sonntag gearbeitet)(?: gemacht| gehabt| geleistet)?${M}`, Z("lohn-f22", "$1$2"), LOHN),
    B(`(?:wie viel|was)(?: an)? urlaubsgeld (?:bekommt|kriegt|hat|bekam|gibt es)(?: .+)?`, Z("koo-f7", "urlaubsgeld")),
    B(`(?:wer|welche[rs]? (?:mitarbeiter|person|personen|leute)) (?:hat|haben)(?: seine| ihre| die)? (?:lohn-?)?abrechnung(?: noch)?(?: nicht)? (?:gelesen|geöffnet|angesehen|gesehen)`, Z("koo-f7", "abrechnunggelesen")),
    B(`(?:was ist|wo liegt|worin liegt|erklär(?:e)? mir)(?: bitte)?(?: der| den)? unterschied (?:zwischen|von) brutto und (?:auszahlung|netto|dem netto)`, Z("koo-f7", "brutto")),
    B(`wie (?:rechnet|zählt|behandelt|berechnet)(?: der| die)? (?:lohn|app|abrechnung|lohn-monat)(?: die| eine)? pausen?`, Z("koo-f7", "lohnpause")),
    B(`(?:wird|werden|zählt|zählen)(?: die| eine)? pausen?(?: im lohn| beim lohn)? (?:bezahlt|abgezogen|mitgezählt|mit|zum lohn)`, Z("koo-f7", "lohnpause")),
    B(`(?:welche|wessen) (?:stundensätze|stundenlöhne|lohnsätze) (?:haben sich|wurden|sind)(?: zuletzt| diesen monat| im .+)? (?:geändert|erhöht|angepasst)(?: worden)?`, Z("koo-f7", "satzgeaendert")),
    B(`(?:wer|welche[rs]? (?:mitarbeiter|person)) hat(?: zuletzt)? (?:einen neuen stundensatz|eine lohnerhöhung|mehr lohn) (?:bekommen|gekriegt|erhalten)`, Z("koo-f7", "satzgeaendert")),
    B(`(?:wie viel|was) haben wir${M}(?: insgesamt| zusammen)?(?: an| für)?(?: die| den)? (?:lohn|löhne|löhnen|gehalt|gehälter|gehältern)${M}(?: insgesamt)? (?:gezahlt|bezahlt|ausgezahlt|überwiesen|ausgegeben)${M}`, Z("lohn-f14", "$1$2$3"), LOHN),   // salve 6 (A5, 24.12.)
    B(`(?:wer|welche (?:mitarbeiter|personen|leute)|wie viele(?: leute| personen| mitarbeiter)?) (?:verdient|verdienen|bekommt|bekommen|liegt|liegen|ist|sind|arbeitet|arbeiten)${M} (?:unter|unterm|weniger als|für weniger als)(?: dem| den)? mindestlohn${M}`, Z("koo-f7", "mindestlohn")),
    person(`(?:wie viele|wieviele) (?:überstunden|plusstunden) (?:hat|hatte|macht|machte|bekommt) (.+?)${M}(?: gemacht| bekommen| angesammelt)?${M}`, Z("lohn-f14", "ueberstunden 〔$1〕$2$3"), 1, LOHN),
    B(`(?:wie viel|was) (?:zahlen|zahlten|überweisen|überwiesen) wir${M}(?: insgesamt| zusammen| an lohn| an löhnen)* aus${M}`, Z("lohn-f14", "$1$2"), LOHN),
    B(`(?:hat|haben)(?: denn| schon)? (?:jeder|jede|alle|jeder mitarbeiter|alle mitarbeiter|alle leute)${M}(?: schon)? (?:seinen|ihren|den|sein|ihr) (?:lohn|geld|gehalt)${M}(?: schon)? (?:bekommen|erhalten|gekriegt)${M}`, Z("lohn-f16", "bezahlt$1$2$3"), LOHN),
    B(`(?:wer hat|bei wem (?:sind|gibt es))(?: noch)? offene (?:ist-?zeiten|arbeitszeiten|zeiten)(?: offen)?`, "Welche Ist-Zeiten fehlen noch", LOHN),
    B(`was (?:muss|soll|kann) ich(?: noch)? vor dem (?:abschluss|monatsabschluss|lohnabschluss)(?: noch)?(?: alles)? (?:machen|tun|erledigen|prüfen)`, Z("lohn-f2"), LOHN),
    B(`welche (?:monate|lohn-?monate) sind(?: noch)? (?:offen|nicht geschlossen|nicht abgeschlossen|geschlossen|abgeschlossen)`, "Wie steht der Monatsabschluss", LOHN),
    person(`(?:wie viel|was)(?: an)? (kraftstoff|sprit|benzin|diesel|vorschuss|schaden|schäden) (?:wird|wurde|bekommt|bekam) (.+?)${M} (?:abgezogen|ab)(?: bekommen)?${M}`, Z("lohn-f14", "abzug 〔$2〕$3$4"), 2),
    B(`wer (?:hat|hatte|bekommt|bekam)${M} (?:einen |eine |den )?(schaden|schäden|kraftstoff|sprit|vorschuss)(?: vom lohn| vom gehalt)? abgezogen(?: bekommen)?${M}`, Z("lohn-f14", "abzuege $2 $1$3")),
    B(`(?:wie viele|welche) feiertage (?:hat|hatte) der (${MONATE}(?: 20\\d\\d)?)`, Z("lohn-f22", "feiertage im $1")),
    B(`(?:wie viele|welche) feiertage (?:gibt es|gab es|sind|liegen|haben wir)${M}`, Z("lohn-f22", "feiertage$1")),
    B(`was verdient (?:ein|eine|der|die) (?!lohn)[a-zäöüß-]+(?: bei uns| pro stunde| in der stunde)?`, Z("koo-f7", "satzfunktion"), LOHN),
    B(`was (?:ist|bedeutet|heißt)(?: das| die)? (?:brutto|auszahlung)(?: im lohn(?:-monat)?)?`, Z("koo-f7", "brutto")),
    // Stunden und Schichten
    B(`(?:welche|wie viele|gibt es|sind|haben wir)${M}(?: noch| offene| alle| die)* (?:ist-?zeiten|arbeitszeiten|stundenzettel)(?: sind| gibt es| habe ich| haben wir| muss ich| müssen wir| soll ich)?${M}${NOCH}(?: alle)? ?(?:offen|da|vollständig|prüfen|zu prüfen|entscheiden|zu entscheiden|freigeben|bestätigen|ungeprüft|nicht geprüft|nicht bestätigt)?${M}`, "Welche Ist-Zeiten fehlen noch$1$2$3"),
    B(`(?:wer|welche[rs]? (?:mitarbeiter|person|personen|leute)) (?:hat|haben|hatte|hatten|kommt auf)${M} zu wenig(?:e)? stunden(?: gearbeitet| gemacht)?${M}`, Z("lohn-f6", "unter plan $1$2"), LOHN),
    B(`(?:wer|welche[rs]? (?:mitarbeiter|person|personen|leute)) (?:hat|haben|hatte|hatten|macht|machte|bekommt)${M}(?: die meisten| viele)? (?:überstunden|plusstunden)(?: gemacht| bekommen| bezahlt)*${M}`, Z("lohn-f14", "ueberstunden $1$2"), LOHN),
    B(`(?:welche|wie viele|gibt es|bei wem sind) (?:schichten|einsätze) ?(?:zählen|laufen|stehen|sind|haben|die)?${M}(?: zählen)? (?:mit|auf|für|bei|zu|nur)? ?(?:null|0|0,00) ?(?:euro|€)?(?: zählen| stehen)?${M}`, Z("lohn-f17", "$1$2"), LOHN),
    B(`(?:welche|wie viele|gibt es) (?:schichten|einsätze) (?:sind|haben|zählen|gibt es)?${M} ?(?:ohne|keinen) (?:stundensatz|stundenlohn|lohnsatz|satz)${M}`, Z("lohn-f17", "$1$2"), LOHN),
    person(`(?:welchen|was für einen|wie hoch ist der|wie viel|was ist der) (?:stundenlohn|stundensatz|lohnsatz)(?: hat| bekommt| kriegt| verdient| von| für)* (.+?)(?: gerade| jetzt| aktuell)?`, Z("lohn-f17", "satz 〔$1〕")),
    // Z0 24.12 : « Wie viel kostet eine Stunde von … » : der Satz einer Person ; wer Beträge des Lohns nicht sieht, bekommt keinen und kann fragen lassen
    person(`(?:was|wie viel) kostet(?: uns)?(?: denn)? (?:eine|die|jede) (?:arbeits)?stunde (?:von|mit|bei) (.+)`, Z("lohn-f17", "satz 〔$1〕")),
    person(`(?:was|wie viel) kostet(?: uns)? (?!(?:der|die|das|ein|eine|einen|unser|unsere) )(.+?) (?:pro|je|in der|die) stunde`, Z("lohn-f17", "satz 〔$1〕")),
    person(`(?:was|wie viel(?:e)?)(?: stunden)? (?:steht|ist|sind|hat|stehen) (?:auf dem|im|beim) (?:stundenkonto|zeitkonto|arbeitszeitkonto|azk) (?:von |für )?(.+)`, Z("lohn-f8", "〔$1〕")),
    person(`wie (?:steht|ist|sieht)(?: es mit)?(?: das| dem)? (?:arbeitszeitkonto|azk|zeitkonto|stundenkonto)(?: von| für| bei)? (.+?)(?: aus)?`, Z("lohn-f8", "konto 〔$1〕")),   // A5 24.12 : das Konto, wie es der Lohn-Monat rechnet
    person(`(?:wie viele|wieviele) (?:minusstunden|fehlstunden) (?:hat|hatte|macht) (.+?)${M}`, Z("lohn-f8", "minus 〔$1〕$2"), 1, LOHN),
    B(`(?:wer|welche (?:mitarbeiter|personen|leute)) (?:hat|haben|macht|machen)${M} (?:minusstunden|fehlstunden|minus)${M}`, Z("lohn-f8", "minus$1$2"), LOHN),
    B(`(?:wer|welche (?:mitarbeiter|personen|leute)) (?:liegt|liegen|ist|sind|bleibt|bleiben)${M} unter(?: dem| seinem| ihrem)? soll${M}`, Z("lohn-f8", "minus$1$2"), LOHN),
    B(`(?:wer|welche (?:mitarbeiter|personen|leute)) (?:hat|haben)${M} (?:stunden|etwas|was) auf dem (?:arbeitszeitkonto|azk|zeitkonto|stundenkonto|konto)${M}`, Z("lohn-f8", "konto$1$2"), LOHN),
    B(`(?:zeig|zeige|nenn|nenne)(?: mir)?(?: bitte)?(?: die| alle)? (?:arbeitszeitkonten|zeitkonten|stundenkonten|azk-?konten|azk-?stände)${M}`, Z("lohn-f8", "konto$1"), LOHN),
    person(`(?:wie viele stunden|was) hat (.+?)(?: noch| gerade)? auf (?:dem|seinem|ihrem) (?:stundenkonto|zeitkonto|arbeitszeitkonto|konto|azk)`, Z("lohn-f8", "〔$1〕")),
    B(`(?:zeig(?:e|t)?(?: mir| uns)?|welche|wo sind|gibt es|wer hat)(?: bitte)?(?: die| alle| eine| gerade)* ?(?:azk|stundenkonto|zeitkonto|arbeitszeitkonto)[- ]?abweichung(?:en)?(?: an| gibt es| sind offen| offen)?`, Z("lohn-f8", "azk abweichung"), LOHN),
    B(`(?:(?:nimm|nehmt|lass|streich|streiche|entfern|entferne|rechne)(?: bitte)?|bitte) (?:die |alle |den )?(?:zukunft|künftigen schichten|zukünftigen schichten|schichten nach heute|schichten in der zukunft)(?: bitte)? (?:aus dem (?:lohn-?)?monat(?: raus| heraus)?|aus dem lohn(?: raus| heraus)?|raus|heraus|weg)`, Z("lohn-f8", "schichten nach heute"), LOHN),
    B(`(?:zählen|zählt|sind|werden)(?: denn)?(?: die| schon)* (?:schichten nach heute|schichten in der zukunft|künftige schichten|zukünftige schichten|künftigen schichten|zukünftigen schichten|zukunft)(?: schon| bereits| mit| im lohn| im monat| im lohn-monat)*(?: gezählt| mitgezählt| mit)?`, Z("lohn-f8", "schichten nach heute"), LOHN),
    // Eine Person
    person(`(?:hat|macht|bekommt) (.+?)${M}(?: viele| bezahlte)? (?:überstunden|plusstunden)(?: gemacht| bekommen)?${M}`, Z("lohn-f14", "ueberstunden 〔$1〕$2$3"), 1, LOHN),
    person(`was fehlt(?: noch| denn)?${M} (?:bei|für|von) (.+?)${M}`, Z("lohn-f16", "〔$2〕$1$3"), 2, LOHN),
    person(`(?:wie viele|wieviele) stunden (?:hat|bekommt|bekam) (.+?)${M} (?:abgerechnet|bezahlt bekommen|bezahlt gekriegt|im lohn|in der abrechnung)${M}`, Z("lohn-f14", "stunden 〔$1〕$2$3"), 1, LOHN),
    person(`(?:warum|wieso|weshalb) (?:ist|war|fällt|hat sich)(?: das| der| die)? ${GELD}(?: von| für| bei)? (.+?)${M} ${ANDERS}(?: aus)?${M}${ALS}`, Z("lohn-f13", "netto 〔$1〕$2$3")),
    person(`(?:wie hoch|was) (?:ist|war)(?: das| der| die)? (?:netto|netto-?lohn|brutto|brutto-?lohn|gehalt|auszahlung)(?: von| für| bei)? (.+?)${M}`, Z("lohn-f14", "netto 〔$1〕$2")),
    person(`(?:hat|haben|bekam|bekommt|verdient) (.+?)${M} zu (?:wenig|viel)(?: lohn| geld| gehalt)?(?: bekommen| gekriegt| verdient)?${M}`, Z("lohn-f3", "〔$1〕$2$3"), 1, LOHN),
    person(`(?:warum|wieso|weshalb) (?:bekommt|hat|kriegt|steht bei|verdient) (.+?)${M} (?:null|0|0,00|kein|keinen)(?: euro| €| geld| lohn)`, Z("lohn-f17", "〔$1〕$2"), 1, LOHN),
    person(`(?:wie viel(?:e)?|was|welche)(?: an)? ?(?:zuschlag|zuschläge|nachtzuschlag|nachtzuschläge|sonntagszuschlag|feiertagszuschlag)(?: hat| bekommt| kriegt| bekam)+ (.+?)${M}(?: bekommen)?`, Z("lohn-f21", "〔$1〕$2"), 1, LOHN),
    person(`(?:stimmt|passt)(?: das| der| die)? ${GELD}(?: von| für| bei)? (.+?)${M}`, Z("lohn-f3", "〔$1〕$2"), 1, LOHN),
    person(`(?:lohn|abrechnung|lohnabrechnung)(?: von| für)? (.+?)${M}`, Z("lohn-f14", "〔$1〕$2"), 1, LOHN),
    person(`(?:zeig|zeige|gib|such|öffne|wo ist|wo finde ich|gibt es|hat)(?: mir)?(?: den| der| einen| schon)* (?:nachweis|stundennachweis|stundenzettel|lohnnachweis) (?:von|für) (.+?)${MUSS}`, Z("lohn-f11", "〔$1〕$2"), 1, LOHN),
    person(`(?:wie viel|was|welche)(?: an| geld für)? ?(?:vma|verpflegungsmehraufwand|verpflegungsmehraufwendungen|verpflegungspauschale|spesen|auslöse|verpflegung) (?:hat|bekommt|bekam|kriegt|steht) (.+?)${M}(?: bekommen| zu)?`, Z("lohn-f19", "〔$1〕$2")),
    B(`(?:wie hoch (?:ist|sind|war|waren)|wie viel (?:ist|sind|zahlen wir an|kostet|kosten)|was kostet|was kosten|wer (?:hat|bekommt|bekam))(?: uns)?(?: der| die| das)? (?:vma|verpflegungsmehraufwand|verpflegungsmehraufwendungen|verpflegungspauschalen?)${M}(?: bekommen)?`, Z("lohn-f19", "$1")),
    // Abzüge
    B(`(?:wie viel(?:e)?|was)(?: an| für)?(?: (kraftstoff|sprit|benzin|diesel|vorschuss|vorschüsse|schaden|schäden|fuhrpark))? (?:wird|werden|wurde|wurden|geht|gehen|ziehen wir|haben wir)${M}(?: insgesamt| den leuten| allen)?(?: vom| von den| an) (?:lohn|löhnen|gehalt)(?: insgesamt)?${M} (?:abgezogen|ab|einbehalten)(?: worden)?`, Z("lohn-f14", "abzuege $1 $2$3")),
    B(`(?:wem|bei wem) (?:wird|werden|wurde|wurden|geht|ziehen wir)${M}(?: etwas| was| geld)?(?: (?:für |wegen )?(kraftstoff|sprit|benzin|diesel|vorschuss|schaden|fuhrpark))?(?: vom (?:lohn|gehalt))?${M} (?:abgezogen|ab|einbehalten)`, Z("lohn-f14", "abzuege $2 $1$3")),
    B(`(?:welche abzüge (?:gibt es|haben wir|sind)|wer (?:hat|hatte)(?: einen)? (?:abzug|abzüge)|wie hoch (?:sind|waren) (?:die |alle )?abzüge)${M}(?: im lohn)?`, Z("lohn-f14", "abzuege $1")),
    // Bezahlt, ohne zu arbeiten
    B(`wer (?:war|ist|hat|bekommt|bekam|kriegt|hatte)(?=.*(?:lohnfortzahlung|entgeltfortzahlung))${M}.*?${M}`, Z("lohn-f14", "fortzahlung $1$2")),
    B(`(?:wie hoch (?:ist|war)|wie viel (?:ist|war|kostet)|was kostet)(?: uns)?(?: die)? (?:lohnfortzahlung|entgeltfortzahlung)${M}`, Z("lohn-f14", "fortzahlung $1")),
    B(`welche zeiten (?:muss ich|müssen wir|sind)${NOCH} (?:prüfen|entscheiden|freigeben|offen|zu prüfen)`, "Welche Ist-Zeiten fehlen noch", LOHN),
    // Je Baustelle
    [...B(`(?:wie viel|was|wie hoch (?:ist|sind|war|waren))(?: an)?(?: der| die)? (?:lohn|löhne|lohnkosten|personalkosten)(?: zahlen wir| zahlten wir| kostet uns| kosten uns| haben wir| fällt| fallen)?(${M} (?:für|auf|in|bei|an) (?:der |die |das |dem )?(?:baustelle )?(.+?))${M}(?: an)?`, Z("lohn-f14", "ort 〔$3〕 $2$4"), LOHN), (g, w) => w.ist(g.replace(/^.*?\b(?:für|auf|in|bei|an) (?:der |die |das |dem )?(?:baustelle )?/i, "").trim(), w.orte)],
    B(`(?:welche baustelle (?:kostet|kostete|hat)${M}(?: uns)?(?: am meisten| den meisten| die höchsten| viel)? ?(?:an )?(?:lohn|löhne|lohnkosten|personalkosten)|(?:lohn|löhne|lohnkosten|personalkosten) (?:je|pro) baustelle|wie (?:verteilt sich|verteilen sich) (?:der lohn|die löhne)${M} (?:auf die|nach) baustellen)${M}`, Z("lohn-f14", "ort $1$2$3"), LOHN),
    // Alle Personen
    B(`(?:was ist|wie (?:hoch|groß) ist|wie viel ist|sag mir|gib mir)(?: denn)? (?:die )?(?:summe|gesamtsumme) (?:der|aller|von allen) (?:löhne|löhnen|gehälter)${M}`, Z("lohn-f14", "$1"), LOHN),
    B(`(?:welche|wie viele|wessen) (?:lohn-?)?abrechnung(?:en)?(?: fehlt| fehlen| ist| sind)+${NOCH}(?: nicht)?(?: da| offen| abgelegt)?${M}${NOCH}`, Z("lohn-f20", "$1"), LOHN),
    B(`(?:welche|wie viele|gibt es|haben wir)(?: an)? (?:spesen|auslösen|verpflegungsgelder|vma)(?: gibt es| haben wir| zahlen wir| sind(?: da| angefallen)?)?${M}`, Z("lohn-f19", "$1"), LOHN),
    B(`wer (?:hat|hatte|nahm|war)${M} (?:unbezahlten urlaub|unbezahlt frei|unbezahlt im urlaub)(?: gehabt| genommen)?${M}`, Z("pers-f20", "$1$2")),
    B(`wer ist(?: bei uns| gerade| ganz)* neu(?: hier| bei uns| dabei| im team)?(?: und (?:braucht|hat|bekommt)(?: noch)? (?:einen|keinen) (?:vertrag|arbeitsvertrag))?${M}`, Z("pers-f10", "$1")),
    B(`(?:was|wie viel) (?:kostet|kostete|kosten|zahlen|zahlten|bezahlen)(?: uns| wir)?${M}(?: der| die| den)?${M}(?: an| für)?(?: den| die)? (?:lohn|löhne|löhnen|gehalt|gehälter|gehältern)${M}(?: insgesamt)?`, Z("lohn-f14", "$1$2$3"), LOHN),
    // 25.12.2026 (Z4) : « Wer fehlt noch im Lohnlauf? » heißt, wessen Lohn noch nicht frei ist, nicht wer heute abwesend ist
    B(`(?:wer|welche[rs]? (?:mitarbeiter|person|personen|leute)) (?:fehlt|fehlen)(?: mir| uns| noch| denn| alles)* (?:im|beim|für den|in der) (?:lohn|lohnlauf|lohn-?monat|lohnabrechnung)(?: noch)?${M}`, Z("lohn-f16", "$1")),
    B(`(?:was|welcher schritt) (?:ist|steht|fehlt|bleibt|kommt)(?: jetzt| mir| uns| noch| denn| alles)* (?:im|beim|für den) (?:lohnlauf|lohn-?monat)(?: noch| alles)*(?: zu tun| zu machen| an| offen)?${M}`, Z("lohn-f2", "$1")),
    B(`(?:was|welcher)(?: ist| kommt)?(?: jetzt)?(?: der| als)? nächste[rs]? (?:schritt )?(?:ist )?(?:im|beim|für den) (?:lohn|lohnlauf|lohn-?monat)`, Z("lohn-f2")),
    person(`(?:warum|wieso|weshalb) (?:verdient|bekommt|kriegt|hat) (.+?)${M} (?:so |zu )(?:viel|wenig)(?: geld| lohn)?(?: bekommen| gekriegt| verdient)?${M}`, Z("lohn-f13", "netto 〔$1〕$2$3")),
    B(`(?:wer|welche[rs]? (?:mitarbeiter|person|personen|leute)) (?:fehlt|fehlen|ist|sind|steht|stehen)(?: noch| nicht| alles)* (?:in|bei) (?:der |dem )?datev(?:-?(?:datei|export|liste))?${M}(?: nicht)?(?: drin)?`, Z("lohn-f16", "$1"), LOHN),
    B(`(?:wer|welche[rs]? (?:mitarbeiter|person|personen|leute)|wem|bei wem) (?:hat|haben|fehlt|fehlen|ist|braucht)(?: noch| eine| die| keine)* (?:datev-?)(?:personal-?)?(?:nummer|nr|pnr)(?: noch| nicht)*`, Z("lohn-f10", "nummer"), LOHN),
    B(`(?:welche|fehlen|gibt es|fehlt)(?: noch| eine| die)* datev-?(?:personal-?)?nummern?(?: fehlen| fehlt| noch)*`, Z("lohn-f10", "nummer"), LOHN),
    B(`(?:wann|bis wann) (?:bekommen|kriegen|bekommt|kriegt)(?: die leute| alle| die mitarbeiter| unsere leute)?(?: ihr| ihren| das| den)? (?:geld|lohn|gehalt)${M}`, Z("lohn-f16", "bezahlt $1"), LOHN),
    B(`(?:wer|welche[rs]? (?:mitarbeiter|person|personen|leute)) (?:verdient|bekommt|kriegt|hat)${M}(?: viel| deutlich| plötzlich)? (mehr|weniger)(?: geld| lohn)?(?: bekommen| verdient)?${M}(?: als (?:im |den |der |in )?(?:letzten|vorigen|vergangenen|vor)-?(?: monat|monat)(?: davor)?| als davor| als sonst| als vorher)`, Z("lohn-f13", "vergleich $2 $1$3")),
    B(`(?:wer|welche[rs]? (?:mitarbeiter|person|personen|leute)) (?:verdient|bekommt|kriegt|bekam|hat)${M} zu (viel|wenig)(?: geld| lohn)?(?: bekommen| gekriegt)?${M}`, Z("lohn-f13", "vergleich zu $2 $1$3"), LOHN),
    B(`(?:wer|welche[rs]? (?:mitarbeiter|person|personen|leute)|wem fehlt|für wen (?:fehlt|gibt es)) ?(?:hat|haben|fehlt)?${NOCH}(?: keine| die| eine| seine)* (?:lohn-?)?(?:abrechnung|lohnabrechnung|lohnzettel)${M}${NOCH}(?: bekommen| erhalten| gekriegt)?`, Z("lohn-f20", "$1")),
    person(`(?:ist|wurde|wird)(?: der| die| das)? ${GELD} (?:von |für )(.+?)${M}(?: nicht)?${NOCH}(?: nicht)? (?:freigegeben|frei)(?: worden)?`, Z("lohn-f16", "〔$1〕$2"), 1, LOHN),
    B(`(?:wer|welche (?:mitarbeiter|personen|leute)|wessen lohn|bei wem)(?: ist| sind| wurde| wurden)${M}(?: schon| bereits)? (?:freigegeben|frei gegeben)(?: worden)?${M}`, Z("lohn-f16", "frei$1$2"), LOHN),
    B(`(?:wer|welche (?:mitarbeiter|personen|leute)|wessen lohn|bei wem)(?: ist| sind| wurde| wurden)${M}${NOCH}(?: nicht)? (?:freigegeben|frei gegeben)(?: worden)?${M}`, Z("lohn-f16", "$1$2"), LOHN),
    B(`(?:ist|sind|wurde|wurden|welche|haben wir)(?: der| die| den| alle)* ?(?:lohn|löhne|gehälter)(?: sind| wurden| haben wir)?${M}(?: alle| nicht)*${NOCH}(?: nicht)? (?:freigegeben|frei|offen)(?: worden)?${M}`, Z("lohn-f16", "$1$2"), LOHN),
    person(`(?:ist|wurde|haben wir)(?: der| das| den)? ?(?:lohn|gehalt|geld) (?:von|für|an) (.+?)${M}${NOCH} (?:überwiesen|bezahlt|ausgezahlt|ausbezahlt|auf dem konto|raus)(?: worden)?`, Z("lohn-f16", "bezahlt 〔$1〕$2"), 1, LOHN),
    person(`(?:hat|haben) (.+?)${M}${NOCH} (?:seinen |ihren |den )?(?:lohn|gehalt|geld)${NOCH} (?:bekommen|erhalten|gekriegt)`, Z("lohn-f16", "bezahlt 〔$1〕$2"), 1, LOHN),
    B(`(?:ist|sind|wurde|wurden|haben wir)(?: der| die| das| den| alle)* ?(?:lohn|löhne|gehalt|gehälter|geld)${M}(?: alle)?${NOCH} (?:überwiesen|bezahlt|ausgezahlt|ausbezahlt|auf dem konto|raus)(?: worden)?`, Z("lohn-f16", "bezahlt $1"), LOHN),
    B(`(?:wessen (?:lohn|gehalt) ist|welche löhne sind|wem fehlt)${M}${NOCH} ?(?:nicht|un|sein|ihr|der)? ?(?:überwiesen|bezahlt|ausgezahlt|ausbezahlt|geld|lohn)`, Z("lohn-f16", "bezahlt $1"), LOHN),
    B(`(?:wann|bis wann) (?:wird|werden|wurde|wurden|kommt|kommen)(?: der| die| das)? (?:lohn|löhne|gehalt|gehälter|geld)${M}(?: überwiesen| ausgezahlt| bezahlt)?`, Z("lohn-f16", "bezahlt $1"), LOHN),
  ];
};
