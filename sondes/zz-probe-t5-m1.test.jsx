process.env.TZ = "Europe/Berlin";
import { describe, it } from "vitest";
globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
globalThis.document = globalThis.document || { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
const PS = await import("../../modules/einsatzsteuerung/planSenden.js");
const { urlaubFreigabenLesen, freigabenSicht } = await import("../../modules/verwaltung/urlaubFreigabenLesen.js");
const { leseFehlerMelden } = await import("../../lib/leseFehler.js");
const { istSitzungTot } = await import("../../lib/sitzung-tot.js");
const tp = () => ({ uhrzeit: "07:00-15:00", kunde: "K", status: "" });
const z = (gm, maId) => ({ funktion: "SAKRA", gemeldet: gm, maId });
const TAG = "09.11-15.11.26", MON = "2026-11-08T23:00:00.000Z";
const W = { tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "", "", "", "", "", ""], days: [tp(), {}, {}, {}, {}, {}, {}],
  pers: [{ perDay: [z("Anna Muster", "ma-anna"), {}, {}, {}, {}, {}, {}] }, { perDay: [z("Bernd B", "ma-b"), {}, {}, {}, {}, {}, {}] }] }] };
const SD = { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }, { id: "ma-b", name: "Bernd B" }] };
const antraege = [{ id: "u1", typ: "urlaub", name: "Anna Muster", mitarbeiterId: "ma-anna", von: "2026-11-09", bis: "2026-11-09", status: "genehmigt" }];
describe("M1 sur le chemin de l'ENVOI", () => {
  it("panne de lecture : la ligne compte Anna, le clic l'écarte", async () => {
    leseFehlerMelden("state:verwaltung", new Error("offline"));
    const sicht = freigabenSicht({ data: await urlaubFreigabenLesen({ lesen: async () => null }) });
    const ausser = PS.planAusschluss({ statusMap: new Map(), antraege, freigaben: sicht.urlaubFreigaben, monday: MON });
    const lage = PS.planSendenLage({ week: W, waState: {}, stammdaten: SD, ausser });
    // le bouton (PlanSendenKnopf) : planAnAlleSenden({... eins: lage.einsaetze, nurNeue: true }) — sans antraege/freigaben ; ici antraege injectés, freigaben NON (la porte relit state:verwaltung)
    let msgs = []; let frage = null;
    await PS.planAnAlleSenden({ week: W, wi: 0, hinweise: {}, stammdaten: SD, wochen: [W], eins: lage.einsaetze, nurNeue: true, waState: {},
      setMsgs: (f) => { msgs = f([]); return true; }, setWaState: () => true, toast: () => {}, bestaetigen: async (x) => { frage = x.details; return true; },
      meldeAlle: async () => {}, antraege, statusMap: new Map() });
    console.log("PROBE5-M1", JSON.stringify({ stand: sicht.urlaubFreigabenStand, ligne: lage.zuSenden, boite: frage, envoyes: msgs.map((m) => m.name) }));
  });
  it("401 : la session morte ne passe pas par leseFehlerMelden", () => {
    console.log("PROBE5-401", JSON.stringify({ istSitzungTot401: istSitzungTot({ status: 401 }), jwt: istSitzungTot(new Error("JWT expired")) }));
  });
});
