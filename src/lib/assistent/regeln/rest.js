// WILY, REGELN EINES MODULS — was in keinem Modul steht. Schreibt : S2. Nur dieses Fenster ändert diese Datei. Wie : index.js. PUR.
const LEITUNG = ["chefin", "master", "teamleiter", "einsatzleiter", "projektmanager", "statistiker"], TAG = "heute|morgen|ubermorgen|gestern|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|wochenende|woche|\\d{1,2}";
export const REGELN = [
];
export const ZEILEN = [
  // S2 25.12 (Z0, 80 Fragen der Leitung) : das gesagte Detail bleibt ; gerechnet wird in wissen/fragen/leser/genauer1225.js
  ["pro-f10", ["welchen kunden|welcher kunde|welchem kunden|fur wen", "ORT"], "rechnung\\w*|offen|schuldet|bezahlt|PERSON|umsatz|geld", { frage: true, zuerst: true, vor: true }],
  ["plan-f23", ["was|welche|wie viele|wen|wieviele", "brauch\\w*|benotig\\w*|gebraucht", "funktion|funktionen|qualifikation\\w*|leute|posten", "ORT"], "PERSON|fehlt|fehlen|noch|material", { frage: true, zuerst: true, vor: true, dazu: "#brauchtort" }],
  ["nb-f1", ["PERSON", "letzte|letztes|letzten|zuletzt", "arbeiten|gearbeitet|schicht|einsatz|eingeteilt|mal da|im plan"], "krank|urlaub|stunden|lohn|ORT|wer", { frage: true, zuerst: true, vor: true }],
  ["plan-f11", ["baustelle|baustellen|baustele|baustelen", "neu|neue|neuen|startet|starten|beginnt|beginnen|fangt|fangen"], "PERSON|ORT|uhr|wann fangt|heute|morgen|leute|mitarbeiter|leg|anlegen", { frage: true, dazu: "beginnt" }],
  ["pers-f22", ["wer|welche|bei wem|welcher", "krank|krankmeldung\\w*|krankgemeldet", "schein|scheine|attest|atteste|bescheinigung\\w*|au|gelber|gelben|krankenschein"], "PERSON|ORT|wie viele stunden", { frage: true, zuerst: true, vor: true, satz: "⇢pers-f22 Welche Bescheinigungen vom Arzt fehlen?" }],
  ["unt-f10", ["was|wie viel|wieviel", "unterkunft|unterkunfte|unterkunften|wohnungen|zimmer|pension|pensionen|hotel|hotels", "ausgegeben|gekostet|bezahlt|kosten|kostet", "jahr|insgesamt|zusammen|bisher"], "PERSON|HAUS|je baustelle|pro baustelle|projekt", { frage: true, zuerst: true, vor: true }],
  ["wi-f30", ["KUNDE|kunde|infra go|infrago", "bezahlt|gezahlt|uberwiesen", "oder muss ich|oder soll ich|oder mussen wir|oder sollen wir"], "PERSON|trag|buch|markier", { frage: true, zuerst: true, vor: true, statt: [/infra\s+go/giu, "InfraGo"] }],
  ["wi-f30", ["was|wie viel|wieviel|hat|haben|ist", "KUNDE|kunde|infra go|infrago", "offen|schuldet|schulden|schuldig"], "nachtrag\\w*|anfrage\\w*|projekte|baustelle\\w*|aufgabe\\w*|mitarbeiter|PERSON|trag|buch|markier|welcher|welche", { frage: true, zuerst: true, vor: true, statt: [/infra\s+go/giu, "InfraGo"] }],
  // S2 25.12 (Chef : « er muss zuerst antworten ») : Fragen des Alltags, die daneben gingen
  ["fg-f2", ["hat|haben", "jeder|alle", "auto|autos|fahrt|platz"], "", { frage: true, zuerst: true, statt: [/^.*?(?=(?:am|heute|morgen|übermorgen|nächste|diese)(?![\p{L}]))/iu, "Wer hat noch kein Auto "] }],
  ["fg-f2", ["fahren|kommen", "alle", "mit"], "wer", { frage: true, zuerst: true, statt: [/^.*?(?=(?:am|heute|morgen|übermorgen|nächste|diese)(?![\p{L}]))/iu, "Wer hat noch kein Auto "] }],
  ["mat-f3", ["^ (?:fehlt|fehlen)|haben wir (?:genug|alles)", "material|materialien", TAG], "mir|ich", { frage: true, zuerst: true }],
  ["plan-f47", ["warum|wieso", "rot|gelb|orange|kritisch", "ORT"], "PERSON", { frage: true, zuerst: true, statt: [/^\s*(?:warum|wieso)\s+(?:ist|steht)\s+(.+?)\s+(?:auf\s+)?(?:rot|gelb|orange|kritisch).*$/iu, "Wie steht es um $1?"] }],
  ["plan-f15", ["wer", "kummert|zustandig|verantwortlich|betreut", "ORT"], "PERSON|rechnung|ln|abweichung\\w*|mangel|massnahme\\w*|aufgabe\\w*|projekt\\w*", { frage: true, zuerst: true, statt: [/^.*?\b(?:um|für|von)\s+/iu, "Wer ist der Ansprechpartner in "] }],
  ["plan-f44", ["welchen|welche", "baustellen", "sind wir|arbeiten wir"], "fertig|offen", { frage: true, zuerst: true, statt: [/^.*?sind\s+wir\s+|^.*?arbeiten\s+wir\s+/iu, "Wo arbeiten wir "] }],
  ["plan-f8", ["alle", "da|dabei|vollzahlig", TAG], "heute|gerade|jetzt|material|unterlagen|daten|ln|auto", { frage: true, zuerst: true, nur: LEITUNG, statt: [/^.*?(?=(?:am|morgen|übermorgen|nächste|diese)(?![\p{L}]))/iu, "Wer fehlt "] }],
  ["koo-f21", ["^ (?:hat|ist|lief)|wie lief", "gestern", "geklappt|gelaufen|gut|alles"], "PERSON", { nur: LEITUNG, frage: true, zuerst: true, satz: "⇢koo-f21 Was ist gestern passiert?" }],
  ["koo-f1", ["wo|welches|welche", "risiko|risiken|gefahr"], "PERSON|ORT|schicht\\w*|projekt\\w*|baustell\\w*|stunden", { nur: LEITUNG, frage: true, zuerst: true, satz: "Was brennt gerade?" }],
  ["koo-f1", ["welche|was fur|habe ich", "termine|termin", "ich|wir|uns", TAG], "PERSON|ORT|tuv|werkstatt|fahrzeug\\w*|kunde\\w*|audit|arzt|projekt\\w*", { nur: LEITUNG, frage: true, zuerst: true, satz: "Was kommt diese Woche?" }],
  ["koo-f21", ["neues|neuigkeiten", "gibt|was|irgendwas|etwas"], "auto|fahrzeug|projekt|kunde\\w*|artikel|gerat|rein|reingekommen|kam|PERSON|ORT", { nur: LEITUNG, frage: true, zuerst: true, satz: "⇢koo-f21 Was ist heute passiert?" }],
  ["koo-f1", ["was", "ich", "als erstes|zuerst|zuallererst|vergessen|heute wissen", "machen|tun|anfangen|erledigen|vergessen|wissen"], "PERSON|ORT|uber", { nur: LEITUNG, frage: true, zuerst: true, satz: "Was ist dringend?" }],
  ["plan-f28", ["^ (?:und )?wie (?:geht|gehts|steht)", "firma|uns|betrieb|laden|allen"], "geld|umsatz|rechnung\\w*|ORT|PERSON|projekt\\w*", { nur: LEITUNG, frage: true, zuerst: true, satz: "⇢plan-f28 tageslage heute" }],
  ["wi-f34", ["wie", "geschaft|geschafte|umsatz", "lauft|laufen|gehen|geht"], "ORT|PERSON", { nur: ["chefin", "master", "statistiker"], frage: true, zuerst: true, vor: true, satz: "⇢wi-f34 Wie viel Umsatz und Gewinn haben wir diesen Monat?" }],
  ["wi-f10", ["wie", "geld|kasse|finanzen|finanziell", "steht|sieht|stehen"], "ORT|PERSON|tank\\w*|lohn|noch|offen|draussen|aus", { nur: ["chefin", "master", "statistiker"], frage: true, zuerst: true, satz: "⇢wi-f10 Welche Rechnungen sind offen?" }],
  ["fuel-f4", ["was|wie viel|wieviel", "geben|gaben|ausgegeben|zahlen", "kraftstoff|sprit|diesel|benzin|tanken"], "PERSON", { frage: true, zuerst: true, statt: [/^.*$/u, (g) => `Was kostet der Kraftstoff ${(/(?:diesen|letzten|im|dieses|diese|letzte)\s.+?(?=\s+(?:für|aus)|[?.!]|$)/iu.exec(g) || ["diesen Monat"])[0]}?`] }],
  ["plan-f2", ["wer", "kann|konnte", TAG, "noch", "arbeiten|kommen|ran"], "fur|PERSON|ORT|als|einspringen", { frage: true, zuerst: true, statt: [/^.*?(?=(?:am|heute|morgen|übermorgen|nächste|diese)(?![\p{L}]))|\s+noch\s+(?:arbeiten|kommen|ran)/giu, (g) => (/^\s+noch/iu.test(g) ? "" : "Wer hat frei ")] }],
  ["plan-f47", ["was|wie", "lauft|laufen|passiert|los", "ORT"], `verbraucht|viel|viele|prozent|stunden|kette\\w*|projekt\\w*|schief|falsch|PERSON|${TAG}`, { frage: true, zuerst: true, statt: [/^.*?\b(?:in|auf|bei|mit|von)\s+/iu, "Wie steht es um "] }],
  ["nb-f2", ["bis wann|wie lange|wann", "ORT", "arbeiten wir|wird gearbeitet|feierabend|schluss|geht es los|anfang|los"], "PERSON|nach|mussen|fahr\\w*", { frage: true, zuerst: true, vor: true }],
  ["koo-f21", ["wer hat", "was", "gemacht|getan|erledigt"], "PERSON|ORT", { nur: LEITUNG, frage: true, zuerst: true, satz: "⇢koo-f21 Was ist heute passiert?" }],
  ["plan-f23", ["wer", "sakra|sicherungsaufsicht|aufsicht|sicherungsposten|bup|bahnubergangsposten", TAG], "ORT|darf|kann|konnte|PERSON|ohne|fehlt|frei|bei uns", { frage: true, zuerst: true }],
  ["mat-f7", ["was|welches material|welche artikel", "mussen wir|muss ich|sollen wir|muss man", "bestellen|nachbestellen|kaufen|einkaufen"], "", { frage: true, zuerst: true }],
  // S2 25.12 (Güte der Antworten) : im Lohn meint « Minus » das Stundenkonto, nicht die Marge
  ["lohn-f8", ["wer|welche\\w*|bei wem", "minus|minusstunden"], "baustell\\w*|projekt\\w*|auftrag\\w*|kunden?|marge|lager", { nur: ["lohn"], satz: "⇢lohn-f8 Wer ist auf dem Stundenkonto im Minus? minus konto", zuerst: true, frage: true }],
  ["ln-f12", ["was|welche\\w*", "fehlt|fehlen", "rechnung|abrechnung|abrechnen"], "lohn\\w*|gehalt\\w*|tank\\w*|beleg\\w*", { nur: ["lnb", "chefin", "admin"], statt: [/^.*?\b(?:von|für|in)\s+(?!die\s)(?=\p{Lu})(.+?)[?.!\s]*$/u, "bereit für die Rechnung $1"], zuerst: true, frage: true }],
];
