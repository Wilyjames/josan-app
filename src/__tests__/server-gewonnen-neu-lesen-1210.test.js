// ============================================================
//  M3 · 10.12.2026 — sync:server_gewonnen_neu_lesen_1210 : quand la fusion d'une saisie en file laisse le SERVEUR
//  gagner, l'écran relit la clé (relecture ciblée posée par l'App) ; quand ta saisie gagne, ou clé AUS : rien.
//  Le cadre (magasin versionné) est celui de urgence-2210-nichts-wartet-auf-ok.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const NETZ = () => new TypeError("Failed to fetch");
const VERBOTEN = () => Object.assign(new Error("new row violates row-level security policy"), { status: 403, code: "42501" });

/** Un magasin qui se comporte comme `app_state` : une version par clé, et un
 *  envoi conditionnel refusé si la version a bougé. */
function welt() {
  const lager = new Map(); const sets = []; let fehler = null; const verboten = new Set();
  const teamSpeicher = {
    async get(k) {
      if (fehler) throw fehler;
      const e = lager.get(k);
      return e ? { value: e.value, version: e.version, da: true } : null;
    },
    async set(k, v, erw) {
      sets.push({ k, v, erw });
      if (fehler) throw fehler;
      if (verboten.has(k)) throw VERBOTEN();
      const e = lager.get(k);
      if (erw && erw.da && erw.v != null && (!e || e.version !== erw.v))   // comme supabase.js `kollisionsFehler`
        throw Object.assign(new Error("conflict"), { kollision: true,
          serverStand: e ? { value: e.value, version: e.version, updated_at: e.updated_at || null } : undefined });
      const version = (e ? e.version : 0) + 1;
      lager.set(k, { value: v, version });
      return { version };
    },
    sitzungBeenden() {}, subscribe() { return () => {}; },
  };
  return {
    lager, teamSpeicher,
    setsAuf: (k) => sets.filter((s) => s.k === k),
    wert: (k) => JSON.parse(lager.get(k).value),
    legeAn: (k, obj) => lager.set(k, { value: JSON.stringify(obj), version: 1 }),
    fremdSchreibt: (k, obj, um = null) => { const e = lager.get(k); lager.set(k, { value: JSON.stringify(obj), version: (e ? e.version : 0) + 1, updated_at: um }); },
    wirf: (f) => { fehler = f; }, heile: () => { fehler = null; }, verbiete: (k) => verboten.add(k),
  };
}


let W, S, L, gelesen;
async function aufbau(schalter) {
  W = welt();
  const m = new Map();
  vi.stubGlobal("window", {});
  vi.stubGlobal("localStorage", { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) });
  vi.resetModules();
  S = await import("../lib/storage.js");
  L = await import("../lib/leseFehler.js");
  (await import("../lib/schalterKarte.js")).schalterLeserSetzen(() => ({ ...(schalter || {}) }));
  gelesen = [];
  L.leseFehlerRelesenSetzen((keys) => { gelesen.push(...keys); });
  S.setDemo(false);
  window.storage = W.teamSpeicher;
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });
const pause = () => new Promise((r) => setTimeout(r, 5));
const K = "plan:week:07.12-13.12.26";
const AN = { "sync:server_gewonnen_neu_lesen_1210": "an" };

async function serverGewinnt() {
  W.legeAn(K, { tag: "07.12-13.12.26", n: 1 });
  await S.sGet(K, null);
  W.wirf(NETZ());
  await S.sSet(K, { tag: "07.12-13.12.26", n: 2 });                         // ma saisie, en file
  W.heile();
  W.fremdSchreibt(K, { tag: "07.12-13.12.26", n: 3 }, new Date(Date.now() + 60_000).toISOString());   // le bureau, PLUS TARD
  const r = await S.ausstandSenden();
  await pause();
  return r;
}
async function meinsGewinnt() {
  W.legeAn(K, { tag: "07.12-13.12.26", n: 1 });
  await S.sGet(K, null);
  W.wirf(NETZ());
  await S.sSet(K, { tag: "07.12-13.12.26", n: 2 });
  W.heile();
  W.fremdSchreibt(K, { tag: "07.12-13.12.26", n: 3 });                      // sans heure : ma saisie gagne
  const r = await S.ausstandSenden();
  await pause();
  return r;
}

describe("sync:server_gewonnen_neu_lesen_1210", () => {
  it("le nom de la clé", async () => {
    await aufbau({});
    expect(S.SERVER_GEWONNEN_SCHALTER).toBe("sync:server_gewonnen_neu_lesen_1210");
  });
  it("AN : le serveur gagne → l'écran relit la clé", async () => {
    await aufbau(AN);
    expect((await serverGewinnt()).gesendet).toBe(1);
    expect(W.wert(K).n, "le serveur garde sa valeur").toBe(3);
    expect(gelesen).toEqual([K]);
    expect(JSON.parse(S.ueberschriebeneWerte()[K].at(-1).json).n, "ta saisie reste sur l'appareil").toBe(2);
  });
  it("AUS : le serveur gagne → aucune relecture (comme avant)", async () => {
    await aufbau({});
    expect((await serverGewinnt()).gesendet).toBe(1);
    expect(W.wert(K).n).toBe(3);
    expect(gelesen).toEqual([]);
  });
  it("AN : ta saisie gagne → aucune relecture", async () => {
    await aufbau(AN);
    expect((await meinsGewinnt()).gesendet).toBe(1);
    expect(W.wert(K).n).toBe(2);
    expect(gelesen).toEqual([]);
  });
  it("AN : sans relecture posée (banc, rendu serveur) → rien ne casse", async () => {
    await aufbau(AN);
    L.leseFehlerRelesenSetzen(null);
    expect((await serverGewinnt()).gesendet).toBe(1);
  });
});
