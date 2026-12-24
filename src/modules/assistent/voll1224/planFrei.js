// S2, 24.12.2026 (COORD d'après le Chef, examen de Z0) — DER PLAN, WIE MAN IHN SAGT. « pack den bruno montag auf testdorf », « Setze Enno am Donnerstag von sieben bis fünfzehn Uhr als Sakra ein », « nimm Sverre Montag raus »,
// « elif 3 Nächte Modellingen Mo bis Mi » : la phrase devient celle que le plan sait lire (nom entier, date écrite, Baustelle, fonction). La porte, ses contrôles et le « Ja » restent les siens ; ici rien n'est écrit, rien n'est deviné.
import { txt, klein, datumZahlen, tagLesen, maVon, orteImSatz, orteIm } from "../handelnBueroHilfe.js"; import { genannte } from "./kartenWache.js"; import { berlinTag, berlinTagPlus } from "../../../lib/dates.js";

const ZAHL = ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf", "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn", "zwanzig", "einundzwanzig", "zweiundzwanzig", "dreiundzwanzig", "vierundzwanzig"];
const ZW = ZAHL.slice().sort((a, b) => b.length - a.length).join("|"), STUNDE = `(?:halb\\s+)?(?:${ZW}|ein|\\d{1,2}(?:[:.][0-5]\\d)?)`;
const stunde = (w) => { const h = /^halb\s+/iu.test(w), r = klein(w).replace(/^halb\s+/u, ""), i = r === "ein" ? 1 : ZAHL.indexOf(r), n = i >= 0 ? i : null; if (n != null) return h ? `${String((n + 23) % 24).padStart(2, "0")}:30` : `${String(n % 24).padStart(2, "0")}:00`; const m = /^(\d{1,2})(?:[:.](\d{2}))?$/u.exec(r); return m && +m[1] <= 24 ? (h ? `${String(m[1] - 1).padStart(2, "0")}:30` : `${m[1].padStart(2, "0")}:${m[2] || "00"}`) : null; };
/** « von sieben bis fünfzehn Uhr », « 22 bis 6 », « ab halb sieben bis drei » → { von, bis } ; une date n'est pas une heure. */
export function uhrzeitIm(satz) {
  const s = datumZahlen(satz).replace(/\d{1,2}\.\d{1,2}\.(?:\d{2,4})?/gu, " # "), m = new RegExp(`(?:^|\\s)(?:von\\s+|ab\\s+)?(${STUNDE})\\s*(?:uhr\\s*)?(?:bis|-|–)\\s*(${STUNDE})(?:\\s*uhr)?(?=$|[\\s,.!])`, "iu").exec(s); if (!m) return null; const von = stunde(m[1]), bis = stunde(m[2]); return von && bis ? { von, bis } : null;
}
const FUNKTION = [["SAS", /\bsas\b/iu], ["BÜP", /\bbüp\b|\bbahnübergangsposten\b/iu], ["SA", /\bsakra\b|\bsa\b|\bsicherungsaufsicht\b|\baufsicht\b/iu], ["SI", /\bsipo\b|\bsi\b|\bsicherungsposten\b|\bposten\b/iu], ["HELFER", /\bhelfer\b/iu]];
/** « als Sakra », « als SA … statt als SI » : la fonction voulue, pas celle d'avant. */
export function funktionIm(satz) { const s = satz.replace(/\b(?:statt|anstatt|nicht)\b.*$/iu, ""), a = /\bals\s+(.+)$/iu.exec(s); if (!a) return null; const f = FUNKTION.map(([c, re]) => [c, a[1].search(re)]).filter((x) => x[1] >= 0).sort((x, y) => x[1] - y[1])[0]; return f ? f[0] : null; }

const TAGE = ["montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonntag"], KURZ = { mo: 0, di: 1, mi: 2, do: 3, fr: 4, sa: 5, so: 6 };
const voll = (s) => s.replace(/(^|[\s,])(mo|di|mi|do|fr|sa|so)(\s*(?:bis|-|–|und|,|\+)\s*)(mo|di|mi|do|fr|sa|so)(?=$|[\s,.!])/giu, (_, v, a, m, b) => `${v}${TAGE[KURZ[klein(a)]]}${m}${TAGE[KURZ[klein(b)]]}`).replace(/\b(am|ab|für)\s+(mo|di|mi|do|fr)(?=$|[\s,.!])/giu, (_, v, a) => `${v} ${TAGE[KURZ[klein(a)]]}`).replace(/\bheut\b/giu, "heute");
const TAG = "(?:heute|übermorgen|morgen|(?:nächsten?\\s+|kommenden?\\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag)|silvester|neujahr|\\d{1,2}\\.\\d{1,2}\\.(?:\\d{2,4})?)";
const lies = (w, jetzt) => { const j = berlinTag(jetzt).slice(0, 4), k = klein(w); return k === "silvester" ? `${j}-12-31` : k === "neujahr" ? `${Number(j) + 1}-01-01` : tagLesen(k.replace("sonnabend", "samstag"), jetzt); };
/** Les jours dits : un, « Montag und Dienstag », « Montag bis Mittwoch » (sept au plus). */
export function tageIm(satz, jetzt) {
  const s = voll(datumZahlen(satz)), p = new RegExp(`(?:^|[\\s,])(${TAG})\\s*(?:bis(?:\\s+zum)?|-|–)\\s*(${TAG})(?=$|[\\s,.!?])`, "iu").exec(s); if (p) { const a = lies(p[1], jetzt); let b = lies(p[2], jetzt); if (a && b && b < a && !/\d/u.test(p[2])) b = berlinTagPlus(b, 7); if (!a || !b || b < a) return []; const l = []; for (let d = a; d <= b && l.length < 8; d = berlinTagPlus(d, 1)) l.push(d); return l; }
  return [...new Set([...s.matchAll(new RegExp(`(?:^|[\\s,])(${TAG})(?:nacht|abend|früh|mittag|s)?(?=$|[\\s,.!?])`, "giu"))].map((m) => lies(m[1], jetzt)).filter(Boolean))];
}
const de = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;

const NICHTS = /\?\s*$|^(?:wer|wen|wem|wie|wo|wann|warum|was|welche\S*|ist|sind|hat|kann|darf|gibt|zeig\S*|sag\S*|schreib\S*|schick\S*|frag\S*|informier\S*|erinner\S*|such\S*|find\S*|tausch\S*|kopier\S*|fordere?|prüf\S*|bereite|genehmig\S*|lehn\S*)\b|:\s/iu;
const FREMD = /\b(?:fahr\p{L}*|\p{L}*auto|bus|kombi|\p{L}*wagen|unterkunft|haus|zimmer|bett|pension|hotel|wohnung|aufgabe|urlaub|krank\p{L}*|abwesen\p{L}*|schulung|unterweisung|termin|audit|\p{L}*unterlage\p{L}*|akte|nachweis\p{L}*|schein|stunden|überstunden|std|stundensatz|vorschuss|lohn|zulage|pause|notiz|bescheid|nachricht|gruppe|team|projekt\p{L}*|bedarf|material|gerät|lampe\p{L}*|\p{L}*warngerät|tauschen|recht\p{L}*|konto|zugang|tank\p{L}*|beleg\p{L}*|mangel|maßnahme\p{L}*|kontrolle|foto|scan|leistungsnachweis\p{L}*|ln)\b/iu;
const REIN = /\b(?:setz\S*|pack\S*|steck\S*|teil\S*|plan\S*|tu|stell\S*|trag\S*|nimm|schieb\S*|mach\S*|hau\S*|einplanen|einsetzen|einteilen|rein|eintragen|soll|geht|kommt|arbeitet|macht)\b|\b(?:nacht|nächte|früh|spät)(?:schicht\S*)?\b/iu;
const RAUS = /^(?:bitte\s+)?(?:nimm|hol|streich|entfern\S*|tu|schmeiß|mach|trag|plan\S*|setz\S*)\b.*(?:\b(?:raus|heraus|runter|weg|frei)\b|\baus\s+(?:dem|der)\s+(?:\p{L}*plan|\p{L}*schicht)\b|\baus)[\s.!]*(?:$|[,.]|\bhat\b|\bder\b|\bdie\b)|\b(?:raus|runter|weg)\s*nehmen\b|\b(?:nicht\s+einplanen|ausplanen|frei\s+machen|frei\s+geben)\b/iu, NACHSATZ = /[,.;]\s*(?:der|die|er|sie|weil|denn|hat|ist|is)\b.*$|\s+(?:hat|weil|denn)\s+(?:genug|schon|heute|frei|sich)\b.*$/iu;
const FAELLT_AUS = /\b(?:kommt|kann|schafft|darf|will)\b.*\b(?:nicht|nich|net|ned)\b|\bfällt\b.*\baus\b|\bfehlt\b|\babgesagt\b/iu, ERSATZ = /\bsuch|\bfind|\bersatz\b|\bbrauch|\b(?:jemand|wen|wem)\s+ander/iu;
const WO = /\b(?:in|nach|auf|zu[rm]?|bei|an)\b/iu;

/** Où quelqu'un travaille ce jour-là : { ort, funktion, uhrzeit } ; `uhrzeitDort` : les heures des Schichten d'une Baustelle. */
const amTag = (welt, iso) => ((welt && welt.data && welt.data.weeks) || []).flatMap((w) => { const mo = w && w.monday ? berlinTag(new Date(`${String(w.monday).slice(0, 10)}T12:00:00Z`)) : null, t = mo ? [0, 1, 2, 3, 4, 5, 6].find((i) => berlinTagPlus(mo, i) === iso) : undefined; return t === undefined ? [] : (w.blocks || []).map((b) => ({ ort: txt((b.titles || [])[t]), uhrzeit: txt(((b.days || [])[t] || {}).uhrzeit), pers: (b.pers || []).map((z) => (z && z.perDay ? z.perDay[t] : null)).filter(Boolean) })).filter((x) => x.ort); });
export const uhrzeitDort = (welt, iso, ort) => amTag(welt, iso).filter((x) => klein(x.ort) === klein(ort)).map((x) => uhrzeitIm(x.uhrzeit.replace(/[–—]/gu, "-"))).filter(Boolean);
/** « nimm Enno Montag raus und pack Bruno dafür rein » : zwei Schritte, der Platz muss erst frei sein. */
function stattdessen(s, namen, welt, jetzt) {
  if (!/\b(?:raus|weg|runter)\b.*\b(?:rein|dafür|stattdessen|hin|ein)\b|\bersetz\S*\b.*\bdurch\b|\bstatt\b/iu.test(s)) return null; const tag = tageIm(s, jetzt); if (tag.length !== 1) return null;
  const ord = namen.map((n) => [n, s.toLowerCase().search(new RegExp(`(?:^|[^\\p{L}])${klein(n).split(" ")[0]}`, "u"))]).sort((x, y) => x[1] - y[1]).map((x) => x[0]), [weg, neu] = /\bstatt\b/iu.test(s) ? [ord[1], ord[0]] : ord, da = amTag(welt, tag[0]).map((x) => ({ ...x, z: x.pers.find((z) => klein(z.gemeldet) === klein(weg)) })).find((x) => x.z);
  if (!da) return { frage: `${weg} steht am ${de(tag[0])} nicht im Plan. Es gibt nichts zu tauschen.` }; return { frage: `Das sind zwei Schritte: erst den Platz in ${da.ort} frei machen, dann ${neu} dorthin setzen.`, wahl: [[`${weg} herausnehmen`, `Nimm ${weg} am ${de(tag[0])} aus dem Plan`], [`${neu} einsetzen`, `Plane ${neu} am ${de(tag[0])} in ${da.ort}${txt(da.z.funktion) ? ` als ${txt(da.z.funktion)}` : ""} ein`]] };
}
const gleich = (neu, q) => (klein(neu) === klein(q.replace(/[.!]+$/u, "")) ? null : { satz: neu });
/** Ce que la phrase veut du plan : `null` (autre chose), { satz } (à relire comme un ordre), ou { frage, wahl } quand il manque la Baustelle. */
export function planFrei(roh, { welt = null, jetzt = new Date() } = {}) {
  const q = txt(roh); if (!q || q.length > 220 || NICHTS.test(q)) return null; const s = voll(datumZahlen(q)).replace(NACHSATZ, "").trim(); if (FREMD.test(s)) return null;
  const P = genannte(s, maVon(welt)); if (P.length === 2 && P.every((x) => x.length === 1)) return stattdessen(s, P.map((x) => x[0]), welt, jetzt); if (P.length !== 1 || P[0].length !== 1) return null; const name = P[0][0], tage = tageIm(s, jetzt); if (FAELLT_AUS.test(q)) return ERSATZ.test(q) && tage.length <= 1 ? gleich(`Such einen Ersatz für ${name} am ${de(tage[0] || berlinTag(jetzt))}`, q) : null; const orte = orteImSatz(s, welt), f = funktionIm(s);
  if (RAUS.test(s)) { if (!tage.length || tage.length > 4) return null; return gleich(tage.map((t) => `Nimm ${name} am ${de(t)} aus dem Plan`).join(". Dann "), q); }
  if (!REIN.test(s) && !(f && orte.length)) return null; if (!tage.length && !orte.length) return null; if (!tage.length) return f && orte.length === 1 ? { frage: `An welchem Tag soll ${name} in ${orte[0]} arbeiten?` } : null; if (tage.length > 4) return { frage: "Mehr als vier Tage auf einmal plane ich nicht. Welche vier zuerst?" };
  if (orte.length > 1) return null; const u = uhrzeitIm(s); if (!orte.length && !f && !u && !/\b(?:einplanen|einsetzen|einteilen|ein|rein)\b/iu.test(s)) return null;
  const satz = (ort) => tage.map((t) => `Plane ${name} am ${de(t)}${u ? ` von ${u.von} bis ${u.bis} Uhr` : ""} in ${ort}${f ? ` als ${f}` : ""} ein`).join(". Dann ");
  if (!orte.length) { const da = orteIm(welt && welt.data ? { data: { weeks: (welt.data.weeks || []).filter((w) => w) } } : welt); return WO.test(s.replace(new RegExp(`\\b(?:an|zu|in|auf)\\s+${TAG}`, "giu"), "")) && !/\bals\b/iu.test(s) ? null : { frage: `Auf welche Baustelle soll ${name}?`, tag: tage[0], wahl: da.map((o) => [o, satz(o)]) }; }
  return gleich(satz(orte[0]), q);
}
