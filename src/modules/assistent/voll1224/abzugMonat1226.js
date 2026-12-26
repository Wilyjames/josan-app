// S1, 26.12.2026 (Auftrag von COORD) — DER GESAGTE MONAT EINES ABZUGS. « Zieh den Vorschuss von Dario im Februar ab » zog im fälligen Monat ab, « Gib Dario 200 Euro Vorschuss, Abzug im Februar » verlor den Februar,
// « zieh das im Februar ab » nach der offenen Karte tat nichts. Hier steht der Monat, und die Folge im Gespräch. PUR.
import { txt, klein, maVon } from "../handelnBueroHilfe.js"; import { MONATE, monatText } from "./geldHilfe.js"; import { personenImSatz } from "../handelnEmpfaenger.js"; import { berlinTag } from "../../../lib/dates.js";
const M = `${MONATE.join("|")}|maerz`, NAECHSTER = "(?:nächste[nm]?|kommende[nm]?|folgende[nm]?)\\s+monat", WO = "(?:im|in|mit\\s+dem|mit|vom|beim|zum|ab|erst|für)", LOHN = "(?:(?:dem\\s+|den\\s+)?(?:lohn|gehalt|abrechnung)\\s+)?";
const RE = new RegExp(`(?:^|[\\s,])${WO}\\s+${LOHN}(?:(?:im|in|vom|von|für|den|dem|des)\\s+){0,2}(?:(${NAECHSTER})|(diese[nm]?\\s+monat)|(${M})(?:-?\\s?(?:lohn|gehalt)\\p{L}*)?(?:\\s+(20\\d{2}))?)(?![\\p{L}\\d])`, "giu");
const plus = (m, n) => { const [j, k] = m.split("-").map(Number), i = j * 12 + k - 1 + n; return `${Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`; };
/** Der Monat, in dem abgezogen wird : { monat: « 2027-02 », wort } vom heutigen Monat an ; { unklar } : nur ein Monat, der gerade vorbei ist ; null : keiner gesagt. Der Grund zählt nicht (vorher abtrennen). */
export function abzugMonatIm(satz, jetzt = new Date()) {
  const s = txt(satz).replace(new RegExp(`(vorsch(?:u|ü)ss\\p{L}*)\\s+(?:vom|von|aus)\\s+(?:dem\\s+)?(?:monat\\s+)?(?:${M})(?:\\s+20\\d{2})?`, "giu"), "$1"), l = [...s.matchAll(RE)], heute = berlinTag(jetzt).slice(0, 7); if (!l.length) return null; const x = l.at(-1), wort = txt(x[0]).replace(/^,\s*/u, "");
  if (x[1]) return { monat: plus(heute, 1), wort }; if (x[2]) return { monat: heute, wort }; const m = klein(x[3]) === "maerz" ? 3 : MONATE.indexOf(klein(x[3])) + 1, k = String(m).padStart(2, "0"); if (x[4]) return { monat: `${x[4]}-${k}`, wort };
  const j = Number(heute.slice(0, 4)), monat = `${m >= Number(heute.slice(5)) ? j : j + 1}-${k}`; return monat > plus(heute, 9) ? { unklar: monat, wort } : { monat, wort };
}
const ABZ = /abz(?:ug|üge|ieh|uzieh|og)\p{L}*|einbehalt\p{L}*|(?:^|\s)zieh\p{L}*\s.*\sab(?=\s*(?:[.!,:]|$))|(?:vom|mit\s+dem)\s+(?:nächsten\s+)?(?:lohn|gehalt)/iu, VOR = /vorsch(?:u|ü)ss/iu;
/** Beim neuen Vorschuss zählt nur ein Monat, der beim Abzug steht : « Gib Dario im Januar 200 Euro Vorschuss, Abzug im Februar » ist Februar. */
export function abzugTeil(satz, jetzt) { const s = txt(satz), m = ABZ.exec(s); if (!VOR.test(s) || !m) return null; const nach = abzugMonatIm(s.slice(m.index), jetzt); return nach || (/^(?:vom|mit)/iu.test(txt(m[0])) ? null : (() => { const t = s.slice(0, m.index).split(/,|\s(?:und|vorschuss)\s/iu).at(-1); return abzugMonatIm(` ${t}`, jetzt); })()); }
/** Der umgeschriebene Satz behält den gesagten Abzugsmonat. */
export function monatBleibt(roh, satz, jetzt) { if (!VOR.test(txt(satz)) || /^\s*(?:⇢|wer|wie|was|wann|hat|ist|zieh|stornier|lösch|lehn)/iu.test(txt(satz)) || !/^(?:trag|gib|genehmig|erfass|buch|zahl|bewillig|notier|vermerk)/iu.test(txt(satz))) return satz; const a = abzugTeil(roh, jetzt); if (!a || abzugTeil(satz, jetzt)) return satz; return `${txt(satz).replace(/[.!\s]+$/u, "")}, Abzug im ${monatText(a.monat || a.unklar)}`; }
/** Gesagter Monat gegen den frühesten erlaubten : { monat } oder { halt }. */
export function monatPasst(a, frueh, beispiel = "") {
  if (!a) return { monat: frueh }; if (a.unklar) return { halt: `Meinst du wirklich ${monatText(a.unklar)}? Dann sag bitte das Jahr dazu.` };
  return a.monat < frueh ? { halt: `Der Abzug geht frühestens im Lohn ${monatText(frueh)}.${beispiel ? ` Sag zum Beispiel: ${beispiel} ${monatText(frueh)}` : ""}` } : { monat: a.monat };
}
const FOLGE = /^(?:(?:nein|nee|und|dann|bitte|aber|ok|okay|gut|ja)[\s,]+)*(?:zieh\p{L}*\s+(?:(?:ihm|ihr|das|es|den|die|sie|geld|betrag|vorschuss|bitte|dann|aber|erst|davon)\s+)*(.+?)\s+(?:vom\s+(?:lohn|gehalt)\s+)?ab|(?:der\s+)?abzug\s+(?:bitte\s+|erst\s+|dann\s+|aber\s+)*(.+)|(.+?)\s+(?:abziehen|einbehalten)|((?:erst\s+)?(?:im|in)\s+.+))$/iu;
/** Die Folge im Gespräch : x ist der letzte Eintrag. { satz, statt? } oder null. */
export function abzugFolge(roh, x, { welt = null, jetzt = new Date() } = {}) {
  const q = txt(roh).replace(/[.!\s]+$/u, ""), leute = maVon(welt), m = FOLGE.exec(q); if (!x || !m || /\?\s*$/u.test(txt(roh)) || q.length > 90 || personenImSatz(q, leute).personen.length) return null; const nurMonat = !!m[4], a = abzugMonatIm(` ${m[1] || m[2] || m[3] || m[4]}`, jetzt); if (!a) return null; if (nurMonat && txt(m[4]).replace(/^erst\s+/iu, "").toLowerCase() !== a.wort.toLowerCase()) return null;
  const B = x.befehl && x.befehl.buero, karte = B ? txt(B.satz) : "", wann = `im ${monatText(a.monat || a.unklar)}`, id = B ? txt(B.id) : "";
  if (B && x.stand !== "lauf") {
    if (id === "vorschuss-neu" || id === "vorschuss-ja") return nurMonat && !abzugTeil(karte, jetzt) ? null : { satz: `${karte.replace(/,\s*abzug\s.*$/iu, "").replace(/[.!\s]+$/u, "")}, Abzug ${wann}`, statt: x };
    if (id === "vorschuss-abzug") { const i = karte.search(/:\s|\s(?:wegen|weil)\s/iu), kopf = i < 0 ? karte : karte.slice(0, i), da = abzugMonatIm(kopf, jetzt), ohne = da ? kopf.replace(da.wort, " ").replace(/\s+/gu, " ") : kopf; return { satz: `${ohne.replace(/[.!\s]+$/u, "").replace(/\s+(vom\s+(?:lohn|gehalt)\s+)?ab$/iu, "")} ${wann} vom Lohn ab${i < 0 ? "" : karte.slice(i)}`, statt: x }; }
    return null;
  }
  if (nurMonat) return null; const worte = [karte || x.text, ...(Array.isArray((x.f || {}).saetze) ? x.f.saetze.map((s) => s && s.text) : [])].map(txt).join(" ; "), P = personenImSatz(karte || worte, leute).personen; if (!VOR.test(worte) || (B && !/^vorschuss-(?:neu|ja)$/u.test(id)) || P.length !== 1) return null;
  return { satz: `Zieh den Vorschuss von ${P[0].name} ${wann} vom Lohn ab` };
}
