// ============================================================
//  V2 · C2-ZWEI-TABS-C2 (compte 2, lot F44, 19.12.2026) — DEUX ONGLETS sur l'écriture chat → événement (concept 16.8, 18.2).
//  Clé concept:v2_zwei_tabs_c2_1219. Monde INVENTÉ. Chaque « onglet » = une instance NEUVE des modules
//  (vi.resetModules : son propre `gemeldet`, sa propre porte), le stockage et les verrous partagés comme dans un navigateur ;
//  le serveur = la règle de zwilling_ereignis_melden (on conflict : frist = la nouvelle, rouvert si elle change).
//   ① clé AUS = l'app d'hier : mêmes appels, mêmes réponses, ni stockage ni verrou touchés — et la perte muette est là
//   ② clé AN : A écrit, B écrit sans relire / hors ligne puis en ligne / au même instant / double clic → rien de perdu
//   ③ istNeuer : l'ordre des frist ; ④ pureté (aucun import de plus que la carte)
//  Recette navigateur (Chromium, PGlite arbre entier) : scripts/recette-c2-zwei-tabs-1219/zwei-tabs-c2.mjs.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, beforeEach } from "vitest";

const ZUSTAND = "zwilling:ein_zustand_1213";
const CHAT = "zwilling:chat_ereignis_1219";
const CLE = "concept:v2_zwei_tabs_c2_1219";
const NEU = "2026-12-18", ALT = "2026-12-11";
const E = (frist, ref = "abc123") => ({ art: "chat_problem", objektArt: "baustelle", objektRef: ref, titel: "Problem im Chat", frist });

/** Le serveur : la règle d'upsert de zwilling_ereignis_melden (20261213730700), sur une table en mémoire. */
function server() {
  const fakten = new Map();
  const log = [];
  let offline = new Set();
  return {
    fakten, log,
    offline: (tab, an) => { if (an) offline.add(tab); else offline.delete(tab); },
    rpcFuer: (tab) => async (name, a) => {
      await Promise.resolve();
      if (offline.has(tab)) throw Object.assign(new Error("Failed to fetch"), { code: "" });
      log.push({ tab, name, a: { ...a } });
      const id = `ereignis:${a.p_art}:${a.p_objekt_art}:${a.p_objekt_ref}`;
      const z = fakten.get(id);
      if (!z) fakten.set(id, { frist: a.p_frist, offen: true });
      else { const anders = z.frist !== a.p_frist; fakten.set(id, { frist: a.p_frist, offen: z.offen || anders }); }
      return { id, profile: ["einsatzleiter", "projektmanager"] };
    },
    schliessen: (id) => { const z = fakten.get(id); if (z) z.offen = false; },
  };
}

/** Le stockage et les verrous du navigateur, partagés par les onglets ; chaque accès est compté. */
function browser() {
  const m = new Map();
  const zug = { get: 0, set: 0, lock: 0 };
  const speicher = { getItem: (k) => { zug.get++; return m.has(k) ? m.get(k) : null; }, setItem: (k, v) => { zug.set++; m.set(k, String(v)); } };
  const ketten = new Map();
  const locks = { request: (name, fn) => { zug.lock++; const vor = ketten.get(name) || Promise.resolve(); const p = vor.then(() => fn()); ketten.set(name, p.catch(() => {})); return p; } };
  return { speicher, locks, zug, m };
}

/** Un onglet : modules neufs, la carte, la porte posée par l'hôte (comme useC2Quellen.js). */
async function onglet(tab, S, B, karte) {
  vi.resetModules();
  globalThis.window = { localStorage: B.speicher };
  globalThis.navigator = { locks: B.locks };
  const { schalterLeserSetzen } = await import("../../../../lib/schalterKarte.js");
  schalterLeserSetzen(() => karte);
  const { einmalTorSetzen } = await import("../einmal.js");
  einmalTorSetzen({ rpc: S.rpcFuer(tab) });
  const m = await import("../chatEreignis.js");
  return (e) => m.chatEreignisMelden(e);
}

const ID = (ref = "abc123") => `ereignis:chat_problem:baustelle:${ref}`;
const AUS = { [ZUSTAND]: "an", [CHAT]: "an" };
const AN = { ...AUS, [CLE]: "an" };

beforeEach(() => { delete globalThis.window; delete globalThis.navigator; });

describe("concept 16.8 · ① clé AUS = l'app d'hier (et la perte muette d'hier)", () => {
  it("A écrit, B (autre semaine) écrit sans relire : 2 appels identiques à hier, la frist recule — PERTE MUETTE constatée", async () => {
    const S = server(), B = browser();
    const a = await onglet("A", S, B, AUS);
    const b = await onglet("B", S, B, AUS);
    const ra = await a(E(NEU)), rb = await b(E(ALT));
    expect(ra).toEqual({ id: ID(), profile: ["einsatzleiter", "projektmanager"] });
    expect(rb).toEqual(ra);
    expect(S.log.map((x) => [x.tab, x.name, x.a])).toEqual([
      ["A", "zwilling_ereignis_melden", { p_art: "chat_problem", p_objekt_art: "baustelle", p_objekt_ref: "abc123", p_titel: "Problem im Chat", p_frist: NEU }],
      ["B", "zwilling_ereignis_melden", { p_art: "chat_problem", p_objekt_art: "baustelle", p_objekt_ref: "abc123", p_titel: "Problem im Chat", p_frist: ALT }],
    ]);
    expect(S.fakten.get(ID())).toEqual({ frist: ALT, offen: true });   // l'écriture de A est perdue, sans message
    expect(B.zug).toEqual({ get: 0, set: 0, lock: 0 });                 // AUS : ni stockage ni verrou
  });
  it("clé AUS : la clé de la carte seule (sans chat) n'émet toujours rien ; sans porte réseau, null", async () => {
    const S = server(), B = browser();
    const x = await onglet("A", S, B, { [CLE]: "an" });
    expect(await x(E(NEU))).toBe(null);
    vi.resetModules();
    const { schalterLeserSetzen } = await import("../../../../lib/schalterKarte.js");
    schalterLeserSetzen(() => AN);
    const m = await import("../chatEreignis.js");
    expect(await m.chatEreignisMelden(E(NEU))).toBe(null);
    expect(S.log).toEqual([]);
    expect(B.zug).toEqual({ get: 0, set: 0, lock: 0 });
  });
});

describe("concept 18.2 · ② clé AN : deux onglets, aucune écriture perdue", () => {
  it("A écrit, puis B écrit sa frist ancienne sans relire → B relit avant d'écrire et n'envoie rien", async () => {
    const S = server(), B = browser();
    const a = await onglet("A", S, B, AN), b = await onglet("B", S, B, AN);
    await a(E(NEU));
    expect(await b(E(ALT))).toBe(null);
    expect(S.log.map((x) => x.tab)).toEqual(["A"]);
    expect(S.fakten.get(ID())).toEqual({ frist: NEU, offen: true });
  });
  it("A écrit, le bureau ferme le fait, B écrit sa frist ancienne → le fait reste fermé", async () => {
    const S = server(), B = browser();
    const a = await onglet("A", S, B, AN), b = await onglet("B", S, B, AN);
    await a(E(NEU)); S.schliessen(ID()); await b(E(ALT));
    expect(S.fakten.get(ID())).toEqual({ frist: NEU, offen: false });
  });
  it("hors ligne puis en ligne : B échoue, A écrit, B réessaie → rien ne recule", async () => {
    const S = server(), B = browser();
    const a = await onglet("A", S, B, AN), b = await onglet("B", S, B, AN);
    S.offline("B", true);
    expect(await b(E(ALT))).toEqual({ fehler: true, code: "" });
    await a(E(NEU));
    S.offline("B", false);
    expect(await b(E(ALT))).toBe(null);
    expect(S.fakten.get(ID())).toEqual({ frist: NEU, offen: true });
  });
  it("hors ligne puis en ligne, B a la frist PLUS RÉCENTE : elle part au retour (rien n'est bloqué à tort)", async () => {
    const S = server(), B = browser();
    const a = await onglet("A", S, B, AN), b = await onglet("B", S, B, AN);
    S.offline("B", true); await b(E(NEU)); await a(E(ALT)); S.offline("B", false); await b(E(NEU));
    expect(S.log.map((x) => [x.tab, x.a.p_frist])).toEqual([["A", ALT], ["B", NEU]]);
    expect(S.fakten.get(ID())).toEqual({ frist: NEU, offen: true });
  });
  it("au même instant (A part le premier, B juste après) : les onglets passent l'un après l'autre", async () => {
    const S = server(), B = browser();
    const a = await onglet("A", S, B, AN), b = await onglet("B", S, B, AN);
    await Promise.all([a(E(NEU)), b(E(ALT))]);
    expect(S.fakten.get(ID())).toEqual({ frist: NEU, offen: true });
    expect(S.log).toHaveLength(1);
  });
  it("double clic : la même écriture deux fois → un seul appel", async () => {
    const S = server(), B = browser();
    const a = await onglet("A", S, B, AN);
    await Promise.all([a(E(NEU)), a(E(NEU))]);
    expect(S.log).toHaveLength(1);
  });
  it("deux Baustellen : chacune son entrée ; une frist plus récente part toujours", async () => {
    const S = server(), B = browser();
    const a = await onglet("A", S, B, AN), b = await onglet("B", S, B, AN);
    await a(E(ALT, "x1")); await b(E(NEU, "x1")); await b(E(ALT, "x2"));
    expect(S.fakten.get(ID("x1"))).toEqual({ frist: NEU, offen: true });
    expect(S.fakten.get(ID("x2"))).toEqual({ frist: ALT, offen: true });
    expect([...B.m.keys()].sort()).toEqual(["v2:zwei_tabs_c2_1219:chat_problem|baustelle|x1", "v2:zwei_tabs_c2_1219:chat_problem|baustelle|x2"]);
  });
  it("navigateur sans stockage ni verrous : l'appel d'hier (rien n'est bloqué)", async () => {
    const S = server();
    vi.resetModules();
    globalThis.window = {}; globalThis.navigator = {};
    const { schalterLeserSetzen } = await import("../../../../lib/schalterKarte.js");
    schalterLeserSetzen(() => AN);
    const { einmalTorSetzen } = await import("../einmal.js");
    einmalTorSetzen({ rpc: S.rpcFuer("A") });
    const m = await import("../chatEreignis.js");
    expect(await m.chatEreignisMelden(E(NEU))).toMatchObject({ id: ID() });
  });
});

describe("③ istNeuer · ④ pureté", () => {
  it("l'ordre des frist", async () => {
    const { istNeuer, OHNE } = await import("../zweiTabs.js");
    expect(istNeuer(NEU, null)).toBe(true);
    expect(istNeuer(ALT, NEU)).toBe(false);
    expect(istNeuer(NEU, NEU)).toBe(false);
    expect(istNeuer(NEU, ALT)).toBe(true);
    expect(istNeuer(null, NEU)).toBe(false);
    expect(istNeuer(null, null)).toBe(true);
    expect(istNeuer(NEU, OHNE)).toBe(true);
    expect(istNeuer(null, OHNE)).toBe(false);
  });
  it("les autres RPC passent telles quelles", async () => {
    const { gesichertesRpc } = await import("../zweiTabs.js");
    const B = browser();
    const rpc = vi.fn(async () => 7);
    expect(await gesichertesRpc(rpc, B)("zwilling_buero_offen_lesen", {})).toBe(7);
    expect(B.zug).toEqual({ get: 0, set: 0, lock: 0 });
  });
  it("zweiTabs.js n'importe que la carte des interrupteurs", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/v2/kanal/zweiTabs.js"), "utf8");
    expect([...src.matchAll(/^import .* from "([^"]+)";/gm)].map((m) => m[1])).toEqual(["../../../lib/schalterKarte.js"]);
  });
});
