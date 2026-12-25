// 25.12.2026 — josan:stimme_ohr_1225 : das neue Ohr. Hier ohne Modell : die Suche bekommt gebaute Lautwerte, der Ablauf ein gespieltes Ohr.
import { afterEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs"; import path from "node:path"; import { createHash } from "node:crypto";
let an = new Set(); vi.mock("../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => an.has(k) }));
import { melWerte } from "../../lib/stimme/ohrMel1225.js";
import { gemeint, klangVon, klangWeit, modellBauen, stueckeLesen, suchen, verstehen } from "../../lib/stimme/ohrSuche1225.js";
import { ohrHaus, zahlGesagt } from "../../lib/stimme/ohrHaus1225.js";
import { LISTE } from "../../lib/stimme/ohr-liste1225.js";
import { ohrBauen } from "../../lib/stimme/ohr1225.js";
import { diktierenOhr, endeNach, urteil, vergleichen } from "../../modules/assistent/ohrGespraech1225.js";
import { namenDavor } from "../../modules/assistent/namenDavor.js";
import { diktatGrund } from "../../modules/assistent/stimme.js";

const NAMEN = { personen: ["Enno Sandmark", "Alba Testmann"], baustellen: ["Testdorf BÜ", "Modellingen"], haeuser: [] };
const LEXIKON = "auf der er heute hütte im in ist morgen nein nur otto wer wie wo wochen".split(" ").sort();
//  Die Stücke : hier einfach Buchstaben, einmal am Wortanfang, einmal mitten im Wort ; 1024 ist die Leere.
const ALFA = "abcdefghijklmnopqrstuvwxyzäöüß", ZEILEN = Array.from({ length: 1025 }, (_, i) => (i === 1024 ? "<blk>" : i === 0 ? "<unk>" : i <= 30 ? "▁" + ALFA[i - 1] : i <= 60 ? ALFA[i - 31] : i === 61 ? "." : `<${i}>`));
const lautwerte = (satz, statt = {}) => { const reihe = [1024]; satz.split(" ").forEach((w) => [...w].forEach((c, i) => { reihe.push(ALFA.indexOf(c) + (i ? 31 : 1), 1024); })); const lp = new Float32Array(reihe.length * 1025).fill(-14); reihe.forEach((k, t) => { lp[t * 1025 + k] = -0.05; if (statt[t]) for (const [z, x] of statt[t]) lp[t * 1025 + ALFA.indexOf(z) + 31] = x; }); return lp; };
afterEach(() => { an = new Set(); });

describe("die Suche", () => {
  const st = stueckeLesen(ZEILEN), h = ohrHaus(NAMEN), M = modellBauen(h.saetze, LEXIKON, new Map(h.klassen));
  it("liest, was klar gesagt ist, und schreibt den Namen richtig", () => { const r = verstehen(lautwerte("wo ist enno sandmark heute"), st, M); expect(r).toMatchObject({ text: "wo ist enno sandmark heute", haus: true }); expect(h.liste.zurueck(r.text)).toBe("wo ist Enno Sandmark heute"); });
  it("ähnlicher Klang : « wer ist otto auf der baustelle » meint heute ; ein klarer Satz bleibt", () => {
    expect(gemeint([{ text: "wer ist otto auf der baustelle", laut: 0 }], M)[0].text).toBe("wer ist heute auf der baustelle"); expect(gemeint([{ text: "wer arbeitet morgen", laut: 0 }], M)[0].text).toBe("wer arbeitet morgen");
  });
  it("ein freier Satz wird nicht in das Haus gebogen, und Unsinn heißt Unsinn", () => {
    const r = verstehen(lautwerte("im wochen nein"), st, M); expect(r.haus ? r.wege[0].neu : 99).toBeGreaterThan(11);   // zurechtgebogen heißt : er fragt (urteil), er behauptet nichts
   
    expect(verstehen(lautwerte("cxu ifq"), st, M)).toMatchObject({ haus: false, unklar: true }); expect(suchen(new Float32Array(0), st, M)[0].text).toBe("");
  }, 60000);
  it("Klang : gleich ist null, b und p nah, fremd weit", () => { expect(klangWeit(klangVon("probst"), klangVon("propst"))).toBeLessThan(0.9); expect(klangWeit(klangVon("maier"), klangVon("mayer"))).toBe(0); expect(klangWeit(klangVon("montag"), klangVon("freitag"))).toBeGreaterThan(1.5); });
});
describe("das Haus", () => {
  it("gesprochene Tage und Zahlen, keine erfundenen Namen aus dem Satzbuch", () => {
    expect([0, 7, 21, 57, 102].map(zahlGesagt)).toEqual(["null", "sieben", "einundzwanzig", "siebenundfünfzig", "einhundertzwei"]); const { saetze } = ohrHaus(NAMEN), alle = ` ${saetze.join(" | ")} `;
    expect(alle).toContain(" siebenundzwanzigsten dezember "); expect(alle).toContain(" vom vierten bis zum "); expect(alle).not.toMatch(/ (?:musterstadt|elif|cleo|dario) /); expect(ohrHaus({ personen: [], baustellen: [] }).saetze.join("|")).not.toMatch(/\b(?:musterstadt|elif|cleo)\b/);
  });
});
describe("das Urteil", () => {
  const L = ohrHaus(NAMEN).liste, w = (...l) => l.map(([text, punkte, neu = 0]) => ({ text, punkte, neu }));
  it("sicher : der Satz ; knapp : zwei Lesarten ; Unsinn : er sagt es", () => {
    expect(urteil({ text: "wo ist enno sandmark", haus: true, wege: w(["wo ist enno sandmark", -3], ["wo ist alba testmann", -20]) }, L)).toMatchObject({ art: "gut", text: "Wo ist Enno Sandmark" });
    const f = urteil({ text: "wer ist morgen frei", haus: true, wege: w(["wer ist morgen frei", -9, 7], ["wer ist morgen früh frei", -10]) }, L); expect(f.art).toBe("frage"); expect(f.gleich.meinst).toEqual(["Wer ist morgen frei", "Wer ist morgen früh frei"]);
    expect(urteil({ text: "chaip xu", haus: false, unklar: true, wege: [] }, L).art).toBe("schlecht"); expect(urteil({ text: "", wege: [] }, L).art).toBe("leer");
  });
  it("der Schirm fragt mit zwei Knöpfen und sagt, dass er nicht gut verstanden hat", () => {
    const r = namenDavor("Wer ist frei", { welt: {}, kontext: { drole: "chefin" }, gleich: { meinst: ["Wer ist frei", "Wer ist krank"], schlecht: true } }); expect(r.f.saetze[0].text).toBe("Ich habe dich nicht gut verstanden. Meinst du …?"); expect(r.f.vorschlaege).toHaveLength(2); expect(diktatGrund("fehler:unklar")).toBe("diktat_unklar");
  });
  it("im Zweifel entscheiden beide Ohren : einig heißt sicher, uneinig heißt zwei Knöpfe", () => {
    const u = { art: "frage", text: "Wer hat morgen früh", gleich: { meinst: ["Wer hat morgen früh", "Wer hat morgen"] } }, r = { text: "wer hat morgen früh", wege: w(["wer hat morgen früh", -3], ["wer hat morgen frei", -4]) };
    expect(vergleichen(u, r, { text: "Wer hat morgen frei", vertraut: true }, L)).toEqual({ art: "gut", text: "Wer hat morgen frei", gleich: null }); expect(vergleichen(u, r, null, L)).toBe(u); expect(vergleichen(u, r, { text: "Wer hat morgen frei", vertraut: false }, L)).toBe(u);
    expect(vergleichen(u, r, { text: "Zeig mir die offenen Rechnungen", vertraut: true }, L).gleich.meinst).toEqual(["Wer hat morgen früh", "Zeig mir die offenen Rechnungen"]);
  });
  it("wer nachdenkt, wird nicht abgeschnitten", () => { expect(endeNach({ text: "wer arbeitet am", haus: false })).toBe(2.4); expect(endeNach({ text: "wer arbeitet morgen früh", haus: true, ende: true })).toBe(0.65); expect(endeNach({ text: "ich hätte da eine frage", haus: false })).toBe(1.1); });
});
describe("das Lager und der Ablauf", () => {
  it("jedes Teil liegt da und hat seinen Fingerabdruck ; nicht auf dem iPhone, nicht unter 8 GB", async () => {
    const d = path.join("public", LISTE.basis); for (const t of [LISTE.motor, ...LISTE.teile]) { const b = fs.readFileSync(path.join(d, t.datei)); expect(b.length).toBe(t.bytes); expect(createHash("sha256").update(b).digest("hex")).toBe(t.sha); }
    const w = (n) => ({ WebAssembly: {}, Worker: class {}, BigInt64Array, crypto: { subtle: {} }, location: { href: "https://x/" }, caches: { open: async () => ({ match: async () => undefined }) }, navigator: n });
    expect(await ohrBauen(w({ userAgent: "iPhone" })).stand()).toMatchObject({ kann: false, grund: "speicher" }); expect(await ohrBauen(w({ userAgent: "Android", deviceMemory: 4 })).stand()).toMatchObject({ kann: false }); expect(await ohrBauen(w({ userAgent: "Android", deviceMemory: 8 })).stand()).toMatchObject({ kann: true, da: false, mb: 149 });
  }, 60000);
  it("der Ton : 80 Bänder je 10 ms, laut oder leise gleich", () => { const x = Float32Array.from({ length: 16000 }, (_, i) => (Math.random() - 0.5) * (1 + Math.sin(i / 900))), a = melWerte(x), b = melWerte(x.map((y) => y * 0.1)); expect(a.T).toBe(101); expect(a.werte.length).toBe(8080); let d = 0; a.werte.forEach((y, i) => { d = Math.max(d, Math.abs(y - b.werte[i])); }); expect(d).toBeLessThan(1.5); });
  const spiel = (antworten) => {
    let nimm = null; const t = { readyState: "live", stop() { this.readyState = "ended"; } }, w = { navigator: { mediaDevices: { getUserMedia: async () => ({ getTracks: () => [t] }) } }, setTimeout: (f, ms) => setTimeout(f, ms), clearTimeout, AudioContext: class { sampleRate = 16000; state = "running"; destination = {}; createMediaStreamSource() { return { connect() {}, disconnect() {} }; } createScriptProcessor() { const k = { connect() {}, disconnect() {} }; nimm = (d) => k.onaudioprocess && k.onaudioprocess({ inputBuffer: { getChannelData: () => d } }); return k; } close() { this.state = "closed"; } } };
    const ohr = { bereit: async () => true, hoere: vi.fn(async (ton) => antworten(ton.length / 16000)) }, log = []; const d = diktierenOhr({ w, ohr, klein: async () => null, speicher: { getItem: () => "ja" }, namen: NAMEN, onText: (x, e, m) => log.push([x, e, m]), onEnde: (g) => log.push(["ENDE", g]) });
    const sag = async (sek, laut) => { for (let i = 0; i < sek * 10; i++) { nimm(Float32Array.from({ length: 1600 }, () => (Math.random() - 0.5) * (laut ? 0.4 : 0.0006))); await new Promise((ok) => { setTimeout(ok, 0); }); } }; return { d, log, sag, t, ohr };
  };
  it("ein Satz : kommt von selbst, einmal, und das Mikrofon geht zu", async () => {
    const { log, sag, t } = spiel((s) => ({ text: "wo ist enno sandmark", haus: true, ende: true, anteil: 1, stille: Math.max(0, s - 1.6), wege: [{ text: "wo ist enno sandmark", punkte: 0 }] })); await new Promise((ok) => { setTimeout(ok, 30); });
    await sag(0.3, false); await sag(1.2, true); expect(log.filter((x) => x[1] === true)).toEqual([]); await sag(1.5, false); expect(log.at(-2)).toEqual(["Wo ist Enno Sandmark", true, undefined]); expect(log.at(-1)).toEqual(["ENDE", "ende"]); expect(t.readyState).toBe("ended");
  });
  it("Unsinn geht nie als Frage weg", async () => { const { log, sag } = spiel((s) => ({ text: "chaip xu", haus: false, unklar: true, anteil: 0, stille: Math.max(0, s - 1.6), wege: [] })); await new Promise((ok) => { setTimeout(ok, 30); }); await sag(1.2, true); await sag(3, false); expect(log.some((x) => x[1] === true)).toBe(false); expect(log.at(-1)).toEqual(["ENDE", "fehler:unklar"]); });
});
