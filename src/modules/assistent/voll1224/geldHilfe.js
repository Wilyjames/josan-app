// JOSAN HANDELN 12, groupe « geld » — les petits outils communs. Rien n'est écrit ici.
import { personenImSatz } from "../handelnEmpfaenger.js";
import { txt, homonym, maVon, unbekanntText, KEIN_NAME, klein } from "../handelnBueroHilfe.js";
import { anzeigeTag } from "../../../lib/dates.js";

/** La tête de la phrase et ce qui suit « : ». */
export const teilen = (satz) => { const i = txt(satz).search(/:\s/u); return i > 0 ? { kopf: txt(satz).slice(0, i), text: txt(txt(satz).slice(i + 1)) } : { kopf: txt(satz), text: "" }; };
/** Une personne de l'app, au plus ; un nom inconnu après « von / bei / für » ou un homonyme arrête. */
export function eine(satz, o, { muss = null } = {}) {
  if (o.nur && o.nur.person) return { person: o.nur.person };   // S1 26.12 : ein Auftrag über alle liest jede Person einzeln (alleJe1226.js)
  const { personen, mehrdeutig } = personenImSatz(satz, maVon(o.welt));
  if (mehrdeutig.length) return { halt: homonym(mehrdeutig) };
  if (personen.length > 1) return { halt: "Bitte nur eine Person nennen." };
  const fremd = fremderName(satz, o); if (fremd) return { halt: unbekanntText(fremd) };
  return personen[0] ? { person: personen[0] } : muss ? { halt: muss } : { person: null };
}
/** « von Max Falsch » : Falsch n'est pas le nom de Max. Un mot en capitale juste après un nom doit appartenir à la même personne. */
function fremderName(satz, o) {
  const leute = maVon(o.welt).map((m) => klein(m && m.name).split(/[\s-]+/u));
  for (const m of txt(satz).matchAll(/(?:^|\s)(?:von|bei|für|an)\s+(?:(?:Herrn?|Frau)\s+)?(\p{Lu}[\p{L}'’-]+)(?:\s+(\p{Lu}[\p{L}'’-]+))?/gu)) {
    const a = klein(m[1]); const b = klein(m[2]); if (KEIN_NAME.test(a) || KEINER.test(a)) continue;
    const mit = leute.filter((w) => a.split("-").every((x) => w.includes(x))); if (!mit.length) return m[1];
    if (b && !KEIN_NAME.test(b) && !KEINER.test(b) && !mit.some((w) => b.split("-").every((x) => w.includes(x)))) return `${m[1]} ${m[2]}`;
  }
  return null;
}
const KEINER = /^(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|euro|stundens\p{L}*|monat\p{L}*|beleg\p{L}*|plan|rolle\p{L}*|profil\p{L}*|baustelle\p{L}*|fahrt\p{L}*|schulden|kraftstoff\p{L}*|einbehalt\p{L}*|lohn\p{L}*)$/iu;

export const euro = (v) => `${(Math.round(Number(v) * 100) / 100).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
/** Un montant dit avec « € » ou « Euro » : « 17,50 € ». `null` : aucun ; `NaN` : plusieurs différents. */
export function betragIm(satz) {
  const l = [...txt(satz).matchAll(/(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)\s*(?:€|euro\b)/giu)].map((m) => Number((/\.\d{3}(?:,|$)/.test(m[1]) ? m[1].replace(/\./g, "") : m[1]).replace(",", ".")));
  const u = [...new Set(l)]; return u.length === 0 ? null : u.length === 1 ? u[0] : NaN;
}
export const MONATE = Object.freeze(["januar", "februar", "märz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"]);
const MONAT_RE = new RegExp(`(?:^|[\\s,(])(${MONATE.join("|")}|maerz)(?:\\s+(20\\d{2}))?(?![\\p{L}\\d])`, "iu");
/** Un mois dit : { m: 1..12, j: année ou null }. */
export function monatWort(satz) {
  const x = MONAT_RE.exec(txt(satz)); if (x) return { m: x[1].toLowerCase() === "maerz" ? 3 : MONATE.indexOf(x[1].toLowerCase()) + 1, j: x[2] ? Number(x[2]) : null };
  const z = /(?:^|\s)(0?[1-9]|1[0-2])[./](20\d{2})(?!\d)/u.exec(txt(satz).replace(/\d{1,2}\.\d{1,2}\.\d{4}/gu, " ")); return z ? { m: Number(z[1]), j: Number(z[2]) } : null;
}
export const monatText = (iso) => { const [j, m] = txt(iso).split("-"); const w = MONATE[Number(m) - 1] || ""; return `${w.charAt(0).toUpperCase()}${w.slice(1)} ${j}`; };
/** Un jour entier « 01.02.2027 » en ISO ; `null` s'il n'existe pas. */
export function tagVoll(wort) {
  const m = /(\d{1,2})\.(\d{1,2})\.(\d{4})/u.exec(txt(wort)); if (!m) return null;
  const iso = `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`; const d = new Date(`${iso}T12:00:00Z`);
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== iso ? null : iso;
}
/** Une liste courte, avec le reste compté. */
export const kurz = (l, n = 6) => (l.length > n ? `${l.slice(0, n).join(", ")} und ${l.length - n} weitere` : l.join(", "));
export const wer = (o) => ({ profil: o.kontext.drole, schreibRechte: o.kontext.schreibRechte || null });
export const tagWort = anzeigeTag;
/** L'écriture au Verlauf ne défait jamais un geste déjà fait. */
export async function spur(zeile) { try { const { logEreignis } = await import("../../../lib/verlauf.js"); await logEreignis(zeile); } catch { /* der Vorgang steht */ } }
