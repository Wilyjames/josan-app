// 24.12.2026 — der Motor auf dem Gerät : der gehörte Text, die Wahl des Motors, der Flicken des Workers.
import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { zahlwort, ordnungswort, textAufbereiten, vertrauen, geraetVerfuegbar, dikatVerfuegbarWahl, diktierenWahl, diktierenGeraet,
  motorVergessen, GERAET_SCHALTER, MODELLE, WORKER_PFAD } from "../../modules/assistent/stimmeGeraet.js";
import { STIMME_KEY } from "../../modules/assistent/stimme.js";
import { workerFlicken, MODELLE as MODELL_ORDNER } from "../../../scripts/stimme-assets.mjs";

const speicher = (ja) => ({ getItem: (k) => (k === STIMME_KEY && ja ? "ja" : null), setItem: () => {}, removeItem: () => {} });

describe("der gehörte Text wird für Josan lesbar", () => {
  it("Zahlwörter", () => {
    expect(zahlwort("vierzehn")).toBe(14); expect(zahlwort("zweiundfünfzig")).toBe(52); expect(zahlwort("dreißig")).toBe(30);
    expect(zahlwort("hundertzwanzig")).toBe(120); expect(zahlwort("ein")).toBe(null); expect(zahlwort("eine")).toBe(null); expect(zahlwort("schicht")).toBe(null);
  });
  it("Ordnungswörter nur bis 31", () => {
    expect(ordnungswort("vierten")).toBe(4); expect(ordnungswort("achten")).toBe(8); expect(ordnungswort("sechsten")).toBe(6);
    expect(ordnungswort("ersten")).toBe(1); expect(ordnungswort("achtundzwanzigsten")).toBe(28); expect(ordnungswort("nächsten")).toBe(null);
  });
  it("Uhrzeiten, Daten, Großbuchstabe", () => {
    expect(textAufbereiten("plane arvid am montag von sechs bis vierzehn uhr ein")).toBe("Plane arvid am montag von 6 bis 14 Uhr ein");
    expect(textAufbereiten("er soll morgen um halb sechs am treffpunkt sein")).toBe("Er soll morgen um 5:30 Uhr am treffpunkt sein");
    expect(textAufbereiten("urlaub vom vierten bis zum achten januar")).toBe("Urlaub vom 4. bis zum 8. Januar");
    expect(textAufbereiten("zeig mir kalenderwoche zweiundfünfzig")).toBe("Zeig mir kalenderwoche 52");
    expect(textAufbereiten("um sieben uhr dreißig")).toBe("Um 7:30 Uhr");
  });
  it("lässt Artikel und Verben in Ruhe", () => {
    expect(textAufbereiten("ich brauche eine warnweste und ein signalhorn")).toBe("Ich brauche eine warnweste und ein signalhorn");
    expect(textAufbereiten("wir achten auf die nächsten schichten")).toBe("Wir achten auf die nächsten schichten");
    expect(textAufbereiten("")).toBe("");
  });
  it("Vertrauen : Mittel der Wörter, null ohne Wörter", () => {
    expect(vertrauen([{ conf: 1 }, { conf: 0.5 }])).toBe(0.75); expect(vertrauen([])).toBe(null); expect(vertrauen(null)).toBe(null);
  });
});

describe("die Wahl des Motors", () => {
  beforeEach(() => { schalterLeserSetzen(null); motorVergessen(); });
  const mitRek = () => { const R = vi.fn(function () { this.start = vi.fn(); this.stop = vi.fn(); this.abort = vi.fn(); }); return { SpeechRecognition: R, setTimeout: () => 1, clearTimeout: () => {}, navigator: {} }; };
  const mitMotor = (extra = {}) => ({ Worker: vi.fn(), WebAssembly: {}, AudioContext: vi.fn(), navigator: { mediaDevices: { getUserMedia: vi.fn(() => Promise.reject(Object.assign(new Error("x"), { name: "NotAllowedError" }))) } }, setTimeout: () => 1, clearTimeout: () => {}, ...extra });

  it("Schalter AUS : wie vorher, der Motor wird nie angefasst", () => {
    const w = mitMotor(); const enden = [];
    expect(dikatVerfuegbarWahl(w)).toBe(false);
    diktierenWahl({ sprache: "de", speicher: speicher(true), onEnde: (g) => enden.push(g), w });
    expect(enden).toEqual(["nicht_verfuegbar"]); expect(w.Worker).not.toHaveBeenCalled(); expect(w.navigator.mediaDevices.getUserMedia).not.toHaveBeenCalled();
  });
  it("Schalter AN : ein Browser ohne SpeechRecognition bekommt das Mikrofon", () => {
    schalterLeserSetzen(() => ({ [GERAET_SCHALTER]: "an" }));
    expect(dikatVerfuegbarWahl(mitMotor())).toBe(true); expect(dikatVerfuegbarWahl({ navigator: {} })).toBe(false); expect(geraetVerfuegbar(null)).toBe(null);
  });
  it("ohne Zustimmung öffnet sich kein Mikrofon", () => {
    schalterLeserSetzen(() => ({ [GERAET_SCHALTER]: "an" })); const w = mitMotor(); const enden = [];
    diktierenWahl({ sprache: "de", speicher: speicher(false), onEnde: (g) => enden.push(g), w });
    expect(enden).toEqual(["nicht_erlaubt"]); expect(w.navigator.mediaDevices.getUserMedia).not.toHaveBeenCalled();
  });
  it("das abgelehnte Mikrofon wird beim Namen genannt, kein Worker startet", async () => {
    schalterLeserSetzen(() => ({ [GERAET_SCHALTER]: "an" })); const w = mitMotor();
    const grund = await new Promise((ok) => diktierenGeraet({ sprache: "de", speicher: speicher(true), onEnde: ok, w }));
    expect(grund).toBe("fehler:not-allowed"); expect(w.Worker).not.toHaveBeenCalled();
  });
  it("eine Sprache ohne Modell geht an den Browser-Motor", () => {
    schalterLeserSetzen(() => ({ [GERAET_SCHALTER]: "an" })); const w = { ...mitMotor(), ...mitRek() }; w.navigator = mitMotor().navigator;
    diktierenWahl({ sprache: "tr", speicher: speicher(true), w });
    expect(w.SpeechRecognition).toHaveBeenCalledTimes(1); expect(w.Worker).not.toHaveBeenCalled();
  });
  it("lädt der Motor nicht, übernimmt der Browser-Motor", async () => {
    schalterLeserSetzen(() => ({ [GERAET_SCHALTER]: "an" }));
    const strom = { getTracks: () => [{ stop: vi.fn() }] };
    const W = vi.fn(function () { this.addEventListener = (art, f) => { if (art === "error") setTimeout(() => f({ message: "404" }), 0); }; this.removeEventListener = () => {}; this.postMessage = () => {}; this.terminate = () => {}; });
    const w = { ...mitRek(), Worker: W, WebAssembly: {}, AudioContext: vi.fn(), navigator: { mediaDevices: { getUserMedia: () => Promise.resolve(strom) } }, setTimeout: (f, ms) => setTimeout(f, ms), clearTimeout: (x) => clearTimeout(x) };
    const zust = []; diktierenWahl({ sprache: "de", speicher: speicher(true), onZustand: (z) => zust.push(z), w });
    await vi.waitFor(() => expect(w.SpeechRecognition).toHaveBeenCalledTimes(1));
    expect(W).toHaveBeenCalledWith(WORKER_PFAD); expect(zust[0]).toBe("laedt");
  });
});

describe("der Worker aus dem Paket, für unsere CSP", () => {
  const paket = path.join(process.cwd(), "node_modules", "vosk-browser", "dist", "vosk.js");
  it.runIf(fs.existsSync(paket))("kein eval mehr, Modell in Teilen, alle vier Stellen genau einmal gefunden", () => {
    const w = workerFlicken(fs.readFileSync(paket, "utf8"));
    expect(w).not.toMatch(/new Function|new_\(Function/); expect(w).toContain('event:"ladeteil"'); expect(w.length).toBeGreaterThan(4e6);
  });
  it("ein geändertes Paket bricht ab statt still falsch zu flicken", () => {
    expect(() => workerFlicken("nichts")).toThrow(/Worker in vosk\.js nicht gefunden/);
    expect(() => workerFlicken(`createBase64WorkerFactory('${Buffer.from("function x(){}").toString("base64")}'`)).toThrow(/createNamedFunction/);
  });
  it("die Teile des Modells liegen im Depot, keiner über 25 MB, und der Pfad der App nennt ihre Zahl", () => {
    for (const { von, nach } of MODELL_ORDNER) {
      const teile = fs.readdirSync(path.join(process.cwd(), von)).filter((f) => /^modell\.tar\.gz\.\d\d$/.test(f));
      expect(teile.length).toBeGreaterThan(0); for (const f of teile) expect(fs.statSync(path.join(process.cwd(), von, f)).size).toBeLessThanOrEqual(25 * 1024 * 1024);
      const pfad = Object.values(MODELLE).find((p) => p.includes(`/stimme/${nach}/`)); expect(pfad).toBeTruthy(); expect(Number(pfad.split("#")[1])).toBe(teile.length);
    }
  });
});
