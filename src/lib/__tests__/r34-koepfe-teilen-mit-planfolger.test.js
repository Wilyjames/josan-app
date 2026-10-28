// ============================================================
//  R3.4 · 28.10.2026 (perf boot, coordination) — LES TÊTES DU MENU ET LE
//  CATALOGUE DU planFolger : UNE SEULE LECTURE AU 1er DÉMARRAGE.
//  Bank : profils LN, 1er démarrage 16,2 Mo (têtes + catalogue) contre 8,4 Mo
//  avant. La première lecture des têtes attend la décision du planFolger :
//   ① il passe → la lecture des têtes du planFolger sert aussi le menu : UN
//     RPC en tout, catalogue non lu (ROUGE SANS LE CORRECTIF : deux lectures).
//     R3.5 · 28.10.2026 : le planFolger compare sur les têtes ; avant (R3.4)
//     ce cas dérivait les têtes du catalogue entier lu par le planFolger ;
//   ② il saute → RPC, catalogue non lu ;
//   ③ rien dit dans la borne → RPC ; une décision qui arrive pendant l'attente la débloque ;
//   ④ les lectures suivantes de la session → RPC, sans attendre ;
//   ⑤ `planFolgenAufGeraet` dit « passe » avant de lire, « saute » quand il saute.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

const rpcLog = vi.hoisted(() => ({ aufrufe: [], antwort: null }));
vi.mock("../../supabase.js", () => ({
  supabase: { rpc: async (fn) => { rpcLog.aufrufe.push(fn); return rpcLog.antwort; } },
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
  return { S, K: await import("../dokument/koepfe.js"), E: await import("../dokument/planFolgerEntscheid.js") };
}
const ROH = [{ id: "a", vorlage: "V", tabellen: { t: [1] }, felder: { anr: "A", kunde: "K" } }];
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); rpcLog.aufrufe = []; rpcLog.antwort = null; });

const RPC_OK = { data: { liste: ROH.map((d) => ({ id: d.id, vorlage: d.vorlage, felder: { anr: "A" } })), version: 1 }, error: null };
const katalogGelesen = () => W.gets.filter((k) => k === "state:dokumente").length;

describe("R3.4 · têtes du menu et catalogue du planFolger", () => {
  it("① le planFolger passe : sa lecture des têtes sert le menu, un seul RPC", async () => {
    const { K, E } = await aufbauen();
    W.legen("state:dokumente", ROH); rpcLog.antwort = RPC_OK;
    const pf = K.koepfeFuerPlanFolger();
    E.planFolgerEntscheidMelden(true);
    const r = await K.dokumenteKoepfe({ warteMs: 50 });
    expect(await pf).toBe(r);
    expect(r[0].felder).toEqual({ anr: "A" });
    expect(rpcLog.aufrufe).toEqual(["dokumente_koepfe_lesen"]);
    expect(katalogGelesen()).toBe(0);
  });

  it("② le planFolger saute : RPC, catalogue non lu", async () => {
    const { K, E } = await aufbauen();
    W.legen("state:dokumente", ROH); rpcLog.antwort = RPC_OK;
    E.planFolgerEntscheidMelden(false);
    await K.dokumenteKoepfe({ warteMs: 50 });
    expect(rpcLog.aufrufe).toEqual(["dokumente_koepfe_lesen"]);
    expect(katalogGelesen()).toBe(0);
  });

  it("③ rien dit : RPC après la borne ; une décision pendant l'attente débloque", async () => {
    const { K } = await aufbauen();
    W.legen("state:dokumente", ROH); rpcLog.antwort = RPC_OK;
    await K.dokumenteKoepfe({ warteMs: 30 });
    expect(rpcLog.aufrufe).toEqual(["dokumente_koepfe_lesen"]);
    const b = await aufbauen();
    W.legen("state:dokumente", ROH); rpcLog.aufrufe = []; rpcLog.antwort = RPC_OK;
    const p = b.K.dokumenteKoepfe({ warteMs: 10000 });
    setTimeout(() => { b.K.koepfeFuerPlanFolger(); b.E.planFolgerEntscheidMelden(true); }, 20);
    await p;
    expect(rpcLog.aufrufe).toEqual(["dokumente_koepfe_lesen"]);
    expect(katalogGelesen()).toBe(0);
  });

  it("④ les lectures suivantes : RPC, sans attendre", async () => {
    const { K, E } = await aufbauen();
    W.legen("state:dokumente", ROH); rpcLog.antwort = RPC_OK;
    K.koepfeFuerPlanFolger();
    E.planFolgerEntscheidMelden(true);
    await K.dokumenteKoepfe({ warteMs: 50 });
    const t0 = Date.now();
    await K.dokumenteKoepfe({ warteMs: 5000 });
    expect(Date.now() - t0).toBeLessThan(1000);
    expect(rpcLog.aufrufe).toEqual(["dokumente_koepfe_lesen", "dokumente_koepfe_lesen"]);
    expect(katalogGelesen()).toBe(0);
  });

  it("⑤ planFolgenAufGeraet annonce sa décision", async () => {
    const { S, E } = await aufbauen();
    S.setDemo(true);
    const { planFolgenAufGeraet } = await import("../dokument/planFolger.js");
    const { dokumentAblage } = await import("../dokument/ablage.js");
    const { demoData } = await import("../demoData.js");
    const m = new Map(); const lager = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
    const kopf = () => ({ v: 1, am: "x", da: true });
    const data = demoData();
    const gesagt = [];
    const lauf = async () => { E._planFolgerEntscheidVergessen(); await planFolgenAufGeraet(data, { ablage: dokumentAblage, von: "T", wer: "w", kopf, lager }); gesagt.push(await E.katalogFuerKoepfeTeilen(0)); };
    await lauf(); await lauf(); await lauf();
    expect(gesagt).toEqual([true, true, false]);   // naît (écrit) · confirme · saute
  }, 60000);
});
