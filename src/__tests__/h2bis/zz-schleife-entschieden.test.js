import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte } from "../h2/_fusion-welt.js";
const K = "state:h2bis_schleife";
let W, P, S, log;
beforeEach(async () => {
  W = welt(); P = platte(); log = [];
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.stubGlobal("window", { storage: W.teamSpeicher }); vi.stubGlobal("localStorage", P.ls);
  vi.resetModules(); vi.doMock("../../lib/verlauf.js", () => ({ logEreignis: async (z) => { log.push(z); } }));
  S = await import("../../lib/storage.js"); S.setDemo(false); window.storage = W.teamSpeicher;
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });
const file = () => JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}");
const fusionen = () => log.filter((z) => z.aktion === "ausstand_automatisch_zusammengefuehrt" && z.ref === K).length;
describe("schleife + confirmation", () => {
  it("une boucle VRAIE sur une entrée confirmée : bornée ?", async () => {
    const E = { json: JSON.stringify({ a: 1, b: "meins" }), ts: 4242, grund: "kollision", erw: { da: true, v: 1 } };
    W.legeAn(K, { a: 1, b: "s0" }, 1000);
    for (let i = 0; i < 8; i++) { W.fremdSchreibt(K, { a: 1, b: "server " + i }, 1000 + i); P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: E })); await S.ausstandSenden(); }
    expect(file()[K].geparkt.ursache).toBe("schleife");
    S.ausstandBestaetigen(K);
    const bestaetigt = file()[K];
    const vor = fusionen();
    // la même cause de boucle continue : l'entrée (telle que confirmée) revient après chaque envoi
    for (let i = 0; i < 40; i++) { W.fremdSchreibt(K, { a: 1, b: "server X" + i }, 2000 + i); P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: bestaetigt })); await S.ausstandSenden(); }
    await S.spurNachholen();
    const nach = fusionen() - vor;
    console.log("BOUCLE fusions apres confirmation:", nach, "ecritures serveur:", W.setsAuf(K).length, "compteur:", P.ls.getItem("ausstand:fusionen"), "entree:", JSON.stringify(file()[K] || null));
    expect(nach, "la borne s'applique encore après la décision (≤ 5 de plus)").toBeLessThanOrEqual(5);
  });
});
