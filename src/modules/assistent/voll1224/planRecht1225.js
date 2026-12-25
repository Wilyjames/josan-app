// Z0, 25.12.2026 — Ordre du Chef 13:18/13:30 : la planification est une proposition, seule l'Einsatzleitung (et l'Administrator) décide.
//  1. Ein Plan-Auftrag, wie man ihn spricht (« leg am 31. zwei leute nach … », « tausch montag … gegen … »), bekommt bei allen anderen « Das macht die Einsatzleitung. Soll ich es weitergeben? », nie eine Plan-Karte und nie « als eigene Aufgabe ».
//  2. « am 28. » ohne Monat ist der nächste solche Tag : ein Plan-Auftrag gilt immer nach vorn.
import { txt, maVon, darf } from "../handelnBueroHilfe.js"; import { genannte } from "./kartenWache.js"; import { planFrei, tageIm } from "./planFrei.js"; import { ansichtenVon } from "../../../lib/roles.js"; import { berlinTag } from "../../../lib/dates.js"; import { darfPlanen, nurVorschlagAn } from "../../../lib/planungNurEl1225.js";

const personenDa = (satz, welt) => { try { return genannte(satz, maVon(welt)).length; } catch { return 0; } };
/** Wer den Plan sieht und schreibt. */
export const planDarf = (kontext) => { try { return !!(kontext && kontext.drole) && (ansichtenVon(kontext.drole) || []).includes("plan") && darf(["plan"], kontext) && !(nurVorschlagAn() && !darfPlanen(kontext.drole)); } catch { return false; } };

const MONAT = "jan|feb|mär|maer|apr|mai|jun|jul|aug|sep|okt|nov|dez";
const TAG_ZAHL = new RegExp(`(^|\\s)(am|vom|zum|für\\s+den|ab|den|ab\\s+dem|bis\\s+zum)\\s+([0-3]?\\d)\\.(?!\\s*\\d)(?!\\s*(?:${MONAT}))(?!\\s*(?:bis|und|-|–)\\s*\\d)`, "giu");
/** « nimm … am 28. raus » → « … am 28.12. raus » ; vorbei ist der nächste Monat, der diesen Tag hat. */
export function planTagZahl(satz, jetzt = new Date()) {
  const s = txt(satz), h = berlinTag(jetzt); if (!TAG_ZAHL.test(s)) { TAG_ZAHL.lastIndex = 0; return s; } TAG_ZAHL.lastIndex = 0;
  return s.replace(TAG_ZAHL, (g, v, w, n) => { const t = Number(n); if (t < 1 || t > 31) return g; let j = Number(h.slice(0, 4)), m = Number(h.slice(5, 7)); if (t < Number(h.slice(8, 10))) m += 1;
    for (let i = 0; i < 3; i += 1, m += 1) { if (m > 12) { m -= 12; j += 1; } if (t <= new Date(Date.UTC(j, m, 0)).getUTCDate()) return `${v}${w} ${String(t).padStart(2, "0")}.${String(m).padStart(2, "0")}.${j}`; } return g; });
}

const ZAHL = "(?:ein(?:en|e|er)?|zwei|drei|vier|fünf|sechs|\\d{1,2}|noch\\s+wen|jemand\\p{L}*)", TAGE = "(?:heute|morgen|übermorgen|(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)\\p{L}*|\\d{1,2}\\.\\d{0,2}\\.?|nächste\\p{L}*\\s+woche|kw\\s*\\d+)";
const VERB = /^(?:bitte\s+|kannst\s+du\s+(?:bitte\s+)?)?(?:leg|setz|plan|schick|stell|trag|nimm|mach|zieh|pack|tu|teil|steck|hol|gib|besetz|verschieb|verleg|schieb|tausch|streich|lösch|kopier)\p{L}*\s/iu;
const LEUTE = new RegExp(`(?:^|\\s)${ZAHL}\\s+(?:\\p{L}+\\s+)?(?:leute|mann|personen?|kolleg\\p{L}*|mehr|weniger|sipos?|sakras?|sas?|si|büp|bahnerder)(?!\\p{L})`, "iu"), ANTAG = new RegExp(`(?:^|\\s)${TAGE}(?=$|[\\s,.!])`, "iu");
/** Was kein Dienstplan ist : Fahrzeuge, Betten, Papier, Aufgaben, Geld. */
const ANDERES = /(?:fahrzeug|kombi|transporter|\bbus|\bautos?\b|wagen|kennzeichen|reifen|werkstatt|fahrt|fahrgemeinschaft|mitfahr|abfahrt|treffpunkt|unterkunft|zimmer|\bbett|\bhaus\b|hotel|pension|wohnung|material|lampe|gerät|\blager|bestell|aufgabe|termin|besprechung|schulung|unterweisung|kurs\b|audit|maßnahme|mangel|urlaub|krank|nachweis|\bln\b|\blns\b|zettel|rechnung|angebot|\blohn|prämie|vorschuss|zulage|zuschlag|spesen|stunden\s+(?:auf|von)|nachricht|gruppe|chat|\brolle|rechte|zugang|konto|beleg|tank|\bliter|formular|antrag)/iu;
const SCHICHT = /(?:^|[^\p{L}])(?:\p{L}*schicht(?:en)?|\p{L}*besetzung|(?:wochen|dienst|einsatz)?plan)(?!\p{L})/iu, AB = /(?:von\s+der|aus\s+der)\s+(?:baustelle|schicht)\s+(?:ab|raus|weg|runter)|baustelle\s+ab(?!\p{L})/iu;
/** Ein Auftrag, der den Dienstplan ändert, wie er gesprochen wird. */
export function planGesprochen(satz, welt) {
  const s = txt(satz); if (/\?\s*$|:\s/u.test(s) || !VERB.test(s) || ANDERES.test(s)) return null; const leute = personenDa(s, welt), tag = ANTAG.test(s);
  if (/^(?:bitte\s+)?tausch/iu.test(s)) return leute >= 2 ? "Im Plan tauschen" : null;
  if (AB.test(s) && leute >= 1) return "Person aus dem Plan nehmen";
  if (tag && LEUTE.test(s)) return "Im Plan schreiben";
  if (SCHICHT.test(s) && tag && !/(?:^|\s)(?:mir|uns|mich)(?=\s)|druck|\sauf$/iu.test(s) && /^(?:bitte\s+)?(?:verschieb|verleg|schieb|streich|lösch|stell|gib|leg|mach|setz|zieh)/iu.test(s)) return "Schicht ändern";
  return null;
}
/** Der Titel, wenn die Einsatzleitung gefragt ist ; auch wo der freie Leser dem Planer eine Rückfrage stellt (« dort ist noch keine Schicht, soll ich sie zuerst planen? »). */
export function planFremdWort(satz, { welt, jetzt = new Date() } = {}) {
  const w = planGesprochen(satz, welt); if (w) return w; if (ANDERES.test(txt(satz)) || !(VERB.test(txt(satz)) || /\ssoll\p{L}*\s/iu.test(txt(satz)))) return null; const f = planFrei(satz, { welt, jetzt }); return f && f.frage ? "Im Plan schreiben" : null;
}
/** « tausch montag enno gegen linus » bei der Einsatzleitung : Enno geht, Linus kommt ; ohne Fahrzeugwort sind es Leute, kein Auto. */
export function tauschLeute(satz, { welt, jetzt = new Date() } = {}) {
  const s = txt(satz); if (!/^(?:bitte\s+)?tausch\p{L}*\s.*\sgegen\s/iu.test(s) || ANDERES.test(s)) return null; const [a, b] = s.split(/\sgegen\s/iu), P = (x) => genannte(x, maVon(welt)), pa = P(a), pb = P(b), t = tageIm(s, jetzt);
  if (pa.length !== 1 || pb.length !== 1 || pa[0].length !== 1 || pb[0].length !== 1 || t.length !== 1) return null; return `Ersetze ${pa[0][0]} am ${t[0].slice(8, 10)}.${t[0].slice(5, 7)}.${t[0].slice(0, 4)} durch ${pb[0][0]}`;
}
