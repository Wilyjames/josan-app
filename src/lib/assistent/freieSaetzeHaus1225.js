// ============================================================
//  WILY · FREIE SÄTZE FÜR FAHRT, UNTERKUNFT, KRAFTSTOFF UND LOHN (A5, 25.12.2026, nach den Sätzen von Z0). PUR, nur Daten.
//  Gleiche Form wie freieSaetze1225.js, das sie liest : [Frage, Gruppen, nie, { nur : Profile, rest : Wort für den Leser am Ende, statt, frage : nie ein Auftrag }].
//  Diese Zeilen gelten nur im genannten Profil und gehen dort vor : jede verlangt mehrere Wörter, kein ganzer Satz steht hier.
// ============================================================
const FG = ["fahrgemeinschaft", "einsatzleiter", "chefin", "master"], UK = ["unterkunft", "chefin", "master"], KF = ["kraftstoff", "chefin", "master"], LO = ["lohn", "chefin", "master"], NUR_FG = ["fahrgemeinschaft"], NUR_KF = ["kraftstoff"], NUR_LO = ["lohn"], NUR_UK = ["unterkunft"];
const AUTO = "(?:bus|kombi|kastenwagen|kleinwagen|transporter|sprinter|wagen|fahrzeug) \\d+", TAG = "heute|morgen|ubermorgen|gestern|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|wochenende|woche|kw|silvester|neujahr|heiligabend", P = "PERSON", P2 = "PERSON2", ORT = "ORT", HAUS = "HAUS", KU = "KUNDE";
const MONAT = "januar|februar|marz|april|mai|juni|juli|august|september|oktober|november|dezember|monat|jahr", BELEG = "belege?n?|tankbelege?n?|tankquittung\\w*", SPRIT = "sprit|diesel|benzin|kraftstoff|tanken|getankt|vertankt|betankt|tankkosten";

export const HAUS_ZEILEN = [
  // ---- Fahrgemeinschaft ----
  ["fg-f1", ["landkarte|karte|routen?|strecken?", "zeig\\w*|offne|offnen|wo ist|wo finde"], "tankkarte|umweg|kurzere?|schnellere?|lang|weit", { nur: NUR_FG, frage: true, vorn: "fahrten" }],
  ["fz-f20", [AUTO, "werkstatt|tuv|einsatzbereit|kaputt|repariert"], "termin|bring|kosten|kostet", { nur: NUR_FG, frage: true }],
  ["fz-f1", [AUTO, "frei|verfugbar", TAG], "platze?|sitze?|heute", { nur: FG, frage: true }],
  ["fz-f15", [AUTO, "wie ?viele?|wieviele?|sitze|sitzplatze", "rein|passen|passt|sitze|sitzplatze|leute|personen"], "frei|fahren|liter", { nur: FG, frage: true }],
  ["fg-f8", [P, "wie oft|wie viele fahrten", "gefahren|mitgefahren|fahrer|mitfahrer|fahrten"], "", { nur: FG, frage: true, rest: "#zahl" }],
  ["fg-f9", ["\\w*autos?|\\w*wagen", "passt|passen|reicht|reichen", "eins|einem|ein auto|einen wagen|einen"], `wie ?viele?|${P}`, { nur: FG, frage: true }],
  ["fg-f10", ["wagen|autos?", "nur (?:einer|eine|1)|nur eine person|allein|alleine", "sitzt|sitzen|fahrt|fahren|ist"], P, { nur: FG, frage: true, rest: "#einer" }],
  ["fg-f1", [P, "abgeholt|abholt|abholen|abholung|geholt|holen", "wann|wo|wer|wie viel uhr"], "", { nur: FG, frage: true }],
  ["fg-f1", [P, P2, "fahrt|mitfahrt|fahren", "stimmt|richtig|oder nicht"], "tausch\\w*", { nur: FG, frage: true }],
  ["fg-f10", ["treffen|treffpunkt", ORT, "wo|wann|wie viel uhr"], "andern?|geandert", { nur: NUR_FG, frage: true, rest: "#treffpunkt" }],
  ["fg-f1", ["fahrt|fahren", TAG, "jemand|einer|irgendwer|uberhaupt|wer", ORT], "urlaub|krank|nicht|kann|konnte|frei|schicht|dienst", { nur: FG, frage: true }],
  ["fg-f1", [P, "krank|ausgefallen", "wer|wen", "drin|mitgefahren|mitfahrer|noch mit|sass|sitzt"], "", { nur: FG, frage: true }],
  ["fg-f2", ["nachtschicht|fruhschicht|spatschicht|schicht", "autos?|wagen|fahrt|fahrgelegenheit", "versorgt|alle|platz|haben"], `${P}|stell|mach`, { nur: FG, frage: true }],
  ["fg-f10", ["alle|jeder|leute|wer", "bescheid|bestatigt|gelesen", "abfahrt|abfahrten|fahrt|fahrten|losfahren"], "sag|schreib|schick|gib|sagen|schreiben|noch (?:nicht?|net|ned) bestatigt", { nur: FG, frage: true, rest: "#bestaetigt" }],
  ["fg-f3", ["wer", "truppe|fahrgemeinschaft|fahrgemeinschaften|fahrt|fahrten|autos", "umgeschmissen|umgestellt|geandert|verschoben|rausgenommen|geloscht"], "", { nur: FG, frage: true }],
  ["fz-f4", [P, "fuhrerschein|lappen|fahrerlaubnis", "gultig\\w*|hat|noch"], "fehlt nachricht|schick|schreib|frag", { nur: FG, frage: true, statt: [/^(.*?)\b(?:führerschein|lappen|fahrerlaubnis)\b.*$/iu, "$1Führerschein"] }],
  ["fz-f20", [AUTO, "tuv|hauptuntersuchung", "ab|gultig\\w*|wann|lauft|bald|bis"], "trag|neuen?|bestanden|durch|termin|bring|wann muss|zum", { nur: ["fahrgemeinschaft", "einsatzleiter", "kraftstoff"], frage: true }],
  // ---- Unterkunft ----
  ["unt-f2", ["bett|betten|zimmer|jemand|einer", "doppelt|zweimal|zwei personen", "gegeben|vergeben|belegt|gebucht|verteilt"], "autos?|beleg\\w*|rechnung", { nur: UK, frage: true, vorn: "doppelt" }],
  ["unt-f18", [HAUS, "heizung|dusche|toilette|klo|wasser|strom|herd|schimmel|licht|tur|wlan|fenster|kuhlschrank|waschmaschine", "schon|bereits", "gemeldet|bekannt|meldung"], "melde|meld", { nur: UK, frage: true, rest: "#mangel" }],
  ["unt-f3", [P, "noch da|noch dort|noch hier|noch drin|noch in", "oder|schon weg|ausgezogen"], "auto|wagen|baustelle|schicht", { nur: UK, frage: true }],
  ["unt-f8", ["wer|welche", "fahrt|fahren|geht|gehen|reist|reisen|macht", "nach hause|heim|bett frei|betten frei|zimmer frei"], "auto|fahrer|wagen|jeden tag", { nur: NUR_UK, frage: true, rest: "abreise" }],
  ["nb-f3", [P, "nachte?|ubernachtungen", "geschlafen|gewohnt|ubernachtet|war|pension|hotel|haus|wohnung|unterkunft", "wie ?viele?|wieviele?"], "nachtschicht\\w*|gearbeitet|bleibt", { nur: UK, frage: true }],
  ["unt-f10", ["geld|kosten|kostet|kosteten|ausgaben|ausgegeben|bezahlt|gezahlt", "unterkunft|unterkunfte|unterkunften|hauser|pensionen|wohnungen", MONAT], `${HAUS}|${ORT}|${P}|leere?`, { nur: UK, frage: true }],
  ["unt-f21", ["leere?n? betten|leerstand|leere?n? platze|unbelegte?n? betten", "wie ?viele?|wieviele?|letzte\\w*|kosten|zahle|zahlen", `${MONAT}|woche|kw`], "heute|morgen", { nur: UK, frage: true, rest: "#leer" }],
  ["fg-f10", ["haus|unterkunft|pension|wohnung|zimmer", "nah|nahe|nachste\\w*|nachsten|dicht|naher", ORT], "such|buch|buche", { nur: UK, frage: true, rest: "#weg" }],
  ["unt-f12", ["wer|liste|jemand", "schlafen|schlaft|bleibt|bleiben|ubernachtet|wohnt|da", "silvester|neujahr|heiligabend|weihnachten|feiertage?n?"], `${P}|fahrt|arbeitet|schicht`, { nur: NUR_UK, frage: true }],
  // ---- Kraftstoff ----
  ["fuel-f2", ["wer|von wem|bei wem", BELEG, "noch keine?n?|keine?n?|nicht|nichts|fehlt|fehlen"], `stimmt|uberein|passt|${P}|${AUTO}|kilometer\\w*`, { nur: NUR_KF, frage: true }],
  ["fuel-f20", [AUTO, SPRIT, "jemand|wer|hat|haben|was|wie viel|wie ?viele?"], `verbrauch|liter|trag|${P}|teurer|mehr als`, { nur: NUR_KF, frage: true, statt: [/,?\s+(?:obwohl|während)\s.*$/iu, ""] }],
  ["fuel-f8", [AUTO, "liter", "wie ?viele?|wieviele?|geschluckt|getankt"], "braucht|verbraucht auf|hundert", { nur: KF, frage: true }],
  ["fuel-f8", [P, "getankt|vertankt|betankt", "wie ?viele?|wieviele?"], `beleg\\w*|euro|geld|kosten|kostet|wie oft|${AUTO}|${ORT}`, { nur: KF, frage: true }],
  ["fz-f15", [AUTO, "liter|\\w*verbrauch", "braucht|normal|hoch|ublich|kann nicht sein|stimmt"], "schreib|notier|getankt|hundert|100", { nur: KF, frage: true, vorn: "verbrauch" }],
  ["fz-f15", ["benziner|benzin|diesel|elektro|hybrid", "autos?|fahrzeuge?|wagen|fahren|kleinen|einen", "welche\\w*|alle|noch|haben"], `${SPRIT.replace("|diesel|benzin", "")}|kostet|kosten|${P}|liter`, { nur: ["kraftstoff", "fuhrpark", "fahrgemeinschaft"], frage: true, vorn: "antrieb" }],
  ["fuel-f7", [BELEG, "altesten?|langsten|am langsten|zuerst"], P, { nur: NUR_KF, frage: true, rest: "#aeltester" }],
  ["fuel-f10", [P, BELEG, "da|eingegangen|angekommen|gekommen|abgegeben|eingereicht|drin", "ob|schon|hat|ist"], "fehlt|falsch|offen", { nur: NUR_KF, frage: true }],
  ["fz-f9", [AUTO, "wie weit|wie ?viele? kilometer|kilometer", "gefahren|tankung|getankt"], "nachtragen|trag|eintragen", { nur: ["kraftstoff", "fuhrpark"], frage: true }],
  ["fuel-f5", ["kilometerstand|kilometer|km stand", "fehlt|fehlen|ohne|kein\\w*", `tankungen|${BELEG}|tankanfragen`], `${P}|bei welchen belegen`, { nur: NUR_KF, frage: true, rest: "#ohnekm" }],
  ["koo-f7", ["karten?", "welche|wessen|wer", "hat|haben|gehort|nimmt", `${P}|${AUTO}|wer|wessen`], "landkarte|bezahlt|getankt", { nur: ["kraftstoff", "fuhrpark"], frage: true, vorn: "tankkarte" }],
  ["fuel-f20", ["mit(?: der)? karte|bar|mit bargeld", "getankt|bezahlt", "wer|hat|wie ?viele?|welche\\w*"], "stimmt|sagt|behauptet", { nur: NUR_KF, frage: true, vorn: "tankkarte" }],
  ["fuel-f20", ["sprit|kraftstoff|tanken|tankkosten|diesel", "mehr|weniger|teurer|billiger|vergleich\\w*|verglichen", MONAT], `${P}|${AUTO}|${ORT}|wer|jahr|ausgegeben`, { nur: NUR_KF, frage: true, rest: "vergleich" }],
  ["fuel-f20", ["wie teuer|wie hoch", "sprit|kraftstoff|tanken|tankkosten|diesel", `war|waren|gekostet|${MONAT}`, MONAT], `${P}|${AUTO}|${ORT}|liter|tankstelle`, { nur: KF, frage: true, vorn: "wie viel haben wir getankt" }],
  ["fuel-f20", [`monat|${MONAT}`, "teurer|billiger|hoher|weniger", "als", "raus|kostet|kommt|war|ist"], `${P}|${AUTO}|${ORT}|wer|jahr`, { nur: NUR_KF, frage: true, vorn: "Sprit", rest: "vergleich" }],
  ["wi-f3", ["sprit|kraftstoff|tanken|tankkosten|diesel", "mehr|weniger|teurer|billiger|vergleich\\w*|verglichen", "jahr|monat|letztes|voriges|letzten"], `${P}|${AUTO}|${ORT}|wer`, { nur: ["chefin", "master"], frage: true }],
  // ---- Lohn ----
  ["lohn-f8", [P, "azk|zeitkonto|stundenkonto|arbeitszeitkonto", "stand|saldo|wie viel|wieviel"], "korrigier\\w*|buch\\w*|andern?|minus", { nur: NUR_LO, frage: true, vorn: "konto" }],
  ["plan-f40", [P, "fehlen|fehlt|zu wenig", "std|stunden", "\\w*abrechnung"], "bitte|trag\\w*|nachtragen|korrigier\\w*", { nur: NUR_LO, frage: true }],
  ["plan-f9", ["wer|welche mitarbeiter|welche leute", "nachtschicht|nachts", TAG], "stunden", { nur: NUR_LO, frage: true }],
  ["pers-f19", ["krankheitstage|krankentage|krankheitstagen", `${MONAT}|quartal`], `${P}|wie ?viele?|wieviele?`, { nur: NUR_LO, frage: true }],
  ["lohn-f11", ["fehlt|fehlen", "\\w*abrechnung\\w*", "stundennachweise?|stundenzettel"], P, { nur: NUR_LO, frage: true }],
  ["lohn-f2", ["was fehlt|was ist noch offen|was fehlt noch", MONAT], `${P}|beleg\\w*|datev|urlaub`, { nur: NUR_LO, frage: true }],
  ["lohn-f2", ["fehlt|fehlen|offen", "\\w*abrechnung|\\w*lohnlauf|monatsabschluss"], `${P}|welche\\w*|tank\\w*|beleg\\w*|stundennachweise?|stundenzettel|spesen|wem|wer`, { nur: NUR_LO, frage: true }],
  ["lohn-f16", ["abrechnungen|lohnabrechnungen|lohne", "entwurf|nicht freigegeben|unfertig|noch offen"], P, { nur: NUR_LO, frage: true }],
  ["lohn-f16", [P, "geld|lohn|gehalt|abrechnung", "freigegeben", "wurde|ist|hat|ob"], "schick|gib|nimm|zahl|vorschuss", { nur: NUR_LO, frage: true }],
  ["lohn-f16", [P, "geld|lohn|gehalt", "uberwiesen|nicht da|nicht angekommen", "wurde|ist|hat|ob"], "schick|gib|nimm|zahl|vorschuss", { nur: NUR_LO, frage: true, vorn: "bezahlt" }],
  ...[["nacht", "nachtzuschlage?n?"], ["feiertag", "feiertagszuschlage?n?"], ["sonntag", "sonntagszuschlage?n?"], ["", "zuschlage?n?"]].map(([art, wort]) => ["lohn-f21", ["wer|welche leute|welche mitarbeiter", wort, `${MONAT}|bekommt|bekommen|hat`], `${P}|prozent|hoch|gearbeitet`, { nur: LO, frage: true, ...(art ? { vorn: `art ${art}` } : {}) }]),
  ["lohn-f21", [P, "zuschlage?n?|nachtzuschlage?n?|feiertagszuschlage?n?", "gekostet|kosten|bekommen|euro|wie ?viel", MONAT], "raus|streich|prozent", { nur: LO, frage: true }],
  ["plan-f40", [P, "gearbeitet|stunden", "oder|war das|waren das", `${TAG}|am`], "korrigier\\w*|bitte|trag|setz|andern?|nicht bis", { nur: NUR_LO, frage: true }],
  ["lohn-f25", [P, "krankengeld|lohnfortzahlung|krankenkasse", "schon|noch|berucksichtigt|zahlt|lauft|drin"], "anrufen|aufgabe|schreib|frag", { nur: NUR_LO, frage: true, rest: "#fortzahlung" }],
  ["lohn-f6", ["weicht|weichen|abweichung\\w*|abweichen|unterschied\\w*", "geplante?n?|plan|soll|sollzeit", "ist|gestempelt\\w*|tatsachlich\\w*|gearbeitet\\w*"], P, { nur: NUR_LO, frage: true }],
  ["lohn-f23", ["mindestlohn", "unter|drunter|niemand\\w*|jemand|wer|keiner"], "", { nur: LO, frage: true, statt: [/^.*$/u, "Wer hat einen Stundensatz unter dem Mindestlohn #satzgrenze"] }],
  ["lohn-f17", ["zulage|zulagen|zulage", "funktion|\\d{3}"], `${P}|trag|richte|ab januar`, { nur: NUR_LO, frage: true, vorn: "satz" }],
  // ---- andere Abteilungen ----
  ["sys-f1", ["technische\\w*|system|app|server", "probleme?|storung\\w*|fehler|ausfall"], `${P}|baustelle|schicht|meld|melde|schreib`, { nur: ["master"], frage: true }],
  ["plan-f43", ["ruhezeit|ruhezeiten", "eingehalten|passt|okay|in ordnung"], P, { nur: ["einsatzleiter", "teamleiter", "chefin", "master"], frage: true, statt: [/^.*$/u, "Wer hat diese Woche zu wenig Ruhezeit"] }],
  ["ln-f12", ["bereit|fertig|reif", "rechnung|abrechnung|abrechnen|abrechenbar"], `stundensatz|lohn\\w*|datev|bezahlt|beleg\\w*|${P}`, { nur: ["lnb", "chefin", "projektmanager", "master"], frage: true }],
  ["ln-f1", ["welche fehlen|was fehlt|fehlen welche|fehlt was|fehlen noch welche", `${TAG}|noch|letzte\\w*`], `${P}|leute|person\\w*|mitarbeiter|material|nummer\\w*|unterschrift\\w*|rechnung\\w*|datei\\w*`, { nur: ["lnb"], frage: true }],
  ["ln-f1", ["stunden|schichten", "nicht|kein|keinen|ohne", "nachgewiesen|leistungsnachweis|nachweis"], `${P}|fiel|ausgefallen|schon nachgewiesen|nicht die`, { nur: ["lnb", "chefin", "master"], frage: true }],
  ["qm-f1", ["was|welche|wie viele", TAG, "problem\\w*|mangel|mangeln|abweichung\\w*", "gemeldet|gekommen|aufgefallen"], "", { nur: ["qm"], frage: true }],
  ["wi-f32", ["baustelle\\w*|projekt\\w*", "unrentabel\\w*|unrentabelste\\w*|unwirtschaftlich\\w*"], ORT, { nur: ["statistiker", "chefin", "master"], frage: true }],
  ["wi-f9", ["warum|wieso|woran", "kosten", "hoch|gestiegen|so viel"], `als|${MONAT}|${ORT}|${P}|${KU}`, { nur: ["statistiker", "chefin", "master"], frage: true, vorn: "größte" }],
];
