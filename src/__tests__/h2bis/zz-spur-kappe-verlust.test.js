// Preuve P2 (H2-bis · 4) : disque plein pour ausstand:ueberschrieben + conflits > 60 Kio → la fusion part,
// les valeurs écrasées du collègue ne sont ni sur l'appareil ni au Verlauf. Vert à 57734cf9b (rien ne part), ROUGE à 287fab6da.
import { it, expect, afterEach, vi } from "vitest";
import { welt, platte } from "../h2/_fusion-welt.js";
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });
const bytes = (x) => new TextEncoder().encode(JSON.stringify(x)).length;
it("P2 · sans aucune trace des valeurs, rien ne part", async () => {
  const W = welt(), P = platte(), tabelle = [];
  vi.spyOn(console, "warn").mockImplementation(() => {});
  const K = "state:gross2";
  const f = (c) => Object.fromEntries(["a", "b", "c", "d"].map((x) => [x, c + x + "-".repeat(15000)]));
  W.legeAn(K, f("SERVER-ALT-"), 1000); W.fremdSchreibt(K, f("SERVER-KOLLEGE-"), 2000);
  P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: JSON.stringify(f("MEINS-")), ts: 5000, grund: "netz", erw: { da: true, v: 1 } } }));
  P.ls.setItem("ausstand:basis", JSON.stringify({ [K]: JSON.stringify(f("SERVER-ALT-")) }));
  P.voll("ausstand:ueberschrieben");
  vi.stubGlobal("window", { storage: W.teamSpeicher }); vi.stubGlobal("localStorage", P.ls); vi.resetModules();
  vi.doMock("../../lib/verlauf.js", () => ({ logEreignis: async (z) => { if (bytes(z.details ?? null) > 65536) throw new Error("zu groß"); tabelle.push(z); } }));
  const S = await import("../../lib/storage.js"); S.setDemo(false);
  await S.ausstandSenden(); await S.spurNachholen();
  const kollegeIrgendwo = W.wert(K).a.startsWith("SERVER-KOLLEGE-") || JSON.stringify(tabelle).includes("SERVER-KOLLEGE-a") || String(P.ls.getItem("ausstand:ueberschrieben")).includes("KOLLEGE");
  expect(kollegeIrgendwo, "la valeur du collègue survit quelque part").toBe(true);
});
