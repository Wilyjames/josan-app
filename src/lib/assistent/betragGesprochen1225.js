// WIE EIN STUNDENSATZ GESPROCHEN WIRD (S1, 25.12.2026). « Joris kriegt ab Januar 18 fuffzig » meint 18,50 €, die Karte trug 18,00 €. « auf siebzehn achtzig » → 17,80 €. Nur im Satz über Lohn, nie bei Uhrzeit, Stück oder Datum. PUR.
import { euro } from "../format.js";
const EINER = { ein: 1, eins: 1, zwei: 2, zwo: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9 }, VOLL = { zehn: 10, elf: 11, zwölf: 12, dreizehn: 13, vierzehn: 14, fünfzehn: 15, fuffzehn: 15, sechzehn: 16, siebzehn: 17, achtzehn: 18, neunzehn: 19 }, ZEHNER = { zwanzig: 20, dreißig: 30, dreissig: 30, vierzig: 40, fünfzig: 50, fuffzig: 50, fuffzich: 50, sechzig: 60, siebzig: 70, achtzig: 80, neunzig: 90 };
const Z = Object.keys(ZEHNER).join("|"), E1 = Object.keys(EINER).join("|"), WORT = `(?:(?:${E1})und(?:${Z})|${Z}|${Object.keys(VOLL).join("|")})`;
const wert = (w) => { const k = w.toLowerCase(); if (/^\d+$/.test(k)) return +k; if (VOLL[k]) return VOLL[k]; if (ZEHNER[k]) return ZEHNER[k]; const m = new RegExp(`^(${E1})und(${Z})$`).exec(k); return m ? EINER[m[1]] + ZEHNER[m[2]] : null; };
const LOHN = /(?:^|\P{L})(?:stundensatz|stundenlohn|lohn|kriegt|kriagt|bekommt|verdient|gehalt|pro\s+stunde|die\s+stunde|ab\s+(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)|(?:setz|heb|erhöh)\p{L}*\s.*\sauf)(?!\p{L})/iu, SONST = /(?:^|\P{L})(?:uhr|stück|liter|km|kilometer|meter|budget|nachricht|vorschuss|prämie|stunden|bericht|jahr)(?!\p{L})/iu;
const PAAR = new RegExp(`(^|\\s)(1\\d|2\\d|3\\d|${WORT})(?:\\s*(?:euro|€))?\\s+(${WORT}|[1-9]\\d)(\\s*(?:euro|€|cent))?(?=$|[\\s,.;!])(?!\\s*(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember))`, "iu");
/** → der Satz mit dem Betrag in Ziffern, oder derselbe Satz. */
export function betragGesprochen(satz) {
  const s = String(satz == null ? "" : satz); if (!LOHN.test(s) || SONST.test(s)) return s;
  return s.replace(PAAR, (g, vor, a, b, danach, i) => { const e = wert(a), c = wert(b); if (/^\d+$/.test(a) && /^\d+$/.test(b) || e == null || c == null || e < 10 || e > 60 || c < 10 || c > 99 || /(?:am|den|kw)\s*$/iu.test(s.slice(0, i) + vor)) return g; return `${vor}${euro(e + c / 100)}`; });
}
