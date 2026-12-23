// ============================================================
//  23.12.2026 · A5-MITTEILUNGEN — 106 APPELS À `notify` EN UNE MINUTE.
//  Le vrai repository, carte des clés non lue (donc backend « kv »), le vrai
//  magasin en mémoire ; seul le client Supabase est un faux, qui compte et qui
//  tient une petite table : quelle_id → contenu, « à l'identique = rien ».
//  Avant la correction : une cloche posée ou retirée = un appel, jamais rejoué.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const S = vi.hoisted(() => ({ rufe: [], tisch: new Map(), geklingelt: [], tot: null, verweigert: () => false, tuerFehlt: false, reset() { Object.assign(this, { rufe: [], tisch: new Map(), geklingelt: [], tot: null, verweigert: () => false, tuerFehlt: false }); } }));
vi.mock("../../../supabase.js", () => {
  const inhalt = (n) => JSON.stringify([n.an, n.typ, n.titel, n.text]);
  const legen = (n) => { if (S.tisch.get(n.id) !== inhalt(n)) { S.tisch.set(n.id, inhalt(n)); S.geklingelt.push(n.id); } };
  const fehler = (status, code, message) => ({ data: null, error: { code, message }, status });
  return { supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: "u1" } } } }) },
    functions: { invoke: async (nom, { body }) => {
      S.rufe.push({ tuer: nom + (body.aktion ? ":zurueck" : ""), n: body.ids ? body.ids.length : 1, t: Date.now() });
      if (S.tot) return { data: null, error: { context: { status: S.tot } } };
      if (body.ids) body.ids.forEach((i) => S.tisch.delete(i)); else legen(body);
      return { data: { ok: true }, error: null };
    } },
    rpc: async (nom, a = {}) => {
      if (nom === "push_kette_bereit") return S.tot ? fehler(S.tot, "PGRST002", "Could not query the database") : { data: { bereit: true, eingerichtet: true }, error: null, status: 200 };
      if (nom !== "glocke_senden" && nom !== "glocke_zurueckziehen") return { data: null, error: null, status: 200 };
      S.rufe.push({ tuer: nom, n: (a.p_liste || a.p_ids).length, t: Date.now() });
      if (S.tuerFehlt) return fehler(404, "PGRST202", "Could not find the function");
      if (S.tot) return fehler(S.tot, "PGRST002", "Could not query the database for the schema cache. Retrying.");
      if (a.p_ids) { a.p_ids.forEach((i) => S.tisch.delete(i)); return { data: a.p_ids.length, error: null, status: 200 }; }
      if (a.p_liste.some(S.verweigert)) return fehler(403, "42501", "Keine Berechtigung");
      a.p_liste.forEach(legen); return { data: { geschrieben: a.p_liste.length, empfaenger: a.p_liste.length }, error: null, status: 200 };
    },
  } };
});

const SP = {}; const fenster = [];
const cloche = (i, mehr = {}) => ({ id: "fz-tuev:" + i, an: "ma:m" + (i % 20), typ: "fz_tuev", titel: "TÜV fällig", text: "Fahrzeug " + i, prioritaet: "wichtig", ...mehr });
const LISTE = Array.from({ length: 106 }, (_, i) => cloche(i));
let storage;
/** Un onglet : son propre module, le même appareil (localStorage). */
async function reiter() {
  vi.resetModules();
  storage = await import("../../../lib/storage.js"); storage.setDemo(false); for (const k of Object.keys(storage.MEM)) delete storage.MEM[k];
  const r = await import("../repository.js"); r._pushKetteVergessen(); return r;
}
const vor = (ms) => vi.advanceTimersByTimeAsync(ms);
const proMinute = () => Math.max(0, ...S.rufe.map((x) => S.rufe.filter((y) => y.t >= x.t && y.t < x.t + 60_000).length));

beforeEach(() => {
  S.reset(); for (const k of Object.keys(SP)) delete SP[k]; fenster.length = 0;
  vi.stubEnv("VITE_VAPID_PUBLIC_KEY", "B" + "A".repeat(86));
  vi.stubGlobal("window", { localStorage: { getItem: (k) => SP[k] ?? null, setItem: (k, v) => { SP[k] = String(v); }, removeItem: (k) => { delete SP[k]; } }, addEventListener: (n, f) => fenster.push([n, f]), removeEventListener() {}, dispatchEvent() {} });
  vi.useFakeTimers(); vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("A5 · la cloche part en lot", () => {
  it("① une vue qui émet 106 cloches : un ou deux appels, chacune posée une fois", async () => {
    const { notificationsRepository: N } = await reiter();
    await N.sendeAlle(LISTE); await vor(10_000);
    expect(S.rufe.length).toBeLessThanOrEqual(2);
    expect(S.geklingelt.length).toBe(106); expect(new Set(S.geklingelt).size).toBe(106);
  });
  it("② le même geste, une cloche après l'autre (boucle d'une vue) : au plus un appel par seconde, rien de perdu", async () => {
    const { notificationsRepository: N } = await reiter();
    await Promise.all(LISTE.map((n) => N.sende(n))); await vor(10_000);
    expect(S.rufe.length).toBeLessThanOrEqual(4);
    expect(new Set(S.geklingelt).size).toBe(106); expect(S.geklingelt.length).toBe(106);
  });
  it("③ une seule cloche part tout de suite", async () => {
    const { notificationsRepository: N } = await reiter();
    await N.sende(cloche(1)); await vor(50);
    expect(S.geklingelt).toEqual(["fz-tuev:1"]);
  });
  it("④ 106 retraits un par un : regroupés", async () => {
    const { notificationsRepository: N } = await reiter();
    await N.sendeAlle(LISTE); await vor(10_000); S.rufe = [];
    await Promise.all(LISTE.map((n) => N.zurueckziehen(n.id))); await vor(10_000);
    expect(S.rufe.length).toBeLessThanOrEqual(4); expect(S.tisch.size).toBe(0);
  });
  it("⑤ posée puis retirée avant le départ : elle ne sonne pas ; retirée puis reposée : elle reste", async () => {
    const { notificationsRepository: N } = await reiter();
    await N.sende(cloche(1)); await vor(50);
    await N.sende(cloche(2)); await N.zurueckziehen("fz-tuev:2"); await N.zurueckziehen("fz-tuev:1"); await N.sende(cloche(1, { text: "neu" })); await vor(10_000);
    expect(S.geklingelt).not.toContain("fz-tuev:2"); expect([...S.tisch.keys()]).toEqual(["fz-tuev:1"]); expect(S.tisch.get("fz-tuev:1")).toContain("neu");
  });
  it("⑥ serveur en 503 : 2, 6, 18, 54, 120 s puis stop ; rien de perdu, tout part au retour, une seule fois", async () => {
    const r = await reiter(); S.tot = 503;
    await r.notificationsRepository.sendeAlle(LISTE.slice(0, 50)); await vor(3_600_000);
    expect(S.rufe.length).toBeLessThanOrEqual(6); expect(proMinute()).toBeLessThanOrEqual(5);
    S.tot = null; await r.glockenNachholen(); await vor(10_000);
    expect(S.geklingelt.length).toBe(50); expect(new Set(S.geklingelt).size).toBe(50);
    await r.glockenNachholen(); await vor(200_000); expect(S.geklingelt.length).toBe(50);
  });
  it("⑦ le serveur revient pendant les essais : le lot part seul, sans rien laisser en attente", async () => {
    const r = await reiter(); S.tot = 503;
    await r.notificationsRepository.sendeAlle(LISTE.slice(0, 50)); await vor(9_000); S.tot = null; await vor(60_000);
    expect(S.geklingelt.length).toBe(50); expect(SP["josan.glocke.warteschlange"] || "[]").toBe("[]");
  });
  it("⑧ deux onglets, la même vue : deux fois moins de quatre appels, une seule cloche", async () => {
    const a = await reiter(); await a.notificationsRepository.sendeAlle(LISTE);
    const b = await reiter(); await b.notificationsRepository.sendeAlle(LISTE); await vor(10_000);
    expect(S.rufe.length).toBeLessThanOrEqual(4); expect(S.geklingelt.length).toBe(106);
  });
  it("⑨ une cloche refusée ne fait pas tomber les 49 autres ; elle seule passe par notify", async () => {
    const { notificationsRepository: N } = await reiter(); S.verweigert = (n) => n.id === "fz-tuev:7";
    await N.sendeAlle(LISTE.slice(0, 50)); await vor(120_000);
    expect(new Set(S.geklingelt).size).toBe(50); expect(S.geklingelt.length).toBe(50);
    expect(S.rufe.filter((x) => x.tuer === "notify").length).toBeLessThanOrEqual(4);
  });
  it("⑩ tout est refusé, ou la porte de lot manque : jamais plus de 70 appels par minute, rien de perdu", async () => {
    for (const art of ["verweigert", "tuerFehlt"]) {
      S.reset(); const { notificationsRepository: N } = await reiter(); if (art === "verweigert") S.verweigert = () => true; else S.tuerFehlt = true;
      await N.sendeAlle(LISTE); await vor(300_000);
      expect(proMinute(), art).toBeLessThanOrEqual(70); expect(new Set(S.geklingelt).size, art).toBe(106); expect(S.geklingelt.length, art).toBe(106);
    }
  });
  it("⑪ l'onglet se ferme pendant l'attente : la cloche reste sur l'appareil et part à l'ouverture suivante", async () => {
    const r = await reiter(); S.tot = 503;
    await r.notificationsRepository.sende(cloche(1)); await vor(100);
    fenster.filter(([n]) => n === "pagehide").forEach(([, f]) => f()); await vor(10); vi.clearAllTimers(); S.tot = null; expect(S.geklingelt).toEqual([]);
    const b = await reiter(); await b.glockenNachholen(); expect(S.geklingelt).toEqual(["fz-tuev:1"]);
  });
  it("⑫ chemin normal (glocke_senden) : un 503 qui porte un code est gardé, un vrai refus non", async () => {
    const w = await import("../warteschlange.js");
    expect(w.istVorlaeufig(w.mitStatus({ code: "PGRST002", message: "Could not query" }, 503))).toBe(true);
    expect(w.istVorlaeufig(w.mitStatus({ code: "42501", message: "nein" }, 403))).toBe(false);
  });
  it("⑬ la file de l'appareil : 106 gestes gardés hors réseau repartent en deux appels, dans l'ordre", async () => {
    const w = await import("../warteschlange.js"); const appels = [];
    LISTE.forEach((n, i) => w.merken("u1", [n], Date.now() + i));
    const r = await w.abspielen({ uid: "u1", senden: async (l) => { appels.push(l.map((n) => n.id)); return { error: null }; } });
    expect(appels.map((l) => l.length)).toEqual([100, 6]); expect(appels.flat()).toEqual(LISTE.map((n) => n.id)); expect(r.gesendet).toBe(106); expect(w.anzahl()).toBe(0);
  });
  it("⑭ la file : une cloche refusée, ou qui casse le serveur (500), n'emporte pas les autres ; en 503 un seul appel, tout reste", async () => {
    const w = await import("../warteschlange.js"); const da = [];
    const spiel = (fehler) => w.abspielen({ uid: "u1", senden: async (l) => { spiel.n++; if (fehler && l.some((n) => n.id === "fz-tuev:3")) return fehler; da.push(...l.map((n) => n.id)); return { error: null }; } });
    LISTE.slice(0, 10).forEach((n) => w.merken("u1", [n])); spiel.n = 0;
    expect(await spiel({ error: { message: "upstream" }, status: 503 })).toMatchObject({ gesendet: 0, offen: 10 }); expect(spiel.n).toBe(1); expect(w.anzahl()).toBe(10);
    expect(await spiel({ error: { code: "XX000", message: "kaputt" }, status: 500 })).toMatchObject({ gesendet: 9, offen: 1 });
    expect(await spiel({ error: { code: "42501", message: "nein" }, status: 403 })).toMatchObject({ gesendet: 0, verworfen: 1 });
    expect(da.length).toBe(9); expect(w.anzahl()).toBe(0);
  });
});
