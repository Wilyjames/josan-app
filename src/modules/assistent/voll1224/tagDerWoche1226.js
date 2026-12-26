// Z0, 26.12.2026 (décision de COORD, défaut vu en production) — « NÄCHSTE WOCHE FREITAG » EST LE VENDREDI DE LA SEMAINE SUIVANTE. PUR.
//  « Ich brauch nächste Woche Freitag frei », dit le jeudi 24.12. : la carte prenait vendredi 25.12., le lendemain. Le jour dit et la semaine dite deviennent une date, avant tout autre lecteur.
//  « Kommenden Montag », dit un lundi, est le lundi d'après, jamais aujourd'hui ; au bureau, « wer arbeitet kommenden Montag » cherchait une personne « kommenden ».
//  « am Freitag », « Montag bis Freitag nächste Woche » : rien ne change ici.
import { txt } from "../handelnBueroHilfe.js"; import { berlinTag, berlinTagPlus, anzeigeTag } from "../../../lib/dates.js";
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
