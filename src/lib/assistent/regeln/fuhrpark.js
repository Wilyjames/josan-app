// WILY, REGELN EINES MODULS — Fuhrpark, Kraftstoff, Material. Schreibt : Z1. Nur dieses Fenster ändert diese Datei. Wie : index.js. PUR.
export const REGELN = [
];
const DING = "\\w*(?:lampen?|leuchten?|gitter|baken?|gerate?|signalhorn|signalhorner|westen?|helme?|handschuhe?|material|zaune?|schilder|werkzeug\\w*|bagger|artikel)", MAT = ["material", "chefin", "master"], TANKEN = ["kraftstoff", "fuhrpark", "chefin", "master"];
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
];
