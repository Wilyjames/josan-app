// ============================================================
//  H2-bis · point 3 — LE JOURNAL COMPLET DES SORTIES DE FILE.
//  Avant : une ligne `ausstand_nachsenden_abgebrochen` par tour, pour la
//  PREMIÈRE clé seulement (storage.js:1436-1450). Attendu : toutes les clés
//  retenues dans la ligne d'abandon (ts, compte HACHÉ, clé, motif,
//  empreinte), et un journal local des mouvements — sans AUCUNE valeur.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte, NETZ } from "../h2/_fusion-welt.js";

const KONTO = "u-h2bis-konto-0001";
const GEHEIM = "WERT-DARF-NICHT-INS-JOURNAL";
let W, P, S, log;
async function laden() {
  vi.stubGlobal("window", { storage: W.teamSpeicher }); vi.stubGlobal("localStorage", P.ls);
  vi.resetModules();
  vi.doMock("../../lib/verlauf.js", () => ({ logEreignis: async (z) => { log.push(z); } }));
  S = await import("../../lib/storage.js"); S.setDemo(false); window.storage = W.teamSpeicher;
}
beforeEach(async () => {
  W = welt(); P = platte(); log = [];
  W.teamSpeicher.kontoId = () => KONTO;
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("H2-bis · 3 — journal des sorties de file", () => {
  it("① un tour coupé : la ligne d'abandon nomme TOUTES les clés retenues, sans valeur", async () => {
    const ret = ["state:r1", "state:r2", "state:r3"];
    const file = { "state:ok": { json: JSON.stringify({ w: 1 }), ts: 10, grund: "netz", konto: KONTO } };   // H2-ter · 3 : signée (sans signature, elle serait garée konto_unbekannt)
    for (const [i, k] of ret.entries()) file[k] = { json: JSON.stringify({ geheim: GEHEIM, i }), ts: 20 + i, grund: "kollision", konto: KONTO };
    P.ls.setItem("ausstand:schreiben", JSON.stringify(file));
    const { get, set } = W.teamSpeicher;
    W.teamSpeicher.get = async (k) => { if (ret.includes(k)) throw NETZ(); return get(k); };
    W.teamSpeicher.set = async (k, v, e) => { if (ret.includes(k)) throw NETZ(); return set(k, v, e); };
    await laden();
    const r = await S.ausstandSenden();
    expect(r.abbruchGrund, "le tour est coupé (réseau, après un envoi)").toBe("netz");
    const zeile = log.find((z) => z.aktion === "ausstand_nachsenden_abgebrochen");
    expect(zeile, "la ligne d'abandon existe").toBeTruthy();
    const liste = zeile.details.retenues || [];
    expect(liste.map((x) => x.key).sort(), "toutes les clés retenues").toEqual(ret);
    for (const x of liste) {
      expect(x.ts, "ts").toBeTypeOf("number");
      expect(x.grund, "motif").toBe("kollision");
      expect(x.fp, "empreinte").toMatch(/^f-[0-9a-f]{16}-\d+$/);
      expect(x.konto, "compte haché").toMatch(/^k-[0-9a-f]{16}$/);
    }
    const disque = JSON.stringify(zeile) + (P.ls.getItem("ausstand:journal2") || "");
    expect(disque, "aucune valeur").not.toContain(GEHEIM);
    expect(disque, "aucun compte en clair").not.toContain(KONTO);
    const j = S.ausstandJournal();
    expect(j.filter((z) => z.ev === "abgebrochen").map((z) => z.key).sort(), "le journal local aussi").toEqual(ret);
    expect(j.filter((z) => z.ev === "gesendet").map((z) => z.key), "le renvoi réussi est journalisé").toContain("state:ok");
  });

  it("② mise en file, remplacement, renvoi réussi, abandon (Verwerfen) : chaque mouvement est au journal", async () => {
    W.legeAn("state:x", { w: 0 });
    await laden();
    await S.sGet("state:x", null);
    W.wirf(NETZ());
    await S.sSet("state:x", { w: GEHEIM + "1" });
    await S.sSet("state:x", { w: GEHEIM + "2" });
    W.heile();
    await S.ausstandSenden();
    P.ls.setItem("ausstand:schreiben", JSON.stringify({ ...JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}"),
      "state:y": { json: JSON.stringify({ w: GEHEIM }), ts: 5, grund: "kollision" } }));
    expect((await S.ausstandVerwerfen("state:y", "doppelt", "A")).ok).toBe(true);
    const ev = S.ausstandJournal().map((z) => z.ev + ":" + z.key);
    expect(ev).toEqual(expect.arrayContaining(["eingereiht:state:x", "ersetzt:state:x", "gesendet:state:x", "verworfen:state:y"]));
    expect(P.ls.getItem("ausstand:journal2"), "aucune valeur").not.toContain(GEHEIM);
  });

  it("③ relecture : une écriture en ligne journalise « eingereiht » AVANT l'envoi, puis « gesendet » ; en lignes ajoutées", async () => {
    let avantEnvoi = null;
    const { set } = W.teamSpeicher;
    W.teamSpeicher.set = async (k, v, e) => { if (k === "state:w0" && avantEnvoi === null) avantEnvoi = S.ausstandJournal().map((z) => z.ev + ":" + z.key); return set(k, v, e); };
    await laden();
    for (let i = 0; i < 60; i++) await S.sSet("state:w" + (i % 7), { i, geheim: GEHEIM });
    expect(avantEnvoi, "eingereiht est sur le disque quand la requête part").toContain("eingereiht:state:w0");
    const j = S.ausstandJournal();
    expect(j.filter((z) => z.ev === "eingereiht").length).toBe(60);
    expect(j.filter((z) => z.ev === "gesendet").length).toBe(60);
    const roh = P.ls.getItem("ausstand:journal2");
    expect(roh[0], "lignes ajoutées, pas un tableau réécrit").not.toBe("[");
    expect(roh).not.toContain(GEHEIM);
  });
});
