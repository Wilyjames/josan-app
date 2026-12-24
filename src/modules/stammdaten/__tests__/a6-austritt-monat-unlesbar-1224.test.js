// A6 (24.12.2026) — Austritt, Monatsabschluss illisible : la cloche dit « nicht lesbar », plus « bereits abgeschlossen ».
// La vraie autorité du mois (abschluss/repository.js), seule la lecture tombe. Données inventées.
import { it, expect, beforeEach, afterEach } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { leseFehlerMelden, _leseFehlerVergessen } from "../../../lib/leseFehler.js";
import { ABSCHLUSS_KEY } from "../../abschluss/repository.js";
import { austrittLohnMelden } from "../austrittLohnGlocke.js";

const cloche = () => austrittLohnMelden({ maId: "ma-1", name: "Ada Erfunden", datum: "2026-12-24", senden: async (n) => n });
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _leseFehlerVergessen(); _readFromFuerBank({ "lohn:austritt_glocke_1130": "an", "lohn:sperre_failclosed": "an" }); });
afterEach(() => { _leseFehlerVergessen(); _readFromFuerBank(null); });

it("illisible : dit, sans fausse alerte", async () => {
  leseFehlerMelden(ABSCHLUSS_KEY, new Error("HTTP 503"));
  const n = await cloche();
  expect(n.text).toMatch(/nicht lesbar/); expect(n.text).not.toMatch(/abgeschlossen/);
  expect(n).toMatchObject({ prioritaet: "wichtig", daten: { monatGeschlossen: null } });
});
it("lu : ouvert ou clos, comme avant", async () => {
  expect((await cloche()).daten.monatGeschlossen).toBe(false);
  await sSet(ABSCHLUSS_KEY, { "2026-12": { status: "geschlossen" } });
  expect(await cloche()).toMatchObject({ prioritaet: "kritisch", daten: { monatGeschlossen: true } });
});
