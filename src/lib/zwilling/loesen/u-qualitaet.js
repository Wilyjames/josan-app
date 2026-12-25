// ============================================================
//  DER ZWILLING LÖST · QUALITÄT (Z3, 24.12.2026 ; Chef 23:08) — `abweichung`, `unfall`, und die Schulungen in `nachweis`. PUR : die Knöpfe ; die Türen stehen in u-qualitaet-tueren.js.
//  Eine Lösung : { id, ursache, knopf(n, dinge), wirkung(n, dinge), haupt, einzeln, porte, args(dinge), recht, sonst, passt } ; `recht` : das Schreibrecht ; Vertrag : vertrag.js.
// ============================================================
import { berlinTag, berlinTagPlus } from "../../dates.js";

const txt = (v) => String(v == null ? "" : v).trim(), kennung = (d) => txt(d && typeof d === "object" ? d.id : d), ids = (l) => (Array.isArray(l) ? l : []).map(kennung).filter(Boolean);
const n1 = (n, eins, viele) => (n === 1 ? eins : viele);
export const QUALITAET_TUER = Object.freeze({ TUN: "qualitaetTun", ZURUECK: "qualitaetZurueck", FRIST: "qualitaetFristKann" });
/** Wem eine Maßnahme gehört : ein Dienst, kein Name. */
export const WER_MACHT = Object.freeze(["Einsatzleitung", "Teamleitung", "Sicherungsaufsicht vor Ort", "Materialwirtschaft", "Fuhrpark", "Verwaltung", "Qualitätsmanagement"]);
const M = (id, o) => Object.freeze({ id, einzeln: true, haupt: false, porte: QUALITAET_TUER.TUN, args: (dinge, o) => ({ loesung: id, dinge: ids(dinge), eingabe: (o && o.eingabe) || "" }), ...o });
const NK = { ursache: "abweichung", passt: (d) => /^abweichung:|NK-\d{8}-\d+/u.test(kennung(d)) }, UNF = { ursache: "unfall", recht: ["verwaltung"], passt: (d) => /^unfall:/u.test(kennung(d)) };

export const LOESUNGEN = Object.freeze([
  M("nk-massnahme", { kurz: "Maßnahme festlegen", ...NK, haupt: true, recht: ["nichtkonformitaet_massnahme"], knopf: (n) => n1(n, "Maßnahme festlegen", `${n} Maßnahmen festlegen`),
    wirkung: (n) => `${n1(n, "Die Abweichung bekommt", "Jede Abweichung bekommt")} eine Maßnahme: in Ordnung bringen, Einsatzleitung, in 3, 7 oder 14 Tagen je nach Schwere.` }),
  M("nk-massnahme-eigene", { ...NK, nurEinzeln: true, einzeln: false, recht: ["nichtkonformitaet_massnahme"], knopf: () => "Andere Maßnahme", wirkung: () => "Du schreibst selbst, was getan wird, von wem und bis wann.",
    eingabe: [{ id: "text", art: "text", wort: "Was wird getan", vor: (dinge) => { const t = txt(dinge && dinge[0] && dinge[0].name).replace(/[.!]+$/u, ""); return t ? `${t}: in Ordnung bringen` : ""; } }, { id: "wer", art: "wahl", wort: "Wer macht es", vor: "Einsatzleitung", wahl: () => WER_MACHT.map((x) => [x, x]) }, { id: "frist", art: "tag", wort: "Bis wann", vor: () => berlinTagPlus(berlinTag(new Date()), 7) }] }),
  M("nk-stellungnahme", { kurz: "Nachfragen", ...NK, recht: ["nichtkonformitaet"], knopf: (n) => n1(n, "Stellungnahme anfordern", `${n} Stellungnahmen anfordern`), wirkung: () => "Die Aufsicht, die an diesem Tag auf der Baustelle war, bekommt die Frage in ihre App." }),
  M("nk-schliessen", { ...NK, kann: "qualitaetSchliessenKann", recht: ["nichtkonformitaet_abschluss"], knopf: (n) => n1(n, "Abschließen", `${n} abschließen`), wirkung: () => "Schließt, was fertig geprüft ist. Bei den anderen steht, was noch fehlt." }),
  M("nk-frist", { kurz: "7 Tage mehr", kann: QUALITAET_TUER.FRIST, ...NK, kann: "qualitaetFristKann", recht: ["nichtkonformitaet_massnahme"], knopf: (n) => n1(n, "Frist um 7 Tage verlängern", `${n} Fristen um 7 Tage verlängern`), wirkung: () => "Die offene Maßnahme bekommt eine Woche mehr. Die alte Frist bleibt im Vorgang stehen." }),
  M("unfall-angaben", { kurz: "Angaben anfordern", ...UNF, haupt: true, knopf: (n) => n1(n, "Fehlende Angaben anfordern", `Bei ${n} Meldungen fehlende Angaben anfordern`), wirkung: () => "Wer den Unfall gemeldet hat, bekommt eine Nachricht mit dem, was fehlt." }),
  M("unfall-fertig", { kurz: "Abschließen", ...UNF, knopf: (n) => n1(n, "Als bearbeitet abschließen", `${n} als bearbeitet abschließen`), wirkung: () => "Die Meldung gilt im Verbandbuch als bearbeitet. Eine offene BG-Anzeige wird nie übersprungen." }),
  M("schulung-termin", { kurz: "Termin eintragen", ursache: "nachweis", haupt: true, recht: ["verwaltung"], passt: (d) => /^schulung:/u.test(kennung(d)), knopf: (n) => n1(n, "Schulungstermin eintragen", `${n} Schulungstermine eintragen`), wirkung: () => "Jede Person bekommt einen Termin an einem Tag, an dem sie nicht im Plan steht." }),
]);
