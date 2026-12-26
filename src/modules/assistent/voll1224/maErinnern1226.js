// WILY · « ERINNER MICH … » VOM MITARBEITER (MA-3, 26.12.2026). Seine Erinnerung gibt es (« Dich erinnern » : die Glocke klingelt, auch wenn die App zu ist), aber « um 14 Uhr » wurde morgen, « morgen um 6 an die Stiefel » wurde eine Frage nach der Schutzkleidung,
// « morgen um 8 an den Anruf » ein Brief ans Büro. Hier wird der Satz in die Form der Karte gebracht : Tag, Uhrzeit, Sache. Ohne Tag gilt heute, und nur wenn die Uhrzeit schon vorbei ist, morgen. PUR.
import { uhrAus } from "./tlSprache1226.js";
import { berlinTag, berlinTagPlus } from "../../../lib/dates.js";

const txt = (s) => String(s == null ? "" : s).replace(/\s+/gu, " ").trim(), gross = (s) => s.charAt(0).toUpperCase() + s.slice(1), D = (iso) => iso.split("-").reverse().join(".");
const WT = ["sonntag", "montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag"], MON = ["januar", "februar", "märz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"];
const ZAHL = ["null", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf", "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn", "zwanzig", "einundzwanzig", "zweiundzwanzig", "dreiundzwanzig"];
const zahl = (w) => (/^\d+$/u.test(w) ? +w : /^eine?r?s?$/u.test(w) ? 1 : { dreißig: 30, vierzig: 40, fünfzig: 50 }[w] || (ZAHL.indexOf(w) > 0 ? ZAHL.indexOf(w) : null));
const ORD = ["", "erste", "zweite", "dritte", "vierte", "fünfte", "sechste", "siebte", "achte", "neunte", "zehnte", "elfte", "zwölfte", "dreizehnte", "vierzehnte", "fünfzehnte", "sechzehnte", "siebzehnte", "achtzehnte", "neunzehnte", "zwanzigste"];
const NW = ZAHL.slice(1).sort((a, b) => b.length - a.length).join("|"), UHR = `(?:um|gegen|ab|auf)?\\s*(?:(?:halb|viertel\\s+(?:nach|vor)|dreiviertel)\\s+)?(?:\\d{1,2}(?:[:.]\\d\\d)?|(?:${NW})s?)(?:\\s*uhr(?:\\s+(?:\\d\\d|dreißig|fünfzehn|fünfundvierzig))?)?`;

/** @returns « Erinnere mich am 24.12.2026 um 14:00 Uhr: Schlüssel » | null (ohne Zeit und Tag, oder ohne Sache). */
export function maErinnern(roh, { jetzt = new Date(), ende = null } = {}) {
  //  « weck mich um vier, nein warte, halb fünf reicht » : die zweite Uhrzeit gilt ; « wenn Feierabend ist » : das Ende der Schicht von heute, wenn es im Plan steht
  const neu = /^(.*?)\s+um\s+\S+(?:\s+uhr)?(\s.*?)?[\s,]+(?:nein|nee|ne|quatsch)[\s,]+(?:warte[\s,]+|lieber\s+|doch\s+|besser\s+)*(?:um\s+)?(.+?)(?:\s+(?:reicht|passt|geht|ist\s+besser))?$/iu.exec(txt(roh).replace(/[.!?]+$/u, "")), text = (neu ? `${neu[1]} um ${neu[3]}${neu[2] || ""}` : txt(roh)).replace(/(?:^|\s)(?:wenn\s+(?:der\s+)?feierabend\s+(?:ist|is)|wenn\s+ich\s+feierabend\s+hab\p{L}*|(?:nach|zum|beim)\s+feierabend|nach\s+der\s+(?:schicht|arbeit))(?!\p{L})/iu, (g) => (ende ? ` ${ende}` : g));
  let s = ` ${text.replace(/[.!?]+$/u, "")} `; const kl = () => s.toLowerCase(), heute = berlinTag(jetzt), nimm = (r) => { const m = r.exec(s); if (m) s = `${s.slice(0, m.index)} ${s.slice(m.index + m[0].length)}`; return m; };
  s = s.replace(/(\d|zehn|zwanzig)\s(?=uhr)/giu, "$1 ").replace(/\b(fünf|sechs|sieb|acht|neun|drei|vier)\szehn(?!\p{L})/giu, "$1zehn");
  s = s.replace(new RegExp(`(^|\\s)(${ZAHL.slice(1).sort((a, b) => b.length - a.length).join("|")})(?=\\s+uhr)`, "giu"), (g, v, w) => `${v}${ZAHL.indexOf(w.toLowerCase())}`).replace(new RegExp(`(^|\\s)(${ORD.slice(1).join("|")})n?(?=\\s+(?:${MON.join("|")}))`, "giu"), (g, v, w) => `${v}${ORD.indexOf(w.toLowerCase())}.`);
  s = s.replace(/(\d)\s*uhr\s+(dreißig|fünfzehn|fünfundvierzig)(?!\p{L})/giu, (g, d, w) => `${d}:${{ d: "30", f: "15" }[w[0].toLowerCase()] === "15" && /vierzig/iu.test(w) ? "45" : { d: "30", f: "15" }[w[0].toLowerCase()]} uhr`);
  // in 20 Minuten, in einer Stunde
  const r = nimm(/(?:^|\s)(?:in|auf)\s+(\p{L}+|\d+)\s+(minuten?|stunden?|std)(?!\p{L})/iu) || nimm(/(?:^|\s)in\s+(einer?)\s+(halben\s+stunde|viertel\s?stunde)(?!\p{L})/iu); const n = r ? zahl(r[1].toLowerCase()) : null, in_ = r && n ? (/halb/iu.test(r[2]) ? "30 Minuten" : /viertel/iu.test(r[2]) ? "15 Minuten" : `${n} ${/^m/iu.test(r[2]) ? "Minuten" : n === 1 ? "Stunde" : "Stunden"}`) : ""; if (r && !in_) return null;
  // der Tag
  let tag = "", m;
  if ((m = nimm(/(?:^|\s)(übermorgen|heute|morgen)(?:\s+(früh|vormittag|mittag|nachmittag|abend|nacht))?(?!\p{L})/iu))) tag = berlinTagPlus(heute, { heute: 0, morgen: 1, übermorgen: 2 }[m[1].toLowerCase()]);
  else if ((m = nimm(/(?:^|\s)(?:am\s+|nächsten\s+)?(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)(?:\s+(früh|abend))?(?!\p{L})/iu))) { const d = (WT.indexOf(m[1].toLowerCase()) - new Date(`${heute}T12:00:00`).getDay() + 7) % 7 || 7; tag = berlinTagPlus(heute, d); }
  else if ((m = nimm(/(?:^|\s)(?:am\s+)?(\d{1,2})\.\s?(\d{1,2})\.(\d{4})?(?!\d)/u)) || (m = nimm(new RegExp(`(?:^|\\s)(?:am\\s+)?(\\d{1,2})\\.?\\s+(${MON.join("|")})(?!\\p{L})`, "iu")))) { const mo = /^\d/u.test(m[2]) ? +m[2] : MON.indexOf(m[2].toLowerCase()) + 1, p = (x) => String(x).padStart(2, "0"), j = +heute.slice(0, 4), iso = `${m[3] || j}-${p(mo)}-${p(m[1])}`; if (mo < 1 || mo > 12 || +m[1] < 1 || +m[1] > 31) return null; tag = !m[3] && iso < heute ? `${j + 1}${iso.slice(4)}` : iso; }
  // die Uhrzeit
  const abends = /abend|nachmittag/iu.test((m && m[2]) || "") || /\babends\b/iu.test(s); let uhr = "";
  if (!in_) { const u = new RegExp(`(?:^|\\s)(?:um|gegen|auf)\\s+${UHR.replace("(?:um|gegen|ab|auf)?\\s*", "")}(?![\\p{L}\\d])`, "iu").exec(s) || new RegExp(`(?:^|\\s)(?:\\d{1,2}[:.]\\d\\d|(?:\\d{1,2}|${NW})\\s*uhr(?:\\s+\\d\\d)?)(?:\\s*uhr)?(?![\\p{L}\\d])`, "iu").exec(s);
    if (u) { const w = u[0].replace(/(\d|\p{L})\s*uhr\s+(\d\d|dreißig|fünfzehn|fünfundvierzig)$/iu, (g, a, b) => `${a}:${{ dreißig: "30", fünfzehn: "15", fünfundvierzig: "45" }[b.toLowerCase()] || b}`); uhr = uhrAus(` um ${w.replace(/^\s*(?:um|gegen|auf)\s+/iu, "")} `) || uhrAus(` ${w} `) || ""; if (!uhr) return null; s = `${s.slice(0, u.index)} ${s.slice(u.index + u[0].length)}`; } }
  const zeit = /abend/iu.test(roh) ? "19:00" : /mittag/iu.test(roh) && !/nachmittag/iu.test(roh) ? "12:00" : ""; if (!uhr && !in_ && tag && zeit) uhr = zeit;
  if (uhr && abends && +uhr.split(":")[0] < 12) uhr = `${+uhr.split(":")[0] + 12}:${uhr.split(":")[1] || "00"}`;
  if (uhr) { const [h, mi] = uhr.split(":"); uhr = `${h.padStart(2, "0")}:${mi || "00"}`; if (!tag) { const j = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hour12: false }).format(jetzt); tag = uhr > j ? heute : berlinTagPlus(heute, 1); } }
  if (!in_ && !tag) return null;
  // die Sache
  const was = txt(s.replace(/(?:^|\s)(?:bitte|mal|kann?st(?:\s+du)?|könntest\s+du|du|mich|mir|dran|daran|morgens|abends|früh|nochmal)(?=\s)/giu, " ").replace(/(?:^|\s)(?:erinner\p{L}*|mach\p{L}*\s+(?:eine?\s+)?erinnerung|(?:setz|stell)\p{L}*\s+(?:einen?\s+|den\s+|nen\s+)?(?:alarm|timer|wecker)|sag\p{L}*\s+(?:bescheid)?|eine\s+erinnerung|bescheid|wecken|alarm|klingeln)(?=\s)/giu, " ").replace(/\s+/gu, " ").replace(/^\s*(?:[,:]|dass?\s+ich\s|wegen\s+(?:de[mnr]\s+)?|(?:ans|ins)\s|zum\s|zur\s|für\s+(?:den\s+|die\s+|das\s+)?|an\s+(?:de[nmr]\s+|die\s+|das\s+|meinen?\s+)?)\s*/iu, "").replace(/\s+(?:muss|soll)$/iu, "").replace(/^[\s,:]+|[\s,:]+$/gu, ""));
  if (kl() && !was && !/timer|alarm|weck|klingel|bescheid/iu.test(roh)) return null;
  return `Erinnere mich ${in_ ? `in ${in_}` : `am ${D(tag)}${uhr ? ` um ${uhr} Uhr` : ""}`}: ${was ? gross(was) : /weck/iu.test(roh) ? "Aufstehen" : "Die Zeit ist um"}`;
}
