// WILY, REGELN EINES MODULS — was in keinem Modul steht. Schreibt : S2. Nur dieses Fenster ändert diese Datei. Wie : index.js. PUR.
const LEITUNG = ["chefin", "master", "teamleiter", "einsatzleiter", "projektmanager", "statistiker"], TAG = "heute|morgen|ubermorgen|gestern|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|wochenende|woche|\d{1,2}";
export const REGELN = [
];
export const ZEILEN = [
  // S2 25.12 (Chef : « er muss zuerst antworten ») : Fragen des Alltags, die daneben gingen
  ["fg-f2", ["hat|haben", "jeder|alle", "auto|autos|fahrt|platz"], "", { frage: true, zuerst: true, statt: [/^.*?(?=(?:am|heute|morgen|übermorgen|nächste|diese)(?![\p{L}]))/iu, "Wer hat noch kein Auto "] }],
  ["fg-f2", ["fahren|kommen", "alle", "mit"], "wer", { frage: true, zuerst: true, statt: [/^.*?(?=(?:am|heute|morgen|übermorgen|nächste|diese)(?![\p{L}]))/iu, "Wer hat noch kein Auto "] }],
  ["mat-f3", ["^ (?:fehlt|fehlen)|haben wir (?:genug|alles)", "material|materialien", TAG], "mir|ich", { frage: true, zuerst: true }],
  ["plan-f47", ["warum|wieso", "rot|gelb|orange|kritisch", "ORT"], "PERSON", { frage: true, zuerst: true, statt: [/^\s*(?:warum|wieso)\s+(?:ist|steht)\s+(.+?)\s+(?:auf\s+)?(?:rot|gelb|orange|kritisch).*$/iu, "Wie steht es um $1?"] }],
  ["plan-f15", ["wer", "kummert|zustandig|verantwortlich|betreut", "ORT"], "PERSON|rechnung|ln", { frage: true, zuerst: true, statt: [/^.*?\b(?:um|für|von)\s+/iu, "Wer ist der Ansprechpartner in "] }],
  ["plan-f44", ["welchen|welche", "baustellen", "sind wir|arbeiten wir"], "fertig|offen", { frage: true, zuerst: true, statt: [/^.*?sind\s+wir\s+|^.*?arbeiten\s+wir\s+/iu, "Wo arbeiten wir "] }],
  ["plan-f8", ["alle", "da|dabei|vollzahlig", TAG], "heute|gerade|jetzt|material|unterlagen|daten|ln|auto", { frage: true, zuerst: true, nur: LEITUNG, statt: [/^.*?(?=(?:am|morgen|übermorgen|nächste|diese)(?![\p{L}]))/iu, "Wer fehlt "] }],
  ["koo-f21", ["^ (?:hat|ist|lief)|wie lief", "gestern", "geklappt|gelaufen|gut|alles"], "PERSON", { nur: LEITUNG, frage: true, zuerst: true, satz: "⇢koo-f21 Was ist gestern passiert?" }],
  ["koo-f21", ["neues|neuigkeiten", "gibt|was|irgendwas|etwas"], "auto|fahrzeug|projekt|kunde\w*|artikel|gerat|PERSON|ORT", { nur: LEITUNG, frage: true, zuerst: true, satz: "⇢koo-f21 Was ist heute passiert?" }],
  ["koo-f1", ["was", "ich", "als erstes|zuerst|zuallererst", "machen|tun|anfangen|erledigen"], "", { frage: true, zuerst: true, satz: "⇢koo-f1 Was ist heute meins?" }],
  ["plan-f28", ["^ (?:und )?wie (?:geht|gehts|steht)", "firma|uns|betrieb|laden|allen"], "geld|umsatz|rechnung\w*|ORT|PERSON|projekt\w*", { nur: LEITUNG, frage: true, zuerst: true, satz: "⇢plan-f28 tageslage heute" }],
  ["wi-f34", ["wie", "geschaft|geschafte|umsatz", "lauft|laufen|gehen|geht"], "ORT|PERSON", { nur: ["chefin", "master", "statistiker"], frage: true, zuerst: true, satz: "⇢wi-f34 Wie viel Umsatz und Gewinn haben wir diesen Monat?" }],
  ["wi-f10", ["wie", "geld|kasse|finanzen|finanziell", "steht|sieht|stehen"], "ORT|PERSON|tank\w*|lohn", { nur: ["chefin", "master", "statistiker"], frage: true, zuerst: true, satz: "⇢wi-f10 Welche Rechnungen sind offen?" }],
  ["fuel-f4", ["was|wie viel|wieviel", "geben|gaben|ausgegeben|zahlen", "kraftstoff|sprit|diesel|benzin|tanken"], "PERSON", { frage: true, zuerst: true, statt: [/^.*$/u, (g) => `Was kostet der Kraftstoff ${(/(?:diesen|letzten|im|dieses|diese|letzte)\s.+?(?=\s+(?:für|aus)|[?.!]|$)/iu.exec(g) || ["diesen Monat"])[0]}?`] }],
  // S2 25.12 (Güte der Antworten) : im Lohn meint « Minus » das Stundenkonto, nicht die Marge
  ["lohn-f8", ["wer|welche\w*|bei wem", "minus|minusstunden"], "baustell\w*|projekt\w*|auftrag\w*|kunden?|marge|lager", { nur: ["lohn"], satz: "⇢lohn-f8 Wer ist auf dem Stundenkonto im Minus? minus konto", zuerst: true, frage: true }],
  ["ln-f12", ["was|welche\w*", "fehlt|fehlen", "rechnung|abrechnung|abrechnen"], "lohn\w*|gehalt\w*|tank\w*|beleg\w*", { nur: ["lnb", "chefin", "admin"], statt: [/^.*?\b(?:von|für|in)\s+(?!die\s)(?=\p{Lu})(.+?)[?.!\s]*$/u, "bereit für die Rechnung $1"], zuerst: true, frage: true }],
];
