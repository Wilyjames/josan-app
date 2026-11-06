// Témoin sur 1b37d2c48 (T8) : la liste « ohne: » dans state:wa suit le renommage. À placer dans src/__tests__/ma-erreichbarkeit/ d'un worktree 1b37d2c48.
process.env.TZ = "Europe/Berlin";
import { it } from "vitest";
globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
globalThis.document = globalThis.document || { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
const PS = await import("../../modules/einsatzsteuerung/planSenden.js");
const UM = await import("../../lib/bugs947/umbenennen.js");
const TAG = "09.11-15.11.26"; const MON = "2026-11-08T23:00:00.000Z";
const tp = () => ({ uhrzeit: "07:00-15:00", kunde: "K", status: "" });
const z = (gm, maId) => ({ funktion: "SAKRA", gemeldet: gm, ...(maId ? { maId } : {}) });
const leer = () => [{}, {}, {}, {}, {}, {}, {}];
const welt = (zeilen) => ({ tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B","B","B","B","B","B","B"], days: [tp(), tp(), tp(), tp(), tp(), tp(), tp()], pers: zeilen.map((p) => ({ perDay: p })) }] });
const SD1 = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }, { id: "ma-1", name: "Ali" }] };
const SD2 = { mitarbeiter: [...SD1.mitarbeiter, { id: "ma-9", name: "Jon Doe" }] };
const SD3 = { mitarbeiter: [...SD1.mitarbeiter, { id: "ma-9", name: "Jonathan Doe" }] };
const john = () => { const p = leer(); p[0] = z("Jon Doe", "ma-7"); p[1] = z("John Doe", "ma-7"); return p; };
const orph = () => { const q = leer(); q[2] = z("Jon Doe"); return q; };
it("R1 sur T8", async () => {
  const W1 = welt([john(), orph()]);
  const lage = PS.planSendenLage({ week: W1, waState: {}, stammdaten: SD1 });
  let wa = {};
  await PS.planAnAlleSenden({ week: W1, wi: 0, hinweise: {}, stammdaten: SD1, wochen: [W1], eins: lage.einsaetze, nurNeue: true, waState: {}, setMsgs: () => true,
    setWaState: (f) => { wa = f({}); return true; }, toast: () => {}, bestaetigen: async () => true, meldeAlle: async () => {}, antraege: [], freigaben: {}, statusMap: new Map() });
  const p = UM.umbenennenPlan({ mitarbeiter: SD2.mitarbeiter, weeks: [W1], conf: {}, wa, durchfuehrung: {}, antraege: [], id: "ma-9", alt: "Jon Doe", neu: "Jonathan Doe" });
  const W2 = JSON.parse(JSON.stringify(W1)); UM.wocheUmbenennen(W2, "Jon Doe", "Jonathan Doe", "ma-9");
  console.log("PROBE9 R1-T8 " + JSON.stringify({ wa1: wa, waApres: Object.keys(p.wa), zuSenden: PS.planSendenLage({ week: W2, waState: p.wa, stammdaten: SD3 }).zuSenden }));
});
