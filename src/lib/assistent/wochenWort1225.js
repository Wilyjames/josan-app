// WILY · DIE WOCHE, IN WORTEN GEZÄHLT (S1, 25.12.2026, Prüfung von Z0) : « in der einundfünfzigsten Kalenderwoche » wurde als diese Woche gelesen, also eine andere Zahl ohne ein Wort dazu.
// Jetzt : « KW 51 ». PUR. « die erste Woche im Januar », « die zweite Woche » (eines Monats) bleiben, wie sie sind.
const EINER = { ein: 1, zwei: 2, zwo: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9 }, ZEHNER = { zwanzig: 20, dreißig: 30, dreissig: 30, vierzig: 40, fünfzig: 50, fuffzig: 50, fuffzich: 50, fuchzig: 50 };
const KLEIN = { erste: 1, zweite: 2, dritte: 3, vierte: 4, fünfte: 5, sechste: 6, siebte: 7, siebente: 7, achte: 8, neunte: 9, zehnte: 10, elfte: 11, zwölfte: 12, dreizehnte: 13, vierzehnte: 14, fünfzehnte: 15, sechzehnte: 16, siebzehnte: 17, achtzehnte: 18, neunzehnte: 19 };
const GROSS = new RegExp(`(^|[^\\p{L}])(?:(${Object.keys(EINER).join("|")})\\s?und\\s?)?(${Object.keys(ZEHNER).join("|")})ste[nrs]?\\s+(?:kalender)?woche(?!\\p{L})`, "giu");
const RUND = new RegExp(`(^|[^\\p{L}])(${Object.keys(KLEIN).join("|")})[nrs]?\\s+kalenderwoche(?!\\p{L})`, "giu"), ZAHL = /(^|[^\p{L}])(?:kw|kalenderwoche)\s+(?:(ein|zwei|zwo|drei|vier|fünf|sechs|sieben|acht|neun)\s?und\s?)?(zwanzig|dreißig|dreissig|vierzig|fünfzig|fuffzi[gc]h?|fuchzig)(?!\p{L})/giu;
const ARTIKEL = /(^|\s)(?:in\s+)?(?:der|die)\s+(?=KW \d)/giu, wert = (e, z) => (e ? EINER[e.toLowerCase()] : 0) + (ZEHNER[z.toLowerCase()] || 50);
export function wochenWort(text) {
  const t = String(text ?? ""); if (!/woche|\bkw\b/iu.test(t)) return text;
  const n = t.replace(/(^|[^\p{L}])(ein|zwei|zwoi|zwee|drei)(?:a|n)?und?(?=fuff|fuch)/giu, (_, v, e) => `${v}${/^zw/iu.test(e) ? "zwei" : e}und`).replace(GROSS, (alle, v, e, z) => (wert(e, z) <= 53 ? `${v}KW ${wert(e, z)}` : alle)).replace(RUND, (_, v, w) => `${v}KW ${KLEIN[w.toLowerCase()]}`).replace(ZAHL, (alle, v, e, z) => (wert(e, z) <= 53 ? `${v}KW ${wert(e, z)}` : alle));
  return n === t ? text : n.replace(ARTIKEL, "$1in ");
}
