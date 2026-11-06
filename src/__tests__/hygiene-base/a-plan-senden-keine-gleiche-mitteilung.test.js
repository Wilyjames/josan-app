// ============================================================
//  HYGIÈNE BASE · A-a (décision du coordinateur, 06.11.2026) — « Plan senden »
//  N'AJOUTE PLUS À state:msgs UNE MITTEILUNG IDENTIQUE À LA DERNIÈRE QUE LA
//  DISPO A ENVOYÉE À CE MÊME HOMME.
//  Prod (06.11, lecture seule) : 504 Mitteilungen, 483 507 o ; 43 groupes
//  (même maId, même texte), 229 doublons, 67 367 o. Chaque « Plan senden »
//  complet (relance) recopiait le plan entier à chacun.
//   ① renvoyer le même plan : aucune Mitteilung de plus ; la cloche sonne
//     quand même (c'est une relance), waState est daté, l'envoi rend true ;
//   ② le plan a changé : la Mitteilung part ;
//   ③ changé puis revenu au premier texte : elle part (la DERNIÈRE diffère) ;
//   ④ un homme sans Mitteilung précédente : elle part ;
//   ⑤ un message manuel de la Dispo entre-temps : le plan repart ;
//   ⑥ une réponse de l'homme (from ≠ dispo) ne compte pas : le doublon reste évité.
//  Rouge sur l'ancien code : ①, ⑥.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { unpackWeek } from "../../lib/woche.js";
import { planAnAlleSenden } from "../../modules/einsatzsteuerung/planSenden.js";

const zelle = (fn, name, id) => [fn, name, "", "", id, ""];
const woche = (uhr) => unpackWeek({ tag: "02.11-08.11.26", monday: "2026-11-02T00:00:00", blocks: [{
  a: "HYG-Baustelle-1", rn: "", t: ["", "", "HYG-Baustelle-1", "", "", "", ""],
  d: [null, null, [uhr, "Kunde"], null, null, null, null],
  p: [[null, null, zelle("300", "Paul Test", "m05"), null, null, null, null]], m: [] }] });
const STAMM = { mitarbeiter: [{ id: "m05", name: "Paul Test" }, { id: "m06", name: "Rita Test" }] };

let msgs, glocken, ws;
const senden = (week) => planAnAlleSenden({ week, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [week],
  setMsgs: (f) => { msgs = f(msgs); return Promise.resolve(true); },
  setWaState: (f) => { ws = f(ws); }, toast: () => {}, bestaetigen: async () => true,
  meldeAlle: async (l) => { glocken.push(...l); return l; },
  antraege: [], freigaben: {}, statusMap: new Map() });
const planVon = (maId) => msgs.filter((m) => m.maId === maId && m.from === "dispo");

beforeEach(() => { msgs = []; glocken = []; ws = {}; });

describe("A-a · pas de Mitteilung identique deux fois de suite", () => {
  it("① le même plan renvoyé : rien de plus dans state:msgs, la cloche sonne quand même", async () => {
    expect(await senden(woche("07:00-15:30"))).toBe(true);
    expect(planVon("m05")).toHaveLength(1);
    const g1 = glocken.length; const ws1 = JSON.stringify(ws);
    expect(await senden(woche("07:00-15:30"))).toBe(true);
    expect(planVon("m05"), "aucun doublon").toHaveLength(1);
    expect(glocken.length, "la relance sonne").toBeGreaterThan(g1);
    expect(Object.keys(ws)).toEqual(Object.keys(JSON.parse(ws1)));
  });

  it("② le plan a changé : la Mitteilung part", async () => {
    await senden(woche("07:00-15:30"));
    await senden(woche("06:00-14:30"));
    expect(planVon("m05")).toHaveLength(2);
    expect(planVon("m05")[0].text).not.toBe(planVon("m05")[1].text);
  });

  it("③ changé puis revenu : elle repart (seule la DERNIÈRE compte)", async () => {
    await senden(woche("07:00-15:30"));
    await senden(woche("06:00-14:30"));
    await senden(woche("07:00-15:30"));
    expect(planVon("m05")).toHaveLength(3);
  });

  it("④ un autre homme, sans Mitteilung précédente : elle part", async () => {
    msgs = [{ id: "x1", maId: "m06", from: "dispo", text: "Hallo Rita", ts: "2026-11-01T08:00:00Z" }];
    await senden(woche("07:00-15:30"));
    expect(planVon("m05")).toHaveLength(1);
    expect(planVon("m06")).toHaveLength(1);
  });

  it("⑤ un message manuel de la Dispo entre-temps : le plan repart", async () => {
    await senden(woche("07:00-15:30"));
    msgs = [...msgs, { id: "x2", maId: "m05", from: "dispo", topic: "allgemein", text: "Bitte Helm mitbringen", ts: "2026-11-03T08:00:00Z" }];
    await senden(woche("07:00-15:30"));
    expect(planVon("m05")).toHaveLength(3);
  });

  it("⑥ la réponse de l'homme ne compte pas : le doublon reste évité", async () => {
    await senden(woche("07:00-15:30"));
    msgs = [...msgs, { id: "x3", maId: "m05", from: "ma", text: "OK", ts: "2026-11-03T09:00:00Z" }];
    await senden(woche("07:00-15:30"));
    expect(planVon("m05")).toHaveLength(1);
    expect(msgs).toHaveLength(2);
  });
});
