// VERDICT R1 + R5 (auditeur) sur coord/r1-reindex 145fb1cfc + patch App.jsx (jeton) :
// les gestes de l'App (lus dans la SOURCE de App.jsx) réindexent state:ist ; la paie de B et C ne bouge pas.
import "../_ln-konformitaet-aus.js";
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { normSd } from "../../lib/lohn.js";
import { allEinsaetze } from "../../lib/woche.js";
import { dayDate } from "../../lib/dates.js";
import { berechneLohnMonat } from "../../modules/lohn/logic.js";
import { zeileEinsatzSpeicherNachziehen } from "../../lib/zeileEinsatzNachziehen.js";
import { ZEILE_EINSATZ_SPEICHER } from "../../lib/schichtSpeicher.js";
import { nachDuplikationReindexieren, DUPLIKATION_PIPE_SPEICHER, DUPLIKATION_SCHICHT_SPEICHER } from "../../lib/baustelleCascade.js";

const APP = fs.readFileSync("src/legacy/App.jsx", "utf8");
const SD = normSd({ mitarbeiter: ["a", "b", "c"].map((x) => ({ id: "x-" + x, name: "Test" + x, vertrag: "vollzeit_168" })),
  loehne: { "x-a": { std: 20 }, "x-b": { std: 20 }, "x-c": { std: 20 } }, zuschlaege: { feiertage: [], regeln: [] } });
const TAG = "KW37-2026";
const kasten = (t, namen) => ({ titles: [t], days: [{ uhrzeit: "07:00-15:00", status: "Erfolgreich" }],
  pers: namen.map((n) => ({ perDay: [n ? { gemeldet: n, status: "Erfolgreich" } : {}] })) });
const woche = (blocks) => ({ tag: TAG, monday: new Date(2026, 8, 7).toISOString(), blocks });
const min = (weeks, ist) => Object.fromEntries(berechneLohnMonat({ einsaetze: allEinsaetze({ weeks }).map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })),
  sd: SD, konfig: { nurBestaetigt: false }, ist, monat: "2026-09" }).rows.map((A) => [A.name, A.netMin]));
const memIO = (store) => ({ sGet: async (k, d) => (k in store ? store[k] : d), sSet: async (k, v) => { store[k] = v; }, sSeriell: async (_k, f) => f() });

describe("VERDICT R1 · Zeile löschen (chemin patché : zeileEinsatzSpeicherNachziehen)", () => {
  it("la source de l'App appelle la réindexation de state:ist à la suppression de ligne", () => {
    expect(APP).toMatch(/zeileEinsatzSpeicherNachziehen\(tagW,bi,pi\)/);
    expect(ZEILE_EINSATZ_SPEICHER).toEqual(expect.arrayContaining(["state:ist", "state:anwesen", "state:psaq"]));
  });
  it("B et C gardent leurs minutes, la ligne de A part avec son Ist", async () => {
    const IST = { [`${TAG}_0_0_0`]: { von: "06:00", bis: "16:00", st: "ok" }, [`${TAG}_0_0_1`]: { von: "07:00", bis: "13:00", st: "ok" }, [`${TAG}_0_0_2`]: { von: "07:00", bis: "11:00", st: "ok" } };
    const vorher = min([woche([kasten("K", ["Testa", "Testb", "Testc"])])], IST);
    const store = { "state:ist": IST, "state:anwesen": {}, "state:psaq": {} };
    const r = await zeileEinsatzSpeicherNachziehen(TAG, 0, 0, memIO(store));
    expect(r.gefallen).toEqual([]);
    const nachher = min([woche([kasten("K", ["Testb", "Testc"])])], store["state:ist"]);
    expect(nachher.Testb).toBe(vorher.Testb); expect(nachher.Testc).toBe(vorher.Testc);
    expect(Object.keys(store["state:ist"]).sort()).toEqual([`${TAG}_0_0_0`, `${TAG}_0_0_1`]);
  });
  it("une ligne d'une AUTRE semaine ou d'un autre Kasten ne bouge pas", async () => {
    const IST = { [`${TAG}_1_0_1`]: { von: "07:00", bis: "13:00", st: "ok" }, [`KW38-2026_0_0_1`]: { von: "07:00", bis: "12:00", st: "ok" } };
    const store = { "state:ist": { ...IST } };
    await zeileEinsatzSpeicherNachziehen(TAG, 0, 0, memIO(store));
    expect(store["state:ist"]).toEqual(IST);
  });
});

describe("VERDICT R5 · Kasten dupliqué au milieu (liste de la source App.jsx)", () => {
  it("la liste réindexée par dupB contient ZEILE_EINSATZ_SPEICHER", () => {
    expect(APP).toMatch(/DUPLIKATION_SCHICHT_SPEICHER\.filter\(k=>k!=="state:conf2"\),\.\.\.ZEILE_EINSATZ_SPEICHER\]/);
  });
  it("B garde son pointage après dupB(0)", () => {
    const IST = { [`${TAG}_1_0_0`]: { von: "06:00", bis: "16:00", st: "ok" } };
    const namen = ["state:hinweise", ...DUPLIKATION_PIPE_SPEICHER, ...DUPLIKATION_SCHICHT_SPEICHER.filter((k) => k !== "state:conf2"), ...ZEILE_EINSATZ_SPEICHER];
    const speicher = Object.fromEntries(namen.map((k) => [k, k === "state:ist" ? IST : {}]));
    const neu = nachDuplikationReindexieren({ weekTag: TAG, wi: 0, speicher }, 0);
    const ist = neu["state:ist"] || IST;
    expect(min([woche([kasten("K0", ["Testa"]), kasten("K0 Kopie", [null]), kasten("K1", ["Testb"])])], ist).Testb).toBe(540);
  });
});
