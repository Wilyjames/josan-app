// MA-3 24.12.2026 — téléphone partagé : une photo qui attend (Tankbeleg, AU, Material …) part sous le compte qui l'a prise, jamais sous un autre.
import { it, expect, vi, beforeEach, afterEach } from "vitest";
let netz, geschrieben, konto;
vi.mock("../storage.js", async (o) => ({ ...(await o()), DEMO: false, istTeamModus: () => true, istVerweigert: () => false, kontoAktuell: () => konto,
  sSet: async (k, v) => { if (!netz) throw new TypeError("Failed to fetch"); geschrieben.push([k, konto]); void v; return true; }, sKopf: async (k) => ({ da: geschrieben.some(([x]) => x === k) }), sGet: async (k, d) => d }));
const { saveFile, dateiWarteschlangeNachholen, _dateiWarteschlangeSetzen } = await import("../files.js");
const FOTO = { name: "x.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,AAAA" }; let m;
const dateien = () => geschrieben.filter(([k]) => k.startsWith("file:"));
beforeEach(() => { vi.useFakeTimers(); netz = false; konto = "A"; geschrieben = []; m = new Map(); _dateiWarteschlangeSetzen({ get: async (k) => m.get(k), set: async (k, v) => { m.set(k, v); }, del: async (k) => { m.delete(k); }, keys: async () => [...m.keys()] }); });
afterEach(async () => { netz = true; m.clear(); await vi.advanceTimersByTimeAsync(31000); vi.useRealTimers(); _dateiWarteschlangeSetzen(null); });
it("① la photo de A reste sur le téléphone tant que B est connecté, puis part toute seule quand A revient", async () => {
  await saveFile("f-1", FOTO); expect(m.get("f-1").konto).toBe("A");
  konto = "B"; netz = true; await dateiWarteschlangeNachholen(); await vi.advanceTimersByTimeAsync(65000);
  expect(dateien()).toEqual([]); expect([...m.keys()]).toEqual(["f-1"]);
  konto = "A"; await vi.advanceTimersByTimeAsync(31000); expect(dateien()).toEqual([["file:f-1", "A"]]); expect(m.size).toBe(0);
});
it("② la photo de A ne retient pas celle de B", async () => {
  await saveFile("f-1", FOTO); konto = "B"; await saveFile("f-2", FOTO); netz = true; await dateiWarteschlangeNachholen();
  expect(dateien()).toEqual([["file:f-2", "B"]]); expect([...m.keys()]).toEqual(["f-1"]);
});
it("③ personne n'est connecté : la photo attend", async () => { await saveFile("f-1", FOTO); konto = null; netz = true; await dateiWarteschlangeNachholen(); expect(dateien()).toEqual([]); expect(m.size).toBe(1); });
it("④ une photo gardée avant ce jour n'a pas de compte : elle part comme avant", async () => { m.set("alt", { wert: FOTO, am: "2026-12-23T10:00:00Z" }); netz = true; await dateiWarteschlangeNachholen(); expect(dateien()).toEqual([["file:alt", "A"]]); });
