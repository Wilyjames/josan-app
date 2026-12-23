// 23.12.2026 · K11 — le renouvellement de session suspendu (fix:sitzung_haengt_1223) : suspendu, lent, cassé, deux onglets.
// Le VRAI client auth-js ; le serveur joué révoque la famille à la réutilisation d'un jeton, comme Supabase. Données inventées.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { AuthClient } from "@supabase/auth-js";
import { sitzungErneuernFetch, SPERRE_MS } from "../sitzungErneuern.js";
import { sitzungTotMelden, sitzungErzwungen, sitzungNurAusfall, sitzungWiederDa, SITZUNG_SCHONFRIST_MS } from "../sitzung-tot.js";

const URL_A = "https://bank.invalid/auth/v1", KEY = "sb-bank-auth-token", s = () => Math.floor(Date.now() / 1000);
const sitzung = (n, ab = 3600) => ({ access_token: "a" + n, refresh_token: "r" + n, token_type: "bearer", expires_in: ab, expires_at: s() + ab, user: { id: "u-1", aud: "authenticated" } });
/** navigator.locks, exclusif, avec `signal` et `steal`. */
function locks() {
  let halter = null; const reihe = [];
  const weiter = () => { if (halter || !reihe.length) return; const w = reihe.shift(); los(w); };
  const los = (w) => { halter = w; Promise.resolve().then(() => w.fn({})).then((x) => { if (halter === w) { halter = null; w.ok(x); weiter(); } }, (e) => { if (halter === w) { halter = null; w.nein(e); weiter(); } }); };
  return { request: (name, opt, fn) => new Promise((ok, nein) => { const w = { fn, ok, nein };
    if (opt.steal) { if (halter) { const alt = halter; halter = null; alt.nein(new DOMException("gestohlen", "AbortError")); } los(w); return; }
    if (opt.signal) opt.signal.addEventListener("abort", () => { const i = reihe.indexOf(w); if (i >= 0) { reihe.splice(i, 1); nein(new DOMException("ab", "AbortError")); } });
    reihe.push(w); weiter(); }) };
}
let magazin, server, sperre, an, kann, ereignisse;
/** `wie(n)` : « ok », « haengt », « verloren » (le serveur renouvelle, la réponse ne vient pas), « bricht », « nein », ou des ms de lenteur. */
const netz = async (u, o) => {
  const t = JSON.parse(o.body).refresh_token, n = server.rufe.push(t); server.offen += 1; server.zugleich = Math.max(server.zugleich, server.offen);
  const zu = new Promise((_, nein) => o.signal && o.signal.addEventListener("abort", () => nein(new DOMException("ab", "AbortError")))); zu.catch(() => {});
  try {
    const wie = server.wie(n); if (wie === "bricht") throw new TypeError("Failed to fetch"); if (wie === "haengt") await Promise.race([zu, new Promise(() => {})]); if (typeof wie === "number") await Promise.race([zu, new Promise((ok) => setTimeout(ok, wie))]);
    if (wie === "nein") return new Response(JSON.stringify({ code: 400, error_code: "refresh_token_not_found", msg: "Invalid Refresh Token" }), { status: 400 });
    if (t !== server.aktiv && t !== server.eltern) { server.gesperrt = true; return new Response(JSON.stringify({ code: 400, error_code: "refresh_token_already_used", msg: "Already Used" }), { status: 400 }); }
    if (t === server.aktiv) { server.eltern = t; server.aktiv = "r" + (++server.nr); }
    if (wie === "verloren") await Promise.race([zu, new Promise(() => {})]);
    return new Response(JSON.stringify(sitzung(server.nr)), { status: 200, headers: { "Content-Type": "application/json" } });
  } finally { server.offen -= 1; }
};
const reiter = () => { const c = new AuthClient({ url: URL_A, storageKey: KEY, autoRefreshToken: false, detectSessionInUrl: false, storage: { getItem: (k) => magazin.get(k) ?? null, setItem: (k, v) => magazin.set(k, v), removeItem: (k) => magazin.delete(k) },
  fetch: sitzungErneuernFetch(netz, { gespeichert: () => JSON.parse(magazin.get(KEY) || "null"), an: () => an, sperre: () => sperre, kann: () => kann, zufall: () => 0 }) }); c.onAuthStateChange((e) => ereignisse.push(e)); return c; };
const holen = (c) => { const z = { fertig: false }; c.getSession().then(({ data, error }) => { Object.assign(z, { fertig: true, t: data.session && data.session.refresh_token, error }); }); return z; };
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-23T08:00:00Z")); an = true; kann = true; ereignisse = []; sperre = locks(); magazin = new Map([[KEY, JSON.stringify(sitzung(1, -60))]]); server = { rufe: [], offen: 0, zugleich: 0, nr: 1, aktiv: "r1", eltern: null, wie: () => "ok" }; vi.spyOn(console, "error").mockImplementation(() => {}); });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });
const heil = () => { expect(server.zugleich).toBeLessThan(2); expect(server.gesperrt).toBeUndefined(); expect(ereignisse).not.toContain("SIGNED_OUT"); };

describe("renouvellement de session suspendu", () => {
  it("clé AUS : suspendu sans fin, comme hier, un seul envoi", async () => { an = false; server.wie = (n) => (n === 1 ? "haengt" : "ok"); const z = holen(reiter()); await vi.advanceTimersByTimeAsync(600_000); expect(z.fertig).toBe(false); expect(server.rufe).toEqual(["r1"]); });
  it("suspendu : coupé à 20 s, renvoyé, la session arrive ; rien d'effacé", async () => { server.wie = (n) => (n === 1 ? "haengt" : "ok"); const z = holen(reiter()); await vi.advanceTimersByTimeAsync(19_000); expect(server.rufe).toHaveLength(1); expect(magazin.has(KEY)).toBe(true); await vi.advanceTimersByTimeAsync(4000); expect(z).toMatchObject({ fertig: true, t: "r2" }); heil(); });
  it("panne longue : l'app n'entend jamais « échec », la session reste sur l'appareil, puis arrive", async () => { let tot = true; server.wie = () => (tot ? "haengt" : "ok"); const z = holen(reiter()); await vi.advanceTimersByTimeAsync(600_000); expect(z.fertig).toBe(false); expect(JSON.parse(magazin.get(KEY)).refresh_token).toBe("r1"); expect(server.rufe.length).toBeLessThan(13); tot = false; await vi.advanceTimersByTimeAsync(70_000); expect(z.t).toBe("r2"); heil(); });
  it("réponse perdue : le serveur avait renouvelé ; le même jeton rend le jeton actif", async () => { server.wie = (n) => (n === 1 ? "verloren" : "ok"); const z = holen(reiter()); await vi.advanceTimersByTimeAsync(23_000); expect(z.t).toBe("r2"); expect(server.nr).toBe(2); heil(); });
  it("lent : 15 s attendues en un envoi ; 25 s, le deuxième aboutit", async () => {
    server.wie = () => 15_000; const z = holen(reiter()); await vi.advanceTimersByTimeAsync(15_100); expect(z.t).toBe("r2"); expect(server.rufe).toHaveLength(1); heil();
    magazin.set(KEY, JSON.stringify({ ...sitzung(2, -60) })); server.rufe = []; server.wie = () => 25_000; const y = holen(reiter()); await vi.advanceTimersByTimeAsync(50_000); expect(y.t).toBe("r3"); expect(server.rufe).toHaveLength(2); heil();
  });
  it("cassé : l'erreur du réseau passe, auth-js retente comme hier", async () => { server.wie = (n) => (n === 1 ? "bricht" : "ok"); const z = holen(reiter()); await vi.advanceTimersByTimeAsync(500); expect(z.t).toBe("r2"); heil(); });
  it("refus du serveur : jamais renvoyé", async () => { server.wie = () => "nein"; const z = holen(reiter()); await vi.advanceTimersByTimeAsync(120_000); expect(z).toMatchObject({ fertig: true, t: null }); expect(server.rufe).toHaveLength(1); });
  it("deux onglets : un seul envoi, les deux ont la même session", async () => { server.wie = () => 2000; const a = holen(reiter()), b = holen(reiter()); await vi.advanceTimersByTimeAsync(8000); expect(server.rufe).toEqual(["r1"]); expect(a.t).toBe("r2"); expect(b.fertig).toBe(true); expect(JSON.parse(magazin.get(KEY)).refresh_token).toBe("r2"); const c = holen(reiter()); await vi.advanceTimersByTimeAsync(10); expect(c.t).toBe("r2"); heil(); });
  it("serveur sans rotation (même jeton rendu) : le deuxième onglet n'envoie rien non plus", async () => { sperre = locks(); const rufe = []; const f = () => sitzungErneuernFetch(async (u, o) => { rufe.push(o.body); const n = sitzung(1); n.access_token = "neu"; setTimeout(() => magazin.set(KEY, JSON.stringify(n)), 5); return new Response(JSON.stringify(n), { status: 200 }); }, { gespeichert: () => JSON.parse(magazin.get(KEY) || "null"), an: () => true, sperre: () => sperre, kann: () => true });
    const o = { body: '{"refresh_token":"r1"}' }, u = URL_A + "/token?grant_type=refresh_token", r = Promise.all([f()(u, o), f()(u, o)]); await vi.advanceTimersByTimeAsync(4000); expect(rufe).toHaveLength(1); for (const a of await r) expect((await a.json()).access_token).toBe("neu"); });
  it("deux onglets, premier envoi suspendu : jamais deux envois ensemble, un seul renouvellement", async () => { server.wie = (n) => (n === 1 ? "haengt" : "ok"); const a = holen(reiter()), b = holen(reiter()); await vi.advanceTimersByTimeAsync(40_000); expect([a.fertig, b.fertig]).toEqual([true, true]); expect(server.nr).toBe(2); expect(JSON.parse(magazin.get(KEY)).refresh_token).toBe("r2"); heil(); });
  it("un onglet gelé tient le verrou : repris au bout de 75 s", async () => { sperre.request("x", {}, () => new Promise(() => {})).catch(() => {}); const z = holen(reiter()); await vi.advanceTimersByTimeAsync(SPERRE_MS - 1000); expect(server.rufe).toHaveLength(0); await vi.advanceTimersByTimeAsync(2000); expect(z.t).toBe("r2"); heil(); });
  it("page cachée : pas de nouvel envoi ; quitté entre-temps : le jeton ne repart pas", async () => {
    server.wie = () => "haengt"; kann = false; const z = holen(reiter()); await vi.advanceTimersByTimeAsync(300_000); expect(server.rufe).toHaveLength(1); magazin.delete(KEY); kann = true; await vi.advanceTimersByTimeAsync(40_000); expect(server.rufe).toHaveLength(1); expect(z).toMatchObject({ fertig: true, t: null });
  });
  it("les autres requêtes, et un navigateur sans verrou : le chemin d'hier", async () => { const w = vi.fn(async () => "x"); const f = (sp) => sitzungErneuernFetch(w, { gespeichert: () => null, an: () => true, sperre: () => sp }); const o = { body: '{"refresh_token":"r1"}' }; await f(sperre)("https://x/auth/v1/token?grant_type=password", o); await f(sperre)("https://x/rest/v1/profiles", undefined); await f(null)("https://x/auth/v1/token?grant_type=refresh_token", o); expect(w.mock.calls.map((c) => c[1])).toEqual([o, undefined, o]); });
});

describe("jeton expiré pendant la coupure : personne n'est déconnecté au retour", () => {
  /** La porte de supabase.js#sitzungBeenden, jouée : `folge` = ce que rend chaque renouvellement. */
  const porte = (folge, an) => { const z = { zu: 0, erneuert: 0 }; globalThis.window = { storage: { sitzungBeenden: async () => { if (sitzungErzwungen()) { z.zu += 1; return true; } z.erneuert += 1; const w = folge.shift(); if (w === "ausfall" && an) sitzungNurAusfall(); return w === "nein"; } } }; return z; };
  const vierhundertEins = async () => { sitzungTotMelden(); await vi.advanceTimersByTimeAsync(SITZUNG_SCHONFRIST_MS + 100); };
  let alt; beforeEach(() => { alt = globalThis.window; sitzungWiederDa(); }); afterEach(() => { sitzungWiederDa(); if (alt === undefined) delete globalThis.window; else globalThis.window = alt; });
  it("clé AUS : comme hier, le 401 après un renouvellement tombé ferme la session", async () => { const z = porte(["ausfall", "ok"], false); await vierhundertEins(); await vierhundertEins(); expect(z).toEqual({ zu: 1, erneuert: 1 }); });
  it("clé AN : le réseau n'a pas répondu, le 401 suivant redemande un renouvellement ; un seul par Schonfrist", async () => { const z = porte(["ausfall", "ausfall", "ok"], true); for (let i = 0; i < 50; i++) sitzungTotMelden(); await vi.advanceTimersByTimeAsync(SITZUNG_SCHONFRIST_MS + 100); expect(z).toEqual({ zu: 0, erneuert: 1 }); await vierhundertEins(); await vierhundertEins(); expect(z).toEqual({ zu: 0, erneuert: 3 }); });
  it("clé AN : renouvelé sans effet (401 encore) ferme toujours ; un refus du serveur aussi", async () => { const z = porte(["ok"], true); await vierhundertEins(); await vierhundertEins(); expect(z).toEqual({ zu: 1, erneuert: 1 }); sitzungWiederDa(); const y = porte(["ausfall", "nein"], true); await vierhundertEins(); await vierhundertEins(); expect(y).toEqual({ zu: 0, erneuert: 2 }); });
});
