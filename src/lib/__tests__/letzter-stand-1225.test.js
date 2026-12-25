// netz:letzter_stand_1225 — schwaches Netz : der letzte Stand bleibt, die App öffnet sich, niemand fliegt hinaus.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { schalterLeserSetzen } from "../schalterKarte.js";
import * as L from "../letzterStand1225.js";
import { istStartLesung, startFristFetch, startLaeuft, START_FRIST_MS, _startFristFuerBank } from "../startFrist1225.js";
import { netzTotJetzt, netzTotSchalterSetzen, _netzTotFuerBank } from "../../data/netzTot.js";
import { sitzungLesen, sitzungVomGeraet } from "../sitzungGeraet1225.js";
import { ohneSitzungFetch } from "../ohneSitzungWache.js";
import { startWacheEntscheid } from "../startWache.js";

const KEY = "netz:letzter_stand_1225";
let karte = {};
const lager = () => { const m = new Map(); return { m, lesen: async (k) => m.get(k), schreiben: async (k, v) => { m.set(k, v); }, weg: async (k) => { m.delete(k); }, leeren: async () => { m.clear(); } }; };
const speicher = (o = {}) => { const m = new Map(Object.entries(o)); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } }; };
const netzWeg = () => new TypeError("Failed to fetch");
const nein = () => Object.assign(new Error("permission denied"), { code: "42501", status: 403 });
const tick = (ms) => vi.advanceTimersByTimeAsync(ms);
const URLS = "https://x.supabase.co/rest/v1/";

beforeEach(() => {
  vi.useFakeTimers(); karte = { [KEY]: "an" }; schalterLeserSetzen(() => karte);
  netzTotSchalterSetzen((k) => karte[k] === "an"); _startFristFuerBank();
  vi.stubGlobal("window", Object.assign(globalThis.window || new EventTarget(), { storage: { kontoId: () => "k1" } }));
});
afterEach(() => { L._standLager(undefined); _startFristFuerBank(); _netzTotFuerBank(); vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("der letzte Stand", () => {
  it("Schalter AUS : die Lesung allein, nichts behalten", async () => {
    karte = {}; const l = lager(); L._standLager(l);
    expect(await L.mitLetztemStand("team", async () => 1)).toBe(1); expect(l.m.size).toBe(0);
    await expect(L.mitLetztemStand("team", async () => { throw netzWeg(); })).rejects.toThrow("Failed to fetch");
  });
  it("Netz weg : die Kopie, mit ihrer Uhrzeit ; danach wieder frisch", async () => {
    L._standLager(lager()); const t = Date.now();
    await L.mitLetztemStand("team", async () => ["Moin"]); await tick(0);
    expect(await L.mitLetztemStand("team", async () => { throw netzWeg(); })).toEqual(["Moin"]);
    expect(L.standVom("team")).toBe(t);
    await L.mitLetztemStand("team", async () => ["Moin", "neu"]); expect(L.standVom("team")).toBe(null);
  });
  it("sehr langsam : nach 2,5 s die Kopie, die späte Antwort geht nicht verloren", async () => {
    L._standLager(lager()); await L.mitLetztemStand("team", async () => "alt"); await tick(0);
    const gerufen = []; const ab = L.aufNachlesen((a) => gerufen.push(...a));
    const lauf = L.mitLetztemStand("team", () => new Promise((ok) => { setTimeout(() => ok("neu"), 12000); }));
    await tick(L.WARTE_MS + 10); expect(await lauf).toBe("alt");
    await tick(12000); expect(gerufen).toContain("team");
    expect(await L.mitLetztemStand("team", async () => { throw netzWeg(); })).toBe("neu"); ab();
  });
  it("ein Nein des Servers bleibt ein Nein, und die Kopie ist weg", async () => {
    const l = lager(); L._standLager(l); await L.mitLetztemStand("team", async () => "geheim"); await tick(0);
    await expect(L.mitLetztemStand("team", async () => { throw nein(); })).rejects.toThrow("permission denied"); await tick(0);
    expect(l.m.size).toBe(0);
  });
  it("ein anderes Konto sieht nichts vom vorigen", async () => {
    const l = lager(); L._standLager(l); await L.mitLetztemStand("team", async () => "von k1"); await tick(0);
    window.storage.kontoId = () => "k2";
    await expect(L.mitLetztemStand("team", async () => { throw netzWeg(); })).rejects.toThrow(); expect(l.m.size).toBe(0);
  });
  it("liest in Abständen neu, solange etwas fehlt", async () => {
    L._standLager(lager()); let n = 0; const ab = L.aufNachlesen(() => { n += 1; });
    await expect(L.mitLetztemStand("team", async () => { throw netzWeg(); })).rejects.toThrow(); expect(L.standFehlt("team")).toBe(true);
    await tick(5100); expect(n).toBe(1); await tick(10100); expect(n).toBe(2); await tick(20100); expect(n).toBe(3); ab();
  });
});

describe("das Öffnen bei sehr langsamem Netz", () => {
  const PLAN = speicher({ "sp:plan:index": "x" });
  it("nur Lesungen von Daten ; nie Schalter, Profil, Schreiben, Anmeldung", () => {
    expect(istStartLesung(URLS + "app_state?select=*")).toBe(true); expect(istStartLesung(URLS + "rpc/plan_wochen_lesen", { method: "POST" })).toBe(true);
    for (const [u, o] of [[URLS + "app_config?x"], [URLS + "profiles?x"], [URLS + "app_state", { method: "POST" }], [URLS + "rpc/dispo_gruppe_senden", { method: "POST" }], ["https://x.supabase.co/auth/v1/token"]]) expect(istStartLesung(u, o)).toBe(false);
  });
  it("nach der Frist fallen die wartenden Lesungen, und mit der offenen App ist alles wie vorher", async () => {
    const innen = vi.fn(() => new Promise(() => {})), f = startFristFetch(innen);
    const zu = startLaeuft({ lager: PLAN }), a = f(URLS + "app_state?a").catch((e) => e.message);
    await tick(START_FRIST_MS + 10); expect(await a).toMatch(/Failed to fetch/); expect(netzTotJetzt()).toBe(true);
    await expect(f(URLS + "app_state?b")).rejects.toThrow("Failed to fetch"); expect(innen).toHaveBeenCalledTimes(1);
    zu(); expect(netzTotJetzt()).toBe(false); f(URLS + "app_state?c"); expect(innen).toHaveBeenCalledTimes(2);
  });
  it.each([["Schalter AUS", {}, PLAN], ["noch nie ein Plan auf dem Gerät", { [KEY]: "an" }, speicher()]])("%s : es wird gewartet wie bisher", async (_n, k, l) => {
    karte = k; const f = startFristFetch(() => new Promise(() => {})); startLaeuft({ lager: l }); let fertig = false;
    f(URLS + "app_state?a").catch(() => { fertig = true; }); await tick(60000); expect(fertig).toBe(false); expect(netzTotJetzt()).toBe(false);
  });
});

describe("die Sitzung, wenn das Netz schweigt", () => {
  const S = { access_token: "a", refresh_token: "r", expires_at: 1, user: { id: "k1" } };
  const auth = (antwort, s = S) => ({ storageKey: "sb-x-auth-token", storage: speicher(s ? { "sb-x-auth-token": JSON.stringify(s) } : {}), getSession: vi.fn(antwort) });
  const leer = async () => ({ data: { session: null }, error: netzWeg() });
  it("nicht erneuert, aber nie abgelehnt : die Sitzung des Geräts", async () => { expect((await sitzungLesen(auth(leer))).data.session.user.id).toBe("k1"); });
  it("schweigt : nach der Geduld ebenso", async () => { const p = sitzungLesen(auth(() => new Promise(() => {}))); await tick(3010); expect((await p).data.session.user.id).toBe("k1"); });
  it("abgelehnt (aus dem Speicher gelöscht), oder Schalter AUS : keine Sitzung", async () => {
    expect((await sitzungLesen(auth(leer, null))).data.session).toBe(null);
    karte = {}; const a = auth(leer); expect((await sitzungLesen(a)).data.session).toBe(null); expect(sitzungVomGeraet(a)).toBe(null);
  });
  it("die Wache nennt es Netz, nicht 401 ; ohne Sitzung bleibt es 401", async () => {
    const f = ohneSitzungFetch(() => { throw new Error("geht nicht hinaus"); }), an = JSON.stringify({ [KEY]: "an" });
    vi.stubGlobal("localStorage", speicher({ "v2:schalter_gemerkt": an, "sb-x-auth-token": JSON.stringify(S) })); await expect(f(URLS + "app_state")).rejects.toThrow("Failed to fetch");
    vi.stubGlobal("localStorage", speicher({ "v2:schalter_gemerkt": an })); expect((await f(URLS + "app_state")).status).toBe(401);
    vi.stubGlobal("localStorage", speicher({ "sb-x-auth-token": JSON.stringify(S) })); expect((await f(URLS + "app_state")).status).toBe(401);
  });
  it("die Startwache meldet bei langsamem Netz niemanden ab ; ohne Schalter wie bisher", () => {
    const x = { bootSichtbar: true, durchNotausgang: true, abgelaufen: true, offline: false };
    expect(startWacheEntscheid({ ...x, langsam: true })).toBe("hilfe"); expect(startWacheEntscheid(x)).toBe("anmelden");
  });
});
