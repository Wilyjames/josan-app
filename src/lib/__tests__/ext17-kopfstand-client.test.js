// ============================================================
//  EXT-17 · 28.10.2026 (R3.5.1, perf) — LE BADGE ET LES TÊTES DU MENU : UNE
//  LECTURE DE LA PORTE UNIQUE (`dokumente_koepfe_stand_lesen`), GARDÉE PAR
//  `version`, SANS ÉCRITURE (lib/dokument/kopfStand.js).
//   ① démarrage, les deux lecteurs en parallèle : UN RPC, aucune porte R3.4,
//     le catalogue n'est pas lu (ROUGE SANS LE CORRECTIF : deux RPC) ;
//   ② le badge, même version : aucun RPC ; la première lecture du menu après
//     le badge (TEILEN_MS) : aucun RPC ;
//   ③ une version nouvelle au serveur : le badge relit ; les relectures du
//     menu relisent ;
//   ④ une écriture locale de state:dokumente : la réponse gardée est oubliée ;
//   ⑤ serveur d'avant (porte unique absente) : les portes R3.4, la porte
//     unique n'est plus redemandée ;
//   ⑥ aucune écriture (ohne-Geste-Regel).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

const rpcLog = vi.hoisted(() => ({ aufrufe: [], antwort: null }));
// LOT B2 03.11.2026 : ce banc tient le serveur SANS la porte delta (dokumente_koepfe_stand_seit absente, non comptée) — la porte d'EXT-17 comme avant.
vi.mock("../../supabase.js", () => ({
  supabase: { rpc: async (fn) => { if (fn === "dokumente_koepfe_stand_seit") return { data: null, error: { code: "PGRST202" }, status: 404 }; rpcLog.aufrufe.push(fn); const a = rpcLog.antwort; return typeof a === "function" ? a(fn) : a; } },
}));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const EIN = "dokumente_koepfe_stand_lesen";
let W;
function welt() {
  const lager = new Map();
  const n = { get: [], set: [] };
  const st = {
    kontoId() { return null; },
    async get(k) { n.get.push(k); const z = lager.get(k); return z ? { value: z.value, version: z.version, da: true } : null; },
    async set(k, v) { n.set.push(k); const z = lager.get(k); lager.set(k, { value: v, version: (z ? z.version : 0) + 1, am: new Date().toISOString() }); return { version: lager.get(k).version }; },
    subscribe() { return () => {}; },
    async kopf(k) { const z = lager.get(k); return z ? { version: z.version, am: z.am, da: true } : { version: null, am: null, da: false }; },
  };
  return { st, n, lager, legen: (k, w) => lager.set(k, { value: JSON.stringify(w), version: (lager.get(k)?.version || 0) + 1, am: "2026-10-28T00:00:0" + lager.size + "Z" }) };
}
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
  const K = await import("../dokument/koepfe.js");
  const { offenePflicht } = await import("../dokument/objekt.js");
  const zaehle = () => A.dokumentAblage[A.DOKUMENTE_ZAEHLEN]("offenePflicht", (d) => offenePflicht(d).length > 0);
  return { S, A, K, zaehle };
}
const KATALOG = [
  { id: "a", vorlage: "V", tabellen: { t: [1] }, felder: { anr: "A", kunde: "K" }, zuErgaenzen: [{ feld: "k", pflicht: true }] },
  { id: "b", vorlage: "V", zuErgaenzen: [{ feld: "k", pflicht: false }] },
];
/** La porte unique, pour la version courante de la ligne. */
const server = () => (fn) => (fn === EIN
  ? { data: { liste: [{ id: "a", vorlage: "V", felder: { anr: "A" }, zuErgaenzen: KATALOG[0].zuErgaenzen }, { id: "b", vorlage: "V", zuErgaenzen: KATALOG[1].zuErgaenzen }],
      n: 7, version: W.lager.get("state:dokumente").version, am: "x" }, error: null }
  : { data: null, error: { code: "unerwartet" } });
const katalogGelesen = () => W.n.get.filter((k) => k === "state:dokumente").length;
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); rpcLog.aufrufe = []; rpcLog.antwort = null; });

describe("EXT-17 · une lecture pour le badge et les têtes", () => {
  it("① démarrage en parallèle : un RPC, la porte unique, pas de catalogue", async () => {
    const { K, zaehle } = await aufbauen();
    W.legen("state:dokumente", KATALOG); rpcLog.antwort = server();
    const [n, koepfe] = await Promise.all([zaehle(), K.dokumenteKoepfe()]);
    expect(n).toBe(7);
    expect(koepfe.map((d) => d.id)).toEqual(["a", "b"]);
    expect(koepfe[0].felder).toEqual({ anr: "A" });
    expect(rpcLog.aufrufe).toEqual([EIN]);
    expect(katalogGelesen()).toBe(0);
  });

  it("② même version : le badge ne redemande rien ; le menu reprend la lecture du badge", async () => {
    const { K, zaehle } = await aufbauen();
    W.legen("state:dokumente", KATALOG); rpcLog.antwort = server();
    expect(await zaehle()).toBe(7);
    expect(await zaehle()).toBe(7);
    expect((await K.dokumenteKoepfe()).map((d) => d.id)).toEqual(["a", "b"]);
    expect(await K.koepfeFuerPlanFolger()).toBeTruthy();
    expect(rpcLog.aufrufe).toEqual([EIN]);
  });

  it("③ version nouvelle : le badge relit ; les relectures du menu relisent", async () => {
    const { K, zaehle } = await aufbauen();
    W.legen("state:dokumente", KATALOG); rpcLog.antwort = server();
    await zaehle();
    W.legen("state:dokumente", KATALOG);
    await zaehle();
    expect(rpcLog.aufrufe).toEqual([EIN, EIN]);
    await K.dokumenteKoepfe();   // première : reprend
    await K.dokumenteKoepfe();   // relecture : relit
    expect(rpcLog.aufrufe).toEqual([EIN, EIN, EIN]);
  });

  it("④ une écriture locale : la réponse gardée est oubliée", async () => {
    const { S, zaehle } = await aufbauen();
    W.legen("state:dokumente", KATALOG); rpcLog.antwort = server();
    await zaehle();
    await S.sSet("state:dokumente", KATALOG);
    await zaehle();
    expect(rpcLog.aufrufe.filter((x) => x === EIN)).toHaveLength(2);
  });

  it("⑤ serveur d'avant : les portes R3.4, la porte unique n'est plus redemandée", async () => {
    const { K, zaehle } = await aufbauen();
    W.legen("state:dokumente", KATALOG);
    rpcLog.antwort = (fn) => (fn === EIN ? { data: null, error: { code: "PGRST202" }, status: 404 }
      : fn === "dokumente_offene_pflicht_zaehlen" ? { data: { n: 3, version: 1 }, error: null }
        : { data: { liste: [{ id: "a" }], version: 1 }, error: null });
    expect(await zaehle()).toBe(3);
    expect((await K.dokumenteKoepfe()).map((d) => d.id)).toEqual(["a"]);
    W.legen("state:dokumente", KATALOG);
    expect(await zaehle()).toBe(3);
    expect(rpcLog.aufrufe).toEqual([EIN, "dokumente_offene_pflicht_zaehlen", "dokumente_koepfe_lesen", "dokumente_offene_pflicht_zaehlen"]);
  });

  it("⑥ aucune écriture", async () => {
    const { K, zaehle } = await aufbauen();
    W.legen("state:dokumente", KATALOG); rpcLog.antwort = server();
    await Promise.all([zaehle(), K.dokumenteKoepfe(), K.koepfeFuerPlanFolger()]);
    await zaehle();
    expect(W.n.set).toEqual([]);
  });
});
