// 25.12.2026 — FONCTIONS-2 : der Weg zum Server und zurück auf das Gerät (josan:ohr_server_1225). Kein Netz, alles erfunden.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { setSmartSchalterLeser } from "../../modules/smart/schalter.js";
import { STIMME_KEY } from "../../modules/assistent/stimme.js";
import { diktierenGeraet } from "../../modules/assistent/stimmeGeraet.js";
import { einmal, ohneStille, OHR_ALLEIN_MS, OHR_VOLL_SATZ, OHR_WARTET_MS, ohrVoll, OHR_SERVER_KEY, OHR_SERVER_SCHALTER, ohrBereit, ohrEntscheiden, ohrFrageOffen, ohrHoeren, ohrZuruecksetzen, pausenHoerer, wavBase64 } from "../../modules/assistent/ohrServer.js";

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
  it("nur der Ton, gepackt, geht hinaus ; Text kommt zurück ; eine alte Funktion (400) bekommt die ganze WAV, und danach gleich", async () => {
    const b = []; const t = await ohrHoeren({ ton: ton(20000), namen: { personen: ["Enno Sandmark"], baustellen: ["Testdorf BÜ"] }, aufruf: async (x) => { b.push(x); return { data: { text: " Wer arbeitet morgen? " } }; } });
    expect(t).toBe("Wer arbeitet morgen?"); expect(Object.keys(b[0]).sort()).toEqual(["art", "sprache", "ton", "werte"]); expect([b[0].art, b[0].werte, Buffer.from(b[0].ton, "base64").length]).toEqual(["adpcm", 20000, 10000]);
    const w = Buffer.from(wavBase64(ton(20000)), "base64"); expect([w.length, w.toString("latin1", 0, 4), w.readUInt32LE(24), w.readInt16LE(44)]).toEqual([40044, "RIFF", 16000, 0]);
    const c = [], alt = async (x) => { c.push(x.art || "wav"); return x.art ? { error: { context: { status: 400 } } } : { data: { text: "ja" } }; }; expect(await ohrHoeren({ ton: ton(), aufruf: alt })).toBe("ja"); expect(await ohrHoeren({ ton: ton(), aufruf: alt })).toBe("ja"); expect(c).toEqual(["adpcm", "wav", "wav"]);
  });
  it("Stille davor und danach bleibt hier ; im Rauschen bleibt alles", () => { const x = new Float32Array(64000); x.set(ton(16000), 32000); const y = ohneStille(x); expect(y.length).toBeGreaterThan(16000); expect(y.length).toBeLessThan(30000); expect(ohneStille(ton(64000, 0.01)).length).toBe(64000); expect(ohneStille(new Float32Array(16000)).length).toBe(16000); });
  it("zweimal derselbe Satz : einmal", () => { expect(einmal("Welche Fahrzeuge sind frei? Welche Fahrzeuge sind frei")).toBe("Welche Fahrzeuge sind frei?"); expect(einmal("Wer fehlt morgen? Wer fehlt heute?")).toBe("Wer fehlt morgen? Wer fehlt heute?"); expect(einmal("Hallo Wily. Wer fehlt?")).toBe("Hallo Wily. Wer fehlt?"); });
  it("zu langsam, Panne, zu lang : null, das Gerät hört selbst ; ohne Recht oder Kontingent wird nicht weiter gefragt", async () => {
    let ab = false; expect(await ohrHoeren({ ton: ton(), frist: 10, aufruf: (_b, s) => new Promise(() => { s.addEventListener("abort", () => { ab = true; }); }) })).toBe(null); expect(ab).toBe(true); expect(ohrBereit(JA(), null)).toBe(true);
    expect(await ohrHoeren({ ton: ton(), aufruf: async () => { throw new Error("netz"); } })).toBe(null); expect(ohrBereit(JA(), null)).toBe(false); ohrZuruecksetzen();
    let n = 0; expect(await ohrHoeren({ ton: ton(31 * 16000), aufruf: async () => { n++; } })).toBe(null); expect(n).toBe(0); expect(await ohrHoeren({ ton: ton(), aufruf: async () => ({ error: { context: { status: 429 } } }) })).toBe(null); expect(ohrBereit(JA(), null)).toBe(false);
  });
});
describe("der echte Server (gemessen auf TEST, 26.12.2026)", () => {
  it("eine Antwort nach 5 Sekunden zählt noch ; allein wartet das Gerät länger als die Funktion selbst", () => { expect(OHR_WARTET_MS).toBeGreaterThanOrEqual(5500); expect(OHR_ALLEIN_MS).toBeGreaterThan(8000); });
  it("Kontingent leer : der Schirm darf es sagen, bis der Server wieder gefragt wird ; eine andere Panne ist kein leeres Kontingent", async () => {
    expect(ohrVoll()).toBe(false); await ohrHoeren({ ton: ton(), aufruf: async () => ({ error: { context: { status: 503 } } }) }); expect(ohrVoll()).toBe(false); ohrZuruecksetzen();
    await ohrHoeren({ ton: ton(), aufruf: async () => ({ error: { context: { status: 429 } } }) }); expect(ohrVoll()).toBe(true); expect(OHR_VOLL_SATZ).toMatch(/auf diesem Gerät/); ohrZuruecksetzen(); expect(ohrVoll()).toBe(false);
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
    let f; const r = await lauf({ da: true, fern: async (x) => { f = x; return "Wer arbeitet morgen?"; } }); spiel(ton()); r.o().onTeil("am morgen arbeite"); r.o().onText("am morgen arbeite", {}); await vi.waitFor(() => expect(r.enden).toEqual(["ende"]), 5000);
    expect(r.texte.at(-1)).toEqual(["Wer arbeitet morgen?", true, { server: true }]); expect(r.enden).toEqual(["ende"]); expect(f.ton.length).toBe(16000); expect(f.namen).toBeUndefined(); expect(r.zust.find((z) => z[0] === "genauer")[1].server).toBe(true);
  });
  it("Server antwortet nicht : der Text des Geräts gilt, genau einmal", async () => { const r = await lauf({ da: true, fern: async () => null }); spiel(ton()); r.o().onText("wer arbeitet morgen", {}); await warte(); expect(r.texte.filter((t) => t[1])).toEqual([["Wer arbeitet morgen", true]]); expect(r.enden).toEqual(["ende"]); });
  it("Motor nicht geladen : nichts wird geladen, die Pause beendet den Satz", async () => {
    const r = await lauf({ da: false, fern: async () => "Wo arbeite ich heute?" }); for (let i = 0; i < 10; i++) spiel(ton(1600)); expect(r.enden).toEqual([]); for (let i = 0; i < 14; i++) spiel(new Float32Array(1600)); await vi.waitFor(() => expect(r.enden).toEqual(["ende"]), 5000);
    expect([r.texte, r.enden, r.geladen()]).toEqual([[["Wo arbeite ich heute?", true, { server: true }]], ["ende"], 0]);
  });
  it("Motor nicht geladen, Dauerlärm : der Text sagt, wann der Satz zu Ende ist ; ein offener Satz wird nicht abgeschnitten", async () => {
    const T = ["ich komme", "Ich komme heute später.", "Ich komme heute später"]; let n = 0; const r = await lauf({ da: false, fern: async () => T[Math.min(n++, 2)] });
    for (let i = 0; i < 80 && !r.enden.length; i++) { spiel(ton(1600, 0.1)); await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); } await vi.waitFor(() => expect(r.enden).toEqual(["ende"]), 5000); expect(n).toBe(3); expect(r.texte.at(-1)[0]).toBe("Ich komme heute später");
  });
  it("Dauerlärm, niemand spricht : nichts gehört, statt dreißig Sekunden zu warten", async () => { let n = 0; const r = await lauf({ da: false, fern: async () => { n++; return ""; } }); for (let i = 0; i < 200 && !r.enden.length; i++) { spiel(ton(1600, 0.1)); for (let k = 0; k < 5; k++) await Promise.resolve(); } expect(r.enden).toEqual(["fehler:no-speech"]); expect(n).toBeLessThan(6); expect(r.texte).toEqual([]); });
  it("Server antwortet nicht und der Motor ist noch nicht da : der Satz wartet auf den Motor und geht nicht verloren", async () => {
    const texte = [], enden = [], zust = []; let geladen = 0, bekommen = 0; const geraet = { stand: async () => ({ kann: true, da: false }), laden: async () => { geladen++; }, hoerer: (x) => ({ ton(d) { bekommen += d.length; }, fertig: async () => { x.onText("wer arbeitet morgen", {}); return "wer arbeitet morgen"; }, zu() {} }) };
    diktierenGeraet({ speicher: JA(), w, geraet, zweit: { stand: async () => null }, fern: async () => null, onText: (...a) => texte.push(a), onEnde: (g) => enden.push(g), onZustand: (z) => zust.push(z) }); await warte();
    for (let i = 0; i < 10; i++) spiel(ton(1600)); for (let i = 0; i < 14; i++) spiel(new Float32Array(1600)); await vi.waitFor(() => expect(enden).toEqual(["ende"]), 5000);
    expect(texte.filter((t) => t[1])).toEqual([["Wer arbeitet morgen", true]]); expect(geladen).toBe(1); expect(bekommen).toBeGreaterThan(16000); expect(zust.filter((z) => z === "genauer").length).toBe(2);
  });
  it("kein Server und kein Motor : es wird gesagt, einmal", async () => {
    const enden = [], geraet = { stand: async () => ({ kann: false }), laden: async () => {}, hoerer: () => ({ ton() {}, fertig: async () => "", zu() {} }) };
    diktierenGeraet({ speicher: JA(), w, geraet, zweit: { stand: async () => null }, fern: async () => null, onText: () => {}, onEnde: (g) => enden.push(g) }); await warte();
    for (let i = 0; i < 10; i++) spiel(ton(1600)); for (let i = 0; i < 14; i++) spiel(new Float32Array(1600)); await vi.waitFor(() => expect(enden).toEqual(["fehler:network"]), 5000);
  });
  it("verworfen, während der Server hört : keine Frage geht ab", async () => { let los; const r = await lauf({ da: true, fern: () => new Promise((ok) => { los = ok; }) }); spiel(ton()); r.o().onText("wer arbeitet morgen", {}); await warte(); r.d.verwerfen(); los("Wer arbeitet morgen?"); await warte(); expect(r.texte.filter((t) => t[1])).toEqual([]); expect(r.enden).toEqual(["ende"]); });
  it("ohne Erlaubnis für den Server geht kein Ton hinaus", async () => { let n = 0; const r = await lauf({ da: true, speicher: lager({ [STIMME_KEY]: "ja" }), fern: async () => { n++; return "x"; } }); spiel(ton()); r.o().onText("wer arbeitet morgen", {}); await warte(); expect(n).toBe(0); expect(r.texte.at(-1)).toEqual(["Wer arbeitet morgen", true]); });
  it("pausenHoerer : Rauschen allein ist keine Stimme", () => { const p = pausenHoerer(); for (let i = 0; i < 40; i++) expect(p(ton(1600, 0.008), 16000)).toBe(null); });
});
describe("beide Ohren zusammen (fernSatz1225)", async () => {
  const { fernBauen, haengt } = await import("../../lib/stimme/fernSatz1225.js"), { ohrHaus } = await import("../../lib/stimme/ohrHaus1225.js");
  const N = { personen: ["Enno Sandmark", "Alba Testmann"], baustellen: ["Musterstadt Gbf", "Testdorf BÜ"] }, gibtEs = new Set("wo ist er nur heute der fund gewährt auch einblicke wer fehlt morgen ich werde das nicht mehr sehen die wette einem pfeil enno für reuter arbeite wie viele leute arbeiten im lager in".split(" ")), F = fernBauen(ohrHaus(N), N, (w) => gibtEs.has(w)), z = (t, v) => F.zusammen(t, v && { text: v, vertraut: true, gleich: null, ...(typeof v === "object" ? v : {}) });
  it("ein Satz des Hauses vom Gerät gewinnt gegen einen verhörten Text des Servers, mit dem Namen", () => { expect(F.zusammen("Wo ist er nur heute?", { text: "Wo ist Enno heute", haus: true })).toMatchObject({ art: "gut", vomGeraet: true, text: "Wo ist Enno heute" }); });
  it("einen freien Satz schreibt der Server ; er bleibt Wort für Wort", () => { expect(z("Der Fund gewährt auch Einblicke.", "der fund gewährt auch ein blick")).toEqual({ art: "gut", text: "Der Fund gewährt auch Einblicke.", server: true }); });
  it("nur der Server hörte etwas : ein richtiger Satz wird nicht nach dem Klang ersetzt", () => { expect(fernBauen(ohrHaus(N), N).zusammen("Wo arbeite ich heute?", null)).toMatchObject({ art: "gut", text: "Wo arbeite ich heute?" }); });
  it("beide hörten ganz Verschiedenes : nie Unsinn als Frage", () => { expect(["schlecht", "frage"]).toContain(z("Ich werde das nicht mehr sehen.", "die wette einem pfeil").art); });
  it("Whisper hängt fest : das zählt nicht", () => { expect(haengt("Was ist das, was ich, was ich, was ich, was ich")).toBe(true); expect(haengt("Wer fehlt morgen und wer fehlt heute")).toBe(false); });
});
