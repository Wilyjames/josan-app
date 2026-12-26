// 26.12.2026 (Z3) — erst auf dem Gerät, dann ins Netz : eine Glocke, die im Funkloch losgeht, überlebt das Schließen der App. Kopf : ../vorabDepot1226.js
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { katalogGlockeAnbringen, _zieleVergessen } from "../../zwillingRegler/ueberall.js";
import { vorabAnbringen, VORGEMERKT, WARTE_MS } from "../vorabDepot1226.js";
import { merken, vorabMerken, vorabWeg, _vorabAppZu, VORAB_RUHE_MS, anzahl, abspielen, vergessen, WS_MAX } from "../warteschlange.js";

const G = (id, x = {}) => ({ id, an: "dispo:qm", titel: "T", ...x });
const nie = () => new Promise(() => {});
describe("vorabDepot1226", () => {
  let an, ruf, weg;
  const bau = (senden) => { const r = { sende: vi.fn(async (n) => { ruf.push(anzahl()); await senden(); return n; }), sendeAlle: vi.fn(async (l) => { ruf.push(anzahl()); await senden(); return l; }) };
    vorabAnbringen(r, { an: () => an, uid: async () => "u1", merken: vorabMerken, weg: vorabWeg, kennung: (n) => ({ id: "nx-1-neu", ...n }) }); return r; };
  const spiel = () => abspielen({ uid: "u1", senden: async (l) => { weg.push(...l.map((n) => n.id)); return {}; } });
  beforeEach(() => { vi.useFakeTimers(); an = true; ruf = []; weg = []; const m = new Map();
    vi.stubGlobal("window", { localStorage: { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) } }); });
  afterEach(() => { _vorabAppZu(); vi.useRealTimers(); vi.unstubAllGlobals(); });
  it("liegt auf dem Gerät, während gesendet wird, und ist danach weg", async () => {
    await bau(async () => {}).sendeAlle([G("a"), G("b")]); expect(ruf).toEqual([1]); expect(anzahl()).toBe(0);
  });
  it("Funkloch : der Geste wartet höchstens WARTE_MS, die Glocke bleibt liegen", async () => {
    let fertig = false; bau(nie).sendeAlle([G("a")]).then(() => { fertig = true; }); await vi.advanceTimersByTimeAsync(WARTE_MS - 100); expect(fertig).toBe(false);
    await vi.advanceTimersByTimeAsync(200); expect(fertig).toBe(true); expect(anzahl()).toBe(1);
    let kritisch = false; bau(nie).sende(G("k", { prioritaet: "kritisch" })).then(() => { kritisch = true; }); await vi.advanceTimersByTimeAsync(WARTE_MS * 3); expect(kritisch).toBe(false); expect(anzahl()).toBe(2);
  });
  it("App im Funkloch geschlossen : das nächste Öffnen schickt sie, einmal", async () => {
    bau(nie).sende(G("a")); await vi.advanceTimersByTimeAsync(100); await spiel(); expect(weg).toEqual([]);   // ihr Senden läuft noch
    _vorabAppZu(); expect((await spiel()).offen).toBe(1); await vi.advanceTimersByTimeAsync(VORAB_RUHE_MS); await spiel(); await spiel(); expect(weg).toEqual(["a"]); expect(anzahl()).toBe(0);
  });
  it("kommt sie während des Nachspielens an, steht sie nicht wieder auf", async () => {
    let los; bau(() => new Promise((ok) => { los = ok; })).sende(G("a")); await vi.advanceTimersByTimeAsync(10); merken("u1", [G("b")]);
    await abspielen({ uid: "u1", senden: async (l) => { weg.push(...l.map((n) => n.id)); los(); await vi.advanceTimersByTimeAsync(1); return {}; } }); expect(weg).toEqual(["b"]); expect(anzahl()).toBe(0);
  });
  it("drei Zeilen, ein Empfänger : das Nachspielen nimmt eine Zeile schon selbst heraus — der Rest gilt nicht als neu und läutet nicht noch einmal", async () => {
    bau(nie).sendeAlle([G("p:chefin"), G("p:einsatzleiter"), G("p:master")]); await vi.advanceTimersByTimeAsync(VORAB_RUHE_MS + 10); _vorabAppZu(); let runden = 0;
    const senden = async () => { runden++; vergessen(["p:einsatzleiter"]); return {}; }; await abspielen({ uid: "u1", senden }); await abspielen({ uid: "u1", senden }); expect(runden).toBe(1); expect(anzahl()).toBe(0);
  });
  it("Abweisung : der Aufrufer sieht sie, nichts wird wiederholt", async () => {
    await expect(bau(async () => { throw new Error("nein"); }).sende(G("a"))).rejects.toThrow("nein"); expect(anzahl()).toBe(0);
  });
  it("Netzfehler : sie bleibt, wie der Geste sie schrieb, und wird nachgespielt", async () => {
    await expect(bau(async () => { throw Object.assign(new Error("x"), { vorlaeufig: true }); }).sende(G("a"))).rejects.toThrow(); expect(anzahl()).toBe(1);
    await vi.advanceTimersByTimeAsync(VORAB_RUHE_MS); await spiel(); expect(weg).toEqual(["a"]); expect(anzahl()).toBe(0);
  });
  it("das Netz fällt bei der Frage nach den Empfängern : die Glocke wartet und fragt wieder, statt nur bei der ersten Adresse zu läuten", async () => {
    let netz = false; const an1 = []; const r = { sende: async (n) => { an1.push(n.an); return n; }, sendeAlle: async (l) => { an1.push(...l.map((n) => n.an)); return l; } };
    katalogGlockeAnbringen(r, { an: () => true, ersetzen: () => false, backend: () => "tables", rpc: async (_, { p_ids }) => { if (!netz) throw new Error("TypeError: Failed to fetch"); return Object.fromEntries(p_ids.map((i) => [i, { profile: ["fuhrpark", "einsatzleiter"] }])); } });
    const roh = vorabAnbringen(r, { an: () => an, uid: async () => "u1", merken: vorabMerken, weg: vorabWeg, kennung: (n) => n }); _zieleVergessen();
    const n = G("fz-panne:1", { typ: "fz_panne", an: "dispo:fuhrpark" }); await expect(r.sende(n)).rejects.toThrow("Empfänger"); expect(an1).toEqual([]); expect(anzahl()).toBe(1);
    netz = true; await roh.sende({ ...n, [VORGEMERKT]: true }); expect(an1.length).toBeGreaterThan(0);
    _zieleVergessen(); netz = false; await roh.sende(n); expect(an1.at(-1)).toBe("dispo:fuhrpark");   // nicht vorgemerkt (AUS) : der Weg von gestern
  });
  it("ohne eigene Kennung bekommt sie eine ; AUS oder halb volle Warteschlange : wie bisher", async () => {
    const r = bau(async () => {}); expect((await r.sende({ an: "x", titel: "T" })).id).toBe("nx-1-neu"); an = false; await r.sende(G("a")); expect(ruf).toEqual([1, 0]);
    an = true; for (let i = 0; i < WS_MAX / 2; i++) merken("u1", [G("w" + i)]); await r.sende(G("z")); expect(anzahl()).toBe(WS_MAX / 2);
  });
});
