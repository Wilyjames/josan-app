// Z0, 26.12.2026 (décision de COORD, défaut vu en production) — « NÄCHSTE WOCHE FREITAG » EST LE VENDREDI DE LA SEMAINE SUIVANTE. PUR.
//  « Ich brauch nächste Woche Freitag frei », dit le jeudi 24.12. : la carte prenait vendredi 25.12., le lendemain. Le jour dit et la semaine dite deviennent une date, avant tout autre lecteur.
//  « Kommenden Montag », dit un lundi, est le lundi d'après, jamais aujourd'hui ; au bureau, « wer arbeitet kommenden Montag » cherchait une personne « kommenden ».
//  « am Freitag », « Montag bis Freitag nächste Woche » : rien ne change ici.
import { txt } from "../handelnBueroHilfe.js"; import { tageGesagt, zahlGanz } from "./ganzesWort1225.js"; import { berlinTag, berlinTagPlus, anzeigeTag } from "../../../lib/dates.js";
const FRAGT = /\?\s*$|^(?:wer|wen|wem|wie|was|wann|wo|wohin|warum|welche\p{L}*|ist|sind|hat|haben|habe|hab|bin|muss|gibt)(?!\p{L})/iu;
const WT = ["montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonntag"], WTG = WT.join("|"), WOCHE = "((?:über)?nächste[rn]?|kommende[rn]?)\\s+woche";
const VOR = new RegExp(`(^|\\s)(?:in\\s+der\\s+)?${WOCHE}\\s+(?:am\\s+|den\\s+)?(${WTG})(?!\\p{L})`, "iu"), NACH = new RegExp(`(^|\\s)(?:am\\s+|den\\s+)?(${WTG})\\s+(?:in\\s+der\\s+)?${WOCHE}(?!\\p{L})`, "iu");
/** « nächste Woche Freitag » → « am 01.01.2027 » : der Tag der genannten Woche, nie der nächste mit diesem Namen. Ein zweiter Wochentag (« Montag bis Freitag ») : nichts. */
export function tagDerWoche(roh, jetzt = new Date(), nurAuftrag = false) {
  const s = txt(roh); if (s.startsWith("⇢") || (nurAuftrag && FRAGT.test(s))) return null; if ((s.match(new RegExp(`(?:${WTG})(?!\\p{L})`, "giu")) || []).length !== 1) return null; const v = VOR.exec(s), n = v ? null : NACH.exec(s), m = v || n; if (!m) return null;
  const [wo, wt] = v ? [m[2], m[3]] : [m[3], m[2]], heute = berlinTag(jetzt), mo = berlinTagPlus(heute, -((new Date(`${heute}T12:00:00Z`).getUTCDay() + 6) % 7)), tag = berlinTagPlus(mo, (/^über/iu.test(wo) ? 14 : 7) + WT.indexOf(wt.toLowerCase()));
  return s.replace(m[0], `${m[1]}am ${anzeigeTag(tag)}`);
}
const KOMMEND = new RegExp(`(^|\\s)(?:am\\s+|den\\s+|für\\s+(?:den\\s+)?)?(?:kommende[nrm]?)\\s+(${WTG})(?!\\p{L})`, "iu");
/** « kommenden Montag » → « am 28.12.2026 » : der nächste mit diesem Namen, nie heute. */
export function kommenderTag(roh, jetzt = new Date()) {
  const s = txt(roh), m = KOMMEND.exec(s); if (!m || s.startsWith("⇢") || (s.match(new RegExp(`(?:${WTG})(?!\\p{L})`, "giu")) || []).length !== 1) return null;
  const heute = berlinTag(jetzt), n = (WT.indexOf(m[2].toLowerCase()) - ((new Date(`${heute}T12:00:00Z`).getUTCDay() + 6) % 7) + 7) % 7 || 7; return s.replace(m[0], `${m[1]}am ${anzeigeTag(berlinTagPlus(heute, n))}`);
}
const MON = ["januar", "februar", "märz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"], z2 = (n) => String(n).padStart(2, "0");
const VON_BIS = new RegExp(`(^|[^\\d.])(\\d{1,2})\\.?(\\s*(?:bis|-|–)\\s*(?:zum\\s+)?)(\\d{1,2})\\.?\\s+(${MON.join("|")}|jänner|feber)(?!\\p{L})`, "iu");
/** « Urlaub vom 2. bis 13. Februar » → « vom 02.02. bis 13.02. » : der Monat gilt für beide Tage. Die Karte nahm den 2. Januar. « vom 28. bis 3. Januar » : der erste Tag liegt im Monat davor. Auch gesagt : « vom elften bis fünf zehnten Januar ». */
export function zeitraumKlar(roh) {
  const q = txt(roh); if (!q || q.startsWith("⇢") || !/(?:bis|\d\.?\s*[-–]\s*\d)/iu.test(q)) return null; const s = tageGesagt(zahlGanz(q)), m = VON_BIS.exec(s); let t = s;
  if (m) { const [a, b] = [Number(m[2]), Number(m[4])], wort = m[5].toLowerCase(), i = wort === "jänner" ? 1 : wort === "feber" ? 2 : MON.indexOf(wort) + 1; if (!a || !b || a > 31 || b > 31 || a === b) return null; t = s.replace(m[0], `${m[1]}${z2(a)}.${z2(a > b ? (i + 10) % 12 + 1 : i)}.${m[3]}${z2(b)}.${z2(i)}.`); }
  return t !== q && /\d{2}\.\d{2}\.\s*(?:bis|-|–)\s*(?:zum\s+)?\d{2}\.\d{2}\./iu.test(t) ? t.replace(/(\d{2}\.\d{2}\.)\s+(20\d\d)(?!\d)/gu, "$1$2") : null;
}
