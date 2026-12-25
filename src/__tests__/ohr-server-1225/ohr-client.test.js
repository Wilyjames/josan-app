// 25.12.2026 — FONCTIONS-2 : der Weg zum Server und zurück auf das Gerät (josan:ohr_server_1225). Kein Netz, alles erfunden.
import { beforeEach, describe, expect, it } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { setSmartSchalterLeser } from "../../modules/smart/schalter.js";
import { STIMME_KEY } from "../../modules/assistent/stimme.js";
import { diktierenGeraet } from "../../modules/assistent/stimmeGeraet.js";
import { OHR_SERVER_KEY, OHR_SERVER_SCHALTER, ohrBereit, ohrEntscheiden, ohrFrageOffen, ohrHoeren, ohrZuruecksetzen, pausenHoerer, wavBase64 } from "../../modules/assistent/ohrServer.js";

const lager = (x = {}) => ({ getItem: (k) => x[k] ?? null, setItem: (k, v) => { x[k] = String(v); }, removeItem: (k) => { delete x[k]; }, x });
const JA = () => lager({ [STIMME_KEY]: "ja", [OHR_SERVER_KEY]: "ja" }), warte = (ms = 8) => new Promise((ok) => setTimeout(ok, ms)), ton = (n = 16000, a = 0.2) => Float32Array.from({ length: n }, (_, i) => a * Math.sin(i / 3));
beforeEach(() => { ohrZuruecksetzen(); schalterLeserSetzen(() => ({ [OHR_SERVER_SCHALTER]: "an", "josan:stimme_geraet_1224": "an" })); });

describe("darf der Ton hinaus ?", () => {
  it("nur mit Schalter, eigener Erlaubnis und Netz ; wer schon dem Gerät zustimmte, wird neu gefragt ; « nur auf diesem Gerät » bleibt", () => {
    const s = lager({ [STIMME_KEY]: "ja" }); expect([ohrFrageOffen(s), ohrBereit(s, null)]).toEqual([true, false]);
    ohrEntscheiden(s, false); expect([ohrFrageOffen(s), ohrBereit(s, null)]).toEqual([false, false]); ohrEntscheiden(s, true); expect([ohrFrageOffen(s), ohrBereit(s, null)]).toEqual([false, true]);
    expect(ohrBereit(s, { navigator: { onLine: false } })).toBe(false); schalterLeserSetzen(() => ({})); expect([ohrFrageOffen(s), ohrBereit(s, null)]).toEqual([false, false]);
  });
});
describe("ohrHoeren", () => {
  it("« kein Modell » : der Ton geht nicht hinaus", async () => { setSmartSchalterLeser(() => ({ "smart.kein_modell": "ein" })); try { let n = 0; expect(ohrBereit(JA(), null)).toBe(false); expect(await ohrHoeren({ ton: ton(), aufruf: async () => { n++; return { data: { text: "x" } }; } })).toBe(null); expect(n).toBe(0); } finally { setSmartSchalterLeser(null); } });
  it("WAV 16 kHz, Baustellen zuerst ; Text kommt zurück", async () => {
    let b; const t = await ohrHoeren({ ton: ton(20000), namen: { personen: ["Enno Sandmark"], baustellen: ["Testdorf BÜ"] }, aufruf: async (x) => { b = x; return { data: { text: " Wer arbeitet morgen? " } }; } });
    expect(t).toBe("Wer arbeitet morgen?"); expect(b.namen).toEqual(["Testdorf BÜ", "Enno Sandmark"]); expect(b.sprache).toBe("de"); const w = Buffer.from(b.ton, "base64"); expect([w.length, w.toString("latin1", 0, 4), w.readUInt32LE(24), w.readInt16LE(44)]).toEqual([40044, "RIFF", 16000, 0]); expect(wavBase64(ton(20000))).toBe(w.toString("base64"));
  });
  it("zu langsam, Panne, zu lang : null, das Gerät hört selbst ; ohne Recht oder Kontingent wird nicht weiter gefragt", async () => {
    let ab = false; expect(await ohrHoeren({ ton: ton(), frist: 10, aufruf: (_b, s) => new Promise(() => { s.addEventListener("abort", () => { ab = true; }); }) })).toBe(null); expect(ab).toBe(true); expect(ohrBereit(JA(), null)).toBe(true);
    expect(await ohrHoeren({ ton: ton(), aufruf: async () => { throw new Error("netz"); } })).toBe(null); expect(ohrBereit(JA(), null)).toBe(false); ohrZuruecksetzen();
    let n = 0; expect(await ohrHoeren({ ton: ton(31 * 16000), aufruf: async () => { n++; } })).toBe(null); expect(n).toBe(0); expect(await ohrHoeren({ ton: ton(), aufruf: async () => ({ error: { context: { status: 429 } } }) })).toBe(null); expect(ohrBereit(JA(), null)).toBe(false);
  });
});
describe("die Aufnahme", () => {
  let knoten; const strom = { getTracks: () => [{ stop() {} }] };
  const w = { Worker() {}, WebAssembly: {}, DecompressionStream() {}, caches: {}, AbortController, setTimeout: (f, ms) => setTimeout(f, ms), clearTimeout: (x) => clearTimeout(x), navigator: { onLine: true, mediaDevices: { getUserMedia: async () => strom } },
    AudioContext: class { constructor() { this.sampleRate = 16000; this.state = "running"; this.destination = {}; } createMediaStreamSource() { return { connect() {}, disconnect() {} }; } createScriptProcessor() { knoten = { connect() {}, disconnect() {} }; return knoten; } close() { this.state = "closed"; } } };
  const spiel = (d) => knoten.onaudioprocess && knoten.onaudioprocess({ inputBuffer: { getChannelData: () => d } });
  const lauf = async ({ da, fern, speicher = JA() }) => { const texte = [], enden = [], zust = []; let o, geladen = 0; const geraet = { stand: async () => ({ kann: true, da }), laden: async () => { geladen++; }, hoerer: (x) => { o = x; return { ton() {}, fertig: async () => "", zu() {} }; } };
    const d = diktierenGeraet({ speicher, w, geraet, zweit: { stand: async () => null }, fern, namen: () => ({ baustellen: ["Testdorf BÜ"] }), onText: (...a) => texte.push(a), onEnde: (g) => enden.push(g), onZustand: (z, m) => zust.push([z, m]) }); await warte(); return { texte, enden, zust, d, o: () => o, geladen: () => geladen }; };
  it("Motor da : der Server hört denselben Ton, sein Text gilt", async () => {
    let f; const r = await lauf({ da: true, fern: async (x) => { f = x; return "Wer arbeitet morgen?"; } }); spiel(ton()); r.o().onTeil("am morgen arbeite"); r.o().onText("am morgen arbeite", {}); await warte();
    expect(r.texte.at(-1)).toEqual(["Wer arbeitet morgen?", true, { server: true }]); expect(r.enden).toEqual(["ende"]); expect(f.ton.length).toBe(16000); expect(f.namen).toEqual({ baustellen: ["Testdorf BÜ"] }); expect(r.zust.find((z) => z[0] === "genauer")[1].server).toBe(true);
  });
  it("Server antwortet nicht : der Text des Geräts gilt, genau einmal", async () => { const r = await lauf({ da: true, fern: async () => null }); spiel(ton()); r.o().onText("wer arbeitet morgen", {}); await warte(); expect(r.texte.filter((t) => t[1])).toEqual([["Wer arbeitet morgen", true]]); expect(r.enden).toEqual(["ende"]); });
  it("Motor nicht geladen : nichts wird geladen, die Pause beendet den Satz", async () => {
    const r = await lauf({ da: false, fern: async () => "Wo arbeite ich heute?" }); for (let i = 0; i < 10; i++) spiel(ton(1600)); expect(r.enden).toEqual([]); for (let i = 0; i < 14; i++) spiel(new Float32Array(1600)); await warte();
    expect([r.texte, r.enden, r.geladen()]).toEqual([[["Wo arbeite ich heute?", true, { server: true }]], ["ende"], 0]);
  });
  it("verworfen, während der Server hört : keine Frage geht ab", async () => { let los; const r = await lauf({ da: true, fern: () => new Promise((ok) => { los = ok; }) }); spiel(ton()); r.o().onText("wer arbeitet morgen", {}); await warte(); r.d.verwerfen(); los("Wer arbeitet morgen?"); await warte(); expect(r.texte.filter((t) => t[1])).toEqual([]); expect(r.enden).toEqual(["ende"]); });
  it("ohne Erlaubnis für den Server geht kein Ton hinaus", async () => { let n = 0; const r = await lauf({ da: true, speicher: lager({ [STIMME_KEY]: "ja" }), fern: async () => { n++; return "x"; } }); spiel(ton()); r.o().onText("wer arbeitet morgen", {}); await warte(); expect(n).toBe(0); expect(r.texte.at(-1)).toEqual(["Wer arbeitet morgen", true]); });
  it("pausenHoerer : Rauschen allein ist keine Stimme", () => { const p = pausenHoerer(); for (let i = 0; i < 40; i++) expect(p(ton(1600, 0.008), 16000)).toBe(null); });
});
