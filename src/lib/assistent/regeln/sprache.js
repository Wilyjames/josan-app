// WILY, REGELN ÜBER ALLE MODULE — Sätze, die zwei Fächer berühren. Schreibt : S1. Nur dieses Fenster ändert diese Datei. Wie : index.js. PUR.
const GELD = ["chefin", "master", "statistiker"], LOHN = ["lohn", "chefin", "master"], MON = "monat|januar|februar|marz|april|mai|juni|juli|august|september|oktober|november|dezember";
/** Der Kern ohne Füllwörter : « hat der piet schon einen vorschuss kriegt den monat und wenn ja wieviel » → « der piet diesen monat ». */
const ohne = (s, ...w) => w.reduce((t, r) => t.replace(r, " "), s).replace(/\bden\s+monat\b/iu, "diesen Monat").replace(/\s+/gu, " ").trim();
const W = (l) => new RegExp(`(?:^|\\s)(?:${l})(?![\\p{L}])`, "giu");

export const REGELN = [
];
export const ZEILEN = [
  // Hat er einen Vorschuss BEKOMMEN (nicht : ist einer offen)
  ["lohn-f26", ["PERSON", "vorschuss|vorschusse", "kriegt|gekriegt|bekommen|bekommt|erhalten|ausgezahlt", MON], "abgezogen|abzoga|offen|beantragt|genehmig\\w*|gib|trag", { nur: LOHN, vor: true, zuerst: true, frage: true, statt: [/^.*$/u, (s) => `Welche Vorschüsse hat ${ohne(s, /[?!.]/gu, /,?\s+und\s+wenn\s+ja.*$/iu, W("hat|hot|schon|an|einen?|vorschuss|vorschüsse|gekriegt|kriegt|bekommt|bekommen|erhalten|ausgezahlt|wieviel"))} bekommen`] }],
  // « hat er sein Geld im November ganz bekommen »
  ["lohn-f16", ["PERSON", "geld|lohn|gehalt", "kriegt|gekriegt|bekommen|bekommt|erhalten|da", MON], "vorschusse|wieviel|wie viel|stunden\\w*", { nur: LOHN, vor: true, zuerst: true, frage: true, statt: [/^.*$/u, (s) => `Ist der Lohn von ${ohne(s, /[?!.]/gu, /,?\s+und\s+(?:war|ist|wurde|hat).*$/iu, W("hat|hot|der|die|sein|ihr|seinen|ihren|geld|lohn|gehalt|ganz|schon|gekriegt|kriegt|bekommt|bekommen|erhalten|da"))} ausgezahlt`] }],
  ["plan-f8", ["wer", "war|waren|ist|sind", "krank", "gemeldet|gmeldet|krankgemeldet", "woche|kw|monat"], "PERSON|bescheinigung|attest|schein", { vor: true, zuerst: true, frage: true, statt: [/^.*$/u, (s) => `Wer war ${(/\b(?:letzte|vorige|nächste|diese)\p{L}*\s+(?:woche|monat)|\bkw\s*\d+/iu.exec(s) || ["diese Woche"])[0]} krank`] }],
  // « hat Kunde Zwei gezahlt »
  ["wi-f14", ["KUNDE", "zahlt|gezahlt|bezahlt|uberwiesen", "hat|haben|ist|sind"], "wann|dauer|lange|wieviel|wie viel|lohn|PERSON", { nur: GELD, vor: true, zuerst: true, frage: true, statt: [/^.*?\b(kunde\s+\p{L}+|fsg|infrago|fwd)\b.*$/iu, "Welche Rechnungen von $1 sind noch offen"] }],
  ["frei-f1", ["auslastung|ausgelastet", "kw|woche|monat"], "haus|unterkunft|betten|bett|zimmer|auto|autos|wagen|fahrzeug\\w*|HAUS", { vor: true, zuerst: true, frage: true, statt: [/^.*?\b(kw\s*\d+|(?:diese|nächste|letzte)\p{L}*\s+woche|diesen\s+monat).*$/iu, "Wie ist die Auslastung in $1"] }],
  ["wi-f35", ["stunden|stunde", "a \\d{4}", "wie viel|wie viele|wieviel|verbraten|verbraucht|geleistet|bisher|schon"], "PERSON|soll|erhoh\\w*|mehr", { nur: [...GELD, "projektmanager"], vor: true, zuerst: true, frage: true, statt: [/^.*?\b(A-\d{4})\b.*$/iu, "Wie viele Stunden hat der Auftrag $1"] }],
  ["sys-f7", ["wer", "lohn|lohne|lohnen|gehalter|lohndaten", "zugang|zugriff|sehen|sieht|darf"], "PERSON|mein\\w*", { vor: true, zuerst: true, frage: true, satz: "⇢sys-f7 Wer darf den Lohn sehen" }],
];
