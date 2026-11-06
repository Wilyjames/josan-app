// ============================================================
//  H2-bis · point 5 — UNE BORNE CONTRE LA BOUCLE DE FUSION.
//  Observé : state:dokumente refusionnée 283 fois en 76 min, kaskade_journal
//  90 fois. Attendu : la même (clé, ts) refusionnée N fois de suite est
//  arrêtée et RETENUE (garée) avec un motif — jamais perdue, jamais rejouée.
//  Les tours qui tombent au réseau ne comptent pas (hors ligne n'est pas une boucle).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte, NETZ } from "../h2/_fusion-welt.js";

const K = "state:h2bis_schleife";
const EINTRAG = { json: JSON.stringify({ a: 1, b: "meins" }), ts: 4242, grund: "kollision" };
let W, P, S, log;
beforeEach(async () => {
  W = welt(); P = platte(); log = [];
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.stubGlobal("window", { storage: W.teamSpeicher }); vi.stubGlobal("localStorage", P.ls);
  vi.resetModules();
  vi.doMock("../../lib/verlauf.js", () => ({ logEreignis: async (z) => { log.push(z); } }));
  S = await import("../../lib/storage.js"); S.setDemo(false); window.storage = W.teamSpeicher;
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });
const zurueck = () => P.ls.setItem("ausstand:schreiben", JSON.stringify({ ...JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}"), [K]: EINTRAG }));
const fusionen = () => log.filter((z) => z.aktion === "ausstand_automatisch_zusammengefuehrt" && z.ref === K).length;

describe("H2-bis · 5 — borne contre la boucle", () => {
  it("la même (clé, ts) qui revient sans fin : arrêtée après N fusions, garée avec le motif « schleife »", async () => {
    for (let i = 0; i < 8; i++) {
      W.fremdSchreibt(K, { a: 1, b: "server " + i });
      zurueck();
      await S.ausstandSenden();
    }
    await S.spurNachholen();
    expect(fusionen(), "au plus N = 5 fusions de la même (clé, ts)").toBeLessThanOrEqual(5);
    const e = JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}")[K];
    expect(e && e.json, "l'entrée est retenue, pas perdue").toBe(EINTRAG.json);
    expect(e.geparkt && e.geparkt.ursache, "garée avec un motif").toBe("schleife");
    expect(S.ausstandJournal().some((z) => z.ev === "schleife" && z.key === K), "le journal le dit").toBe(true);
    const zeile = log.find((z) => z.aktion === "ausstand_schleife_gestoppt" && z.ref === K);
    expect(zeile, "relecture : le serveur voit l'arrêt (une ligne au Verlauf)").toBeTruthy();
    expect(zeile.details).toMatchObject({ motiv: "schleife", fusionen: 5 });
    expect(JSON.stringify(zeile), "sans valeur").not.toContain("meins");
  });

  it("des tours tombés au réseau ne comptent pas", async () => {
    W.fremdSchreibt(K, { a: 1, b: "server" });
    zurueck();
    W.wirf(NETZ());
    for (let i = 0; i < 8; i++) await S.ausstandSenden();
    W.heile();
    await S.ausstandSenden();
    await S.spurNachholen();
    expect(fusionen(), "la fusion a eu lieu une fois, au retour du réseau").toBe(1);
    expect(JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}")[K], "et l'entrée est partie").toBeUndefined();
  });

  it("relecture : une entrée garée « schleife » que l'utilisateur confirme repart, elle n'est pas regarée", async () => {
    for (let i = 0; i < 8; i++) { W.fremdSchreibt(K, { a: 1, b: "server " + i }); zurueck(); await S.ausstandSenden(); }
    expect(JSON.parse(P.ls.getItem("ausstand:schreiben"))[K].geparkt.ursache).toBe("schleife");
    { const o = JSON.parse(P.ls.getItem("ausstand:schreiben")); o[K].erw = { da: true, v: 1 }; P.ls.setItem("ausstand:schreiben", JSON.stringify(o)); }   // une version attendue périmée : la décision passera par la fusion
    expect(S.ausstandBestaetigen(K), "la décision est prise").toBe(true);
    W.fremdSchreibt(K, { a: 1, b: "server encore" });
    await S.ausstandSenden();
    await S.spurNachholen();
    const e = JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}")[K];
    expect(e && e.geparkt && e.geparkt.ursache, "pas regarée par la borne").not.toBe("schleife");
    expect(e, "la saisie confirmée est partie").toBeUndefined();
  });
});
