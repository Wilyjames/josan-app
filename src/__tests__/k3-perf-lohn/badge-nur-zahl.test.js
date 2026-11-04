// ============================================================
//  K3-PERF-LOHN-2 · 30.10.2026 (Koordinator #20 6521808308, Modul Lohn) —
//  LE BADGE « POSTFACH » D'UN PROFIL SANS TÊTES DE MENU NE LIT QUE LE NOMBRE.
//
//  Mesuré (scripts/k3-perf-lohn/lohn-messung.mjs, boot-bank, 66 MA, rôle
//  lohn) : 0,6 s après « bedienbar », le badge lisait la porte unique
//  `dokumente_koepfe_stand_lesen` — 7 991 Ko bruts, 1 598 Ko gz, 1,5 s de
//  ligne — pour UN nombre, alors que le menu de ce profil ne lit jamais les
//  têtes (brauchtQuelle(lohn, LN_MENUE_QUELLEN) = false).
//   ① nurZahl : UN RPC, la porte du nombre (`dokumente_offene_pflicht_zaehlen`),
//     jamais la porte unique, jamais le catalogue (ROUGE SANS LE CORRECTIF) ;
//   ② même version : aucun RPC de plus (l'empreinte de ablage.js tient) ;
//   ③ sans nurZahl (master, qm, chefin : le menu lit les têtes) : la porte
//     unique, UNE lecture partagée avec les têtes — EXT-17 inchangé ;
//   ④ la coque passe nurZahl selon brauchtQuelle(drole, LN_MENUE_QUELLEN),
//     ligne App.jsx inchangée en nombre (ROUGE SANS LE CORRECTIF) ;
//   ⑤ aucune écriture.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const rpcLog = vi.hoisted(() => ({ aufrufe: [], antwort: null }));
// LOT B2 03.11.2026 : ce banc tient le serveur SANS la porte delta (dokumente_koepfe_stand_seit absente, non comptée) — la porte d'EXT-17 comme avant.
vi.mock("../../supabase.js", () => ({
  supabase: { rpc: async (fn) => { if (fn === "dokumente_koepfe_stand_seit") return { data: null, error: { code: "PGRST202" }, status: 404 }; rpcLog.aufrufe.push(fn); const a = rpcLog.antwort; return typeof a === "function" ? a(fn) : a; } },
}));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const EIN = "dokumente_koepfe_stand_lesen";
const ZAHL = "dokumente_offene_pflicht_zaehlen";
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
  return { st, n, lager, legen: (k, w) => lager.set(k, { value: JSON.stringify(w), version: (lager.get(k)?.version || 0) + 1, am: "2026-10-30T00:00:0" + lager.size + "Z" }) };
}
async function aufbauen() {
  W = welt();
  const m = new Map();
  vi.stubGlobal("window", { storage: W.st });
  vi.stubGlobal("localStorage", { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } });
  vi.resetModules();
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  const A = await import("../../lib/dokument/ablage.js");
  const K = await import("../../lib/dokument/koepfe.js");
  const { offenePflicht } = await import("../../lib/dokument/objekt.js");
  const zaehle = (opt) => A.dokumentAblage[A.DOKUMENTE_ZAEHLEN]("offenePflicht", (d) => offenePflicht(d).length > 0, opt);
  return { S, A, K, zaehle };
}
const KATALOG = [
  { id: "a", vorlage: "V", zuErgaenzen: [{ feld: "k", pflicht: true }] },
  { id: "b", vorlage: "V", zuErgaenzen: [{ feld: "k", pflicht: false }] },
];
/** Le serveur : la porte unique (têtes + nombre) et la porte du nombre, pour la version courante. */
const server = () => (fn) => {
  const version = W.lager.get("state:dokumente").version;
  if (fn === EIN) return { data: { liste: KATALOG.map((d) => ({ id: d.id, vorlage: d.vorlage, zuErgaenzen: d.zuErgaenzen })), n: 7, version, am: "x" }, error: null };
  if (fn === ZAHL) return { data: { n: 7, version, am: "x" }, error: null };
  return { data: null, error: { code: "unerwartet" } };
};
const katalogGelesen = () => W.n.get.filter((k) => k === "state:dokumente").length;
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); rpcLog.aufrufe = []; rpcLog.antwort = null; });

describe("K3-PERF-LOHN-2 · le badge d'un profil sans têtes ne lit que le nombre", () => {
  it("① nurZahl : un RPC, la porte du nombre ; ni porte unique, ni catalogue", async () => {
    const { zaehle } = await aufbauen();
    W.legen("state:dokumente", KATALOG); rpcLog.antwort = server();
    expect(await zaehle({ nurZahl: true })).toBe(7);
    expect(rpcLog.aufrufe).toEqual([ZAHL]);
    expect(katalogGelesen()).toBe(0);
  });

  it("② nurZahl, même version : aucun RPC de plus ; version neuve : relu", async () => {
    const { zaehle } = await aufbauen();
    W.legen("state:dokumente", KATALOG); rpcLog.antwort = server();
    await zaehle({ nurZahl: true });
    await zaehle({ nurZahl: true });
    expect(rpcLog.aufrufe).toEqual([ZAHL]);
    W.legen("state:dokumente", KATALOG);
    await zaehle({ nurZahl: true });
    expect(rpcLog.aufrufe).toEqual([ZAHL, ZAHL]);
  });

  it("③ sans nurZahl (le menu lit les têtes) : la porte unique, une lecture partagée — EXT-17 inchangé", async () => {
    const { K, zaehle } = await aufbauen();
    W.legen("state:dokumente", KATALOG); rpcLog.antwort = server();
    const [n, koepfe] = await Promise.all([zaehle(), K.dokumenteKoepfe()]);
    expect(n).toBe(7);
    expect(koepfe.map((d) => d.id)).toEqual(["a", "b"]);
    expect(rpcLog.aufrufe).toEqual([EIN]);
  });

  it("④ la coque passe nurZahl selon brauchtQuelle(drole, LN_MENUE_QUELLEN)", async () => {
    const app = readFileSync("src/legacy/App.jsx", "utf8");
    const zeile = app.split("\n").find((z) => z.includes("const dokBadgeQ=useQuery("));
    expect(zeile).toBeTruthy();
    expect(zeile).toContain("{nurZahl:!brauchtQuelle(drole,LN_MENUE_QUELLEN)}");
    const { brauchtQuelle } = await import("../../lib/entscheidungen.js");
    const { LN_MENUE_QUELLEN } = await import("../../modules/ln/menueQuellen.js");
    // Les profils mesurés : lohn ne lit pas les têtes au menu (nombre seul) ; master oui (porte unique).
    expect(brauchtQuelle("lohn", LN_MENUE_QUELLEN)).toBe(false);
    expect(brauchtQuelle("master", LN_MENUE_QUELLEN)).toBe(true);
  });

  it("⑤ aucune écriture", async () => {
    const { zaehle } = await aufbauen();
    W.legen("state:dokumente", KATALOG); rpcLog.antwort = server();
    await zaehle({ nurZahl: true });
    await zaehle();
    expect(W.n.set).toEqual([]);
  });
});
