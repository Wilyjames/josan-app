// ============================================================
//  R3.4 · 28.10.2026 (perf boot) — `dokumenteKoepfe` en équipe.
//   ① le serveur répond : ses têtes, normalisées ; le catalogue N'EST PAS lu ;
//   ② porte absente (PGRST202) : le catalogue réduit, et plus redemandé ;
//   ③ une saisie de ce poste attend : le catalogue local (réduit), pas le serveur.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

// EXT-17 · 28.10.2026 · ZUSICHERUNG ANGEPASST (Koordinator → EXT-17, PR #20, 10:20Z) : le client
// demande d'abord la porte unique `dokumente_koepfe_stand_lesen`. Ce banc tient désormais la porte
// R3.4 contre un serveur d'AVANT (porte unique absente : 404, notée à part dans `rpcLog.einTuer`) ;
// ses assertions sont inchangées. La porte unique : src/lib/__tests__/ext17-kopfstand-client.test.js.
const rpcLog = vi.hoisted(() => ({ aufrufe: [], antwort: null, einTuer: 0 }));
// LOT B2 03.11.2026 : ce banc tient le serveur SANS la porte delta (dokumente_koepfe_stand_seit absente, non comptée) — la porte d'EXT-17 comme avant.
vi.mock("../../supabase.js", () => ({
  supabase: { rpc: async (fn) => { if (fn === "dokumente_koepfe_stand_seit") return { data: null, error: { code: "PGRST202" }, status: 404 }; if (fn === "dokumente_koepfe_stand_lesen") { rpcLog.einTuer++; return { data: null, error: { code: "PGRST202" }, status: 404 }; } rpcLog.aufrufe.push(fn); return rpcLog.antwort; } },
}));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

let W;
async function aufbauen() {
  const lager = new Map(); const gets = [];
  W = {
    gets,
    st: {
      // h2-mineurs-reprise (06.11.2026) : un compte CONNECTÉ. Depuis H2-ter §13.8 · 2, un hôte qui connaît
      // les comptes et répond null dit « personne de connu » : la saisie est garée `konto_unbekannt`
      // (banc h2ter-file-comptes ②). Ce banc mesure un magasin d'équipe ordinaire, pas une session morte.
      kontoId() { return "u-r34-koepfe"; },
      async get(k) { gets.push(k); const z = lager.get(k); return z ? { value: z.value, version: z.version, da: true } : null; },
      async set(k, v) { const z = lager.get(k); lager.set(k, { value: v, version: (z ? z.version : 0) + 1 }); return { version: lager.get(k).version }; },
      subscribe() { return () => {}; },
    },
    legen: (k, w) => lager.set(k, { value: JSON.stringify(w), version: (lager.get(k)?.version || 0) + 1 }),
  };
  const m = new Map();
  vi.stubGlobal("window", { storage: W.st });
  vi.stubGlobal("localStorage", { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } });
  vi.resetModules();
  const S = await import("../storage.js");
  S.setDemo(false);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  return { S, K: await import("../dokument/koepfe.js") };
}
const ROH = [{ id: "a", vorlage: "V", tabellen: { t: [1] }, felder: { anr: "A", kunde: "K" } }];
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); rpcLog.aufrufe = []; rpcLog.antwort = null; });

describe("R3.4 · dokumenteKoepfe en équipe", () => {
  it("① le serveur répond : ses têtes, sans lire le catalogue", async () => {
    const { K } = await aufbauen();
    W.legen("state:dokumente", ROH);
    rpcLog.antwort = { data: { liste: ROH.map((d) => ({ id: d.id, vorlage: d.vorlage, felder: { anr: "A" } })), version: 1 }, error: null };
    const r = await K.dokumenteKoepfe();
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ id: "a", felder: { anr: "A" } });
    expect(W.gets.filter((k) => k === "state:dokumente")).toHaveLength(0);
  });

  it("② porte absente : le catalogue réduit, plus redemandé", async () => {
    const { K } = await aufbauen();
    W.legen("state:dokumente", ROH);
    rpcLog.antwort = { data: null, error: { code: "PGRST202" }, status: 404 };
    const a = await K.dokumenteKoepfe();
    const b = await K.dokumenteKoepfe();
    expect(a[0].felder).toEqual({ anr: "A" });
    expect(a[0].tabellen).not.toEqual({ t: [1] });
    expect(b).toEqual(a);
    expect(rpcLog.aufrufe).toHaveLength(1);
  });

  it("③ une saisie de ce poste attend : le catalogue local", async () => {
    const { S, K } = await aufbauen();
    W.legen("state:dokumente", ROH);
    rpcLog.antwort = { data: { liste: [] }, error: null };
    const set = W.st.set; let los;
    W.st.set = (k, v) => new Promise((ok) => { los = () => ok(set(k, v)); });
    const schreiben = S.sSet("state:dokumente", [...ROH, { id: "b", vorlage: "V" }]);
    await Promise.resolve();
    const r = await K.dokumenteKoepfe();
    expect(rpcLog.aufrufe).toHaveLength(0);
    expect(r.map((d) => d.id)).toEqual(["a", "b"]);
    los(); await schreiben;
  });
});
