import { describe, it, expect } from "vitest";
import fs from "node:fs";
globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
const LOG = (...a) => fs.appendFileSync("/tmp/claude-0/-home-user-josan-app/1c5f12a4-4451-59cf-a6c7-6137ae9a0ca6/scratchpad/sonde.log", a.join(" ") + "\n");
const PS = await import("../../modules/einsatzsteuerung/planSenden.js");
const { wKey } = await import("../../modules/bestaetigung/logic.js");
const TAG = "09.11-15.11.26";
const tp = () => ({ uhrzeit: "07:00-15:00", kunde: "K", status: "" });
const z = (gm, maId) => ({ funktion: "SAKRA", gemeldet: gm, maId });
const MON = "2026-11-08T23:00:00.000Z";
describe("SONDES client", () => {
  it("C1 deux graphies, même maId ma-7 : combien de Mitteilungen pour ma-7 ?", async () => {
    const W = { tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "B", "", "", "", "", ""], days: [tp(), tp(), {}, {}, {}, {}, {}],
      pers: [{ perDay: [z("Jon Doe", "ma-7"), z("John Doe", "ma-7"), {}, {}, {}, {}, {}] }] }] };
    const STAMM = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }] };
    const lage = PS.planSendenLage({ week: W, waState: {}, stammdaten: STAMM });
    let msgs = [];
    await PS.planAnAlleSenden({ week: W, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [W], eins: lage.einsaetze, waState: {}, nurNeue: true,
      setMsgs: (f) => { msgs = f([]); return true; }, setWaState: () => true, toast() {}, bestaetigen: async () => true, meldeAlle: async () => {},
      antraege: [], freigaben: null, statusMap: new Map() });
    LOG("C1 compteur", lage.zuSenden.length, JSON.stringify(lage.zuSenden), "| messages", msgs.length, JSON.stringify(msgs.map((m) => [m.maId, m.name, (m.text.match(/Deine Woche im Überblick:[^\n]*/) || [""])[0]])));
  });
  it("C2 Urlaub genehmigt mais Freigabe ABGELEHNT (Anna doit travailler) : reçoit-elle son plan ?", async () => {
    const W = { tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "", "", "", "", "", ""], days: [tp(), {}, {}, {}, {}, {}, {}],
      pers: [{ perDay: [z("Anna Muster", "ma-anna"), {}, {}, {}, {}, {}, {}] }, { perDay: [z("Bernd B", "ma-b"), {}, {}, {}, {}, {}, {}] }] }] };
    const STAMM = { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }, { id: "ma-b", name: "Bernd B" }] };
    const antraege = [{ id: "u1", typ: "urlaub", name: "Anna Muster", mitarbeiterId: "ma-anna", von: "2026-11-09", bis: "2026-11-09", status: "genehmigt" }];
    const freigaben = { u1: { status: "abgelehnt" } };
    // ce que PlanEdit calcule (freigaben:null) et passe à la ligne :
    const ausser = PS.planAusschluss({ statusMap: new Map(), antraege, freigaben: null, monday: MON });
    const lage = PS.planSendenLage({ week: W, waState: {}, stammdaten: STAMM, ausser });
    const senden = async (eins) => { let an = []; await PS.planAnAlleSenden({ week: W, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [W], eins, waState: {}, nurNeue: true,
      setMsgs: (f) => { an = f([]).map((m) => m.name); return true; }, setWaState: () => true, toast() {}, bestaetigen: async () => true, meldeAlle: async () => {},
      antraege, freigaben, statusMap: new Map() }); return an; };
    LOG("C2 APRES (eins = lage.einsaetze filtrée, freigaben:null) compteur", JSON.stringify(lage.zuSenden), "envoyés", JSON.stringify(await senden(lage.einsaetze)));
    LOG("C2 AVANT (eins non filtrée, la porte lit les vraies freigaben) envoyés", JSON.stringify(await senden(PS.planSendenLage({ week: W, waState: {}, stammdaten: STAMM }).einsaetze)));
    const ausserVrai = PS.planAusschluss({ statusMap: new Map(), antraege, freigaben, monday: MON });
    LOG("C2 avec les vraies freigaben, planAusschluss(Anna) =", ausserVrai(lage.einsaetze[0] || PS.planSendenEinsaetze(W)[0]), "| freigaben:null =", ausser(PS.planSendenEinsaetze(W)[0]));
    const ng = PS.nichtGesendeteSchichten({ week: W, waState: { [wKey(TAG, "Bernd B")]: "2026-11-05T10:00:00Z" }, stammdaten: STAMM, ausser });
    let ws={}; await PS.planAnAlleSenden({ week: W, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [W], eins: lage.einsaetze, waState: {}, nurNeue: true, setMsgs: () => true, setWaState: (f) => { ws = f(ws); return true; }, toast() {}, bestaetigen: async () => true, meldeAlle: async () => {}, antraege, freigaben, statusMap: new Map() });
    LOG("C2 semaine ouverte pour Anna (schichtFreigegeben) :", PS.schichtFreigegeben({ tag: TAG, monday: MON, name: "Anna Muster", waState: ws, heute: "2026-11-06" }), "| Bernd :", PS.schichtFreigegeben({ tag: TAG, monday: MON, name: "Bernd B", waState: ws, heute: "2026-11-06" }));
    LOG("C2 marque nicht gesendet pour Anna (doit être neu) :", JSON.stringify([...ng]));
  });
});
