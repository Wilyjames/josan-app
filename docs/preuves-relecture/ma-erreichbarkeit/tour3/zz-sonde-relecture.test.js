// SONDE DE RELECTURE (non commitée)
import { describe, it, expect } from "vitest";
globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
const PS = await import("../../modules/einsatzsteuerung/planSenden.js");
const { wKey } = await import("../../modules/bestaetigung/logic.js");
const { MEM, setDemo } = await import("../../lib/storage.js");

const TAG = "09.11-15.11.26";
const MON = "2026-11-08T23:00:00.000Z";
const tp = (am) => ({ uhrzeit: "07:00-15:00", kunde: "K", status: "", ...(am ? { stand: { am } } : {}) });
const z = (gm, maId) => ({ funktion: "SAKRA", gemeldet: gm, maId });

async function senden({ W, STAMM, eins, antraege, freigaben, waState = {} }) {
  let msgs = [], ws = { ...waState };
  await PS.planAnAlleSenden({ week: W, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [W], eins, waState, nurNeue: true,
    setMsgs: (f) => { msgs = f([]); return true; }, setWaState: (f) => { ws = f(ws); return true; }, toast() {},
    bestaetigen: async () => true, meldeAlle: async () => {}, antraege, freigaben, statusMap: new Map() });
  return { msgs, ws };
}

describe("(a) freigaben pas encore lues au clic", () => {
  const W = { tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "", "", "", "", "", ""], days: [tp(), {}, {}, {}, {}, {}, {}],
    pers: [{ perDay: [z("Anna Muster", "ma-anna"), {}, {}, {}, {}, {}, {}] }, { perDay: [z("Bernd B", "ma-b"), {}, {}, {}, {}, {}, {}] }] }] };
  const STAMM = { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }, { id: "ma-b", name: "Bernd B" }] };
  const antraege = [{ id: "u1", typ: "urlaub", name: "Anna Muster", mitarbeiterId: "ma-anna", von: "2026-11-09", bis: "2026-11-09", status: "genehmigt" }];
  it("compteur gonflé, mais l'envoi (porte relit les magasins) écarte Anna libérée", async () => {
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
    for (const p of ["", "demo:", "__demo__:"]) { MEM[p + "state:antraege"] = antraege; MEM[p + "state:verwaltung"] = { urlaubFreigaben: { u1: { status: "freigegeben" } } }; }
    const ausser = PS.planAusschluss({ statusMap: new Map(), antraege, freigaben: undefined, monday: MON });
    const lage = PS.planSendenLage({ week: W, waState: {}, stammdaten: STAMM, ausser });
    console.log("SONDE a compteur", lage.zuSenden);
    const { msgs } = await senden({ W, STAMM, eins: lage.einsaetze, antraege: undefined, freigaben: undefined });
    console.log("SONDE a envoyés", msgs.map((m) => m.name));
    expect(msgs.map((m) => m.name)).toEqual(["Bernd B"]);
  });
});

describe("(b) un nom reçu, l'autre jamais (wa.me d'avant) : la cellule non envoyée", () => {
  const W = { tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "B", "", "", "", "", ""], days: [tp(), tp(), {}, {}, {}, {}, {}],
    pers: [{ perDay: [z("Jon Doe", "ma-7"), z("John Doe", "ma-7"), {}, {}, {}, {}, {}] }] }] };
  const STAMM = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }] };
  const nurJon = { [wKey(TAG, "Jon Doe")]: "2026-11-05T10:00:00Z" };
  it("compteur vs marque D1", () => {
    const lage = PS.planSendenLage({ week: W, waState: nurJon, stammdaten: STAMM });
    const ng = PS.nichtGesendeteSchichten({ week: W, waState: nurJon, stammdaten: STAMM });
    console.log("SONDE b zuSenden", lage.zuSenden, "marques D1", [...ng.entries()]);
    expect(ng.size).toBe(1);
    expect(lage.zuSenden).toEqual(["John Doe"]);   // attendu par la relecture : la marque D1 doit avoir son bouton
  });
  it("cellule John ajoutée APRÈS l'envoi, avec stand.am (geste du plan)", () => {
    const W2 = JSON.parse(JSON.stringify(W)); W2.blocks[0].days[1] = tp("2026-11-06T10:00:00Z");
    const lage = PS.planSendenLage({ week: W2, waState: nurJon, stammdaten: STAMM });
    console.log("SONDE b2 zuSenden", lage.zuSenden, "veraltet", lage.veraltet);
    expect(lage.zuSenden).toEqual(["John Doe"]);
  });
});

describe("(d4-js) renvoi : la cellule refusée sous l'autre nom garde son vieux state:wa", () => {
  it("wa[Jon] n'est pas réécrit", async () => {
    const { weekEinsaetze } = await import("../../lib/woche.js");
    const W = { tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "B", "", "", "", "", ""], days: [tp(), tp(), {}, {}, {}, {}, {}],
      pers: [{ perDay: [z("Jon Doe", "ma-7"), z("John Doe", "ma-7"), {}, {}, {}, {}, {}] }] }] };
    const STAMM = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }] };
    const es = weekEinsaetze(W); const jon = es.find((e) => e.name === "Jon Doe");
    let msgs = [], ws = { [wKey(TAG, "Jon Doe")]: "2026-11-03T09:00:00Z", [wKey(TAG, "John Doe")]: "2026-11-03T09:00:00Z" };
    await PS.planAnAlleSenden({ week: W, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [W], waState: ws,
      setMsgs: (f) => { msgs = f([]); return true; }, setWaState: (f) => { ws = f(ws); return true; }, toast() {},
      bestaetigen: async () => true, meldeAlle: async () => {}, antraege: [], freigaben: {}, statusMap: new Map([[jon.id, { st: "abgelehnt" }]]) });
    console.log("SONDE d4js", msgs.map((m) => m.name), ws);
    expect(ws[wKey(TAG, "Jon Doe")]).toBe("2026-11-03T09:00:00Z");
  });
});
