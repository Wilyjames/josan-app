// ============================================================
//  JOSAN · RECHNUNGEN, FINANZEN, PROJEKTE UND KUNDENVERTRÄGE, WIE MAN IM BÜRO SPRICHT (P1, 24.12.2026 ; clé josan:zwilling_eins_1223 : gesprochen.js la connaît). PUR.
//  Le premier mot après la marque dit ce qui est demandé ; 〔…〕 porte le nom dit (un client, une Baustelle, un projet) : le lecteur le cherche dans SES données,
//  parce qu'un client du Rechnungsausgang n'est pas toujours dans les Stammdaten.
// ============================================================
const GELD = ["statistiker", "chefin", "master", "projektmanager", "verwaltung", "teamleiter", "einsatzleiter", "qm", "lnb"];
const DEN = "(?:der |die |das |dem |den )?", FN = "(?:sipo|sakra|sicherungsposten|sicherungsaufsicht|bahnerder|bühp|bediener|monteur|helfer|sicherungsüberwacher|büp)s?", LV = "(?:lv|leistungsverzeichnis(?:se)?|leistungsverzeichnisses)";
/** Der gefangene Name ist eine Baustelle von hier : « Was hat der Sprit im November gekostet? » und « Ist der November fertig abgerechnet? » bleiben, wo sie waren. */
const ORT = (name, { orte, ist }) => ist(name, orte);
/** … ist niemand aus dem Betrieb : « Hat Muster AG bezahlt? » ja, « Hat Max bezahlt? » nein. */
const FREMD = (name, { leute, ist }) => !ist(name, leute);
/** « Rechnungen von diesem Monat », « von einem Kunden » : das ist kein Name. */
const NAME = "(?!(?:dies|letzt|nächst|vorig|vergangen|welch|jede|heute|gestern|morgen|kw ?\\d|einem |einer |eines |ein |ich |wir |ihr |uns |mir |jemand|januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|mitarbeiter|kunden$))";
export const geldFragen = ({ B: B0, Z, ZEIT }) => { const B = (quelle, neu, nur, wer) => (wer ? [...B0(quelle, neu, nur), wer] : B0(quelle, neu, nur)); return [
  // Arbeitskosten der Firma, und jede Kurve übers Jahr (A5, 25.12.2026) : die Zahlen der Rentabilität, wer sie sehen darf, sagt der Leser
  B("((?:wie|was|wie viel|zeig|zeige|kurve|diagramm|verlauf|entwicklung)(?!.*(?:baustell|projekt|person|mitarbeiter)).*(?:lohnkosten|arbeitskosten|personalkosten).*(?:entwick\\S*|kurve|diagramm|je monat|pro monat|jeden monat|monatlich).*|(?:lohnkosten|arbeitskosten|personalkosten) (?:je|pro|jeden) monat.*)", Z("wi-f34", "$1")),
  B(`(wie hoch (?:sind|waren|ist|war)(?: die| unsere)? (?:arbeitskosten|lohnkosten|personalkosten)${ZEIT}(?: \\d{4})?)`, Z("wi-f34", "$1"), ["statistiker", "projektmanager", "teamleiter"]),
  B(`(wie hoch (?:sind|waren|ist|war)(?: die| unsere)? arbeitskosten${ZEIT}(?: \\d{4})?)`, Z("wi-f34", "$1")),
  B("(wie (?:hat|haben|entwickelt|entwickeln) sich(?: der| die| unser| unsere)? (?:umsatz|gewinn|erlöse?)(?: dieses jahr| über das (?:ganze )?jahr| je monat| pro monat)*(?: entwickelt)?|(?:umsatz|gewinn|erlöse?) (?:je|pro|jeden) monat.*)", Z("wi-f34", "entwicklung $1"), ["chefin", "master"]),
  B("(?:umsatz und kosten|kosten und umsatz|umsatz, kosten und ergebnis)(?: je| pro| aller| von allen| nach) (?:baustellen?|projekte?n?)(?: nebeneinander)?", Z("wi-f1", "nebeneinander")),
  // Rechnungen : alle offenen (wi-f10, wie bisher), dann ein Kunde oder eine Baustelle
  B("(?:welche|wie viele|gibt es|haben wir|zeig(?: mir)?)(?: noch| die| alle)* (?:rechnungen (?:sind|haben wir)(?: denn| jetzt| gerade)?(?: noch)? (?:offen|unbezahlt)|(?:offenen?|unbezahlten?) rechnungen(?: gibt es| haben wir| sind da)?(?: noch)?)", Z("wi-f10", "offen"), GELD),
  B(`(?:welche|wie viele|gibt es|haben wir|sind)(?: noch)?(?: offene| unbezahlte)? rechnungen (?:von|vom|für|an|bei) ${DEN}${NAME}(.+?)(?: (?:sind|haben wir|gibt es))?(?: noch)? (?:nicht bezahlt|unbezahlt|offen|noch offen)`, Z("wi-f14", "offen 〔$1〕"), GELD),
  B(`(?:welche|wie viele|gibt es|haben wir)(?: noch)? (?:offene|unbezahlte)n? rechnungen(?: haben wir| gibt es)?(?: noch)? (?:von|vom|für|an|bei) ${DEN}${NAME}(.+)`, Z("wi-f14", "offen 〔$1〕"), GELD),
  B(`(?:welche|wie viele)(?: offenen?)? rechnungen (?:sind|haben wir)(?: noch)? (?:bei|von|für|an) ${DEN}${NAME}(.+?)(?: noch)? (?:nicht bezahlt|unbezahlt|offen)`, Z("wi-f14", "offen 〔$1〕"), GELD),
  B(`hat ${DEN}${NAME}(.+?)(?: uns)?(?: schon| alles| alle rechnungen| die rechnung| seine rechnung(?:en)?)* (?:bezahlt|gezahlt|überwiesen)`, Z("wi-f14", "bezahlt 〔$1〕"), GELD, FREMD),
  B(`(?:ist|wurde|sind|wurden)(?: die)? rechnung(?:en)? (?:von|vom|für|an) ${DEN}${NAME}(.+?)(?: schon| alle)* bezahlt(?: worden)?`, Z("wi-f14", "bezahlt 〔$1〕"), GELD),
  B(`wann hat ${DEN}${NAME}(.+?)(?: uns)?(?: das letzte mal| zuletzt| zum letzten mal) (?:bezahlt|gezahlt|überwiesen)`, Z("wi-f14", "eingang 〔$1〕"), GELD, FREMD),
  B(`(?:wie viel geld|welches geld|welche zahlungen|welche rechnungen wurden)(?: ist| sind| kam| kamen| haben wir)?${ZEIT}(?: an geld| geld)? (?:reingekommen|hereingekommen|eingegangen|rein|bezahlt worden)`, Z("wi-f14", "eingang$1"), GELD),
  B(`welche rechnung(?:en)? (?:ist|sind|steht|wartet)(?: schon)? (?:am längsten|die älteste|am ältesten)(?: noch)?(?: offen| unbezahlt)?(?: rechnung)?|was ist die älteste(?: offene)? rechnung`, Z("wi-f14", "aelteste"), GELD),
  B("(?:wie hoch (?:war|ist)|was war|welche war|wann war|von wann ist|an wen ging)(?: die| unsere)? letzte rechnung", Z("wi-f14", "neueste"), GELD),
  B(`(?:wie viel|was|wie viele rechnungen|welche rechnungen) haben wir${ZEIT}(?: schon| bisher| insgesamt)*(?: in rechnung gestellt| abgerechnet| fakturiert| geschrieben| gestellt)`, Z("wi-f14", "gestellt$1"), GELD),
  B(`(?:ist|wurde|haben wir) ${DEN}(.+?)${ZEIT}(?: schon| bereits)* (?:abgerechnet|in rechnung gestellt|fakturiert)(?: worden)?`, Z("wi-f14", "woche 〔$1〕$2"), GELD, ORT),
  B("(?:welche|bei welchen|welcher) baustellen? (?:aus|von|in) (?:der )?(kw ?\\d+|letzten woche|letzter woche) (?:haben|hat|fehlt|ist|sind)(?: noch)?(?: die| keine| eine| ohne)? rechnung(?: noch)?(?: offen)?", Z("wi-f14", "woche $1"), GELD),
  // Kosten einer Baustelle in einem Zeitraum
  B(`(?:was|wie viel) (?:hat|haben|kostete|kostet)(?: uns)? ${DEN}(.+?) ((?:im|in) \\S+(?: 20\\d\\d)?|letzte woche|diese woche|letzten monat|diesen monat)(?: gekostet)?`, Z("wi-f15", "〔$1〕 $2"), GELD, ORT),
  // Preise je Funktion : nie ein Satz je Stunde
  B(`(?:was|wie viel) (?:zahlt|bezahlt)(?: uns)? (?:.+?) (?:für|je|pro) (?:einen |eine |ein |den |die )?${FN}`, Z("koo-f7", "kundenpreis")),
  B(`(?:was|wie viel) (?:kostet|nehmen wir für|berechnen wir für)(?: uns)?(?: einen| eine| ein| der| die| den)? ${FN}(?: (?:bei|für) .+)?`, Z("koo-f7", "kundenpreis")),
  // Projekte : LV und Budget
  B(`(?:wie viel|was) (?:ist|bleibt|haben wir)(?: noch)? (?:vom|von dem|im) budget (?:bei|beim|für|in|von) ${DEN}(.+?)(?: noch)?(?: übrig| frei| offen| da)?`, Z("pro-f14", "budget 〔$1〕"), GELD),
  B(`(?:wie viel|was ist(?: vom)?|wie hoch ist das)(?: vom)? budget (?:hat|ist|haben wir|bleibt)(?: noch)?(?: bei| beim| für| in| auf)? ?${DEN}(.+?)(?: noch)?(?: übrig| frei| offen| da)?`, Z("pro-f14", "budget 〔$1〕"), GELD),
  B(`(?:welche[s]? projekte?|welches lv|wo) (?:läuft|laufen|geht|gehen|kommt|kommen|sind|ist|wird)(?: es)?(?: bald| fast| schon)*(?: über)?(?: das| dem| im| mit dem)? ?${LV}(?: hinaus| voll| überschritten| knapp| aufgebraucht)?`, Z("pro-f14", "knapp"), GELD),
  B(`(?:welches|bei welchem|wo ist das) ${LV}(?: ist| wird)?(?: bald| fast| schon)* (?:voll|knapp|aufgebraucht|überschritten|erschöpft)`, Z("pro-f14", "knapp"), GELD),
  B(`reicht (?:das|unser) ${LV}(?: (?:bei|beim|für|von|im) ${DEN}(.+?))?(?: noch)?(?: bis (?:zum|zum projekt)? ?ende)?`, Z("pro-f14", "reicht 〔$1〕"), GELD),
  B(`(?:wie viel|was)(?: ist| haben wir)?(?: noch)? (?:im|vom) ${LV}(?: (?:bei|beim|für|von) ${DEN}(.+?))?(?: noch)?(?: ist| übrig| frei| offen| drin| haben wir)*`, Z("pro-f14", "rest 〔$1〕"), GELD),
  // Projekte : Nummer, Aufträge und Vertrag eines Kunden
  B(`(?:welche|wie ist die|was ist die) projekt-? ?(?:nr\\.?|nummer) (?:hat|von|vom|für)(?: das| die| der)? (.+)`, Z("pro-f15", "nummer 〔$1〕"), GELD),
  B(`welche (?:aufträge|projekte) (?:haben wir|gibt es|laufen|sind)(?: gerade| noch| aktuell)? (?:von|vom|für|bei|mit) ${DEN}${NAME}(.+)`, Z("pro-f15", "auftraege 〔$1〕"), GELD),
  B(`(?:bis wann|wie lange|wann) (?:läuft|geht|gilt|endet)(?: noch)? (?:der|unser) vertrag (?:mit|bei|von|für) ${DEN}${NAME}(.+?)(?: noch)?(?: aus| ab| zu ende)?`, Z("pro-f15", "vertrag 〔$1〕"), GELD, FREMD),
  B(`(?:gibt es|haben wir)(?: für| mit| bei) ${DEN}${NAME}(.+?)(?: schon| noch)? einen vertrag|(?:gibt es|haben wir)(?: schon)? einen vertrag (?:für|mit|bei) ${DEN}${NAME}(.+)`, Z("pro-f15", "vertrag 〔$1$2〕"), GELD, FREMD),
  B("welche (?:verträge (?:mit|von) kunden|kundenverträge) (?:laufen|enden|gehen)(.*?) ?(?:aus|ab|zu ende)?", Z("pro-f15", "vertragsende$1"), GELD),
  B(`welche verträge (?:laufen|enden|gehen)(?= (?:im|in|dies|nächst))${ZEIT} ?(?:aus|ab|zu ende)?`, Z("pro-f15", "vertragsende$1"), ["projektmanager", "chefin", "master"]),   // die Verwaltung meint damit die Leute
  // Nachträge : Wert und das Ja des Kunden
  B("(?:wie viel|was|wie hoch) sind(?: die| unsere)?(?: offenen)? nachträge(?: zusammen| insgesamt)?(?: wert)?|(?:was|wie viel) bringen(?: uns)?(?: die)?(?: offenen)? nachträge", Z("pro-f16", "wert"), GELD),
  B(`(?:hat|haben)(?: der| ein| die)? kunden?(?: (?:den|die|unseren|unsere))? nachtr(?:ag|äge)(?: (?:von|für|bei) ${DEN}(.+?))?(?: schon)? (?:genehmigt|angenommen|bestätigt|akzeptiert|freigegeben)|(?:ist|sind|welche)(?: der| die| unsere)? nachtr(?:ag|äge)(?: ist| sind)?(?: schon)? (?:genehmigt|angenommen|bestätigt)`, Z("pro-f16", "genehmigt 〔$1〕"), GELD),
]; };
