// WILY, REGELN EINES MODULS — was in keinem Modul steht. Schreibt : S2. Nur dieses Fenster ändert diese Datei. Wie : index.js. PUR.
export const REGELN = [
];
export const ZEILEN = [
  // S2 25.12 (Güte der Antworten) : im Lohn meint « Minus » das Stundenkonto, nicht die Marge
  ["lohn-f8", ["wer|welche\\w*|bei wem", "minus|minusstunden"], "baustell\\w*|projekt\\w*|auftrag\\w*|kunden?|marge|lager", { nur: ["lohn"], satz: "⇢lohn-f8 Wer ist auf dem Stundenkonto im Minus? minus konto", zuerst: true, frage: true }],
  ["ln-f12", ["was|welche\\w*", "fehlt|fehlen", "rechnung|abrechnung|abrechnen"], "lohn\\w*|gehalt\\w*|tank\\w*|beleg\\w*", { nur: ["lnb", "chefin", "admin"], statt: [/^.*?\b(?:von|für|in)\s+(?!die\s)(?=\p{Lu})(.+?)[?.!\s]*$/u, "bereit für die Rechnung $1"], zuerst: true, frage: true }],
];
