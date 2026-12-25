// WILY, REGELN EINES MODULS — Fuhrpark, Kraftstoff, Material. Schreibt : Z1. Nur dieses Fenster ändert diese Datei. Wie : index.js. PUR.
export const REGELN = [
];
const DING = "\\w*(?:lampen?|leuchten?|gitter|baken?|gerate?|signalhorn|signalhorner|westen?|helme?|handschuhe?|material|zaune?|schilder|werkzeug\\w*|bagger|artikel)", MAT = ["material", "chefin", "master"], TANKEN = ["kraftstoff", "fuhrpark", "chefin", "master"];
const AUTOS = ["fuhrpark", "kraftstoff", "chefin", "master", "einsatzleiter"], WAGEN = "autos?|wagen|bus|busse|kombis?|transporter|fahrzeuge?|kasten|kastenwagen|karre";
const FRAGT = "wer|was|wann|welche\\w*|wie|ob|gibt|ist|sind|haben|hat|reicht|reichen|muss|mussen|sag mir|zeig\\w*";
export const ZEILEN = [
  // Z0 25.12 : « welche bestellung is überfällig » bekam die überfälligen Rückgaben
  ["mat-f25", ["bestellung|bestellungen|lieferung|lieferungen|bestellte?s? \\w+", "uberfallig\\w*|zu spat|verspatet\\w*|verspatung|langst da|noch nicht da|im verzug|in verzug"], "kleidung|schutz\\w*|psa|jacke\\w*|schuh\\w*|stiefel\\w*|rechnung\\w*|ruckgabe\\w*", { nur: MAT, vor: true, zuerst: true }],
  // « reichen die Absperrbaken für die KW 1 » : gefragt ist der Bedarf im Plan gegen das Lager, nicht nur der Bestand
  ["mat-f3", ["reicht|reichen|genug|genugend|ausreichend|langt|langen", DING, "kw|woche|heute|morgen|ubermorgen|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|wochenende|januar|baustelle|baustellen|schicht|schichten|plan|einsatz"], "sprit|liter|geld|leute|betten|platze|auto|autos|fahrzeuge|brauch\\w*", { nur: MAT, vor: true, zuerst: true }],
  // « wann muss Piet die Handlampe zurückgeben »
  ["mat-f13", ["wann|bis wann", "zuruckgeben|zuruckbringen|abgeben|zuruck|ruckgabe", DING], "auto|wagen|bus|kombi|schlussel|schlusseln|gemietet\\w*|miete|vermieter|uberfallig\\w*", { nur: MAT, vor: true, zuerst: true }],
  // « welcher Wagen braucht mehr als 12 Liter auf 100 »
  ["fz-f15", [FRAGT, "braucht|brauchen|verbraucht|verbrauchen|schluckt|schlucken|frisst|zieht|verbrauch", "(?:uber|mehr als|ab|unter|weniger als) \\d+\\S*", "auf (?:100|hundert)|l 100|l/100\\S*|liter 100"], "bescheid|wenn|sobald|warn\\w*|erinner\\w*|alarm", { nur: TANKEN, vor: true, zuerst: true, frage: true }],
  // Z0 25.12, achter Durchgang : Fahrtenbuch, Kauf, Schneeketten, Sprit je Kilometer, heute etwas zusammengefahren, Inventur, Mietgeräte, « wie viele … sind draußen » auch wenn es den Artikel nicht gibt
  ["fz-f11", ["fahrten ?buch\\w*"], "leg|trag|nachtragen|eintragen|zeig mir wo", { nur: AUTOS, vor: true, zuerst: true, frage: true, dazu: "fahrtenbuch" }],
  ["koo-f7", ["(?:zu)?letzte?[nrs]?|neueste?[nrs]?|wann|welche[nrs]?", WAGEN, "kauft|gekauft|kaufdatum|angeschafft"], "verkauft|verkaufen|reifen|teil\\w*|tank\\w*|sprit|mensch\\w*", { nur: AUTOS, vor: true, zuerst: true, frage: true, dazu: "autokauf" }],
  ["koo-f7", ["schnee ?kette\\w*|warndreieck\\w*|abschleppseil\\w*|dachtrager\\w*|starthilfe ?kabel|starterkabel"], "bestell\\w*|kauf\\w*|leg|lege|aufgabe|lager|ausgeben|besorg\\w*|brauch\\w*", { nur: AUTOS, vor: true, zuerst: true, frage: true, dazu: "autoausstattung" }],
  ["fz-f15", ["sprit\\w*|kraftstoff\\w*|benzin\\w*|diesel\\w*|tanken", "(?:pro|je|ein|einen|jeder|gefahrene[rn]?) (?:gefahrene[rn]? )?(?:kilometer|km)", "kost\\w*|sprit ?kosten|kraftstoff ?kosten|preis|teuer|viel"], "lohn|fahrgeld|zahlen wir den", { nur: TANKEN, vor: true, zuerst: true, frage: true, dazu: "jekilometer" }],
  ["fz-f21", ["(?:zusammen|zamm|zam|kaputt|zu schrott|an)ge?fahre?n|an die wand gefahren|unfall gebaut|gecrasht|crash", `${WAGEN}|wer|einer|jemand`], "melde\\w*|trag|bescheid|leg|lege|verletzt\\w*|blutet|hilfe", { nur: AUTOS, vor: true, zuerst: true, frage: true }],
  ["koo-f7", ["inventur|bestandsaufnahme|durchgezahlt", "wann|letzte[nrs]?|zuletzt|her|schon"], "stunden|geld|aufgabe|leg|lege|trag|termin", { nur: ["einsatzleiter", "chefin", "master", "material"], vor: true, zuerst: true, frage: true, dazu: "inventur" }],
  ["mat-f20", ["miet ?gerate?\\w*|gemietete[nrs]? \\w+|miet ?material", "gekostet|kosten|kostet|zahlen|bezahlt|ausgegeben"], "auto|wagen|bus|kombi|wohnung|haus|unterkunft|zimmer", { nur: ["material"], vor: true, zuerst: true, frage: true }],
  ["mat-f12", ["wie ?viele?|wieviele?", "draussen|draussn|drausn|drauss|ausgegeben"], `leute|personen|mitarbeiter|kollegen|teams?|baustellen?|schichten?|auftrage|sachen|teile|artikel|stuck|geld|euro|material|positionen|wochen|tage|lange|belege|${WAGEN}`, { nur: [...MAT, "einsatzleiter"], vor: true, zuerst: true, frage: true }],
];
