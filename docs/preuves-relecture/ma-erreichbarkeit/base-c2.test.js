import { it } from "vitest"; import fs from "node:fs";
const LOG = (...a) => fs.appendFileSync("/tmp/claude-0/-home-user-josan-app/1c5f12a4-4451-59cf-a6c7-6137ae9a0ca6/scratchpad/sonde.log", a.join(" ") + "\n");
const PS = await import("../../modules/einsatzsteuerung/planSenden.js");
it("BASE C2", async () => {
  const tp = () => ({ uhrzeit: "07:00-15:00", kunde: "K", status: "" }); const z = (gm, maId) => ({ funktion: "SAKRA", gemeldet: gm, maId });
  const MON = "2026-11-08T23:00:00.000Z"; const TAG = "09.11-15.11.26";
  const W = { tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "", "", "", "", "", ""], days: [tp(), {}, {}, {}, {}, {}, {}], pers: [{ perDay: [z("Anna Muster", "ma-anna"), {}, {}, {}, {}, {}, {}] }, { perDay: [z("Bernd B", "ma-b"), {}, {}, {}, {}, {}, {}] }] }] };
  const STAMM = { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }, { id: "ma-b", name: "Bernd B" }] };
  const antraege = [{ id: "u1", typ: "urlaub", name: "Anna Muster", mitarbeiterId: "ma-anna", von: "2026-11-09", bis: "2026-11-09", status: "genehmigt" }];
  const lage = PS.planSendenLage({ week: W, waState: {}, stammdaten: STAMM });
  let an = []; await PS.planAnAlleSenden({ week: W, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [W], eins: lage.einsaetze, waState: {}, nurNeue: true,
    setMsgs: (f) => { an = f([]).map((m) => m.name); return true; }, setWaState: () => true, toast() {}, bestaetigen: async () => true, meldeAlle: async () => {},
    antraege, freigaben: { u1: { status: "abgelehnt" } }, statusMap: new Map() });
  LOG("BASE c052956b8 : compteur", JSON.stringify(lage.zuSenden), "envoyés", JSON.stringify(an));
});
