// Z0, 25.12.2026 (Prüfung 176 neue Sätze) — DIE UHRZEIT, WIE MAN SIE SAGT, WIRD ZU ZIFFERN : « früh um sieben » → « um 07:00 Uhr », « um halb neune » → « um 08:30 Uhr »,
// « um acht an das Update, nee halb neune » → « um 08:30 Uhr an das Update ». Die Erinnerung und der Dauerauftrag lasen nur Ziffern und nahmen sonst 8 Uhr. PUR.
const STUNDE = { ein: 1, eins: 1, zwei: 2, zwo: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12 }, zwei = (n) => String(n).padStart(2, "0");
const WORT = Object.keys(STUNDE).sort((a, b) => b.length - a.length).join("|"), TEIL = "halb|dreiviertel|dreiviertl|viertel\\s+nach|viertel\\s+vor|viertel";
const ZEIT = `(?:(${TEIL})\\s+)?(?:(${WORT})e?|(\\d{1,2})(?:[:.]([0-5]\\d))?)(?:\\s*uhr(?:\\s+([0-5]\\d|dreißig|fünfzehn|fünfundvierzig))?)?(?![\\p{L}\\d]|[.:]\\d|\\.\\s*(?:\\d|januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)|\\s+(?:tage?n?|leuten?|stunden?|wochen?|mann|euro|minuten?|personen|prozent|km|kilometer|posten|cent|liter|meter|stück|monate?)(?!\\p{L}))`;
const ZUSATZ = "(?:\\s+(früh|frühs|morgens|vormittags?|mittags?|nachmittags?|abends?|nachts))?";
/** [Teil, Wort, Ziffer, Minute, Minute gesagt] → « 08:30 » oder null. */
function rechnen(teil, wort, ziffer, min, minWort, dazu) {
  let h = wort ? STUNDE[wort.toLowerCase()] : Number(ziffer), m = Number(min || { dreißig: 30, fünfzehn: 15, fünfundvierzig: 45 }[String(minWort || "").toLowerCase()] || minWort || 0); const t = String(teil || "").toLowerCase().replace(/\s+/gu, " ");
  if (t === "halb") { h -= 1; m = 30; } else if (/^dreiv/u.test(t) || t === "viertel vor") { h -= 1; m = 45; } else if (t === "viertel nach") m = 15; else if (t === "viertel") { h -= 1; m = 15; }
  if (/^(?:nachmittag|abend)/iu.test(dazu || "") && h < 12) h += 12;
  return h >= 0 && h < 24 && m < 60 ? `${zwei(h)}:${zwei(m)}` : null;
}
/** Der Satz mit Ziffern ; ein Satz ohne gesagte Uhrzeit kommt unverändert zurück. */
export function uhrInZiffern(roh) {
  let s = String(roh || "");
  const neu = new RegExp(`[\\s,]+(?:nee|ne|nein|nö|doch|quatsch|halt|lieber|besser)[\\s,]+(?:(?:doch|lieber|besser|erst)\\s+)?(?:um\\s+)?${ZEIT}${ZUSATZ}\\s*[.!]*$`, "iu").exec(s);
  if (neu) { const alt = new RegExp(`(^|\\s)um\\s+${ZEIT}`, "iu").exec(s.slice(0, neu.index)), u = alt && rechnen(neu[1], neu[2], neu[3], neu[4], neu[5], neu[6]); if (u) s = `${s.slice(0, alt.index)}${alt[1]}um ${u} Uhr${s.slice(alt.index + alt[0].length, neu.index)}`; }
  return s.replace(new RegExp(`(^|[\\s,])(?:(früh|morgens|abends|nachmittags)\\s+)?um\\s+${ZEIT}${ZUSATZ}`, "giu"), (g, vor, davor, teil, wort, ziffer, min, minWort, dazu) => { if (!teil && !wort && !davor && !dazu) return g; const u = rechnen(teil, wort, ziffer, min, minWort, dazu || davor); return u ? `${vor}um ${u} Uhr` : g; });
}
