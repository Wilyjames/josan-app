// Z3 26.12.2026 — Tunnel : das Foto liegt auf dem Gerät, bevor es losgeht (files.js, dateiMitDepot ; netz:nicht_warten_1226). Erfundene Welt, kein Netz.
import { it, expect, vi, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../schalterKarte.js";
let art, geschrieben, ruf;
vi.mock("../storage.js", async (o) => ({ ...(await o()), DEMO: false, istTeamModus: () => true,
  sSet: async (k, v) => { if (!k.startsWith("file:")) { geschrieben[k] = v; return true; } ruf++; if (art === "stumm") return new Promise(() => {}); if (art === "langsam") await new Promise((r) => setTimeout(r, 12000)); if (art === 403) throw Object.assign(new Error("Keine Berechtigung"), { status: 403, code: "42501" }); geschrieben[k] = v; return true; },
  sKopf: async (k) => ({ da: !!geschrieben[k] }), sGet: async (k, d) => geschrieben[k] ?? d }));
const { saveFile, anhangOderOhneNetz, dateiWarteschlangeNachholen, _dateiWarteschlangeSetzen } = await import("../files.js");
const FOTO = { name: "beleg.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,AAAA" };
let m, ls;
beforeEach(() => { vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date"] }); art = ""; geschrieben = {}; ruf = 0; m = new Map(); ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => ls.get(k) ?? null, setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k) });
  schalterLeserSetzen(() => ({ "netz:nicht_warten_1226": "an" }));
  _dateiWarteschlangeSetzen({ get: async (k) => m.get(k), set: async (k, v) => { m.set(k, v); }, del: async (k) => { m.delete(k); }, keys: async () => [...m.keys()] }); });
afterEach(async () => { art = ""; await vi.advanceTimersByTimeAsync(31000); vi.useRealTimers(); _dateiWarteschlangeSetzen(null); schalterLeserSetzen(null); vi.unstubAllGlobals(); });
const wert = (p) => { const e = { w: "offen" }; p.then((x) => { e.w = x; }, (x) => { e.w = x; }); return e; };
/** die Prüfsumme (WebCrypto) rechnet außerhalb der falschen Uhr */
const uhrEcht = globalThis.setTimeout, echt = () => new Promise((r) => uhrEcht(r, 80));

it("Tunnel : das Foto liegt sofort auf dem Gerät, nach 5 s geht es im Bildschirm weiter ; ein neuer Start schickt es", async () => {
  art = "stumm"; const e = wert(saveFile("f1", FOTO)); await echt(); await vi.advanceTimersByTimeAsync(200);
  expect(m.get("f1").wert.data).toBe(FOTO.data); expect(e.w).toBe("offen");
  await vi.advanceTimersByTimeAsync(5000); await echt(); expect(e.w).toBe("f1"); expect(m.has("f1")).toBe(true); expect(ls.get("dateiindex:nachholen")).toContain("f1");
});
it("langsam : eine einzige Sendung, die Schlange ist danach leer, der Index hat das Foto einmal", async () => {
  art = "langsam"; const e = wert(saveFile("f2", FOTO)); await echt(); await vi.advanceTimersByTimeAsync(5200); await echt(); expect(e.w).toBe("f2");
  await dateiWarteschlangeNachholen(); expect(ruf).toBe(1);
  await vi.advanceTimersByTimeAsync(8000); await echt(); expect(m.size).toBe(0); expect(ruf).toBe(1); expect(geschrieben["state:fileindex"]).toEqual(["f2"]); expect(ls.get("dateiindex:nachholen")).toBe("[]");
});
it("gutes Netz : wie bisher, nichts bleibt liegen", async () => {
  expect(await saveFile("f3", FOTO)).toBe("f3"); expect(m.size).toBe(0); expect(geschrieben["file:f3"].data).toBe(FOTO.data); expect(ls.get("dateiindex:nachholen")).toBe("[]");
});
it("eine Ablehnung kommt an, nichts bleibt liegen", async () => {
  art = 403; await expect(saveFile("f4", FOTO)).rejects.toMatchObject({ status: 403 }); expect(m.size).toBe(0);
});
it("der Anhang einer Krankmeldung sagt, dass er wartet", async () => {
  art = "stumm"; const e = wert(anhangOderOhneNetz("f5", FOTO, { einmal: true })); await echt(); await vi.advanceTimersByTimeAsync(5500); await echt(); expect(e.w).toEqual({ gespeichert: true, wartet: true, id: "f5" }); expect(m.has("f5")).toBe(true);
});
it("AUS : im Tunnel wartet das Foto wie bisher", async () => {
  schalterLeserSetzen(() => ({})); art = "stumm"; const e = wert(saveFile("f6", FOTO)); await echt(); await vi.advanceTimersByTimeAsync(8000); await echt(); expect(e.w).toBe("offen"); expect(m.size).toBe(0);
});
