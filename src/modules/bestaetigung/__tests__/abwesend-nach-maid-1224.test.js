// 24.12.2026 — abwesenheit:nach_maid_1224 : la semaine qui s'ouvre lève la confirmation de la personne absente, pas celle de son homonyme. DONNÉES INVENTÉES.
//  La lecture est celle d'App.jsx : ses propres lignes, exécutées ici.
import fs from "node:fs";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import * as B from "../../../data/backendFlag.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { buildAbsences, isAbsent, emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import { rueckRepository, CONF2_KEY } from "../repository.js";
import { gleicherName } from "../../../lib/format.js";
import { sKey, wKey, schnappschuss, fingerprint } from "../logic.js";
import { NACH_MAID_SCHALTER } from "../abwesendNachMaId1224.js";
import * as P from "../abwesendNachMaId1224.js";
import { _resetDemo } from "../../notifications/repository.js";

const TAG = "13.07-19.07.26", N = "Ali Beispiel", A22 = "ma:homonym_kein_namensrueckfall", TAGE = { von: "2026-07-13", bis: "2026-07-13" };
const sd = { mitarbeiter: [{ id: "h-a", name: N }, { id: "h-b", name: N }, { id: "h-c", name: "Neu Name" }] };
const app = fs.readFileSync("src/legacy/App.jsx", "utf8"), von = app.indexOf("const maId=(name)=>maIdAusName("), bis = app.indexOf("rueckRepository.abwesenheitAbgleichen({week,istAbwesend,maId})", von);
/** Les lignes d'App.jsx (WochenplanView), avec ses variables. */
const ausApp = (antraege, verf = {}) => new Function("absenzenFuer", "maIdAusName", "isAbsent", "gleicherName", "antraege", "abs", "data", "verf", `${app.slice(von, bis)}\nreturn { maId, istAbwesend };`)(P.absenzenFuer, P.maIdAusName, isAbsent, gleicherName, antraege, buildAbsences(antraege), { stammdaten: sd }, verf);
function woche(leute) {
  const b = emptyBlock(); b.titles[0] = "Musterstelle"; b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "K" };
  b.pers = leute.map(([gemeldet, maId]) => ({ perDay: Array.from({ length: 7 }, (_, d) => (d ? { funktion: "", gemeldet: "", abgerechnet: "", auto: "" } : { funktion: "100 SI", gemeldet, abgerechnet: "", auto: "", maId })) }));
  return { tag: TAG, monday: new Date(2026, 6, 13).toISOString(), blocks: [b] };
}
const lauf = async (leute, antrag, an) => {
  for (const k of Object.keys(MEM)) delete MEM[k];   // un cas encore ouvert ne se relève pas deux fois
  B._readFromFuerBank({ [A22]: "an", ...(an ? { [NACH_MAID_SCHALTER]: "an" } : {}) });
  const w = woche(leute), ts = "2026-07-01T08:00:00.000Z", conf2 = {};
  for (const e of weekEinsaetze(w)) { const snap = schnappschuss(e, w.monday); conf2[e.maId ? `${TAG}_${e.maId}` : wKey(TAG, e.name)] = { name: e.name, ts, schichten: { [sKey(e)]: { st: "bestaetigt", ts, quelle: "app", v: fingerprint(snap), snap } } }; }
  MEM[CONF2_KEY] = conf2;
  const antraege = [{ id: "an1", typ: "urlaub", art: "Urlaub", status: "genehmigt", ...TAGE, ...antrag }];
  await rueckRepository.abwesenheitAbgleichen({ week: w, ...ausApp(antraege), jetzt: new Date("2026-07-10T08:00:00Z") });
  return Object.fromEntries(Object.entries(MEM[CONF2_KEY]).map(([k, x]) => [k.slice(TAG.length + 1), Object.values(x.schichten).map((s) => s.st).join()]));
};
beforeEach(() => { setDemo(true); _resetDemo(); });
afterEach(() => { B._readFromFuerBank(null); });

const AB = [[N, "h-b"], [N, "h-a"]];
describe("deux personnes au même nom", () => {
  it("AUS : hier, le congé de h-a lève aussi la confirmation de h-b", async () => {
    expect((await lauf([[N, "h-b"]], { name: N, maId: "h-a" }, false))["h-b"]).toBe("pendeln");
  });
  it("AN : h-b garde la sienne, h-a perd la sienne, chacun dans sa semaine", async () => {
    expect(await lauf([[N, "h-b"]], { name: N, maId: "h-a" }, true)).toEqual({ "h-b": "bestaetigt" });
    expect(await lauf(AB, { name: N, maId: "h-a" }, true)).toEqual({ "h-b": "bestaetigt", "h-a": "pendeln" });
  });
  it("AN : une demande sans numéro, avec un numéro inconnu, ou une case sans numéro se lisent par le nom", async () => {
    for (const x of [{}, { maId: "ancien" }]) expect(await lauf([[N, "h-b"]], { name: N, ...x }, true)).toEqual({ "h-b": "pendeln" });
    expect(Object.values(await lauf([[N, ""]], { name: N, maId: "h-a" }, true))).toEqual(["pendeln"]);
  });
});
describe("un nom changé", () => {
  it("AUS : la demande à l'ancien nom ne compte pas ; AN : elle compte ; un autre jour : jamais", async () => {
    const x = { name: "Alt Name", maId: "h-c" }, l = [["Neu Name", "h-c"]];
    expect(await lauf(l, x, false)).toEqual({ "h-c": "bestaetigt" }); expect(await lauf(l, x, true)).toEqual({ "h-c": "pendeln" });
    expect(await lauf(l, { ...x, von: "2026-07-14", bis: "2026-07-15" }, true)).toEqual({ "h-c": "bestaetigt" });
  });
});
it("AUS : la même raison que l'ancienne ligne d'App.jsx, pour tous", () => {
  B._readFromFuerBank({});
  const antraege = [{ typ: "krank", status: "genehmigt", name: "Neu Name", ...TAGE }, { typ: "urlaub", art: "Urlaub", status: "genehmigt", name: N, maId: "h-a", ...TAGE }], abs = buildAbsences(antraege);
  expect(["h-a", "h-b", null].map((id) => ausApp(antraege).istAbwesend(N, id, "2026-07-13"))).toEqual(["Urlaub", "Urlaub", "Urlaub"]);
  expect(ausApp(antraege).istAbwesend("Zelle Anders", "h-c", "2026-07-13")).toBe("Krank"); expect(P.absenzenFuer({ antraege, abs, sd, name: N, id: "h-b", iso: "2026-07-13" })).toBe(abs); expect(P.maIdAusName(sd, N)).toBe("h-a"); expect(P.maIdAusName(sd, "Niemand")).toBeUndefined();
});
