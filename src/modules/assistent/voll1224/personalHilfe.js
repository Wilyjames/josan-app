// JOSAN · PERSONAL (A6, 24.12.2026) — lire une période (aussi passée), un mois, un motif, des personnes. PUR : rien n'est lu ni écrit ici.
import { personenImSatz } from "../handelnEmpfaenger.js"; import { txt, klein, homonym, maVon, tagLesen, periodeLesen, kwIm, unbekannt, unbekanntText } from "../handelnBueroHilfe.js";
import { anzeigeTag, berlinTag, berlinTagPlus } from "../../../lib/dates.js";

const MONATE = ["jan(?:uar)?", "feb(?:ruar)?", "märz|maerz", "apr(?:il)?", "mai", "juni?", "juli?", "aug(?:ust)?", "sept?(?:ember)?", "okt(?:ober)?", "nov(?:ember)?", "dez(?:ember)?"];
const NAME = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const EIN_MONAT = `(?:${MONATE.join("|")})(?![\\p{L}])`, nummer = (w) => MONATE.findIndex((x) => new RegExp(`^(?:${x})$`, "iu").test(w)) + 1;
const zwei = (n) => String(n).padStart(2, "0");
export const spanne = (v) => (v.von === v.bis ? anzeigeTag(v.von) : `${anzeigeTag(v.von)} bis ${anzeigeTag(v.bis)}`);
export const tage = (a) => ({ von: txt(a.von).slice(0, 10), bis: txt(a.bis || a.von).slice(0, 10) });
export const kurz = (l, n = 5) => (l.length > n ? `${l.slice(0, n).join(" · ")} · und ${l.length - n} weitere` : l.join(" · "));
export const namen = (l) => (l.length > 1 ? `${l.slice(0, -1).join(", ")} und ${l.at(-1)}` : l[0] || "");

/** Un jour écrit, sans année : celle qui le met au plus près d'aujourd'hui (le 24.12., « 04.01. » est dans onze jours, « 20.12. » était dimanche). */
function datum(t, m, j, heute) {
  const jahr = (y) => { const d = new Date(Date.UTC(y, m - 1, t)); return d.getUTCMonth() === m - 1 && d.getUTCDate() === t ? d.toISOString().slice(0, 10) : null; };
  if (j) return jahr(j < 100 ? 2000 + j : j); const h = Number(heute.slice(0, 4)), nah = (x) => Math.abs(Date.parse(x) - Date.parse(heute));
  return [h - 1, h, h + 1].map(jahr).filter(Boolean).sort((a, b) => nah(a) - nah(b))[0] || null;
}
/** « 4. bis 8. Januar », « 4.-8.1. », « 4. Januar » → « 04.01. bis 08.01. ». */
function zahlen(s) {
  const a = s.replace(new RegExp(`(\\d{1,2})\\.\\s*(${EIN_MONAT})\\.?(?:\\s+(20\\d{2}))?`, "giu"), (_, t, m, j) => `${zwei(t)}.${zwei(nummer(m))}.${j || ""}`);
  return a.replace(/(^|[^\d.])(\d{1,2})\.?(\s*(?:bis(?:\s+zum)?|-|–)\s*\d{1,2}\.(\d{1,2})\.(\d{4})?)/giu, (_, v, t, r, m, j) => `${v}${zwei(t)}.${zwei(m)}.${j || ""}${r}`);
}
const WORT = "(?:(?:vorgestern|gestern|heute|morgen|übermorgen)(?![\\p{L}])|(?:(?:letzten?|vergangenen?|nächsten?|kommenden?|diesen?)\\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)(?![\\p{L}])|\\d{1,2}\\.\\d{1,2}\\.(?:\\d{4}|\\d{2}(?!\\d))?)";
function einTag(w, jetzt) {
  const s = klein(w), heute = berlinTag(jetzt), d = /^(\d{1,2})\.(\d{1,2})\.(\d{2,4})?$/.exec(s); if (d) return datum(+d[1], +d[2], d[3] ? +d[3] : null, heute);
  const plus = { vorgestern: -2, gestern: -1, heute: 0, morgen: 1, übermorgen: 2 }[s]; if (plus != null) return berlinTagPlus(heute, plus);
  if (/^(?:letzt|vergangen)/u.test(s)) { const n = tagLesen(s.split(" ")[1], jetzt); return n && berlinTagPlus(n, -7); }
  return tagLesen(s.replace(/^diesen?\s+/u, ""), jetzt);
}
/** La phrase sans les noms de ces personnes : « Anna Freitag », « Mai », « Morgental » ne sont ni un jour ni un mois. */
export function ohneNamen(roh, leute = []) {
  let s = ` ${txt(roh)} `; const weg = (w) => { const m = new RegExp(`(^|[^\\p{L}])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[^\\p{L}])`, "iu"); const n = s.replace(m, "$1"); const da = n !== s; s = n; return da; };
  for (const p of leute) { const n = txt(p && p.name); if (n && !weg(n)) for (const w of n.split(/\s+/).reverse()) if (w.length > 1 && weg(w)) break; } return txt(s.replace(/\s+/g, " "));
}
/** La période dite : `{ von, bis }`, avec `monat` si c'est un mois entier. `null` : aucune. */
export function zeitraumLesen(roh, jetzt) {
  const s = zahlen(txt(roh)), re = new RegExp(`(^|[^\\p{L}\\d.])(${WORT})`, "giu"), l = [...s.matchAll(re)].map((m) => m[2]);
  if (l.length) {
    const von = einTag(l[0], jetzt); if (!von) return null; const dauer = dauerImSatz(s);
    if (l.length > 1) { let bis = einTag(l[1], jetzt); if (!bis) return null; if (bis < von) bis = /\d/.test(l[1]) ? (/\d{4}$/.test(l[1]) ? null : `${Number(bis.slice(0, 4)) + 1}${bis.slice(4)}`) : berlinTagPlus(bis, 7); return bis && bis >= von ? { von, bis } : null; }
    if (dauer) return { von, bis: berlinTagPlus(von, (dauer.woche ? dauer.n * 7 : dauer.n) - 1) };
    if (new RegExp(`(?:^|\\s)bis\\s+(?:zum\\s+|einschließlich\\s+)?${WORT}`, "iu").test(s) && von >= berlinTag(jetzt)) return { von: berlinTag(jetzt), bis: von };   // « … krank bis Freitag » : ab heute
    if (/(?:^|\s)seit\s/iu.test(s) && von < berlinTag(jetzt)) return { von, bis: berlinTag(jetzt) };
    return { von, bis: von };
  }
  if (kwIm(s) != null || /\bwoche\b/iu.test(s)) return periodeLesen(s, jetzt);
  const m = new RegExp(`(?:^|\\s)(${EIN_MONAT})(?:\\s+(20\\d{2}))?`, "iu").exec(s); if (!m) return null;
  const n = nummer(m[1]), h = berlinTag(jetzt), hm = Number(h.slice(5, 7)), j = m[2] ? Number(m[2]) : Number(h.slice(0, 4)) + (n < hm - 2 ? 1 : n - hm > 9 ? -1 : 0);
  return { von: `${j}-${zwei(n)}-01`, bis: new Date(Date.UTC(j, n, 0)).toISOString().slice(0, 10), monat: `${NAME[n - 1]} ${j}` };
}
/** L'ordre d'un côté, le motif de l'autre : « … ab: zu wenig Leute », « …, weil … », « … wegen … ab ». Un nom cité dans le motif n'est pas une personne de l'ordre. */
export function grundTrennen(roh) {
  const s = txt(roh); let m = /^(.*?)(?:,?\s*(?:mit\s+(?:dem\s+)?)?grund)?:\s+(\S.*)$/iu.exec(s) || /^(.*?),?\s+weil\s+(.+)$/iu.exec(s) || /^(.*?),\s*da\s+(.+)$/iu.exec(s) || /^(.*?),?\s+(?:mit\s+(?:dem\s+)?grund)\s+(.+)$/iu.exec(s), ab = "";
  if (!m) { m = /^(.*?),?\s+(wegen\s+.+)$/iu.exec(s); if (m) { const z = /\s+(ab|ein|zurück)[.!\s]*$/iu.exec(m[2]); if (z) { ab = ` ${z[1]}`; m = [s, m[1], m[2].slice(0, z.index)]; } } }
  if (!m) return { kopf: s, grund: "" }; const g = txt(m[2]).replace(/^["„“»«]+|["“”»«]+$/gu, "").replace(/[\s.!]+$/u, "");
  return { kopf: txt(m[1]) + ab, grund: g ? g[0].toUpperCase() + g.slice(1) : "" };
}
/** Une période dite après les deux-points n'est pas un motif : « Trag Urlaub für … ein: 11.01. bis 15.01. ». */
export function eintragTrennen(roh, jetzt) { const t = grundTrennen(roh), ganz = `${t.grund}${/\d\.\d{1,2}$/u.test(t.grund) ? "." : ""}`; return t.grund && !zeitraumLesen(t.kopf, jetzt) && zeitraumLesen(ganz, jetzt) ? { kopf: `${t.kopf} ${ganz}`, grund: "" } : t; }
/** Les personnes nommées, ou ce qui empêche de savoir lesquelles. */
export function personenLesen(kopf, welt) {
  const { personen, mehrdeutig } = personenImSatz(kopf, maVon(welt)); if (mehrdeutig.length) return { halt: homonym(mehrdeutig) };
  const u = unbekannt(kopf.replace(new RegExp(`(?:von|bei|für)\\s+(?:${EIN_MONAT}|Weihnachten|Ostern)`, "giu"), ""), welt); const k = u || personen.length ? null : kleinUnbekannt(kopf); return u || k ? { halt: unbekanntText(u || k) } : { personen };
}
/** Gesprochen steht der Name klein da : « Urlaub von elfe genehmigen » darf nie den Antrag eines anderen nehmen, nur weil « elfe » niemand ist (Z0, 25.12.). Nur nach « von » und « für », und nur ein Wort, das weder Zeit noch Zahl noch Alltag ist. */
const KEIN_MENSCH = /^(?:heute|morgen|gestern|übermorgen|vorgestern|jetzt|allen?|alles|beiden?|jede[mnrs]?|ihm|ihr|ihnen|mir|dir|uns|euch|sich|wem|hier|dort|oben|unten|der|die|das|dem|den|des|ein|eine[mnrs]?|kein\p{L}*|mein\p{L}*|dein\p{L}*|sein\p{L}*|unser\p{L}*|diese[mnrs]?|jene[mnrs]?|letzte[mnrs]?|nächste[mnrs]?|vorige[mnrs]?|vergangene[mnrs]?|kommende[mnrs]?|erste[mnrs]?|zweite[mnrs]?|dritte[mnrs]?|neue[mnrs]?|offene[mnrs]?|woche\p{L}*|monat\p{L}*|jahr\p{L}*|tag\p{L}*|stunde\p{L}*|uhr|anfang|mitte|ende|weihnachten|ostern|pfingsten|silvester|neujahr|\p{L}*(?:tag|tags|abend|woche)|jan\p{L}*|feb\p{L}*|mär\p{L}*|mrz|apr\p{L}*|mai|jun\p{L}*|jul\p{L}*|aug\p{L}*|sep\p{L}*|okt\p{L}*|nov\p{L}*|dez\p{L}*|team|leute\p{L}*|kollege\p{L}*|person\p{L}*|mitarbeiter\p{L}*|chef\p{L}*|büro|zuhause|privat|arzt|\p{L}*(?:zig|zehn|hundert)|eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|elf|zwölf)$/iu;
export const kleinUnbekannt = (kopf, auchGross = false) => { for (const m of txt(kopf).matchAll(auchGross ? /(?:^|\s)(?:von|für)\s+(\p{L}[\p{L}'’]{2,})/gu : /(?:^|\s)(?:von|für)\s+(\p{Ll}[\p{L}'’]{2,})/gu)) if (!KEIN_MENSCH.test(m[1])) return m[1]; return null; };
/** La période d'un ordre, sans les noms des personnes de la maison qu'il nomme. */
export const zeitImSatz = (roh, welt, jetzt) => zeitraumLesen(ohneNamen(roh, personenImSatz(txt(roh), maVon(welt)).personen), jetzt);
/** 25.12.2026 (Z0, « krank ab heute drei Tage » trug nur einen Tag ein) : die gesagte Dauer, { n, woche, wort }, oder null. « in drei Tagen », « seit zwei Wochen », « alle zwei Wochen » sind keine Dauer. */
const DAUER_ZAHL = { ein: 1, eine: 1, einen: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12, vierzehn: 14 };
export function dauerImSatz(s) {
  const m = new RegExp(`(?:^|[\\s,])(?:(\\p{L}+)\\s+)?(\\d{1,2}|${Object.keys(DAUER_ZAHL).join("|")})\\s+(tage?n?|wochen?)(?![\\p{L}])`, "iu").exec(txt(s)); if (!m) return null;
  const n = /^\d/u.test(m[2]) ? Number(m[2]) : DAUER_ZAHL[m[2].toLowerCase()], woche = /^w/iu.test(m[3]); if (!(n > 0) || /^(?:in|vor|nach|seit|alle|jede\p{L}*|innerhalb|binnen|noch|über|unter|mindestens)$/iu.test(m[1] || "")) return null;
  return { n, woche, wort: `${m[2].toLowerCase()} ${woche ? (n === 1 ? "Woche" : "Wochen") : n === 1 ? "Tag" : "Tage"}` };
}
