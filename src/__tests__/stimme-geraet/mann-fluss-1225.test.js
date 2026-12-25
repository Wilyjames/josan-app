// 25.12.2026 — josan:nur_mann_1225 (nie eine Frauenstimme) und josan:gespraech_fluss_1225 (ein Griff, dann hin und her).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
let an = new Set(); vi.mock("../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => an.has(k) }));
import { artDerStimme, mannAufDemGeraet, rundeVergessen } from "../../lib/stimme/nurMann1225.js";
import * as F from "../../lib/stimme/gespraech1225.js";
import { vorlesen, STIMME_GRUND } from "../../modules/assistent/stimme.js";
import { fragtZurueck } from "../../modules/assistent/unterwegs.js";

const MANN = "josan:nur_mann_1225", FLUSS = "josan:gespraech_fluss_1225";
const v = (name, mehr = {}) => ({ name, lang: "de-DE", localService: true, voiceURI: name, ...mehr });
//  Die deutschen Stimmen, wie die Geräte sie nennen.
const FRAUEN = ["Anna", "Petra", "Petra (Premium)", "Helena", "Anna (Enhanced)", "Flo (Deutsch (Deutschland))", "Sandy (Deutsch (Deutschland))", "Shelley (Deutsch (Deutschland))", "Grandma (Deutsch (Deutschland))",
  "Microsoft Hedda - German (Germany)", "Microsoft Hedda Desktop - German", "Microsoft Katja - German (Germany)", "Microsoft Ingrid - German (Austria)", "Microsoft Leni - German (Switzerland)", "Microsoft Katja Online (Natural) - German (Germany)",
  "Microsoft Amala Online (Natural) - German (Germany)", "Microsoft SeraphinaMultilingual Online (Natural) - German (Germany)", "Microsoft Gisela Online (Natural) - German (Germany)", "Microsoft Klarissa Online (Natural) - German (Germany)", "Google Deutsch", "de-de-x-nfh-local", "de-de-x-dea-local", "de-DE-SMTf00"];
const MAENNER = ["Markus", "Markus (Enhanced)", "Martin", "Yannick", "Yannick (Premium)", "Viktor", "Eddy (Deutsch (Deutschland))", "Reed (Deutsch (Deutschland))", "Rocko (Deutsch (Deutschland))", "Grandpa (Deutsch (Deutschland))",
  "Microsoft Stefan - German (Germany)", "Microsoft Stefan Desktop - German", "Microsoft Michael - German (Austria)", "Microsoft Karsten - German (Switzerland)", "Microsoft Conrad Online (Natural) - German (Germany)", "Microsoft Killian Online (Natural) - German (Germany)", "de-de-x-deb-local", "de-de-x-deg-local", "de-DE-SMTm00"];
const UNBEKANNT = ["Deutsch Deutschland", "Deutsch (Deutschland)", "German Germany", "German", "Samsung Deutsch", "Vocalizer Deutsch", "eSpeak German"];
const fenster = (stimmen) => { const w = { SpeechSynthesisUtterance: function (t) { this.text = t; }, speechSynthesis: { getVoices: () => stimmen, cancel() {}, speak: vi.fn() }, setTimeout }; return w; };
const wilyWie = (da, mehr = {}) => ({ da: () => da, kann: () => true, holen: vi.fn(async () => true), sprich: vi.fn(() => true), stoppen: vi.fn(), ...mehr });
beforeEach(() => { an = new Set([MANN]); rundeVergessen(); }); afterEach(() => { F.schluss(); vi.useRealTimers(); });

describe("josan:nur_mann_1225", () => {
  it("jede bekannte deutsche Stimme wird richtig eingeordnet", () => {
    for (const n of FRAUEN) expect([n, artDerStimme(v(n))]).toEqual([n, "frau"]);
    for (const n of MAENNER) expect([n, artDerStimme(v(n))]).toEqual([n, "mann"]);
    for (const n of UNBEKANNT) expect([n, artDerStimme(v(n))]).toEqual([n, "unbekannt"]);
  });
  it("ein Gerät mit Frauen und Unbekannten bleibt stumm, die Stimme von Wily kommt im Hintergrund", () => {
    for (const n of [...FRAUEN, ...UNBEKANNT]) { rundeVergessen(); const w = fenster([v(n)]), s = wilyWie(false), f = vi.fn();
      expect(vorlesen("Guten Tag", { w, eigene: () => s, onFehler: f })).toBe(false); expect(w.speechSynthesis.speak).not.toHaveBeenCalled(); expect(f).toHaveBeenCalledWith(STIMME_GRUND.KEIN_MANN); expect(s.holen).toHaveBeenCalled(); }
  });
  it("ein Mann auf dem Gerät spricht, eine Stimme aus dem Netz nie", () => {
    const w = fenster([v("Anna"), v("Microsoft Conrad Online (Natural)", { localService: false }), v("Markus")]);
    expect(vorlesen("Guten Tag", { w, eigene: () => wilyWie(false) })).toBe(true); expect(w.speechSynthesis.speak.mock.calls[0][0].voice.name).toBe("Markus");
    expect(mannAufDemGeraet("de-DE", fenster([v("Microsoft Conrad Online (Natural)", { localService: false })]))).toBe(null);
  });
  it("eine Unterhaltung, eine Stimme : weder von Markus zu Wily noch von Wily zu Markus", () => {
    const w = fenster([v("Markus")]); vorlesen("Eins", { w, eigene: () => wilyWie(false) }); const s = wilyWie(true); vorlesen("Zwei", { w, eigene: () => s }); expect(s.sprich).not.toHaveBeenCalled(); expect(w.speechSynthesis.speak).toHaveBeenCalledTimes(2);
    rundeVergessen(); const w2 = fenster([v("Markus")]); vorlesen("Eins", { w: w2, eigene: () => s }); expect(s.sprich).toHaveBeenCalledTimes(1); expect(vorlesen("Zwei", { w: w2, eigene: () => wilyWie(false) })).toBe(false); expect(w2.speechSynthesis.speak).not.toHaveBeenCalled();
  });
  it("fällt Wilys Stimme mitten im Satz aus, springt keine andere ein", () => {
    const w = fenster([v("Anna"), v("Markus")]), f = vi.fn(), s = wilyWie(true, { sprich: (t, o) => { o.onFehler("wily"); return true; } }); vorlesen("Guten Tag", { w, eigene: () => s, onFehler: f }); expect(w.speechSynthesis.speak).not.toHaveBeenCalled(); expect(f).toHaveBeenCalledTimes(1);
  });
  it("noch nicht nachgesehen : erst fragen, dann sprechen", async () => {
    let da = null; const s = wilyWie(null, { da: () => da, fragen: async () => { da = true; return { kann: true, da: true }; } }), w = fenster([v("Anna"), v("Markus")]);
    expect(vorlesen("Guten Tag", { w, eigene: () => s })).toBe(true); await new Promise((ok) => { setTimeout(ok, 5); }); expect(s.sprich).toHaveBeenCalledTimes(1); expect(w.speechSynthesis.speak).not.toHaveBeenCalled();
  });
});

const strom = () => { const t = { readyState: "live", stop() { this.readyState = "ended"; } }; return { getTracks: () => [t], t }; };
describe("josan:gespraech_fluss_1225", () => {
  it("AUS : nichts bleibt offen, nur eine Frage von Wily öffnet das Mikrofon", () => { const s = strom(); expect(F.behalten(s)).toBe(false); expect(F.beginnen()).toBe(null); expect(fragtZurueck("Gut.")).toBe(false); expect(fragtZurueck("Wen?")).toBe(true); });
  it("AN : nach der Antwort hört er wieder zu, mit demselben Mikrofon, und Schweigen endet leise", () => {
    an.add(FLUSS); const s = strom(); expect(F.beginnen()).toMatchObject({ strom: null, folge: false }); expect(F.behalten(s)).toBe(true); F.gestoppt(); expect(F.laeuft()).toBe(true); expect(fragtZurueck("Gut.")).toBe(true);
    const frei = F.liest(() => {}, () => {}, null); frei(true); expect(F.beginnen()).toMatchObject({ strom: s, folge: true }); expect(s.t.readyState).toBe("live");
  });
  it("wer das Lesen anhält, beendet die Unterhaltung ; ohne Antwort geht das Mikrofon zu", () => {
    vi.useFakeTimers(); an.add(FLUSS); const s = strom(); F.behalten(s); F.liest(() => {}, () => {}, null); F.gestoppt(); expect(F.laeuft()).toBe(false); expect(s.t.readyState).toBe("ended");
    const z = strom(); F.behalten(z); vi.advanceTimersByTime(F.WARTET_MS + 1); expect(z.t.readyState).toBe("ended"); expect(F.laeuft()).toBe(true);
  });
  it("ein Griff zum Mikrofon bringt Wily zum Schweigen", () => { an.add(FLUSS); F.behalten(strom()); const halt = vi.fn(); F.liest(halt, () => {}, null); F.beginnen(); expect(halt).toHaveBeenCalledTimes(1); });
  it("dazwischen : Wilys eigener Ton im Mikrofon zählt nicht, eine Stimme darüber schon, ein Schlag nicht", () => {
    const T = 48000, st = (a) => new Float32Array(4096).fill(a), h = F.dazwischen(); for (let i = 0; i < 40; i++) expect(h(st(0.03 + (i % 3) * 0.01), T)).toBe(false);
    expect(h(st(0.4), T)).toBe(false); for (let i = 0; i < 10; i++) expect(h(st(0.03), T)).toBe(false); let n = 0; while (!h(st(0.2), T)) n++; expect(n * 4096 / T).toBeLessThan(0.45);
  });
  it("ohne Stimme : der Text steht da, nach 1,5 s hört er wieder zu", () => { vi.useFakeTimers(); an.add(FLUSS); F.behalten(strom()); const e = vi.fn(); expect(vorlesen("Gut.", { w: fenster([v("Anna")]), eigene: () => wilyWie(false), onEnde: e })).toBe(false); vi.advanceTimersByTime(1600); expect(e).toHaveBeenCalledTimes(1); });
});
