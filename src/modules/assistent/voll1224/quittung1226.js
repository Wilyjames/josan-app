// MA-3, 26.12.2026 (Z3, VIER-APPS-BANC-1226.md §2) — « Plan gesehen, passt. », « Danke, alles klar », « Hab ich gelesen » : eine Zusage, kein Auftrag und keine Frage.
//  Daraus wurde « Fahrten dem Plan anpassen » oder « Diese Frage kenne ich nicht ». Wily sagt, dass er nichts geändert hat. Nur, wenn der GANZE Satz aus solchen Worten besteht ;
//  wartet eine Karte oder eine Rückfrage, gehört das Wort zu ihr (AssistentFrage.jsx fragt dann hier nicht). PUR.
import { antwortForm } from "./xKlassen1226.js";
const PLAN = "(?:de[nr]\\s+)?(?:neuen?\\s+|aktuellen?\\s+)?(?:wochen|dienst|einsatz|schicht)?plan", GESEHEN = "(?:gesehen|gelesen|angeschaut|angesehen|bekommen|erhalten|angekommen)", HAB = "(?:ich\\s+)?(?:hab|habe|haben|hob|han)\\s*(?:'?s|es|ich)?\\s*(?:mir\\s+)?(?:schon\\s+)?";
const GUT = "(?:alles\\s+)?(?:passt|okay|ok|gut|prima|super|perfekt|top|in\\s+ordnung|klar)(?:\\s+(?:so|mir|mir\\s+so|für\\s+mich|alles|schon))*";
const WORTE = [`${PLAN}\\s+${GESEHEN}`, `${PLAN}\\s+(?:ist\\s+)?(?:so\\s+)?${GUT}`, `${PLAN}\\s+sieht\\s+gut\\s+aus`, `${HAB}(?:${PLAN}|die\\s+nachricht|das|es|alles|ihn)?\\s*${GESEHEN}`, `(?:nachricht|info|mail)\\s+${GESEHEN}`, GESEHEN, "sieht\\s+gut\\s+aus", `(?:das\\s+|es\\s+)?(?:ist\\s+)?${GUT}`,
  "(?:vielen\\s+|herzlichen\\s+|besten\\s+)?dank(?:e)?(?:\\s+(?:dir|euch|schön|sehr|wily|nochmal|für\\s+(?:die\\s+info|den\\s+plan|alles)))*", "verstanden", "zur\\s+kenntnis\\s+genommen", "bis\\s+(?:dann|später|bald|heute|morgen|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)", "schönen?\\s+(?:tag|abend|feierabend)(?:\\s+noch)?"];
const GANZ = new RegExp(`^(?:(?:und|aber|ja|also|von\\s+mir\\s+aus)\\s+)?(?:(?:${WORTE.join("|")})(?:\\s+(?:und\\s+)?|$))+$`, "iu"), MIT_PLAN = new RegExp(`(?:^|\\s)${PLAN}(?=\\s|$)`, "iu");
/** Nur « ok », « gut », « passt » allein sagt zu wenig, wenn davor nichts stand ; mit einem zweiten Wort ist es eine Zusage. */
export function quittung(roh) {
  const s = String(roh == null ? "" : roh).trim(); if (!s || s.length > 120 || /[?:„“"»«]/u.test(s)) return null; const k = s.replace(/[.,;!–…-]+/gu, " ").replace(/\s+/gu, " ").trim(); if (!GANZ.test(k)) return null;
  const nurDank = /^(?:(?:vielen|herzlichen|besten)\s+)?dank/iu.test(k) && !MIT_PLAN.test(k) && !/klar|gut|passt/iu.test(k);
  return { ...(nurDank ? antwortForm({ kopf: "Gern." }) : antwortForm({ kopf: MIT_PLAN.test(k) ? "Alles klar, der Plan passt." : "Alles klar.", mehr: ["Ich habe nichts geändert."] })), quittung: true };   // kein Knopf « als Entwurf öffnen » darunter
}
/** Davor steht etwas, das auf ein Wort wartet : eine offene Karte, eine Rückfrage, ein angebotener Schritt. Dann heißt « ok » dort « ja », nicht hier. */
export const wartetAufWort = (x) => !!x && (!!x.denkt || (!!x.befehl && x.stand === "offen") || (!!x.f && (x.f.art === "praezisierung" || !!x.f.loesen || (x.f.saetze || []).some((s) => /\?\s*$/u.test(String((s && s.text) || ""))))));
