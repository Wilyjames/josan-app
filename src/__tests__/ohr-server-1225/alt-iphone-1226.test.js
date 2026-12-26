// 26.12.2026 — FONCTIONS-2 : ein iPhone vor iOS 16.4 kann den Motor nicht auspacken (kein DecompressionStream). Der Server hört dort allein. Kein Netz, alles erfunden.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { STIMME_KEY } from "../../modules/assistent/stimme.js";
import { aufGeraet, dikatVerfuegbarWahl, diktierenGeraet, nurServerOhr } from "../../modules/assistent/stimmeGeraet.js";
import { OHR_SERVER_KEY, OHR_SERVER_SCHALTER, ohrZuruecksetzen } from "../../modules/assistent/ohrServer.js";

const lager = (x = {}) => ({ getItem: (k) => x[k] ?? null, setItem: (k, v) => { x[k] = String(v); }, removeItem: (k) => { delete x[k]; } });
const JA = () => lager({ [STIMME_KEY]: "ja", [OHR_SERVER_KEY]: "ja" }), ton = (n) => Float32Array.from({ length: n }, (_, i) => 0.2 * Math.sin(i / 3)), warte = () => new Promise((ok) => setTimeout(ok, 8));
let knoten;
const alt = (mehr = {}) => ({ Worker() {}, WebAssembly: {}, caches: {}, AbortController, setTimeout: (f, ms) => setTimeout(f, ms), clearTimeout: (x) => clearTimeout(x), navigator: { onLine: true, mediaDevices: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) } },
  AudioContext: class { constructor() { this.sampleRate = 16000; this.state = "running"; this.destination = {}; } createMediaStreamSource() { return { connect() {}, disconnect() {} }; } createScriptProcessor() { knoten = { connect() {}, disconnect() {} }; return knoten; } close() { this.state = "closed"; } }, ...mehr });
const an = (server) => schalterLeserSetzen(() => ({ "josan:stimme_geraet_1224": "an", ...(server ? { [OHR_SERVER_SCHALTER]: "an" } : {}) }));
const spiel = (d) => knoten.onaudioprocess && knoten.onaudioprocess({ inputBuffer: { getChannelData: () => d } });
const satz = () => { for (let i = 0; i < 10; i++) spiel(ton(1600)); for (let i = 0; i < 14; i++) spiel(new Float32Array(1600)); };
const lauf = async (mehr) => { const texte = [], enden = []; diktierenGeraet({ speicher: JA(), w: alt(), zweit: { stand: async () => null }, onText: (...a) => texte.push(a), onEnde: (g) => enden.push(g), ...mehr }); await warte(); return { texte, enden }; };
beforeEach(() => { ohrZuruecksetzen(); an(true); });

describe("altes iPhone", () => {
  it("das Mikrofon ist da, wenn der Server hört ; ohne Schalter bleibt alles, wie es war", () => {
    expect([nurServerOhr(alt()), dikatVerfuegbarWahl(alt()), aufGeraet("de", alt())]).toEqual([true, true, true]);
    an(false); expect([nurServerOhr(alt()), dikatVerfuegbarWahl(alt()), aufGeraet("de", alt())]).toEqual([false, false, false]);
  });
  it("ein neues Telefon ist nie « nur Server » ; ohne Mikrofon oder Ton gibt es keines", () => {
    expect(nurServerOhr(alt({ DecompressionStream() {} }))).toBe(false);
    expect(dikatVerfuegbarWahl(alt({ AudioContext: undefined }))).toBe(false); expect(dikatVerfuegbarWahl(alt({ navigator: {} }))).toBe(false); expect(dikatVerfuegbarWahl(alt({ webkitAudioContext() {}, AudioContext: undefined }))).toBe(true);
  });
  it("nur Deutsch : eine andere Sprache und das freie Diktat brauchen den Motor", async () => {
    expect(aufGeraet("ro", alt())).toBe(false); expect((await lauf({ sprache: "ro" })).enden).toEqual(["nicht_verfuegbar"]); expect((await lauf({ frei: true })).enden).toEqual(["nicht_verfuegbar"]);
  });
  it("mit dem echten Motor des Hauses : der Satz kommt vom Server", async () => {
    const r = await lauf({ fern: async () => "Wo arbeite ich heute?" }); satz(); await vi.waitFor(() => expect(r.enden).toEqual(["ende"]), 5000);
    expect(r.texte.at(-1).slice(0, 2)).toEqual(["Wo arbeite ich heute?", true]);
  });
  it("antwortet auch der Server nicht : es wird gesagt, einmal, und nichts bleibt hängen", async () => {
    const r = await lauf({ fern: async () => null }); satz(); await vi.waitFor(() => expect(r.enden).toEqual(["fehler:network"]), 5000); expect(r.texte.filter((t) => t[1])).toEqual([]);
  });
});
