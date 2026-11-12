// ============================================================
//  M3.perf-plan (11.11.2026) — WOCHENPLAN DISPO : `state:monatsabschluss`
//  n'est plus relu à chaque ouverture par le rapprochement d'absence.
//
//  MESURÉ (boot-bank, Dispo, view:plan) : `abwesenheitAbgleichen` relisait
//  state:monatsabschluss (GET + rpc app_state_eigen_lesen) APRÈS la lecture
//  de `istGeschlossen` — 2 requêtes de plus à chaque ouverture, alors que la
//  semaine n'avait aucun conflit. Le filtre « mois clos » ne fait qu'ENLEVER
//  des conflits : sans candidat, il n'y a rien à filtrer.
//  Banc : la clé est lue 0 fois sans conflit ; avec un conflit, elle est lue
//  et un mois clos bloque toujours la bascule (PS-05 inchangé).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import { rueckRepository, CONF2_KEY, FAELLE_KEY } from "../repository.js";
import { sKey, wKey, schnappschuss, fingerprint } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";

const K = "state:monatsabschluss";
const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
function mkWeek() {
  const b = emptyBlock();
  b.titles[0] = "Kaiserslautern Hbf";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-19:00", kunde: "InfraGo", status: "" };
  for (const who of ["Dorian Hellmann", "Fabian Nack"]) { const row = mkPers(); row.perDay[0] = { funktion: "100 SI", gemeldet: who, abgerechnet: "", auto: "" }; b.pers.push(row); }
  return { tag: "13.07-19.07.26", monday: new Date(2026, 6, 13).toISOString(), blocks: [b] };
}
function setzeGruen(w, name) {
  const ts = new Date().toISOString(); const schichten = {};
  for (const e of weekEinsaetze(w).filter((x) => x.name === name && x.wirk.zaehlt)) { const snap = schnappschuss(e, w.monday); schichten[sKey(e)] = { st: "bestaetigt", ts, quelle: "app", v: fingerprint(snap), snap }; }
  MEM[CONF2_KEY] = { ...(MEM[CONF2_KEY] || {}), [wKey(w.tag, name)]: { ts, schichten } };
}
const maId = (n) => n.toLowerCase().replace(/ /g, "-");
const istAbwesend = (n) => (n === "Dorian Hellmann" ? "Urlaub" : null);
let gelesen = 0;
function zaehleAbschluss(wert) {
  let v = wert;
  Object.defineProperty(MEM, K, { configurable: true, enumerable: true, get() { gelesen += 1; return v; }, set(x) { v = x; } });
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); _resetDemo(); gelesen = 0;
});

describe("perf-plan 1111 — monatsabschluss lu seulement s'il y a un conflit", () => {
  it("semaine sans conflit : state:monatsabschluss n'est pas lu", async () => {
    const w = mkWeek(); setzeGruen(w, "Fabian Nack"); zaehleAbschluss({});
    const r = await rueckRepository.abwesenheitAbgleichen({ week: w, istAbwesend, maId });
    expect(r.faelle).toEqual([]);
    expect(gelesen, "lectures de state:monatsabschluss sans conflit").toBe(0);
  });
  it("un conflit, mois ouvert : lu, et la Schicht bascule", async () => {
    const w = mkWeek(); setzeGruen(w, "Dorian Hellmann"); zaehleAbschluss({});
    const r = await rueckRepository.abwesenheitAbgleichen({ week: w, istAbwesend, maId });
    expect(gelesen).toBeGreaterThan(0);
    expect(r.faelle).toHaveLength(1);
  });
  it("un conflit, mois CLOS : lu, et rien ne bascule (PS-05)", async () => {
    const w = mkWeek(); setzeGruen(w, "Dorian Hellmann"); zaehleAbschluss({ "2026-07": { status: "geschlossen" } });
    const r = await rueckRepository.abwesenheitAbgleichen({ week: w, istAbwesend, maId });
    expect(gelesen).toBeGreaterThan(0);
    expect(r.faelle).toEqual([]);
    expect(MEM[FAELLE_KEY]).toBeUndefined();
  });
});
