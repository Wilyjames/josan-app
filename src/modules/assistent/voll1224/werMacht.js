// JOSAN HANDELN 14 (24.12.2026, COORD d'après le Chef) — « Das gehört nicht zu deinem Bereich » ne suffit pas : Josan dit QUI le fait, et propose de lui donner la tâche.
import { DROLE_LABEL, ansichtenVon } from "../../../lib/roles.js"; import { darf } from "../handelnBueroHilfe.js"; import { antwortBauen } from "./rechnen.js"; import { anzeigeTag, berlinTag, berlinTagPlus } from "../../../lib/dates.js";

/** Le nom du service au datif, tel que la porte « Weise … eine Aufgabe zu » le lit. */
const AN = Object.freeze({ lohn: "der Lohnbuchhaltung", verwaltung: "der Verwaltung", einsatzleiter: "der Einsatzleitung", fuhrpark: "dem Fuhrpark", kraftstoff: "der Kraftstoffabteilung", material: "der Materialwirtschaft", lnb: "dem LN-Management", projektmanager: "dem Projektmanagement", unterkunft: "der Unterkunftsabteilung", fahrgemeinschaft: "der Fahrgemeinschaft", qm: "dem Qualitätsmanagement", statistiker: "der Statistik", teamleiter: "der Teamleitung", chefin: "der Geschäftsführung", master: "dem Administrator" });
const NENNT = Object.fromEntries(Object.entries(AN).map(([d, t]) => [d, t.replace(/^der /u, "die ").replace(/^dem (?=Fuhr|Admin)/u, "der ").replace(/^dem /u, "das ")]));
/** Les profils dont l'écran et le droit portent ce geste : le service d'abord, la direction seulement si personne d'autre. */
export function werMacht(g, selbst = null) {
  const l = Object.keys(DROLE_LABEL).filter((d) => AN[d] && d !== "master" && d !== selbst && (() => { try { return (!g.ansichten || g.ansichten.some((a) => (ansichtenVon(d) || []).includes(a))) && (!g.recht || darf(g.recht, { drole: d })) && (!g.wer || g.wer(d)); } catch { return false; } })());
  if (g.wer) return l.length || !g.wer("master") || selbst === "master" ? l.slice(0, 3) : ["master"];   // `wer` : le geste nomme lui-même qui décide (un Vorschuss : Lohnbuchhaltung ou Geschäftsführung), la direction comprise
  const dienst = l.filter((d) => d !== "chefin"); return dienst.length ? dienst.slice(0, 3) : l;
}
export function weitergeben(g, { satz, kontext, jetzt }) {
  const l = werMacht(g, kontext && kontext.drole); if (!l.length) return null; const nennt = l.map((d) => NENNT[d]), wer = nennt.length > 1 ? `${nennt.slice(0, -1).join(", ")} oder ${nennt.at(-1)}` : nennt[0]; const bis = anzeigeTag(berlinTagPlus(berlinTag(jetzt), 2)), auftrag = String(satz).replace(/[\s.!]+$/u, "").replace(/:\s/gu, ", ");
  return antwortBauen("Das gehört nicht zu deinem Bereich", { mehr: [`Das macht ${wer}. Soll ich es weitergeben?`], chips: l.map((d) => ({ text: `An ${NENNT[d].replace(/^der /u, "den ")}`, frage: `Weise ${AN[d]} eine Aufgabe zu: ${auftrag}, bis ${bis}` })) });
}
/** Un ordre du plan dit par un profil qui n'écrit pas le plan : le même « Das macht … ». */
export const PLAN_GESTE = Object.freeze({ ansichten: ["plan"], recht: ["plan"] });
