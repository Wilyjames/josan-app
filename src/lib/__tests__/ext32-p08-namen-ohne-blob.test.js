// ============================================================
//  EXT-32 · 28.10.2026 — Audit 26.10 P08 : LES NOMS DES PIÈCES SANS LEURS OCTETS.
//  W2 avait groupé les lectures (`sGetViele`), mais chaque `file:<id>` revenait
//  encore ENTIER (data URL, jusqu'à 3,4 Mo) pour un nom. Ici le serveur rend
//  les métadonnées seules (`app_state_datei_meta`, migration 20261030390000) :
//   ① dix pièces : 0 GET, 0 getViele, 1 appel meta, aucun octet `data` reçu ;
//   ② une pièce absente du meta (refusée par la RLS ou inexistante) passe par
//     le chemin d'avant (getViele / get), même verdict ;
//   ③ un hôte sans meta, ou un meta qui lève : le chemin W2, inchangé.
//  ROUGE SANS LE FIX : ① compte 2 getViele et 10 data URL reçues.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

function welt({ mitMeta = true, metaFehler = false } = {}) {
  const lager = new Map();
  const n = { get: [], viele: [], meta: [], bytes: 0 };
  const st = {
    kontoId() { return null; },
    async get(k) { n.get.push(k); const v = lager.get(k); if (v) n.bytes += v.length; return v ? { value: v, version: 1, da: true } : null; },
    async set() { return { version: 1 }; },
    subscribe() { return () => {}; },
    VIELE_MAX: 60,
    async getViele(keys) { n.viele.push(keys.slice()); const aus = {}; for (const k of keys) { const v = lager.get(k); if (v) { n.bytes += v.length; aus[k] = { value: v, version: 1, da: true }; } } return aus; },
  };
  if (mitMeta) st.dateiMeta = async (keys) => {
    n.meta.push(keys.slice());
    if (metaFehler) throw new Error("PGRST202");
    return keys.filter((k) => lager.has(k) && !k.endsWith("verboten")).map((k) => { const w = JSON.parse(lager.get(k)); return { key: k, name: w.name, typ: w.type, groesse: w.data.length, sha256: null }; });
  };
  return { st, n, legen: (k, w) => lager.set(k, JSON.stringify(w)) };
}
const store = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } }; };
const PDF = "data:application/pdf;base64," + "Q".repeat(20000);
let W;
async function auf(opts) {
  W = welt(opts);
  vi.stubGlobal("window", { storage: W.st });
  vi.stubGlobal("localStorage", store());
  vi.resetModules();
  const S = await import("../storage.js"); S.setDemo(false);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  return import("../files.js");
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("EXT-32 P08 — les noms sans les octets", () => {
  it("① dix pièces : un appel meta, aucun binaire ne voyage", async () => {
    const F = await auf();
    for (let i = 0; i < 10; i++) W.legen("file:f" + i, { name: "Pièce " + i + ".pdf", type: "application/pdf", data: PDF });
    const namen = await F.dateiNamen(Array.from({ length: 10 }, (_, i) => "f" + i));
    expect(Object.keys(namen)).toHaveLength(10);
    expect(namen.f7).toBe("Pièce 7.pdf");
    expect(W.n.meta).toHaveLength(1);
    expect(W.n.viele, "lectures groupées des binaires").toHaveLength(0);
    expect(W.n.get, "lectures une à une").toHaveLength(0);
    expect(W.n.bytes, "octets de data URL reçus").toBe(0);
  });
  it("② absente du meta : le chemin d'avant, même verdict (refusée → sans nom, inexistante → sans nom)", async () => {
    const F = await auf();
    W.legen("file:a", { name: "A.pdf", type: "application/pdf", data: PDF });
    W.legen("file:verboten", { name: "geheim.pdf", type: "application/pdf", data: PDF });
    const namen = await F.dateiNamen(["a", "verboten", "fehlt"]);
    // Le monde de test laisse lire `verboten` par getViele : le chemin d'avant décide, pas le meta.
    expect(namen).toEqual({ a: "A.pdf", verboten: "geheim.pdf" });
    expect(W.n.viele.flat()).toEqual(["file:verboten", "file:fehlt"]);
  });
  it("③ sans meta ou meta en panne : le chemin W2 (groupé), même résultat", async () => {
    for (const opts of [{ mitMeta: false }, { metaFehler: true }]) {
      const F = await auf(opts);
      W.legen("file:a", { name: "A.pdf", type: "application/pdf", data: PDF });
      expect(await F.dateiNamen(["a", "b"])).toEqual({ a: "A.pdf" });
      expect(W.n.viele).toHaveLength(1);
    }
  });
});
