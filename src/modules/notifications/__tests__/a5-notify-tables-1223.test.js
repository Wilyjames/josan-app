// ============================================================
//  23.12.2026 · A5-MITTEILUNGEN — RÉGLAGES LUS (« tables »), CENT CLOCHES D'UN COUP ; ET UNE PORTE QUI RÉPOND 500.
//  Le vrai repository et la vraie file ; le client Supabase est un faux qui compte. Données inventées.
//  Avant : 106 cloches posées une par une = 106 questions et 106 envois ; en 500, la file repartait geste par geste (296 appels en une minute).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { buendler } from "../buendeln.js";

const S = vi.hoisted(() => ({}));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), backendFuer: () => "tables", konfigBereit: () => null, karteFehlt: () => false, kvAus: () => true }));
vi.mock("../../../supabase.js", () => {
  const inhalt = (n) => JSON.stringify([n.an, n.typ, n.titel, n.text]);
  return { supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: "u1" } } } }) },
    functions: { invoke: async () => ({ data: null, error: null }) },
    rpc: async (nom, a = {}) => {
      if (!/^glocke_(senden|unveraendert_lesen|zurueckziehen)$/.test(nom)) return { data: null, error: null, status: 200 };
      S.rufe.push({ nom, n: (a.p_liste || a.p_ids).length, t: Date.now() });
      if (S.tot || (nom === "glocke_senden" && a.p_liste.some(S.gift))) return { data: null, error: { code: "XX000", message: "kaputt" }, status: S.tot || 500 };
      if (nom === "glocke_unveraendert_lesen") return { data: { unveraendert: a.p_liste.filter((n) => S.tisch.get(n.id) === inhalt(n)).map((n) => n.id) }, error: null, status: 200 };
      if (nom === "glocke_zurueckziehen") { a.p_ids.forEach((i) => S.tisch.delete(i)); return { data: a.p_ids.length, error: null, status: 200 }; }
      if (a.p_liste.some(S.verweigert)) return { data: null, error: { code: "42501", message: "Keine Berechtigung" }, status: 403 };
      for (const n of a.p_liste) if (S.tisch.get(n.id) !== inhalt(n)) { S.tisch.set(n.id, inhalt(n)); S.geklingelt.push(n.id); }
      return { data: { geschrieben: a.p_liste.length, empfaenger: a.p_liste.length }, error: null, status: 200 };
    },
  } };
});
const SP = {};
const cloche = (i, mehr = {}) => ({ id: "fz-tuev:" + i, an: "ma:m" + (i % 20), typ: "fz_tuev", titel: "TÜV fällig", text: "Fahrzeug " + i, prioritaet: "wichtig", ...mehr });
const LISTE = Array.from({ length: 106 }, (_, i) => cloche(i));
async function reiter() { vi.resetModules(); const st = await import("../../../lib/storage.js"); st.setDemo(false); const r = await import("../repository.js"); return r; }
const vor = (ms) => vi.advanceTimersByTimeAsync(ms);
const proMinute = () => Math.max(0, ...S.rufe.map((x) => S.rufe.filter((y) => y.t >= x.t && y.t < x.t + 60_000).length));

beforeEach(() => {
  Object.assign(S, { rufe: [], tisch: new Map(), geklingelt: [], tot: null, verweigert: () => false, gift: () => false }); for (const k of Object.keys(SP)) delete SP[k];
  vi.stubGlobal("window", { localStorage: { getItem: (k) => SP[k] ?? null, setItem: (k, v) => { SP[k] = String(v); }, removeItem: (k) => { delete SP[k]; } }, addEventListener() {}, removeEventListener() {}, dispatchEvent() {} });
  vi.useFakeTimers(); vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("A5 · réglages lus : posées ensemble, parties ensemble", () => {
  it("① 106 cloches posées une par une : quatre appels au plus, chacune une fois, chaque appelant reçoit la sienne", async () => {
    const { notificationsRepository: N } = await reiter();
    const r = await Promise.all(LISTE.map((n) => N.sende(n)));
    expect(S.rufe.length).toBeLessThanOrEqual(4); expect(S.geklingelt.length).toBe(106); expect(new Set(S.geklingelt).size).toBe(106);
    expect(r.map((x) => x.id)).toEqual(LISTE.map((n) => n.id));
  });
  it("② une seule cloche : le chemin d'hier, une question, un envoi", async () => {
    const { notificationsRepository: N } = await reiter(); await N.sende(cloche(1));
    expect(S.rufe.map((x) => x.nom)).toEqual(["glocke_unveraendert_lesen", "glocke_senden"]);
  });
  it("③ une cloche refusée : les 49 autres partent, seul son appelant reçoit le refus", async () => {
    const { notificationsRepository: N } = await reiter(); S.verweigert = (n) => n.id === "fz-tuev:7";
    const r = await Promise.allSettled(LISTE.slice(0, 50).map((n) => N.sende(n)));
    expect(r.map((x, i) => (x.status === "rejected" ? i : -1)).filter((i) => i >= 0)).toEqual([7]); expect(r[7].reason.message).toMatch(/Keine Berechtigung/);
    expect(S.geklingelt.length).toBe(49); expect(S.rufe.length).toBeLessThanOrEqual(30);
  });
  it("④ la même cloche deux fois : à l'identique une fois ; changée, la dernière gagne", async () => {
    const { notificationsRepository: N } = await reiter();
    await Promise.all([N.sende(cloche(1)), N.sende(cloche(1)), N.sende(cloche(2)), N.sende(cloche(2, { text: "neu" }))]);
    expect(S.geklingelt.filter((i) => i === "fz-tuev:1").length).toBe(1); expect(S.tisch.get("fz-tuev:2")).toContain("neu");
  });
  it("⑤ l'ordre alt → neu → alt est gardé", async () => {
    const vu = []; const f = buendler({ einzeln: async (n) => { vu.push(n.t); return n; }, lot: async (l) => { vu.push(...l.map((n) => n.t)); return l; }, gleich: (a, b) => a.t === b.t });
    await Promise.all(["a", "b", "a"].map((t) => f({ id: 1, t }))); expect(vu).toEqual(["a", "b", "a"]);
  });
});
describe("A5 · la porte répond 500", () => {
  it("⑥ 106 gestes gardés, 500 sans fin, mille demandes de rejeu : 45 appels par minute au plus, rien de perdu", async () => {
    const r = await reiter(); const w = await import("../warteschlange.js"); LISTE.forEach((n, i) => w.merken("u1", [n], Date.now() + i)); S.tot = 500;
    for (let i = 0; i < 1000; i++) { await r.glockenNachholen(); await vor(300); }
    expect(proMinute()).toBeLessThanOrEqual(45); expect(w.anzahl()).toBe(106);
    S.tot = null; await vor(150_000); await r.glockenNachholen(); await vor(1000);
    expect(new Set(S.geklingelt).size).toBe(106); expect(S.geklingelt.length).toBe(106); expect(w.anzahl()).toBe(0);
  });
  it("⑦ les passages s'espacent : 2, 6, 18, 54, 120 s ; le retour du réseau n'attend pas", async () => {
    const r = await reiter(); const w = await import("../warteschlange.js"); w.merken("u1", [cloche(1)]); S.tot = 503; const t0 = Date.now();
    await r.glockenNachholen(); await vor(600_000);
    const t = S.rufe.map((x) => (x.t - t0) / 1000); expect(t.length).toBe(6);
    [2, 6, 18, 54, 120].forEach((s, i) => { const d = t[i + 1] - t[i]; expect(d).toBeGreaterThanOrEqual(s); expect(d).toBeLessThanOrEqual(s * 1.25 + 0.1); });
    await r.glockenNachholen(); S.tot = null; await r.glockenNachholen({ sofort: true }); expect(S.geklingelt).toEqual(["fz-tuev:1"]);
  });
  it("⑧ une seule cloche casse le serveur : les 105 autres partent au premier passage", async () => {
    const r = await reiter(); const w = await import("../warteschlange.js"); LISTE.slice(0, 100).forEach((n, i) => w.merken("u1", [n], Date.now() + i)); S.gift = (n) => n.id === "fz-tuev:41";
    await r.glockenNachholen(); expect(S.geklingelt.length).toBe(99); expect(S.rufe.length).toBeLessThanOrEqual(16); expect(w.anzahl()).toBe(1);
  });
});
