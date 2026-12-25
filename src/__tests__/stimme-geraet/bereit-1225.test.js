// 25.12.2026 · josan:stimme_bereit_1225 — alles kommt von selbst, leise ; wer vorher spricht, verliert nichts.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createHash } from "node:crypto";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { lagerBauen } from "../../lib/stimme/lager.js";
import { taktBauen, derReiheNach, RUHE_MS, SCHWACH_PAUSE_MS } from "../../lib/stimme/bereitHalten1225.js";
import { diktierenGeraet, GERAET_SCHALTER } from "../../modules/assistent/stimmeGeraet.js";
import { STIMME_KEY, vorlesen } from "../../modules/assistent/stimme.js";

const AN = { [GERAET_SCHALTER]: "an", "josan:stimme_bereit_1225": "an" };
const warte = (ms = 0) => new Promise((ok) => setTimeout(ok, ms));

describe("der leise Takt : die App geht vor", () => {
  let t, w, antworten;
  beforeEach(() => { t = 100000; antworten = []; w = { performance: { now: () => t }, navigator: { onLine: true }, setTimeout: (f, ms) => { t += ms; queueMicrotask(f); }, fetch: vi.fn(() => new Promise((ok) => antworten.push(ok))) }; });
  it("liest ein Schirm, wird gewartet ; danach noch eine kurze Ruhe ; die eigenen Stücke zählen nicht", async () => {
    const k = taktBauen(w); expect(k.grund()).toBe(null);
    w.fetch("/stimme/x.bin"); expect(k.grund()).toBe(null);
    const p = w.fetch("/rest/v1/app_state"); expect(k.grund()).toBe("app");
    antworten[1]({ ok: true }); await p; await Promise.resolve(); expect(k.grund()).toBe("app"); t += RUHE_MS; expect(k.grund()).toBe(null);
  });
  it("eine Anfrage, die ewig hängt, hält nicht ewig auf", () => { const k = taktBauen(w); w.fetch("/rest"); expect(k.grund()).toBe("app"); t += 31000; expect(k.grund()).toBe(null); });
  it("kein Netz, « Daten sparen », 3G : nichts ; 4G : ja", () => {
    const k = taktBauen(w); w.navigator.onLine = false; expect(k.grund()).toBe("netz"); w.navigator.onLine = true;
    w.navigator.connection = { saveData: true, effectiveType: "4g" }; expect(k.grund()).toBe("sparen");
    w.navigator.connection = { effectiveType: "3g" }; expect(k.grund()).toBe("schwach"); w.navigator.connection = { effectiveType: "4g", type: "cellular" }; expect(k.grund()).toBe(null);
  });
  it("gemessen langsam : eine Minute Pause ; gemessen schnell : keine", () => {
    const k = taktBauen(w); k.gelesen(200000, 4000); expect(k.grund()).toBe("schwach"); t += SCHWACH_PAUSE_MS; expect(k.grund()).toBe(null); k.gelesen(4e6, 4000); expect(k.grund()).toBe(null);
  });
  it("am Ende gehört fetch wieder dem Fenster", () => { const echt = w.fetch, k = taktBauen(w); expect(w.fetch).not.toBe(echt); k.zu(); expect(w.fetch).toBe(echt); });
  it("der Reihe nach ; fehlt das Netz, noch einmal ; kein Platz : das nächste", async () => {
    const rufe = []; let v = 0; const teil = (name, laden, s = { kann: true, da: false }) => ({ stand: async () => s, laden: async () => { rufe.push(name); return laden(); } });
    const erg = await derReiheNach([teil("a", () => { if (++v < 3) throw Object.assign(new Error(), { code: "netz" }); }), teil("b", () => { throw Object.assign(new Error(), { code: "platz" }); }), teil("c", () => {}, { kann: false }), teil("d", () => {}, { kann: true, da: true }), teil("e", () => {})], { warten: async () => {} }, { schlaf: async () => {} });
    expect(rufe).toEqual(["a", "a", "a", "b", "e"]); expect(erg).toEqual([true, false, false, true, true]);
  });
});

describe("das Lager lädt leise", () => {
  const bild = (n, x) => { const b = new Uint8Array(n).fill(x); return { b, sha: createHash("sha256").update(b).digest("hex") }; };
  function bau({ bruch = false, range = true } = {}) {
    const S = { "m.js": bild(10, 1), "a.bin": bild(1000, 2), "b.bin": bild(1000, 3), "c.bin": bild(1000, 4) }, fach = new Map(), rufe = []; let offen = 0, hoechst = 0, gebrochen = false;
    const c = { match: async (u) => fach.get(u), put: async (u, r) => { fach.set(u, r); }, keys: async () => [...fach.keys()].map((url) => ({ url })), delete: async (k) => fach.delete(k.url) };
    const welt = { caches: { open: async () => c }, crypto: globalThis.crypto, Response, location: { href: "https://x.de/" }, navigator: {}, setTimeout: (f) => setTimeout(f, 0),
      fetch: async (u, o) => { const d = u.split("/").pop(), ab = range ? Number(/bytes=(\d+)/.exec((o.headers && o.headers.range) || "")?.[1] || 0) : 0; rufe.push([d, (o.headers && o.headers.range) || null]); offen++; hoechst = Math.max(hoechst, offen); await warte(1);
        let p = ab; const b = S[d].b; return { ok: true, status: ab ? 206 : 200, body: { getReader: () => ({ read: async () => { if (bruch && d === "b.bin" && p >= 400 && !gebrochen) { gebrochen = true; offen--; throw new TypeError("weg"); } if (p >= b.length) { offen--; return { done: true }; } const v = b.slice(p, p + 200); p += 200; return { done: false, value: v }; } }) }, arrayBuffer: async () => { offen--; return b.slice().buffer; } }; } };
    const L = { basis: "/stimme/", motor: { datei: "m.js", bytes: 10, sha: S["m.js"].sha }, teile: ["a.bin", "b.bin", "c.bin"].map((datei) => ({ datei, bytes: 1000, sha: S[datei].sha })) };
    return { lager: lagerBauen({ welt, name: "x", L, grund: () => null, worte: {} }), fach, rufe, hoechst: () => hoechst };
  }
  const ruhig = () => ({ warten: async () => {}, gelesen: vi.fn() });
  it("eins nach dem anderen ; eine Unterbrechung geht am selben Byte weiter", async () => {
    const x = bau({ bruch: true }); await x.lager.laden({ sanft: ruhig() }); expect(x.hoechst()).toBe(1); expect(x.rufe).toEqual([["m.js", null], ["a.bin", null], ["b.bin", null], ["b.bin", "bytes=400-"], ["c.bin", null]]); expect((await x.lager.stand()).da).toBe(true);
  });
  it("kann der Server keine Teile, beginnt das Stück neu und stimmt trotzdem", async () => { const x = bau({ bruch: true, range: false }); await x.lager.laden({ sanft: ruhig() }); expect((await x.lager.stand()).da).toBe(true); });
  it("steht der Takt still, kommt nichts ; greift die Person zum Mikrofon, kommt alles sofort, zu zweit", async () => {
    const x = bau(), p = x.lager.laden({ sanft: { warten: () => new Promise(() => {}), gelesen: () => {} } }); await warte(20); expect(x.rufe).toEqual([]);
    const q = x.lager.laden({}); expect(q).toBe(p); await q; expect((await x.lager.stand()).da).toBe(true); expect(x.hoechst()).toBe(2);
  });
});

describe("wer spricht, bevor das Modell da ist", () => {
  const speicher = { getItem: (k) => (k === STIMME_KEY ? "ja" : null), setItem: () => {}, removeItem: () => {} };
  function welt() {
    const spur = { stop: vi.fn() }; let knoten = null;
    const AC = vi.fn(function () { this.sampleRate = 16000; this.state = "running"; this.destination = {}; this.close = vi.fn(); this.createMediaStreamSource = () => ({ connect: vi.fn(), disconnect: vi.fn() }); this.createScriptProcessor = () => { knoten = { connect: vi.fn(), disconnect: vi.fn(), onaudioprocess: null }; return knoten; }; });
    const w = { Worker: vi.fn(), WebAssembly: {}, DecompressionStream: vi.fn(), caches: {}, AudioContext: AC, AbortController, navigator: { mediaDevices: { getUserMedia: async () => ({ getTracks: () => [spur] }) } }, setTimeout: (f, ms) => setTimeout(f, ms), clearTimeout: (x) => clearTimeout(x) };
    return { w, spur, sprich: (laut, s) => { for (let i = 0; i < s * 4; i++) knoten.onaudioprocess({ inputBuffer: { getChannelData: () => new Float32Array(4000).fill(laut) } }); } };
  }
  function geraet() { const g = { ton: 0 }; let fertigLaden, bricht; g.stand = async () => ({ kann: true, da: false, mb: 47, fehltMb: 47 }); g.laden = vi.fn(() => new Promise((ok, nein) => { fertigLaden = ok; bricht = nein; }));
    g.da = () => fertigLaden(true); g.bricht = () => bricht(Object.assign(new Error("Keine Verbindung."), { code: "netz" })); g.hoerer = (o) => { g.o = o; return { ton: (d) => { g.ton += d.length; return true; }, fertig: async () => "wer arbeitet morgen", zu: () => {} }; }; return g; }
  const los = (x, g) => { const z = [], texte = [], enden = []; const d = diktierenGeraet({ speicher, w: x.w, geraet: g, onZustand: (s, m) => z.push([s, m]), onText: (t, e) => texte.push([t, e]), onEnde: (e) => enden.push(e) }); return { z, texte, enden, d }; };
  beforeEach(() => { schalterLeserSetzen(() => AN); vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] }); });
  afterEach(() => { vi.useRealTimers(); schalterLeserSetzen(null); });
  const ruhe = async (ms = 0) => { await vi.advanceTimersByTimeAsync(ms); };

  it("« Ich höre zu » sofort, nie ein Anteil ; der ganze Ton wird gehört, sobald das Modell da ist", async () => {
    const x = welt(), g = geraet(), r = los(x, g); await ruhe(); expect(r.z.map((s) => s[0])).toEqual(["hoert"]);
    x.sprich(0.2, 3); x.sprich(0, 2.5); expect(x.spur.stop).toHaveBeenCalled(); expect(r.z.at(-1)).toEqual(["laedt", { anteil: -1 }]); expect(r.enden).toEqual([]);   // nach 2 s Stille : das Mikrofon ist zu, der Ton wartet
    g.da(); await ruhe(10); expect(g.ton).toBeGreaterThanOrEqual(5 * 16000); expect(r.texte).toEqual([["Wer arbeitet morgen", true]]); expect(r.enden).toEqual(["ende"]); expect(r.z.some((s) => s[0] === "laedt" && s[1].anteil >= 0)).toBe(false);
  });
  it("eine Netzlücke beim Laden : es geht weiter, nichts Gesagtes geht verloren", async () => {
    const x = welt(), g = geraet(), r = los(x, g); await ruhe(); x.sprich(0.2, 2); x.sprich(0, 2.5); g.bricht(); await ruhe(4100); expect(g.laden).toHaveBeenCalledTimes(2); g.da(); await ruhe(10); expect(r.texte.at(-1)).toEqual(["Wer arbeitet morgen", true]);
  });
  it("niemand spricht : das Mikrofon geht zu, das Laden geht weiter", async () => { const x = welt(), g = geraet(), r = los(x, g); await ruhe(); x.sprich(0, 3); await ruhe(9100); expect(r.enden).toEqual(["fehler:no-speech"]); g.da(); await ruhe(10); expect(r.enden.length).toBe(1); });
  it("Vorlesen bietet keinen Knopf an und lädt nicht an der App vorbei", () => {
    schalterLeserSetzen(() => ({ ...AN, "josan:wily_stimme_1224": "an" })); const s = { da: () => false, kann: () => true, mb: () => 34, holen: vi.fn() }, onLaden = vi.fn();
    vorlesen("Guten Morgen", { w: { navigator: { userAgent: "iPhone" }, setTimeout }, eigene: () => s, onLaden }); vi.runAllTimers(); expect(onLaden).not.toHaveBeenCalled(); expect(s.holen).not.toHaveBeenCalled();
  });
});
