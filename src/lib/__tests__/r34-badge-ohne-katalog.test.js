// ============================================================
//  R3.4 · 28.10.2026 (perf boot) — LE BADGE « POSTFACH » NE TIRE PLUS LE
//  CATALOGUE AU DÉMARRAGE.
//  Boot-bank (RTT 250 ms) : chaque profil Disposition lisait `state:dokumente`
//  en entier (8 245 Ko, 2,7 → 8,0 s) pour le nombre du badge.
//   ① démarrage : le nombre vient du serveur (dokumente_offene_pflicht_zaehlen),
//     le catalogue n'est PAS lu (ROUGE SANS LE CORRECTIF) ;
//   ② même empreinte : ni serveur ni catalogue ;
//   ③ porte absente (PGRST202) : on compte sur le catalogue, comme avant, et
//     on ne redemande plus ; réponse vide : pareil ;
//   ④ une saisie de ce poste attend encore : le catalogue local fait foi ;
//   ⑤ un autre compteur (sans règle au serveur) : comme avant.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

// EXT-17 · 28.10.2026 · ZUSICHERUNG ANGEPASST (Koordinator → EXT-17, PR #20, 10:20Z) : le client
// demande d'abord la porte unique `dokumente_koepfe_stand_lesen`. Ce banc tient désormais la porte
// R3.4 contre un serveur d'AVANT (porte unique absente : 404, notée à part dans `rpcLog.einTuer`) ;
// ses assertions sont inchangées. La porte unique : src/lib/__tests__/ext17-kopfstand-client.test.js.
const rpcLog = vi.hoisted(() => ({ aufrufe: [], antwort: null, einTuer: 0 }));
// LOT B2 03.11.2026 : ce banc tient le serveur SANS la porte delta (dokumente_koepfe_stand_seit absente, non comptée) — la porte d'EXT-17 comme avant.
vi.mock("../../supabase.js", () => ({
  supabase: { rpc: async (fn) => { if (fn === "dokumente_koepfe_stand_seit") return { data: null, error: { code: "PGRST202" }, status: 404 }; if (fn === "dokumente_koepfe_stand_lesen") { rpcLog.einTuer++; return { data: null, error: { code: "PGRST202" }, status: 404 }; } rpcLog.aufrufe.push(fn); const a = rpcLog.antwort; return typeof a === "function" ? a(fn) : a; } },
}));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

function welt() {
  const lager = new Map();
  const n = { get: [] };
  const st = {
    kontoId() { return null; },
    async get(k) { n.get.push(k); const z = lager.get(k); return z ? { value: z.value, version: z.version, da: true } : null; },
    async set(k, v) { const z = lager.get(k); lager.set(k, { value: v, version: (z ? z.version : 0) + 1, am: new Date().toISOString() }); return { version: lager.get(k).version }; },
    subscribe() { return () => {}; },
    async kopf(k) { const z = lager.get(k); return z ? { version: z.version, am: z.am, da: true } : { version: null, am: null, da: false }; },
  };
  return { st, n, legen: (k, w) => lager.set(k, { value: JSON.stringify(w), version: (lager.get(k)?.version || 0) + 1, am: "2026-10-28T00:00:0" + lager.size + "Z" }) };
}

let W;
async function aufbauen() {
  W = welt();
  const m = new Map();
  vi.stubGlobal("window", { storage: W.st });
  vi.stubGlobal("localStorage", { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } });
  vi.resetModules();
  const S = await import("../storage.js");
  S.setDemo(false);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  const A = await import("../dokument/ablage.js");
  const { offenePflicht } = await import("../dokument/objekt.js");
  const zaehle = () => A.dokumentAblage[A.DOKUMENTE_ZAEHLEN]("offenePflicht", (d) => offenePflicht(d).length > 0);
  return { S, A, zaehle };
}
const KATALOG = [
  { id: "a", vorlage: "V", zuErgaenzen: [{ feld: "k", pflicht: true }] },
  { id: "b", vorlage: "V", zuErgaenzen: [{ feld: "k", pflicht: false }] },
  { id: "c", vorlage: "V", zuErgaenzen: [{ feld: "k", pflicht: true }] },
];
const katalogGelesen = () => W.n.get.filter((k) => k === "state:dokumente").length;

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); rpcLog.aufrufe = []; rpcLog.antwort = null; });

describe("R3.4 · le badge du menu compté au serveur", () => {
  it("① + ② démarrage : le serveur compte, le catalogue n'est pas lu ; même empreinte : rien", async () => {
    const { zaehle } = await aufbauen();
    W.legen("state:dokumente", KATALOG);
    rpcLog.antwort = { data: { n: 2, version: 1 }, error: null };
    expect(await zaehle()).toBe(2);
    expect(katalogGelesen(), "8 Mo évités").toBe(0);
    expect(rpcLog.aufrufe).toEqual(["dokumente_offene_pflicht_zaehlen"]);
    expect(await zaehle()).toBe(2);
    expect(rpcLog.aufrufe).toHaveLength(1);
    W.legen("state:dokumente", KATALOG.slice(0, 1));
    rpcLog.antwort = { data: { n: 1, version: 2 }, error: null };
    expect(await zaehle()).toBe(1);
    expect(rpcLog.aufrufe).toHaveLength(2);
    expect(katalogGelesen()).toBe(0);
  });

  it("③ porte absente : compté sur le catalogue, et plus redemandé ; réponse vide : catalogue", async () => {
    const { zaehle } = await aufbauen();
    W.legen("state:dokumente", KATALOG);
    rpcLog.antwort = { data: null, error: { code: "PGRST202", message: "not found" }, status: 404 };
    expect(await zaehle()).toBe(2);
    expect(katalogGelesen()).toBe(1);
    W.legen("state:dokumente", KATALOG.slice(0, 1));
    expect(await zaehle()).toBe(1);
    expect(rpcLog.aufrufe).toHaveLength(1);

    const zwei = await aufbauen();
    W.legen("state:dokumente", KATALOG);
    rpcLog.antwort = { data: null, error: null };
    expect(await zwei.zaehle()).toBe(2);
    expect(katalogGelesen()).toBe(1);
  });

  it("④ une saisie de ce poste attend : le catalogue local fait foi, pas le serveur", async () => {
    const { zaehle, S } = await aufbauen();
    W.legen("state:dokumente", KATALOG);
    rpcLog.antwort = { data: { n: 99 }, error: null };
    // une écriture de ce poste reste en vol : la file la porte
    const set = W.st.set;
    let laeuft;
    W.st.set = (k, v) => new Promise((ok) => { laeuft = () => ok(set(k, v)); });
    const schreiben = S.sSet("state:dokumente", KATALOG.slice(0, 1));
    await Promise.resolve();
    expect(S.ausstehendeSchreibungen().some((x) => x.key === "state:dokumente")).toBe(true);
    expect(await zaehle()).not.toBe(99);
    expect(rpcLog.aufrufe).toHaveLength(0);
    laeuft(); await schreiben;
  });

  it("⑤ un compteur sans règle au serveur : comme avant", async () => {
    const { A } = await aufbauen();
    W.legen("state:dokumente", KATALOG);
    expect(await A.dokumentAblage[A.DOKUMENTE_ZAEHLEN]("alle", () => true)).toBe(3);
    expect(rpcLog.aufrufe).toHaveLength(0);
    expect(katalogGelesen()).toBe(1);
  });
});
