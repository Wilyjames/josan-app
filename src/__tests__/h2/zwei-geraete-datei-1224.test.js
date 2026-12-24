// MA-3 24.12.2026 (F2) — die Warteschlange (storage.js) mit der angemeldeten Regel « zwei Geräte, eine Geste » (lib/nachsendenDoppelt1224.js), und ohne sie.
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ladeStorage, NETZ, platte, welt } from "./_fusion-welt.js";
import { glockenOhne, nachsendenDoppelt } from "../../lib/nachsendenDoppelt1224.js";

let W, S, ein;
const REGEL = { an: () => ein, fusion: (k, l) => nachsendenDoppelt(k, l, () => ein), glocken: glockenOhne };
beforeEach(async () => { ein = true; W = welt(); S = await ladeStorage(W, platte()); S.doppeltRegelSetzen(REGEL); vi.spyOn(console, "warn").mockImplementation(() => {}); });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });
const offen = () => S.ausstehendeSchreibungen().map((x) => x.key);

const A = "state:antraege", G = "state:notifv2", C = "state:conf2";
const alt = { id: "alt-001", typ: "urlaub", von: "2027-01-04", bis: "2027-01-05", maId: "m2", status: "genehmigt" };
const krank = (id) => ({ id, typ: "krank", von: "2027-02-08", bis: "2027-02-09", maId: "m1", status: "eingereicht", erstellt: "2027-02-07T0" + id.slice(-1) + ":00:00Z" });
async function krankZweimal() {
  W.legeAn(A, [alt]); W.legeAn(G, [{ id: "g0" }]); await S.sGet(A, []); await S.sGet(G, []);
  W.wirf(NETZ()); await S.sSet(A, [alt, krank("hier-01")]); await S.sSet(G, [{ id: "g0" }, { id: "antrag:hier-01:gf" }]); W.heile();
  W.fremdSchreibt(A, [alt, krank("dort-02")]); W.fremdSchreibt(G, [{ id: "g0" }, { id: "antrag:dort-02:gf" }]);
  await S.ausstandSenden(); await S.ausstandSenden();
}
it("dieselbe Krankmeldung: eine am Server, eine Glocke, nichts wartet", async () => {
  await krankZweimal();
  expect(W.wert(A).map((x) => x.id)).toEqual(["alt-001", "dort-02"]); expect(W.wert(G).map((x) => x.id).sort()).toEqual(["antrag:dort-02:gf", "g0"]); expect(offen()).toEqual([]);
});
it("Schalter aus: wie gestern, beide", async () => { ein = false; await krankZweimal(); expect(W.wert(A)).toHaveLength(3); expect(offen()).toEqual([]); });

const z = (st, ts, v) => ({ st, ts, v, quelle: "app" });
const wo = (s) => ({ w_m1: { ts: "1", schichten: s } });
async function zusageZweimal() {
  W.legeAn(C, wo({ a: z("bestaetigt", "1", "A") })); await S.sGet(C, {});
  W.wirf(NETZ()); await S.sSet(C, wo({ a: z("bestaetigt", "1", "A"), b: z("bestaetigt", "2", "B") })); W.heile();
  W.fremdSchreibt(C, wo({ a: z("bestaetigt", "1", "A"), b: z("bestaetigt", "3", "B"), c: z("abgelehnt", "3", "C") }));
  await S.ausstandSenden();
}
it("dieselbe Zusage vom zweiten Gerät: nichts bleibt hängen, die andere Antwort bleibt", async () => {
  await zusageZweimal(); expect(offen()).toEqual([]); expect(Object.keys(W.wert(C).w_m1.schichten)).toEqual(["a", "b", "c"]); expect(W.wert(C).w_m1.schichten.b.ts).toBe("3");
});
it("gestern festgehalten, heute Schalter an: die Zusage kommt frei", async () => {
  ein = false; await zusageZweimal(); expect(S.ausstehendeSchreibungen()[0].geparkt.ursache).toBe("positionell");
  ein = true; await S.ausstandSenden(); expect(offen()).toEqual([]);
});
