import { it, vi, afterEach } from "vitest";
import { welt, platte } from "../h2/_fusion-welt.js";
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });
async function laden(W, P) { vi.resetModules(); vi.doMock("../../lib/verlauf.js", () => ({ logEreignis: async () => {} })); const S = await import("../../lib/storage.js"); S.setDemo(false); window.storage = W.teamSpeicher; return S; }
it("journal : perf et complétude", async () => {
  const W = welt(), P = platte(); let n = 0; const set = P.ls.setItem; P.ls.setItem = (k, v) => { if (k === "ausstand:journal2") n++; return set(k, v); };
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.stubGlobal("window", { storage: W.teamSpeicher }); vi.stubGlobal("localStorage", P.ls);
  let S = await laden(W, P);
  for (let i = 0; i < 20; i++) await S.sSet("state:warm" + i, { i });
  const t0 = performance.now();
  for (let i = 0; i < 300; i++) await S.sSet("state:k" + (i % 7), { i, name: "Erika Musterfrau" });
  const t1 = performance.now();
  console.log("J1 300 ecritures en ligne", Math.round(t1 - t0), "ms ; ecritures du journal :", n);
  W.wirf(new TypeError("Failed to fetch"));
  await S.sSet("state:off", { x: 1 }).catch(() => {});
  console.log("J2 hors ligne :", JSON.stringify(S.ausstandJournal().map((z) => z.ev + ":" + z.key)));
  W.heile(); W.haenge();
  void S.sSet("state:mort", { x: 2 });             // l'onglet meurt pendant la requête
  await new Promise((r) => setTimeout(r, 20));
  S = await laden(W, P); W.heile();
  console.log("J3 apres rechargement, file :", Object.keys(JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}")), "journal :", JSON.stringify(S.ausstandJournal().map((z) => z.ev + ":" + z.key)));
  await S.ausstandSenden();
  console.log("J4 apres renvoi :", JSON.stringify(S.ausstandJournal().map((z) => z.ev + ":" + z.key)));
});
