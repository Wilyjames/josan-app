// Z1 · F5b (13.12.2026) — scènes du groupe « aufgaben » (module 10), données INVENTÉES, aucune personne réelle.
// Chaque entrée : { el } ou { rechne, daten, ueber } — voir f5b-szenen.js. Clés propres (« msgs-aufgabe », « berichte-tag ») :
// les vues msgs et berichte ont déjà leurs scènes dans le groupe « gedaechtnis ».
import { createElement as h } from "react";
import { meineAufgabenBefund, anfrageAufgabenBefund, tagesberichtBefund } from "../../verhalten/aufgabenZwilling.js";
import { AnfrageAufgabenAnsicht } from "../../verhalten/AufgabenZwilling.jsx";
import { QM_FAELLE, QM_TODOS } from "./f5b-szenen-qm.js";
import { MSGS, WOCHE_KOMMEND, WOCHE_LAUFEND, LN_STATE } from "./f5b-szenen-gedaechtnis.js";

const leer = () => {};
export const AUFG_JETZT = Date.parse("2026-12-13T16:30:00Z");
export const AUFG_MA = [{ id: "m1", name: "Anna Beispiel" }, { id: "m2", name: "Bero Probe" }, { id: "m3", name: "Carl Muster" }, { id: "m4", name: "Dora Test" }];
/** Mes tâches (einsatzleiter) : t1 née d'un fait dont la source a répondu (verschwunden), t6 d'un fait muet ici. */
export const AUFG_TODOS = [...QM_TODOS, { id: "t6", titel: "Einweisung nachholen", status: "offen", besitzerRolle: "einsatzleiter", deadline: "2026-12-17", refTabelle: "entscheidungen", refId: "bestaetigung_offen:x7" }];
export const AUFG_ABGLEICH = { "ln_fehlt:b9": "erledigt", "bestaetigung_offen:x7": "unklar" };
export const AUFG_ANGELEGT = [{ id: "a1", titel: "Anfrage von Bero Probe zur Schicht", status: "offen", besitzerRolle: "einsatzleiter", clientRequestId: "msgs-anfrage:m2:2026-12-11T10:00:00Z" }];
/** Row 108 : Ist-Zeiten et Check-in du jeudi 10.12 (Baustelle West : bloc 1, jour 3 — deux postes, m3 et m4). */
/** La semaine courante, les postes portant leur maId effectif (abMaId : la personne abgerechnet) — la référence du check-in. */
export const AUFG_WOCHE = { ...WOCHE_LAUFEND, blocks: WOCHE_LAUFEND.blocks.map((b) => ({ ...b, pers: b.pers.map((p) => ({ perDay: p.perDay.map((x) => (x && x.maId ? { ...x, abMaId: x.maId } : x)) })) })) };
export const AUFG_IST = { anwesen: {}, durchfuehrung: {}, ist: { "07.12-13.12.26_1_3_0": { von: "07:00", bis: "15:30", pause: 30 } } };
export const AUFG_CHECKIN = [{ ref: "07.12-13.12.26:1:3:m3", vorOrtAm: "2026-12-10T05:58:00Z" }, { ref: "07.12-13.12.26:0:1:m1", vorOrtAm: "2026-12-08T05:50:00Z" }];
const anfragen = (x = {}) => anfrageAufgabenBefund({ msgs: MSGS, mitarbeiter: AUFG_MA, weeks: [WOCHE_KOMMEND], heute: "2026-12-13", jetzt: AUFG_JETZT, todos: AUFG_ANGELEGT, drole: "einsatzleiter", darf: true, rolleOk: true, ...x });

export const SZENEN_AUFGABEN = {
  todos: [
    { rechne: meineAufgabenBefund, daten: { todos: AUFG_TODOS, faelle: QM_FAELLE, abgleich: AUFG_ABGLEICH, jetzt: "2026-12-13T16:30:00Z" }, ueber: "Zwilling · Meine Aufgaben nach Wirkung" },
    { rechne: meineAufgabenBefund, daten: { todos: [], faelle: [] }, ueber: "Zwilling · Meine Aufgaben nach Wirkung" },
  ],
  "msgs-aufgabe": [
    { el: h(AnfrageAufgabenAnsicht, { befund: anfragen(), anlegen: async () => {} }) },
    { el: h(AnfrageAufgabenAnsicht, { befund: anfragen({ msgs: [] }) }) },
  ],
  "berichte-tag": [
    { rechne: tagesberichtBefund, daten: { week: AUFG_WOCHE, lnState: LN_STATE, datum: "2026-12-10", periode: "tag", text: "", ist: AUFG_IST, checkin: AUFG_CHECKIN, uebernehmen: leer }, ueber: "Zwilling · Tagesbericht aus dem Tag" },
    { rechne: tagesberichtBefund, daten: { week: WOCHE_KOMMEND, lnState: undefined, datum: "2026-12-10", periode: "tag", text: "" }, ueber: "Zwilling · Tagesbericht aus dem Tag" },
  ],
};
