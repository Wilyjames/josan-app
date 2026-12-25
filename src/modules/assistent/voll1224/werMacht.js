// JOSAN HANDELN 14 (24.12.2026, COORD d'après le Chef) — « Das gehört nicht zu deinem Bereich » ne suffit pas : Josan dit QUI le fait, et propose de lui donner la tâche.
import { DROLE_LABEL, ansichtenVon } from "../../../lib/roles.js"; import { darf, ohneEndpunkt } from "../handelnBueroHilfe.js"; import { antwortBauen } from "./rechnen.js"; import { anzeigeTag, berlinTag, berlinTagPlus } from "../../../lib/dates.js";

/** Le nom du service au datif, tel que la porte « Weise … eine Aufgabe zu » le lit. */
const AN = Object.freeze({ lohn: "der Lohnbuchhaltung", verwaltung: "der Verwaltung", einsatzleiter: "der Einsatzleitung", fuhrpark: "dem Fuhrpark", kraftstoff: "der Kraftstoffabteilung", material: "der Materialwirtschaft", lnb: "dem LN-Management", projektmanager: "dem Projektmanagement", unterkunft: "der Unterkunftsabteilung", fahrgemeinschaft: "der Fahrgemeinschaft", qm: "dem Qualitätsmanagement", statistiker: "der Statistik", teamleiter: "der Teamleitung", chefin: "der Geschäftsführung", master: "dem Administrator" });
const NENNT = Object.fromEntries(Object.entries(AN).map(([d, t]) => [d, t.replace(/^der /u, "die ").replace(/^dem (?=Fuhr|Admin)/u, "der ").replace(/^dem /u, "das ")]));
/** Les profils dont l'écran et le droit portent ce geste : le service d'abord, la direction seulement si personne d'autre. */
export function werMacht(g, selbst = null) {
  const l = Object.keys(DROLE_LABEL).filter((d) => AN[d] && d !== "master" && d !== selbst && (() => { try { return (!g.ansichten || g.ansichten.some((a) => (ansichtenVon(d) || []).includes(a))) && (!g.recht || darf(g.recht, { drole: d })) && (!g.wer || g.wer(d)); } catch { return false; } })());
  if (g.wer) return l.length || !g.wer("master") || selbst === "master" ? l.slice(0, 3) : ["master"];   // `wer` : le geste nomme lui-même qui décide (un Vorschuss : Lohnbuchhaltung ou Geschäftsführung), la direction comprise
  const dienst = l.filter((d) => d !== "chefin"); return dienst.length ? dienst.slice(0, 3) : l;
}
/** QM : propose, n'attribue pas (koordination/logic.js NUR_VORSCHLAG_ROLLEN, tenu égal par l'essai). Sa voie : la question au service. */
export const NUR_FRAGEN = Object.freeze(["qm"]);
const fragSatz = (d, auftrag) => `Frag ${NENNT[d].replace(/^der /u, "den ")}: Könnt ihr das bitte übernehmen? ${auftrag}`;
/** « Dein Profil weist keine Aufgaben zu » : la question toute prête, au lieu d'une impasse. */
export function fragenStatt(an, auftrag, bis = null) {
  if (!NENNT[an] || !auftrag) return null; const wen = NENNT[an].replace(/^der /u, "den ");
  return antwortBauen("Dein Profil weist keine Aufgaben zu", { mehr: [`Soll ich ${wen} fragen?`], chips: [{ text: `Ja, ${wen} fragen`, frage: fragSatz(an, ohneEndpunkt(auftrag).replace(/:\s/gu, ", ") + (bis ? `, bis ${anzeigeTag(bis)}` : "")) }] });
}
export function weitergeben(g, { satz, kontext, jetzt }) {
  const l = werMacht(g, kontext && kontext.drole); if (!l.length) return null; const nennt = l.map((d) => NENNT[d]), wer = nennt.length > 1 ? `${nennt.slice(0, -1).join(", ")} oder ${nennt.at(-1)}` : nennt[0]; const bis = anzeigeTag(berlinTagPlus(berlinTag(jetzt), 2)), auftrag = ohneEndpunkt(satz).replace(/:\s/gu, ", ");
  return antwortBauen("Das gehört nicht zu deinem Bereich", { mehr: [`Das macht ${wer}. Soll ich es weitergeben?`], chips: l.map((d) => ({ text: `An ${NENNT[d].replace(/^der /u, "den ")}`, frage: NUR_FRAGEN.includes(kontext && kontext.drole) ? fragSatz(d, auftrag) : `Weise ${AN[d]} eine Aufgabe zu: ${auftrag}, bis ${bis}` })) });
}
/** MA-3 25.12 : die Karte sagt selbst, wer es macht (« Das macht: Verwaltung oder Lohnbuchhaltung. », « Nur die Lohnbuchhaltung, … geben eine Ist-Zeit frei. »). Dann ein Knopf je Abteilung, höchstens drei, statt einer Sackgasse. */
export function weiterKnoepfe(halt, { satz, kontext, jetzt }) {
  const t = String(halt || ""), m = /\bDas mach(?:t|en):?\s+([^.]{4,90})\./u.exec(t) || /^Nur\s+([^.]{4,140}?)\s+(?:geben|ändern|machen|tragen|stellen|schreiben|legen|entscheiden)\b/u.exec(t), ich = kontext && kontext.drole; if (!m || !ich || !satz) return [];
  const l = Object.keys(AN).filter((d) => d !== ich && d !== "master" && m[1].includes(NENNT[d].replace(/^(?:die|der|das) /u, ""))).sort((a, b) => m[1].indexOf(NENNT[a].slice(4)) - m[1].indexOf(NENNT[b].slice(4))).slice(0, 3); const auftrag = ohneEndpunkt(satz).replace(/:\s/gu, ", "), bis = anzeigeTag(berlinTagPlus(berlinTag(jetzt), 2));
  return l.map((d) => ({ text: `An ${NENNT[d].replace(/^der /u, "den ")}`, frage: NUR_FRAGEN.includes(ich) ? fragSatz(d, auftrag) : `Weise ${AN[d]} eine Aufgabe zu: ${auftrag}, bis ${bis}` }));
}
/** Das Profil liest im Verlauf nur die eigenen Einträge : « ist noch keiner erfasst » wäre falsch. Es sagt das und reicht den Auftrag an, wer alles sieht (S5 25.12). */
export function siehtNurEigenes(an, { satz, jetzt }) {
  const auftrag = ohneEndpunkt(satz).replace(/:\s/gu, ", ");
  return antwortBauen("Dein Profil sieht hier nur die eigenen Einträge", { mehr: [`Alle Vorfälle sieht ${NENNT[an]}. Soll ich es weitergeben?`], chips: [{ text: `An ${NENNT[an].replace(/^der /u, "den ")}`, frage: `Weise ${AN[an]} eine Aufgabe zu: ${auftrag}, bis ${anzeigeTag(berlinTagPlus(berlinTag(jetzt), 2))}` }] });
}
/** Un ordre du plan dit par un profil qui n'écrit pas le plan : le même « Das macht … ». */
export const PLAN_GESTE = Object.freeze({ ansichten: ["plan"], recht: ["plan"] });
