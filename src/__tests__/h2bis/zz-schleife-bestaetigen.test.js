// Preuve P1 (H2-bis · 5) : après « schleife », ni ausstandBestaetigen ni le rejeu de la Tafel ne font partir la saisie.
// À copier dans src/__tests__/h2bis/ du worktree à 287fab6da puis : npx vitest run <fichier> --silent=false
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte } from "../h2/_fusion-welt.js";
import { warteschlangeRejeu } from "../../modules/diagnose/warteschlange.js";
const K = "state:h2bis_schleife";
const E = { json: JSON.stringify({ a: 1, b: "meins" }), ts: 4242, grund: "kollision", erw: { da: true, v: 1 } };
let W, P, S;
beforeEach(async () => {
  W = welt(); P = platte();
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.stubGlobal("window", { storage: W.teamSpeicher }); vi.stubGlobal("localStorage", P.ls);
  vi.resetModules(); vi.doMock("../../lib/verlauf.js", () => ({ logEreignis: async () => {} }));
  S = await import("../../lib/storage.js"); S.setDemo(false); window.storage = W.teamSpeicher;
  W.legeAn(K, { a: 1, b: "s0" }, 1000);
  for (let i = 0; i < 8; i++) { W.fremdSchreibt(K, { a: 1, b: "server " + i }, 1000 + i); P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: E })); await S.ausstandSenden(); }
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });
const file = () => JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}");
describe("P1", () => {
  it("Bestaetigen après schleife : la saisie part (attendu) — ROUGE à 287fab6da", async () => {
    expect(file()[K].geparkt.ursache).toBe("schleife");
    expect(S.ausstandBestaetigen(K)).toBe(true);
    for (let i = 0; i < 3; i++) await S.ausstandSenden();
    expect(file()[K], "la décision explicite a fait partir la saisie").toBeUndefined();
  });
  it("Verwerfen puis rejeu Tafel : la saisie part (attendu) — ROUGE à 287fab6da", async () => {
    expect((await S.ausstandVerwerfen(K, "test", "x")).ok).toBe(true);
    const r = await warteschlangeRejeu(S, K, "Diagnose");
    expect(r.ok).toBe(true);
    expect(file()[K], "le rejeu a fait partir la saisie").toBeUndefined();
  });
});
