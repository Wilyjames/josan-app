// ============================================================
//  R3.4 → R3.5 · 28.10.2026 (perf boot, coordination) — LES TÊTES DU MENU ET
//  CELLES DU planFolger : UNE SEULE LECTURE AU DÉMARRAGE, SANS ATTENDRE.
//  Historique : R3.4 (fc84600a2) — le menu attendait la décision du planFolger
//  et dérivait ses têtes du catalogue ; R3.5 (1) — il attendait encore, puis
//  partageait la lecture des têtes du planFolger ; R3.5 Zusatz (ce banc) — plus
//  d'attente : chaque lecture se range (TEILEN_MS, effacée par une écriture
//  locale de state:dokumente) et l'autre côté la reprend.
//   ① menu d'abord, planFolger ensuite : UN RPC (ROUGE SANS LE CORRECTIF) ;
//   ② planFolger d'abord, première lecture du menu : UN RPC ;
//   ③ les relectures du menu relisent (temps réel, invalidation) ;
//   ④ une écriture locale de state:dokumente entre les deux : le planFolger relit ;
//   ⑤ au-delà de TEILEN_MS : le planFolger relit ;
//   ⑥ aucune attente : la première lecture du menu part tout de suite ;
//   ⑦ la coque lance le planFolger du démarrage sans la pause de 2 s (ROUGE SANS LE CORRECTIF).
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

// EXT-17 · 28.10.2026 · ZUSICHERUNG ANGEPASST (Koordinator → EXT-17, PR #20, 10:20Z) : le client
// demande d'abord la porte unique `dokumente_koepfe_stand_lesen`. Ce banc tient désormais la porte
// R3.4 contre un serveur d'AVANT (porte unique absente : 404, notée à part dans `rpcLog.einTuer`) ;
// ses assertions sont inchangées. La porte unique : src/lib/__tests__/ext17-kopfstand-client.test.js.
const rpcLog = vi.hoisted(() => ({ aufrufe: [], antwort: null, einTuer: 0 }));
vi.mock("../../supabase.js", () => ({
  supabase: { rpc: async (fn) => { if (fn === "dokumente_koepfe_stand_lesen") { rpcLog.einTuer++; return { data: null, error: { code: "PGRST202" }, status: 404 }; } rpcLog.aufrufe.push(fn); return rpcLog.antwort; } },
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
      kontoId() { return null; },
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

const RPC_OK = { data: { liste: ROH.map((d) => ({ id: d.id, vorlage: d.vorlage, felder: { anr: "A" } })), version: 1 }, error: null };
const katalogGelesen = () => W.gets.filter((k) => k === "state:dokumente").length;
const rpcs = () => rpcLog.aufrufe.filter((x) => x === "dokumente_koepfe_lesen").length;

describe("R3.5 · têtes du menu et du planFolger : une lecture, sans attendre", () => {
  it("① menu d'abord, planFolger ensuite : un RPC", async () => {
    const { K } = await aufbauen();
    W.legen("state:dokumente", ROH); rpcLog.antwort = RPC_OK;
    const m = await K.dokumenteKoepfe();
    const p = await K.koepfeFuerPlanFolger();
    expect(p).toBe(m);
    expect(m[0].felder).toEqual({ anr: "A" });
    expect(rpcs()).toBe(1);
    expect(katalogGelesen()).toBe(0);
  });

  it("② planFolger d'abord, première lecture du menu : un RPC", async () => {
    const { K } = await aufbauen();
    W.legen("state:dokumente", ROH); rpcLog.antwort = RPC_OK;
    const p = K.koepfeFuerPlanFolger();
    const m = await K.dokumenteKoepfe();
    expect(m).toBe(await p);
    expect(rpcs()).toBe(1);
  });

  it("③ les relectures du menu relisent", async () => {
    const { K } = await aufbauen();
    W.legen("state:dokumente", ROH); rpcLog.antwort = RPC_OK;
    await K.koepfeFuerPlanFolger();
    await K.dokumenteKoepfe();
    await K.dokumenteKoepfe();
    expect(rpcs()).toBe(2);
  });

  it("④ une écriture locale de state:dokumente : le planFolger relit", async () => {
    const { S, K } = await aufbauen();
    W.legen("state:dokumente", ROH); rpcLog.antwort = RPC_OK;
    await K.dokumenteKoepfe();
    await S.sSet("state:dokumente", ROH);
    await K.koepfeFuerPlanFolger();
    expect(rpcs()).toBe(2);
  });

  it("⑤ au-delà de TEILEN_MS : le planFolger relit", async () => {
    const { K } = await aufbauen();
    W.legen("state:dokumente", ROH); rpcLog.antwort = RPC_OK;
    const t = Date.now();
    const jetzt = vi.spyOn(Date, "now").mockReturnValue(t);
    await K.dokumenteKoepfe();
    jetzt.mockReturnValue(t + K.TEILEN_MS + 1);
    await K.koepfeFuerPlanFolger();
    expect(rpcs()).toBe(2);
  });

  it("⑥ la première lecture du menu part tout de suite", async () => {
    const { K } = await aufbauen();
    W.legen("state:dokumente", ROH); rpcLog.antwort = RPC_OK;
    const t0 = Date.now();
    await K.dokumenteKoepfe();
    expect(Date.now() - t0).toBeLessThan(1000);
    expect(rpcs()).toBe(1);
  });

  it("⑦ la coque : planFolger du démarrage sans pause, ensuite 2 s", async () => {
    const fs = await import("node:fs"); const path = await import("node:path"); const process = (await import("node:process")).default;
    const APP = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    // PERF 03.11 : « sans pause » = dès que le navigateur est libre (requestIdleCallback, 5 s au plus) ; ensuite 2 s d'anti-rebond.
    expect(APP).toContain("},{verzoegerung:planFolgerSigRef.current===null?0:2000,timeout:5000});");
  });
});
