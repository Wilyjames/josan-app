// ============================================================
//  WILY · WIE IM BÜRO UND AUF DER BAUSTELLE GEREDET WIRD (S1, 25.12.2026, nach 82 neuen Sätzen, davon 37 daneben). PUR, nur Daten.
//  Gleiche Form wie freieSaetze1225.js, das sie nach seinen eigenen Zeilen liest. Jede Zeile nennt eine Sache in mehreren Worten, kein ganzer Satz steht hier.
// ============================================================
const TAG = "heute|morgen|ubermorgen|gestern|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|wochenende|woche|kw|silvester|neujahr|heiligabend|am \\d{1,2}", P = "PERSON", ORT = "ORT", KU = "KUNDE", HAUS = "HAUS";
const PLAN = ["einsatzleiter", "chefin", "master", "teamleiter"], CHEF = ["chefin", "master"], NACHWEIS = "ln|lns|nachweise?|leistungsnachweise?|zettel|stundenzettel", SPERRE = "krank\\w*|urlaub\\w*|lohn\\w*";
const PROBLEM = "schief|probleme?|argern?|ungewohnliches|nicht rund|quer|hakt|klemmt";

export const ALLTAG_ZEILEN = [
  // ---- Baustelle und Plan ----
  ["plan-f47", [ORT, "lauft|gibt es|gibts|ist|passt", PROBLEM], `letztes? mal|wiederholt|abweichung\\w*|${SPERRE}|fahrt\\w*`, { nur: PLAN, statt: [/^.*$/u, (g) => `Wie steht es um ${g}`], vor: true }],
  ["nb-f4", ["wer", "kennt|war schon|schon mal|schon einmal", ORT], `nie|noch nicht|nummer|telefon\\w*|heute|gestern|${P}`, { nur: PLAN, statt: [/^.*$/u, (g) => `Wer hat schon einmal gearbeitet: ${g}`], vor: true }],
  ["nb-f4", ["wer|welche", "langsten|ewig|lange", "nicht mehr|nicht", ORT], "gearbeitet haben|krank", { nur: PLAN, vor: true }],
  ["plan-f6", ["schicht|schichten|baustellen?|posten", "nicht voll|noch platz|luckenhaft|unvollstandig besetzt|zu wenig leute|fehlen leute|nicht besetzt|noch jemand"], `${P}|auto|fahrt\\w*|bett\\w*`, { nur: PLAN, vor: true }],
  ["plan-f6", ["wie ?viele?|wieviele?", "sakra|sipo|bup|sas|hib|sicherungsaufsicht\\w*|sicherungsposten", "brauche?n?|benotige?n?|fehlen", TAG], P, { nur: PLAN, vor: true }],
  ["plan-f9", ["nachts|nacht|nachte|nachtschicht|nachtschichten", "hintereinander|nacheinander|am stuck|in folge"], "hotel|unterkunft", { nur: [...PLAN, "lohn"], vor: true }],
  ["nb-f4", ["wer|welche|leute|mitarbeiter", "noch nie|nie|noch nicht", ORT, "in|auf|bei|gearbeitet"], `${NACHWEIS}|vor ort|gemeldet|bestatigt|bett|platz|material|beleg|${P}|heute|morgen`, { nur: PLAN, statt: [/^.*$/u, (g) => `Wer hat noch nie dort gearbeitet: ${g}`], vor: true }],
  ["plan-f43", [P, "pause|ruhe|ruhezeit|erholung", "genug|reicht|lang genug|ausreichend"], "abgezogen|abzug|mittag\\w*", { nur: PLAN, statt: [/\bpause\b/iu, "Ruhezeit"], vor: true }],
  ["plan-f32", [P, "vertritt|vertreten|vertretung|springt ein|springt|einspringen|ersetzt|ersatz"], "abteilung|buro|genehmig\\w*|such|suche|trag|eingetragen", { nur: PLAN, vor: true }],
  ["nb-f2", [ORT, "wann", "schluss|feierabend|zu ende|fertig"], "projekt|auftrag|vertrag|rechnung|nachweis\\w*", { nur: [...PLAN, "ma"], statt: [/^.*$/u, (g) => `Wie lange geht die Schicht: ${g}`], vor: true }],
  ["plan-f22", ["meine leute|mein team|unsere leute|alle|mannschaft|truppe", "vollzahlig|komplett|angekommen|erschienen|vor ort"], `${NACHWEIS}|material|plan|mitteilung\\w*|nachricht\\w*|info\\w*|geld|post|lohn\\w*`, { nur: ["einsatzleiter", ...CHEF], satz: "⇢plan-f22 Wer hat sich heute vor Ort gemeldet?", vor: true }],
  ["plan-f4", ["meine leute|mein team|unsere leute|mannschaft|truppe", "vollzahlig|komplett"], `${NACHWEIS}|material|plan`, { nur: ["teamleiter"], satz: "⇢plan-f28 Ist heute alles bereit?", vor: true }],
  ["plan-f45", ["wo|wann", "treffen|treffpunkt|treff", TAG], "wirft|kunde", { nur: ["teamleiter"], vor: true }],
  ["mat-f1", ["material|gerate?|werkzeug", "brauche?n?|braucht|benotigt|mitnehmen|mit", "baustelle|wir|morgen|montag"], `${P}|bestell\\w*|defekt|kaputt`, { nur: ["teamleiter"], vor: true }],
  ["plan-f16", [P, "mit wem|zusammen mit wem|wer ist bei"], "fahrt|fahrt\\w*|wohnt|auto", { nur: PLAN, vor: true }],
  ["plan-f12", [P, "wie lange?|wie viele stunden", "gearbeitet|geschafft|da|auf der baustelle", "gestern|vorgestern|heute|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag"], "krank|abwesend|fahrt\\w*|frei", { nur: [...PLAN, "lohn"], vor: true }],
  ["lohn-f4", [P, "zeiten|ist zeiten|stunden|uhrzeiten", "eingetragen|gemeldet|eingegeben|abgegeben|erfasst"], "wer|geandert|trag", { nur: ["teamleiter", "einsatzleiter", "lohn", ...CHEF], statt: [/^.*$/u, (g) => `Welche Ist-Zeiten fehlen noch? ${g}`], vor: true }],
  ["frei-f5", ["schichten", "wie ?viele?|wieviele?", "kommen noch|noch ubrig|stehen noch an|noch offen|kommen da noch"], `${TAG}|${P}|ohne|unbesetzt`, { nur: ["projektmanager", ...CHEF], statt: [/^.*?\b(?:in|bei|auf|für|im)\s+(?:projekt\s+)?(.+?)(?:\s+noch)?[?.!]*$/iu, "projekt $1 schichten"], vor: true }],
  // ---- Leistungsnachweise ----
  ["ln-f4", ["bei wem|wo", "hangt|liegt|steckt|klemmt|steht", NACHWEIS, ORT], P, { nur: ["lnb", ...CHEF], vor: true }],
  ["ln-f12", ["welche|was|wo", "komplett|durch|vollstandig|abgeschlossen|alles da", NACHWEIS], `fehlt|fehlen|nicht|${P}`, { nur: ["lnb", ...CHEF], vor: true }],
  ["ln-f1", ["wer|welche|wo", "nichts|nicht|noch keine?n?", "eingereicht|abgegeben|geschickt|geliefert|hochgeladen"], "beleg\\w*|krank\\w*|attest|antrag\\w*|foto\\w*|rechnung\\w*", { nur: ["lnb"], vor: true }],
  ["wi-f11", ["a nummern?|auftrage?|baustellen?", "keine rechnung|ohne rechnung|noch keine rechnung|nicht berechnet"], `${P}|kw|woche|letzte\\w*`, { nur: ["lnb", ...CHEF, "statistiker"], satz: "⇢wi-f11 Welche Baustellen haben noch keine Rechnung?", vor: true }],
  ["wi-f10", ["rechnung|rechnungen", "alter als|langer als|seit uber|seit mehr als", "tage\\w*|wochen?|monate?\\w*"], KU, { nur: ["lnb", ...CHEF, "statistiker"], satz: "⇢wi-f14 Welche Rechnung ist am längsten offen?", vor: true }],
  // ---- Personen und Lohn ----
  ["lohn-f32", ["steuerklasse|lohnsteuerklasse", P], "trag|ander|setz", { nur: ["lohn"], dazu: "steuerklasse", statt: [/lohnsteuerklasse/iu, "Steuerklasse"], vor: true }],
  ["pers-f30", ["lohnsteuerklasse", P], "trag|ander|setz", { nur: [...CHEF, "verwaltung"], dazu: "steuerklasse", statt: [/lohnsteuerklasse/iu, "Steuerklasse"], vor: true }],
  ["pers-f32", ["wer|welche", "meisten|haufigsten|oftesten", "fehltage?|kranktage?|krankheitstage?|gefehlt|krank"], "stunden", { nur: ["verwaltung", "lohn", ...CHEF], vor: true }],
  ["lohn-f2", ["wann|bis wann", "abrechnung|abschluss|lohnlauf|lohne", "mache|machen|fallig|dran|fertig|raus|los"], `${P}|rechnung an`, { nur: ["lohn"], statt: [/^.*$/u, (g) => `Was blockiert den Abschluss ${(/\b(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)(?:\s+20\d\d)?/iu.exec(g) || ["des Monats"])[0]}?`], vor: true }],
  ["sys-f20", ["konten|konto|zugange?|benutzer", "keine|ohne|nicht", "personalakte|akte|mitarbeiter|person"], P, { nur: ["master"], statt: [/^.*$/u, () => "Welche Konten gehören zu keiner Person?"], vor: true }],
  // ---- Fuhrpark und Fahrten ----
  ["fz-f6", ["welche|wer|was", "autos?|fahrzeuge?|wagen|busse", "unterwegs|im einsatz|gebraucht|weg|vergeben", TAG], "werkstatt|frei", { nur: ["fuhrpark", "fahrgemeinschaft", ...CHEF, "einsatzleiter"], vor: true }],
  ["fz-f10", ["service|wartung|inspektion|kundendienst", "wann|bald|fallig|nachste\\w*|welche\\w*|ansteht|steht an"], "gebucht|eintragen|trag", { nur: ["fuhrpark", ...CHEF], vor: true }],
  ["fz-f4", [P, "darf|kann", "fahren", "bus|auto|wagen|transporter|sprinter|kombi"], "mitfahren|wer|morgen|heute|montag", { nur: ["fuhrpark", ...CHEF, "einsatzleiter", "fahrgemeinschaft"], statt: [/^.*$/u, (g) => `Hat er einen gültigen Führerschein? ${g.replace(/\b(?:den|einen|das|mit dem)?\s*(?:bus|auto|wagen|transporter|sprinter|kombi)\b(?!\s*\d)/iu, "")}`], vor: true }],
  ["fg-f10", ["wann", "erste|erster|als erster|fruhesten", "los|losfahren|abfahrt|aufbrechen|raus"], ORT, { nur: ["fahrgemeinschaft", "einsatzleiter", ...CHEF, "teamleiter"], statt: [/$/u, " #frueheste"], vor: true }],
  // ---- Unterkunft, Material, Kraftstoff ----
  ["unt-f2", ["wo|haben wir|gibt es|welche\\w*", "leute|personen|mann|zwei|drei|vier", "unter|unterbringen|schlafplatz|schlafplatze|platz|betten?"], `${P}|auto|fahrt\\w*|wohnt|schlaft|vertrag\\w*`, { nur: ["unterkunft", ...CHEF], statt: [/^.*$/u, (g) => `Welche Häuser sind frei? ${(/\b(?:heute|morgen|(?:diese|nächste)[nr]?\s+(?:woche|monat)|am\s+\S+)\b/iu.exec(g) || [""])[0]}`], vor: true }],
  ["mat-f2", ["wer|was", "seit wochen|seit langem|ewig|schon lange|lange", "nicht zuruck\\w*|zuruckgegeben|zuruckgebracht|zuruck"], P, { nur: ["material", ...CHEF], satz: "⇢mat-f14 Welches Material ist am längsten draußen?", vor: true }],
  ["fuel-f5", ["belege?|quittung\\w*|tankbelege?", "passt nicht|passen nicht|stimmt nicht|stimmen nicht|falsch|weicht ab|abweichung", "betrag|summe|geld|liter|preis"], P, { nur: ["kraftstoff", ...CHEF], satz: "⇢fuel-f5 Was ist beim Kraftstoff auffällig?", vor: true }],
  // ---- Qualität, Projekte, Zahlen ----
  ["qm-f1", ["was|welche", "seit \\w+", "nicht erledigt|unerledigt|nicht zu|noch offen|nicht geschlossen|nicht abgeschlossen"], `${P}|rechnung\\w*|nachweis\\w*`, { nur: ["qm"], satz: "⇢qm-f1 Welche Abweichungen sind offen, die ältesten zuerst?", vor: true }],
  ["pro-f11", ["projekt|projekte|auftrag|auftrage", "sorgen|brenzlig|kritisch|gefahrdet|kippt"], P, { nur: ["projektmanager", ...CHEF], satz: "⇢pro-f11 Wie laufen unsere Projekte?", vor: true }],
  ["wi-f6", ["welche baustelle|welche baustellen", "meisten stunden|am meisten stunden|meiste zeit|stunden am meisten", "frisst|fressen|schluckt|braucht|verschlingt"], `lohn|${P}`, { nur: ["statistiker", ...CHEF], satz: "⇢plan-f40 Wie viele Stunden je Baustelle", vor: true }],
  // ---- Mitarbeiter ----
  ["frei-f5", ["arbeit|auftrage", "genug|ausreichend", "jahr|januar|februar|marz|quartal|fruhjahr"], P, { nur: CHEF, statt: [/^.*$/u, () => "Welche Projekte laufen im neuen Jahr?"], vor: true }],
  // ---- zweite Reihe neuer Sätze (25.12., 80 Sätze, 27 daneben) ----
  ["plan-f28", ["wie", "lauft|laufts|steht", "laden|betrieb|bude|geschaft|alles so"], `${P}|${ORT}|${KU}`, { nur: PLAN, statt: [/^.*$/u, (g) => `Ist ${/nächste/iu.test(g) ? "nächste Woche" : /heute/iu.test(g) ? "heute" : "diese Woche"} alles bereit?`], vor: true }],
  ["lohn-f14", ["wer|welche", "teuersten|teuerste|am teuersten|kostet am meisten|kosten am meisten|verdient am meisten|verdienen am meisten", "leute|mitarbeiter|personen|uns|mich|wer"], `auto\\w*|baustelle\\w*|unterkunft\\w*|${ORT}`, { nur: [...CHEF, "lohn"], satz: "⇢lohn-f14 rangliste", vor: true }],
  ["plan-f24", ["alle|jeder|leute", "plan|wochenplan|schichtplan", "bekommen|gekriegt|erhalten|da|geschickt|verschickt"], P, { nur: PLAN, statt: [/^.*$/u, (g) => `Ist der Plan ${(/\b(?:nächste|diese)\s+woche\b/iu.exec(g) || ["diese Woche"])[0]} schon verschickt?`], vor: true }],
  ["wi-f32", ["verbrennen|versenken|verpulvern|zahlen wir drauf|draufzahlen", "geld|baustelle|baustellen|wo"], P, { nur: [...CHEF, "statistiker"], satz: "⇢wi-f32 Auf welchen Baustellen legen wir drauf?", vor: true }],
  ["unt-f10", ["miete|mieten", "zahlen wir|bezahlen wir"], "gerat\\w*|material|bagger|offen|auto\\w*", { nur: ["unterkunft", ...CHEF, "statistiker"], vor: true }],
  ["plan-f23", ["sas|sakra|sipo|bup|hib|sicherungsaufsicht", "frei|verfugbar", TAG], `${P}|bett\\w*`, { nur: PLAN, statt: [/^.*$/u, (g) => `Welcher ${(/\b(?:SAS|Sakra|SiPo|BÜP|HiB|Sicherungsaufsicht)\b/iu.exec(g) || ["Sakra"])[0]} ist ${(/(?:\b|\B(?=[äöüÄÖÜ]))(?:heute|morgen|übermorgen|(?:diese|nächste)\s+woche|(?:am\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag))\b/iu.exec(g) || ["heute"])[0].replace(/^(?=\p{L}+tag$|mittwoch)/iu, "am ")} frei?`], vor: true }],
  ["plan-f22", ["wer|alle", "wirklich|tatsachlich|echt", "da|dort|vor ort|gekommen|erschienen"], ORT, { nur: ["einsatzleiter", ...CHEF], statt: [/^.*$/u, (g) => `Wer hat sich ${(/\b(?:heute|gestern|vorgestern|am\s+\S+)\b/iu.exec(g) || ["heute"])[0]} vor Ort gemeldet?`], vor: true }],
  ["fg-f2", ["jemand|wer|leute|einer", "ohne auto|kein auto|keine mitfahrt|ohne mitfahrt|ohne fahrt|kommt nicht hin", TAG], "fuhrerschein", { nur: ["einsatzleiter", "fahrgemeinschaft", ...CHEF, "teamleiter"], vor: true }],
  ["plan-f44", ["baustellen?", "wochenende", "durch|weiter|offen|lauft|laufen|arbeiten"], P, { nur: PLAN, vor: true }],
  ["lohn-f4", ["stunden|zeiten|ist zeiten", "freigeben|freigegeben|bestatigen|absegnen|prufen|abnicken"], `${NACHWEIS}|${P}`, { nur: ["teamleiter"], satz: "⇢lohn-f4 Welche Ist-Zeiten sind noch nicht entschieden?", vor: true }],
  ["ln-f7", ["was|welche|wie viele?", "rein|reingekommen|eingegangen|angekommen|neu", "heute|gestern"], `${P}|rechnung\\w*|mail\\w*|nachricht\\w*`, { nur: ["lnb"], statt: [/^.*$/u, (g) => `Welche Leistungsnachweise sind ${/gestern/iu.test(g) ? "gestern" : "heute"} eingegangen?`], vor: true }],
  ["ln-f1", ["fehlt|fehlen", ORT, "was|noch|etwas|alles"], `rechnung\\w*|unterschrift|kunde|leute|personal|${P}`, { nur: ["lnb"], statt: [/^/u, "Welche Leistungsnachweise fehlen: "], vor: true }],
  ["ln-f11", ["wie weit", "bin ich|sind wir|ist"], `${ORT}|${P}|km|kilometer|projekt`, { nur: ["lnb"], statt: [/^.*$/u, (g) => `Wie viele Leistungsnachweise gibt es ${(/\b(?:im\s+)?(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)\b/iu.exec(g) || ["diesen Monat"])[0].replace(/^(?!im|diesen)/iu, "im ")}?`], vor: true }],
  ["lohn-f21", ["wer", "kriegt|bekommt|hat|haben", "feiertagszuschlag|nachtzuschlag|sonntagszuschlag|zuschlage?"], `${P}|prozent|wie hoch|gearbeitet|geschafft`, { nur: ["lohn", ...CHEF], vor: true }],
  ["fg-f6", ["fahrt|fahrten", "wackelig|unsicher|unklar|nicht sicher|offen|nicht fest"], P, { nur: ["fahrgemeinschaft", "einsatzleiter", ...CHEF], satz: "⇢fg-f6 Welche Fahrt ist noch nicht bestätigt?", vor: true }],
  ["unt-f18", ["wohnung|haus|unterkunft|unterkunften|pension|zimmer", `${PROBLEM}|kaputt|defekt|beschwerde\\w*`], `${P}|genug|frei`, { nur: ["unterkunft", ...CHEF], satz: "⇢unt-f18 Welche Probleme sind in den Unterkünften offen? #mangel", vor: true }],
  ["qm-f8", ["kunde|kunden|auftraggeber", "beanstandet|bemangelt|beschwert|beschwerde\\w*|reklamiert|gemeckert|moniert"], `${NACHWEIS}|rechnung\\w*|${KU}|infrago|fwd|fsg`, { nur: ["qm", ...CHEF], satz: "⇢qm-f8 Welche Reklamationen sind offen?", vor: true }],
  // ---- 25.12., aus der Prüfung von Z0 (282 neue Sätze) ----
  ["wi-f14", ["rechnung|rechnungen", "alter als|langer als|seit uber|seit mehr als|uber", "tage\\w*|wochen?|monate?\\w*", "uberfallig\\w*|offen\\w*|unbezahlt\\w*|nicht bezahlt|verzug"], KU, { nur: ["lnb", ...CHEF, "statistiker"], vor: true }],
  ["lohn-f22", ["wer", "sonntag|sonntags|feiertag|feiertags|feiertagen", "gearbeitet|geschafft|malocht"], `montag|dienstag|mittwoch|donnerstag|freitag|samstag|${P}`, { nur: ["lohn", ...CHEF, "einsatzleiter", "statistiker"], vor: true }],
  ["wi-f32", ["einsatze?|baustellen?|auftrage?|projekte?", "lohnt sich nicht|lohnen sich nicht|rechnet sich nicht|rechnen sich nicht|bringt nichts|bringen nichts"], `${P}|${ORT}`, { nur: [...CHEF, "statistiker"], satz: "⇢wi-f32 Auf welchen Baustellen legen wir drauf?", vor: true }],
  ["wi-f1", [ORT, "unterm strich|ubrig|hangen", "bleibt|bleiben|was|wie viel"], `${P}|material\\w*|gitter\\w*|urlaub\\w*|artikel|bett\\w*|budget\\w*|stunden|soll|tage|platz\\w*`, { nur: [...CHEF, "statistiker"], statt: [/^.*$/u, (g) => `Wie hoch ist die Marge: ${g}`], vor: true }],
  ["pro-f7", ["kunde|kunden|auftraggeber", "meisten? auftrage?\\w*|meisten? auftragen|am meisten auftrage"], P, { nur: [...CHEF, "statistiker", "projektmanager", "lnb"], vor: true }],
  ["fz-f9", ["auto|autos|wagen|fahrzeug|fahrzeuge|bus|kombi", "fahrt|gefahren|lauft|kilometer", "am meisten|meisten"], `${P}|kosten|sprit|kraftstoff|${ORT}`, { nur: [...CHEF, "statistiker", "fuhrpark"], satz: "⇢fz-f9 Welches Fahrzeug hat die meisten Kilometer?", vor: true }],
  ["wi-f5", ["teurer|gestiegen|aus dem rahmen|ungewohnlich", "irgendwas|irgendetwas|etwas|was", "geworden|als sonst|als normal|als ublich"], `${P}|${ORT}|sprit|diesel|kraftstoff`, { nur: [...CHEF, "statistiker"], satz: "⇢wi-f5 Welche Kosten sind auffällig?", vor: true }],
  ["koo-f6", ["ziele|zielen|ziel", "wie weit|wie stehen|wie steht|stand|erreicht|geschafft"], `${P}|${ORT}|projekt\\w*`, { nur: [...CHEF, "statistiker", "einsatzleiter", "projektmanager", "teamleiter", "qm"], satz: "⇢koo-f6 Wie stehen die Ziele dieser Woche?", vor: true }],
  ["lohn-f6", ["weniger|zu wenig|kurzer", "gearbeitet|stunden", "als geplant|als im plan|unter plan"], `${ORT}|leute|personen|budget`, { nur: ["lohn", ...CHEF, "statistiker", "einsatzleiter"], vor: true }],
  ["plan-f31", ["kunde|kunden|auftraggeber", "nervt|nerven|argert|argern|macht stress|macht arger|schwierig\\w*"], KU, { nur: [...CHEF, "statistiker", "einsatzleiter", "projektmanager"], satz: "⇢plan-f31 Bei welchem Kunden gibt es die meisten Probleme?", vor: true }],
  ["fuel-f10", ["neue", "belege|tankbelege|quittungen", "neue belege|neue tankbelege|neue quittungen"], `${P}|leg|anlegen|erfass\\w*|trag|\\d+ liter`, { nur: ["kraftstoff", ...CHEF], frage: true, vor: true }],
  // ---- 25.12., wo das trainierte Lesen (MA-1) im Vergleich besser war als die Regeln ----
  ["nb-f2", [ORT, "wie ?viel uhr|wann", "los|anfangen|beginnt|beginnen|fangen|startet"], `fahrt|abfahrt|projekt|auftrag|losfahren|${P}`, { nur: [...PLAN, "ma"], statt: [/^.*$/u, (g) => `Wann beginnt die Schicht: ${g}`], vor: true }],
  ["wi-f10", ["wochen?|rechnung\\w*|kunden?|was", "ohne zahlungseingang|kein zahlungseingang|zahlungseingang fehlt|keinen zahlungseingang"], P, { nur: ["lnb", ...CHEF, "statistiker"], satz: "⇢wi-f10 Welche Rechnungen sind noch nicht bezahlt?", vor: true }],
  ["wi-f34", ["gewinn|ergebnis", "bis heute|bisher|dieses jahr|diesen monat|aktuell"], `${ORT}|${KU}|projekt\\w*|baustelle\\w*|auftrag\\w*`, { nur: [...CHEF, "statistiker"], vor: true }],
  ["wi-f6", ["stunden", KU, "bekommen|erhalten|gekriegt|verbraucht"], `${P}|umsatz|rechnung\\w*|euro|kosten`, { nur: [...CHEF, "projektmanager", "statistiker", "lnb"], vor: true }],
  ["pro-f20", ["a ?\\d{4}|p ?\\d{4}", "budget\\w*", "verbraucht|prozent|ubrig|stand|wie viel|wieviel"], "nachtrag|geandert|wer|zuletzt", { nur: [...CHEF, "projektmanager", "statistiker"], vor: true }],
  ["koo-f7", ["uvv\\w*"], "", { nur: ["fuhrpark", ...CHEF, "einsatzleiter"], satz: "⇢koo-f7 uvv", vor: true }],
  ["lohn-f18", ["reklamation\\w*|reklamiert", "lohn|stunden|abrechnung"], KU, { nur: ["lohn", ...CHEF], satz: "⇢lohn-f18 Welche Stunden-Reklamationen sind offen?", vor: true }],
  ["mat-f25", ["bestellungen?", "offene?n?|unterwegs|nicht da|ausstehend", "welche|was|gibt es"], `kleidung|schutz\\w*|psa|jacke\\w*|schuh\\w*|helm\\w*|${P}`, { nur: CHEF, vor: true }],
  ["pers-f37", ["wer", "unterweisung\\w*", "offen|noch nicht|fehlt|ausstehend"], `${ORT}|${P}|unterschr\\w*|unterzeich\\w*`, { nur: ["qm", "verwaltung", ...CHEF], vor: true }],
  ["wi-f14", ["rechnung", "zuletzt|letzte|neueste|jungste", "erstellt\\w*|geschrieben\\w*|gestellt\\w*|nummer"], `beleg|tank\\w*|${P}`, { nur: ["lnb", ...CHEF], vorn: "neueste", vor: true }],
  ["unt-f7", ["vertrag|mietvertrag|laufzeit", `${HAUS}|unterkunft|pension|wohnung`, "bis wann|wann|enddatum|lauft|endet"], P, { nur: ["unterkunft", ...CHEF], vor: true }],
  ["pro-f22", ["mailadresse|mail adresse|email\\w*|e mail\\w*|mail", KU], `${P}|schick\\w*|schreib\\w*|sende\\w*`, { nur: ["lnb", ...CHEF, "projektmanager"], vor: true }],
  ["fz-f7", ["schaden|pannen?|defekte?", "fahrzeug\\w*|autos?|wagen", "offene?n?|gemeldet|noch"], `${P}|wer|meld|trag|kosten|dieses jahr|statistik`, { nur: ["fuhrpark", ...CHEF, "einsatzleiter"], satz: "⇢fz-f7 Welche Pannen sind offen?", vor: true }],
  ["plan-f44", ["wie lauft es|wie laufts|wie sieht es aus|was lauft", "baustellen", "heute|morgen|gerade|jetzt"], `${P}|${ORT}`, { nur: PLAN, statt: [/^.*$/u, (g) => `Auf welchen Baustellen wird ${/morgen/iu.test(g) ? "morgen" : "heute"} gearbeitet?`], vor: true }],
];
