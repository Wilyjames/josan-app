// SONDE (relecture) — H2-bis · 2 à la PORTE DES LIGNES (zeilenTuerInDerSchlange) : R retenue sur K,
// S arrive par la porte, la porte répond collision / Schrumpf / refus / réseau : R ne doit pas disparaître.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte, ladeStorage } from "../h2/_fusion-welt.js";
let W, P, S;
const K = "state:h2bis_tuer";
const R = JSON.stringify({ w: "R, retenue" });
const file = () => JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}");
async function mitTuer(fehler, rGeparkt) {
  W = welt(); P = platte();
  P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: R, ts: 1, grund: "kollision", ...(rGeparkt ? { geparkt: { ursache: "x", am: 1 } } : {}) } }));
  S = await ladeStorage(W, P);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  W.legeAn(K, { w: "serveur v1" });
  await S.sGet(K, null);
  S.zeilenTuerSetzen({ domaene: "h2bis-sonde", passt: (k) => k === K, an: () => true, basisNoetig: false,
    schreiben: async () => { throw fehler(); } });
  let f = null;
  await S.sSet(K, { w: "S, nouvelle" }).catch((e) => { f = e; });
  return f;
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });
const KOLL = () => Object.assign(new Error("Kollision: " + K), { kollision: true });
const SCHRUMPF = () => Object.assign(new Error("schrumpf"), { schrumpf: true, code: "P0001", message: "Schrumpf-Wache" });
describe("sonde porte des lignes", () => {
  for (const [name, fe] of [["collision", KOLL]]) for (const g of [false, true]) it(`${name} à la porte, R ${g ? "garée" : "retenue"} : R ou S reste en file`, async () => {
    const f = await mitTuer(fe, g);
    expect(f, "la porte a bien jeté").toBeTruthy();
    const e = file()[K];
    console.log("SONDE", name, g, JSON.stringify(e || null), JSON.stringify((S.papierkorbListen()[K] || []).map((x) => x.json)));
    expect(e && [R, JSON.stringify({ w: "S, nouvelle" })].includes(e.json), "une entrée reste en file pour K").toBe(true);
    expect((S.papierkorbListen()[K] || []).map((x) => x.json), "pas en double au Papierkorb").not.toContain(e.json);
  });
  it("réseau tombé à la porte : S reste (pas de régression)", async () => {
    await mitTuer(() => new TypeError("Failed to fetch"), false);
    console.log("SONDE netz", JSON.stringify(file()[K] || null));
    expect(file()[K], "une entrée reste").toBeTruthy();
  });
});
