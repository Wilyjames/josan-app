// WILY, REGELN ÜBER ALLE MODULE — Sätze, die zwei Fächer berühren. Schreibt : S1. Nur dieses Fenster ändert diese Datei. Wie : index.js. PUR.
const GELD = ["chefin", "master", "statistiker"], LOHN = ["lohn", "chefin", "master"], MON = "monat|januar|februar|marz|april|mai|juni|juli|august|september|oktober|november|dezember";
/** Der Kern ohne Füllwörter : « hat der piet schon einen vorschuss kriegt den monat und wenn ja wieviel » → « der piet diesen monat ». */
const ohne = (s, ...w) => w.reduce((t, r) => t.replace(r, " "), s).replace(/\bden\s+monat\b/iu, "diesen Monat").replace(/\s+/gu, " ").trim();
const W = (l) => new RegExp(`(?:^|\\s)(?:${l})(?![\\p{L}])`, "giu");

/** « vom 17. » ohne Monat bei etwas, das schon war : der letzte solche Tag. */
const warTag = (s, heute) => { const m = /\b(?:vom|am)\s+([0-3]?\d)\.(?!\s*\d)/iu.exec(s); if (!m) return ""; const t = Number(m[1]); let j = Number(heute.slice(0, 4)), k = Number(heute.slice(5, 7)); if (t > Number(heute.slice(8, 10))) { k -= 1; if (!k) { k = 12; j -= 1; } } return t ? `${String(t).padStart(2, "0")}.${String(k).padStart(2, "0")}.${j}` : ""; };

export const REGELN = [
  // « Freigabe zurücknehmen bei Testdorf vom 17. » : beim LN-Management ist das der Leistungsnachweis, nicht der Lohn
  [/\bfreigabe\b.*\b(?:zurück\p{L}*|wieder\s+weg)\b/iu, (x) => { const tag = x.vergangen || warTag(x.roh, x.heute); return x.O.length === 1 && !/\blohn|\bist-?zeit|\burlaub/iu.test(x.s) ? `Nimm die Freigabe des Leistungsnachweises von ${x.O[0]}${tag ? ` vom ${tag}` : ""} zurück` : null; }, true, ["lnb"]],
  // « nimm den Piet wieder raus aus der Schulung » : die Schulung, nie der Plan
  [/\b(?:raus|streich\p{L}*|abmeld\p{L}*|meld\p{L}*|aus\s+der)\b.*\bschulung\b|\bschulung\b.*\b(?:raus|streich\p{L}*|abmeld\p{L}*)\b/iu, (x) => { const g = /,\s*(?:(?:der|die|er|sie)\s+)?(?:ist\s+|weil\s+(?:er|sie)\s+)?(.{3,60})$/iu.exec(x.s); return x.P.length === 1 && !/\bplan\b/iu.test(x.s) ? `Lösch die Schulung von ${x.P[0]}${g ? `: ${g[1].replace(/\s+ist$/iu, "")}` : ""}` : null; }, true, ["verwaltung", "qm", "chefin", "master"]],
  [/\b(?:raus|aus\s+der)\b.*\bschulung\b|\bschulung\b.*\b(?:raus|streich\p{L}*)\b/iu, (x) => (x.P.length === 1 && !/\bplan\b/iu.test(x.s) ? `Frag die Verwaltung: Könnt ihr ${x.P[0]} bitte aus der Schulung${x.tag ? ` am ${x.tag}` : ""} nehmen?` : null), true, ["einsatzleiter", "teamleiter", "projektmanager"]],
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
