// ============================================================
//  H2 · grappe « fusion », tour 6 (storage.js:1138, ausstandBestaetigen) —
//  « Prüfen & senden » sur une entrée GARÉE fait ce que ca85 faisait : la
//  fusion à trois voies, AVEC sa trace (ueberschriebeneWerte). Avant : la
//  décision retirait `erw` et la clé ENTIÈRE partait en upsert sans condition,
//  sans trace — le collègue réindexé par la cascade était détruit.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte, ladeStorage, NETZ } from "./_fusion-welt.js";

let W, P, S;
beforeEach(async () => {
  W = welt(); P = platte(); S = await ladeStorage(W, P);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

const W1 = "05.10.26";
const K = "state:anwesen";
describe("H2 · la décision sur une entrée garée passe par la fusion tracée", () => {
  it("anwesen ré-indexé, garé, « Prüfen & senden » : rien n'est écrasé sans trace", async () => {
    W.legeAn(K, { [`${W1}_3_1_0`]: "Popescu", [`${W1}_4_1_0`]: "Nowak", [`${W1}_5_1_0`]: "Yildiz" });
    await S.sGet(K, null);
    W.wirf(NETZ());
    await S.sSet(K, { [`${W1}_3_1_0`]: "Popescu", [`${W1}_4_1_0`]: "Nowak (krank)", [`${W1}_5_1_0`]: "Yildiz ✓" });
    W.heile();
    W.fremdSchreibt(K, { [`${W1}_3_1_0`]: "Nowak", [`${W1}_4_1_0`]: "Yildiz" }, Date.now() - 60_000);
    await S.ausstandSenden();
    expect(S.ausstehendeSchreibungen().find((x) => x.key === K).geparkt, "point de départ : garée").toBeTruthy();
    expect(S.ausstandBestaetigen(K)).toBe(true);
    await S.ausstandSenden();
    expect(W.wert(K)[`${W1}_3_1_0`], "le Kasten 3 du collègue (après la cascade) reste").toBe("Nowak");
    expect((S.ueberschriebeneWerte()[K] || []).length, "ce qui est remplacé est tracé").toBeGreaterThan(0);
    expect(S.ausstehendeSchreibungen().find((x) => x.key === K), "la décision a été exécutée").toBeUndefined();
  });
  it("tour 7 · après la décision, l'envoi tombe (hors ligne) : l'écran sert la saisie décidée, comme ca85 (« bestaetigt »)", async () => {
    const meins = { [`${W1}_3_1_0`]: "Popescu", [`${W1}_4_1_0`]: "Nowak (krank)", [`${W1}_5_1_0`]: "Yildiz ✓" };
    W.legeAn(K, { [`${W1}_3_1_0`]: "Popescu", [`${W1}_4_1_0`]: "Nowak", [`${W1}_5_1_0`]: "Yildiz" });
    await S.sGet(K, null);
    W.wirf(NETZ());
    await S.sSet(K, meins);
    W.heile();
    W.fremdSchreibt(K, { [`${W1}_3_1_0`]: "Nowak", [`${W1}_4_1_0`]: "Yildiz" }, Date.now() - 60_000);
    await S.ausstandSenden();
    expect(S.ausstandBestaetigen(K)).toBe(true);
    W.wirf(NETZ());
    await S.ausstandSenden();
    expect(await S.sGet(K, null), "la saisie décidée est servie").toEqual(meins);
    S.schreibungVormerken(K, meins);                                 // pagehide : la MÊME saisie
    W.heile();
    await S.ausstandSenden();
    expect(S.ausstehendeSchreibungen().find((x) => x.key === K), "la décision n'est pas annulée par le redépôt").toBeUndefined();
    expect(W.wert(K)[`${W1}_3_1_0`]).toBe("Nowak");
  });
});
