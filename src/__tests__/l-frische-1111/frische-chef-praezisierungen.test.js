// LOT FRAÎCHEUR — les précisions du chef (11.11) :
// ① changement de compte : TOUT est vidé ; déconnexion puis reconnexion d'un autre compte à moins de 15 s = 1 requête ;
// ② une réponse en erreur n'est jamais resservie ; ③ ÉTEINT, le fetch est strictement l'appel d'avant
//    (même nombre d'appels, même objet de réponse, aucun clone, aucun écouteur ni minuterie ajoutés).
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
let an = true;
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => an && d === "lesen:frische_15s" }));
const API = "http://api.bank.localhost:54391/rest/v1/rpc/";
let echtesFenster, koepfe, m, F;
beforeEach(async () => {
  an = true; vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-11T10:00:00Z"));
  koepfe = 0; echtesFenster = globalThis.window;
  globalThis.window = { storage: { async get() { return null; }, async set() { return { version: 8 }; }, async kopf() { koepfe++; return { da: true, version: 7, am: "t" }; } } };
  m = await import("../../lib/storage.js"); m.setDemo(false); m.kontoWerteVergessen();
  F = await import("../../lib/frische.js");
});
afterEach(() => { an = false; globalThis.window = echtesFenster; vi.useRealTimers(); vi.restoreAllMocks(); });
describe("① changement de compte", () => {
  it("déconnexion puis reconnexion d'un AUTRE compte à 5 s : tout le cache est vidé, 1 requête par clé (tête et portes, même jeton compris)", async () => {
    let rpcs = 0;
    const f = F.frischeFetch(async () => { rpcs++; return new Response("{}", { status: 200 }); });
    const lies = (n) => f(API + n, { method: "POST", body: "{}", headers: { Authorization: "Bearer x" } });
    await m.sKopf("state:dokumente"); await lies("team_alle_lesen"); await lies("dispo_team_konten");
    expect(F._frischeZustand().n).toBe(3);
    m.kontoWerteVergessen();   // AuthGate.jsx:422/449/920 : déconnexion
    expect(F._frischeZustand().n).toBe(0);
    vi.setSystemTime(new Date("2026-11-11T10:00:05Z"));
    m.kontoWerteVergessen();   // reconnexion d'un autre compte (storage.js werteKontoAngleichen)
    await m.sKopf("state:dokumente"); await lies("team_alle_lesen"); await lies("dispo_team_konten");
    expect([koepfe, rpcs]).toEqual([2, 4]);
  });
  it("une lecture partie avant le changement de compte ne sert pas le compte suivant", async () => {
    let los; const halt = new Promise((r) => { los = r; }); let rpcs = 0;
    const f = F.frischeFetch(async () => { rpcs++; await halt; return new Response("{\"wer\":\"a\"}", { status: 200 }); });
    const p = f(API + "team_alle_lesen", { method: "POST", body: "{}" });
    m.kontoWerteVergessen();
    los(); await p;
    expect(F._frischeZustand().n).toBe(0);
    await f(API + "team_alle_lesen", { method: "POST", body: "{}" });
    expect(rpcs).toBe(2);
  });
});
describe("② une réponse en erreur n'est jamais resservie", () => {
  it("rpc en 500, 401, 404, puis réseau tombé (rejet) : chaque appel repart, rien n'est gardé", async () => {
    let n = 0; const codes = [500, 401, 404];
    const f = F.frischeFetch(async () => { n++; if (n > codes.length) throw new TypeError("Failed to fetch"); return new Response("{\"message\":\"x\"}", { status: codes[n - 1] }); });
    for (let i = 0; i < 3; i++) expect((await f(API + "team_alle_lesen", { method: "POST", body: "{}" })).ok).toBe(false);
    await expect(f(API + "team_alle_lesen", { method: "POST", body: "{}" })).rejects.toThrow("Failed to fetch");
    await expect(f(API + "team_alle_lesen", { method: "POST", body: "{}" })).rejects.toThrow("Failed to fetch");
    expect([n, F._frischeZustand().n]).toEqual([5, 0]);
  });
  it("les appelants partagés d'une lecture en vol qui échoue reçoivent l'erreur ; l'appel suivant repart", async () => {
    let n = 0;
    const f = F.frischeFetch(async () => { n++; if (n === 1) throw new TypeError("Failed to fetch"); return new Response("{}", { status: 200 }); });
    const r = await Promise.allSettled([f(API + "team_alle_lesen", { method: "POST", body: "{}" }), f(API + "team_alle_lesen", { method: "POST", body: "{}" })]);
    expect(r.map((x) => x.status)).toEqual(["rejected", "rejected"]);
    expect((await f(API + "team_alle_lesen", { method: "POST", body: "{}" })).ok).toBe(true);
    expect(n).toBe(2);
  });
  it("la tête : lecture qui jette (sKopf → null) n'est pas resservie", async () => {
    globalThis.window.storage.kopf = async () => { koepfe++; throw new Error("netz"); };
    expect(await m.sKopf("state:dokumente")).toBe(null);
    expect(await m.sKopf("state:dokumente")).toBe(null);
    expect(koepfe).toBe(2);
  });
});
describe("③ ÉTEINT : strictement l'appel d'avant", () => {
  it("même nombre d'appels à fetch, même objet de réponse (pas de clone), aucun écouteur ni minuterie", async () => {
    an = false;
    const reps = []; const appels = [];
    const basis = (u, o) => { appels.push([u, o]); const r = new Response("{}", { status: 200 }); reps.push(r); return Promise.resolve(r); };
    const f = F.frischeFetch(basis);
    const doc = globalThis.document; const ecoute = vi.fn();
    globalThis.document = { visibilityState: "visible", addEventListener: ecoute };
    const st = vi.spyOn(globalThis, "setTimeout"); const si = vi.spyOn(globalThis, "setInterval");
    try {
      const o = { method: "POST", body: "{}", headers: { Authorization: "Bearer x" } };
      const a = await f(API + "team_alle_lesen", o);
      const b = await f(API + "team_alle_lesen", o);
      const c = await f(API + "team_alle_senden", o);
      const d = await f("http://api.bank.localhost:54391/rest/v1/app_state?key=eq.x", undefined);
      expect(appels.length).toBe(4);
      expect([a === reps[0], b === reps[1], c === reps[2], d === reps[3]]).toEqual([true, true, true, true]);
      expect(appels[0][1]).toBe(o);
      expect(a.bodyUsed).toBe(false);
      expect(ecoute).not.toHaveBeenCalled();
      expect(st).not.toHaveBeenCalled(); expect(si).not.toHaveBeenCalled();
      expect(F._frischeZustand().n).toBe(0);
    } finally { globalThis.document = doc; }
  });
  it("frischLesen éteint rend la promesse même de `lesen()`", async () => {
    an = false;
    const p = Promise.resolve(1);
    expect(F.frischLesen("x", () => p)).toBe(p);
  });
});
