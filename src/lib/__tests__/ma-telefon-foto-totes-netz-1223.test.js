// MA-TELEFON 23.12.2026 — réseau annoncé mais mort : la photo jointe attend dans la file (avant : abandonnée), et part sans attendre « online ».
import { it, expect, vi, beforeEach, afterEach } from "vitest";
let netz, geschrieben;
vi.mock("../storage.js", async (o) => ({ ...(await o()), DEMO: false, istTeamModus: () => true, istVerweigert: () => false,
  sSet: async (k, v) => { if (!netz && k.startsWith("file:")) throw new TypeError("Failed to fetch"); geschrieben[k] = v; return true; }, sKopf: async (k) => ({ da: !!geschrieben[k] }), sGet: async (k, d) => geschrieben[k] ?? d }));
const { saveFile, anhangOderOhneNetz, _dateiWarteschlangeSetzen } = await import("../files.js"); const { fotosAblegen } = await import("../../modules/fuhrpark/fotoAnhang.js"); const { dateienAblegen } = await import("../../modules/kraftstoff/belegAuswahl.js");
const FOTO = { name: "x.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,AAAA" }; let m;
beforeEach(() => { vi.useFakeTimers(); netz = false; geschrieben = {}; m = new Map(); _dateiWarteschlangeSetzen({ get: async (k) => m.get(k), set: async (k, v) => { m.set(k, v); }, del: async (k) => { m.delete(k); }, keys: async () => [...m.keys()] }); });
afterEach(async () => { netz = true; await vi.advanceTimersByTimeAsync(31000); vi.useRealTimers(); _dateiWarteschlangeSetzen(null); });
it("① la photo est gardée sous son id, puis part au passage suivant dès que le réseau répond", async () => {
  expect(await anhangOderOhneNetz("f-1", FOTO)).toEqual({ gespeichert: true, wartet: true, id: "f-1" }); expect([...m.keys()]).toEqual(["f-1"]);
  await vi.advanceTimersByTimeAsync(31000); expect([...m.keys()]).toEqual(["f-1"]);
  netz = true; await vi.advanceTimersByTimeAsync(31000); expect([...m.keys()]).toEqual([]); expect(geschrieben["file:f-1"].data).toBe(FOTO.data);
});
it("② Fuhrpark et Tank disent toujours que la photo attend", async () => {
  expect(await fotosAblegen([FOTO, FOTO])).toMatchObject({ ohneNetz: false, wartend: 2 }); expect(await dateienAblegen(["a", "b"], [FOTO, FOTO])).toEqual({ ids: ["a", "b"], wartend: 2, ohneNetz: false });
});
it("③ sans file sur l'appareil : comme avant, l'écran demande de renvoyer", async () => {
  _dateiWarteschlangeSetzen({ get: async () => null, set: async () => { throw new Error("quota"); }, del: async () => {}, keys: async () => [] }); expect(await anhangOderOhneNetz("f-2", FOTO)).toEqual({ gespeichert: false, ohneNetz: true });
});
it("④ avec réseau : rien ne change", async () => { netz = true; expect(await anhangOderOhneNetz("f-3", FOTO)).toEqual({ gespeichert: true }); expect(m.size).toBe(0); });
it("⑤ `saveFile` seul (LN, chat, Material …) garde aussi la pièce et rend son id ; sans file, il lève comme avant ; un refus du serveur lève toujours", async () => {
  expect(await saveFile("f-4", FOTO)).toBe("f-4"); expect(await saveFile("f-5", { ...FOTO, name: "ln.pdf" }, { einmal: true, nurIn: "state:ln" })).toBe("f-5"); expect([...m.keys()]).toEqual(["f-4", "f-5"]);
  await expect(saveFile("f-6", { name: "leer" })).rejects.toThrow("Datei ist leer");
  _dateiWarteschlangeSetzen({ get: async () => null, set: async () => { throw new Error("quota"); }, del: async () => {}, keys: async () => [] }); await expect(saveFile("f-7", FOTO)).rejects.toThrow("Failed to fetch");
});
