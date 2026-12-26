// Gekauft oder Preis ? (Z2, 26.12.2026) « Ich hab für 60 Euro Batterien geholt, schreib das als Kosten auf », « Zwei neue Warnwesten, zusammen 22 Euro, das soll in die Ausgaben »
// und « kosten 72 euro absperrbaken reparatur » sind eine Ausgabe. Sie ändern nicht den Preis des Artikels im Material. PUR.
const KAUF = /(?:^|\s)(?:ge|ein|nach)?kauf(?:t|en|te)?(?!\p{L})|(?:^|\s)(?:geholt|ausgegeben|ausgelegt|draufgegangen|zusammen)(?!\p{L})|eigener\s+tasche|(?:als|zu\s+den|bei\s+den|in\s+die)\s+(?:kosten|ausgaben)|^kosten\s|repar|reperat|^\p{L}+\s+neu\s*,\s*\d/iu;
const PREIS = /(?:^|\s)(?:stück|neuer?\s+)?preis|(?:pro|je)\s+(?:stück|meter|paar)/iu;
export const istAusgabe = (s) => KAUF.test(String(s || "")) && !PREIS.test(String(s || ""));
