// JOSAN HANDELN 12 (24.12.2026) — les outils communs du groupe « haus » : lire un séjour ou un jour dans la phrase, nommer un mot inconnu. Rien n'est écrit ici.
import { personenImSatz } from "../handelnEmpfaenger.js";
import { anzeigeTag, berlinTag, berlinTagPlus } from "../../../lib/dates.js";
import { txt, klein, homonym, maVon, sdVon, periodeLesen, tagLesen, TAGWORT } from "../handelnBueroHilfe.js";
import { ohneFunktionen } from "./funktionsWorte.js";

export const kurz = (l, n = 6) => (l.length > n ? `${l.slice(0, n).join(" · ")} · und ${l.length - n} weitere` : l.join(" · "));
export const spanne = (v) => (v.von === v.bis ? anzeigeTag(v.von) : `${anzeigeTag(v.von)} bis ${v.bis ? anzeigeTag(v.bis) : "offen"}`);
export const profil = (o) => ({ profil: o.kontext.drole, schreibRechte: (sdVon(o.welt) || {}).schreibrechte || null });
export const grossesWort = (s) => txt(s).replace(/[.!?]+$/u, "");
/** Les personnes de la phrase, deux-points compris ; `ohne` : des noms (maison, chantier) à ne pas prendre pour des personnes. */
export function leuteIm(satz, o, ohne = []) {
  let s = txt(satz).replace(/:/gu, " , "); for (const w of ohne) if (txt(w)) s = s.replace(new RegExp(`(^|[^\\p{L}-])${muster(w)}(?:s|en)?(?![\\p{L}-])`, "giu"), "$1 , ");   // S5 26.12 : ein ganzes Wort ; « Probe » nahm auch dem Namen « Probst-Probe » die Hälfte
  const { personen, mehrdeutig } = personenImSatz(s, maVon(o.welt)); return { personen, halt: mehrdeutig.length ? homonym(mehrdeutig) : null, rest: s };
}
export const muster = (w) => txt(w).replace(/[.*+?^${}()|[\]\\]/gu, "\\$&").replace(/\s+/gu, "\\s+");

const KEIN_NAME = /^(?:kw|woche\p{L}*|monat\p{L}*|jahr\p{L}*|heute|gestern|morgen|übermorgen|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|unterk\p{L}*|bett\p{L}*|zimmer\p{L}*|haus\p{L}*|häuser\p{L}*|wohnung\p{L}*|pension|hotel|mitarbeiter\p{L}*|person\p{L}*|leuten?|team|kolleg\p{L}*|baustellen?|alle\p{L}*|n[aä]cht\p{L}*|tag\p{L}*|auszug|aufenthalt\p{L}*|belegung|platz|plätze|herrn?|frau|ende|beginn|januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|bitte|und|uhr|einzug|auto\p{L}*|fahr\p{L}*|schicht\p{L}*|besatzung\p{L}*|datum|abreise|vom|von|bis|ab|am|für|in|im|ins|zum|zur|mit|nach|um|ohne|seit|ein|eine[nmrs]?|der|die|das|den|dem|ja|also|nur|b\d+)$/iu;
/** Un mot à majuscule que l'app ne connaît ni comme personne ni comme lieu : il arrête l'ordre, sinon quelqu'un manquerait sans que personne ne le voie. */
export function fremdesWort(rest, personen, { bekannt = [] } = {}) {
  const teile = [...personen.map((p) => p.name), ...bekannt].flatMap((n) => klein(n).split(/[^\p{L}\d]+/u)).filter(Boolean);
  for (const m of ohneFunktionen(txt(rest).replace(/^(?:bitte\s+)?\S+/iu, "")).matchAll(/(?:^|[^\p{L}\d-])(\p{Lu}[\p{L}'’-]+)/gu)) { const w = klein(m[1]); if (!KEIN_NAME.test(w) && !w.split("-").every((x) => teile.includes(x))) return m[1]; }
  return null;
}

const NAECHTE = /\b(\d{1,3}|ein|eine|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn)\s+n[aä]chte?\b/iu; const ZAHL = { ein: 1, eine: 1, zwei: 2, drei: 3, vier: 4, "fünf": 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10 };
const BIS = new RegExp(`\\bbis\\s+(?:einschließlich\\s+)?(?:zum\\s+)?(${TAGWORT})`, "iu"); const TAG = new RegExp(`(?:^|[^\\p{L}\\d.])(${TAGWORT})(?=[\\s,;:.!]|$)`, "iu");
/** Les nuits dites : « vom … bis … », « ab … für 3 Nächte », « nächste Woche », « ab … ohne Ende ». `{ von, bis }` (bis "" : ouvert ; `null` : pas dit), sinon `null`. */
export function naechteLesen(satz, jetzt) {
  const s = txt(satz); const b = BIS.exec(s); const t = TAG.exec(b ? s.slice(0, b.index) : s); const von = t ? tagLesen(t[1], jetzt) : null;
  if (b) { let bis = tagLesen(b[1], jetzt); if (von && bis && bis < von && !/\d/u.test(b[1])) bis = berlinTagPlus(bis, 7); return von && bis && bis >= von ? { von, bis } : null; }
  const n = NAECHTE.exec(s); if (n && von) return { von, bis: berlinTagPlus(von, (ZAHL[klein(n[1])] || Number(n[1])) - 1) };
  const w = /(?:für|um|auf)\s+(eine[nr]?|zwei|drei|vier|fünf|sechs|sieben|acht|\d{1,2})\s+(woche|monat)(?:en?|n)?(?![\p{L}])/iu.exec(s); if (w && von) { const z = /^ein/iu.test(w[1]) ? 1 : { zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8 }[klein(w[1])] || Number(w[1]); if (/^woche/iu.test(w[2])) return { von, bis: berlinTagPlus(von, 7 * z - 1) }; const [j, m, t] = von.split("-").map(Number), e = new Date(Date.UTC(j, m - 1 + z, 1, 12)), letzter = new Date(Date.UTC(e.getUTCFullYear(), e.getUTCMonth() + 1, 0, 12)).getUTCDate(); return { von, bis: berlinTagPlus(`${e.toISOString().slice(0, 8)}${String(Math.min(t, letzter)).padStart(2, "0")}`, -1) }; }   // S1 26.12 : « ab Montag für zwei Wochen »
  if (von && /\b(?:unbefristet|ohne\s+ende|ende\s+offen|bis\s+auf\s+weiteres)\b/iu.test(s)) return { von, bis: "" };
  if (/\bkw\s*\d|\bwoche\b/iu.test(s)) return periodeLesen(s, jetzt); return von ? { von, bis: null } : null;
}
export const naechteZahl = (v) => Math.round((Date.parse(`${v.bis}T12:00:00Z`) - Date.parse(`${v.von}T12:00:00Z`)) / 864e5) + 1;

/** Un jour unique, aussi passé (« gestern », « 20.12.2026 ») ; sans année et déjà loin devant : `unklar`. */
/** `vorbei` : ce dont la phrase parle est déjà arrivé (un accident, une panne) ; sans année, le dernier jour passé. Sinon un jour passé depuis un mois au plus se comprend seul. */
export function tagAuchVorbei(satz, jetzt, { vorbei = false } = {}) {
  const heute = berlinTag(jetzt); if (/\bgestern\b/iu.test(satz)) return { tag: berlinTagPlus(heute, -1) }; if (/\bvorgestern\b/iu.test(satz)) return { tag: berlinTagPlus(heute, -2) };
  const d = /\b(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})?/u.exec(satz);
  if (d) { const j = d[3] ? (d[3].length === 2 ? `20${d[3]}` : d[3]) : null; const f = (y) => { const t = `${y}-${d[2].padStart(2, "0")}-${d[1].padStart(2, "0")}`; const x = new Date(`${t}T12:00:00Z`); return Number.isFinite(x.getTime()) && x.toISOString().slice(0, 10) === t ? t : null; };
    if (j) return { tag: f(j) }; const y = Number(heute.slice(0, 4)); const t = f(y); if (!t) return { tag: null };
    if (vorbei) return { tag: t <= heute ? t : f(y - 1) }; if (t >= heute) return { tag: t }; const naechstes = f(y + 1); return Date.parse(`${naechstes}T12:00:00Z`) - Date.parse(`${heute}T12:00:00Z`) < 180 * 864e5 ? { tag: naechstes } : t >= berlinTagPlus(heute, -31) ? { tag: t } : { unklar: true }; }
  const m = TAG.exec(satz); return { tag: m ? tagLesen(m[1], jetzt) : null };
}
