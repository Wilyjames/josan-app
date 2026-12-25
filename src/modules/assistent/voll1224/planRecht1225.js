// Z0, 25.12.2026 — zwei Lesehilfen für den Plan : « am 28. » ohne Monat ist der nächste solche Tag ; « tausch montag Enno gegen Linus » sind Leute, kein Fahrzeug. Kein Recht wird hier vergeben oder genommen.
import { txt, maVon, darf } from "../handelnBueroHilfe.js"; import { genannte } from "./kartenWache.js"; import { tageIm } from "./planFrei.js"; import { ansichtenVon } from "../../../lib/roles.js"; import { berlinTag } from "../../../lib/dates.js";

/** Wer den Plan sieht und schreibt. */
export const planDarf = (kontext) => { try { return !!(kontext && kontext.drole) && (ansichtenVon(kontext.drole) || []).includes("plan") && darf(["plan"], kontext); } catch { return false; } };

const MONAT = "jan|feb|mär|maer|apr|mai|jun|jul|aug|sep|okt|nov|dez";
const TAG_ZAHL = new RegExp(`(^|\\s)(am|vom|zum|für\\s+den|ab|den|ab\\s+dem|bis\\s+zum)\\s+([0-3]?\\d)\\.(?!\\s*\\d)(?!\\s*(?:${MONAT}))(?!\\s*(?:bis|und|-|–)\\s*\\d)`, "giu");
/** « nimm … am 28. raus » → « … am 28.12. raus » ; vorbei ist der nächste Monat, der diesen Tag hat. */
export function planTagZahl(satz, jetzt = new Date()) {
  const s = txt(satz), h = berlinTag(jetzt); if (!TAG_ZAHL.test(s)) { TAG_ZAHL.lastIndex = 0; return s; } TAG_ZAHL.lastIndex = 0;
  return s.replace(TAG_ZAHL, (g, v, w, n) => { const t = Number(n); if (t < 1 || t > 31) return g; let j = Number(h.slice(0, 4)), m = Number(h.slice(5, 7)); if (t < Number(h.slice(8, 10))) m += 1;
    for (let i = 0; i < 3; i += 1, m += 1) { if (m > 12) { m -= 12; j += 1; } if (t <= new Date(Date.UTC(j, m, 0)).getUTCDate()) return `${v}${w} ${String(t).padStart(2, "0")}.${String(m).padStart(2, "0")}.${j}`; } return g; });
}

/** Was kein Dienstplan ist : Fahrzeuge, Betten, Papier, Aufgaben, Geld. */
const ANDERES = /(?:fahrzeug|kombi|transporter|\bbus|\bautos?\b|wagen|kennzeichen|reifen|werkstatt|fahrt|fahrgemeinschaft|mitfahr|abfahrt|treffpunkt|unterkunft|zimmer|\bbett|\bhaus\b|hotel|pension|wohnung|material|lampe|gerät|\blager|bestell|aufgabe|termin|besprechung|schulung|unterweisung|kurs\b|audit|maßnahme|mangel|urlaub|krank|nachweis|\bln\b|\blns\b|zettel|rechnung|angebot|\blohn|prämie|vorschuss|zulage|zuschlag|spesen|stunden\s+(?:auf|von)|nachricht|gruppe|chat|\brolle|rechte|zugang|konto|beleg|tank|\bliter|formular|antrag)/iu;
/** « tausch montag enno gegen linus » bei der Einsatzleitung : Enno geht, Linus kommt ; ohne Fahrzeugwort sind es Leute, kein Auto. */
export function tauschLeute(satz, { welt, jetzt = new Date() } = {}) {
  const s = txt(satz); if (!/^(?:bitte\s+)?tausch\p{L}*\s.*\sgegen\s/iu.test(s) || ANDERES.test(s)) return null; const [a, b] = s.split(/\sgegen\s/iu), P = (x) => genannte(x, maVon(welt)), pa = P(a), pb = P(b), t = tageIm(s, jetzt);
  if (pa.length !== 1 || pb.length !== 1 || pa[0].length !== 1 || pb[0].length !== 1 || t.length !== 1) return null; return `Ersetze ${pa[0][0]} am ${t[0].slice(8, 10)}.${t[0].slice(5, 7)}.${t[0].slice(0, 4)} durch ${pb[0][0]}`;
}
