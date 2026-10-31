// ============================================================
//  K3-COCKPIT-29 · K29.29 Nacharbeit (Leitstand-3, 30.10.2026, für r363.3) —
//  ① der ECHTE Lesepfad : `stammdatenLesen` → `sGet` fällt mit 57014 / 503 → der Lesefehler
//    ist gemeldet → das Urteil des Ersatzschirms heißt « lesefehler », nicht « keine_akte » ;
//    eine gelungene Lesung löscht ihn wieder.
//  ② « Erneut laden » löst IMMER `refresh({keys:["app:stammdaten"]})` aus, auch wenn der
//    Fehler schon gelöscht ist (App.jsx : onErneut → maStartNeuLaden(frischLesen.current)).
//  ③ falscher Schlüssel in MA_START_QUELLE wird gefangen (wörtlich « app:stammdaten »).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { stammdatenLesen, STAMMDATEN_KEY } from "../../lib/lohnsaetze.js";
import { normSd } from "../../lib/lohn.js";
import { maStartZiel } from "../../lib/profil-laden.js";
import { leseFehlerFuer, _leseFehlerVergessen } from "../../lib/leseFehler.js";
import * as ms from "../../lib/maStartLesung.js";

const KONTO = { role: "mitarbeiter", mitarbeiterId: "TEST-COCKPIT-ma", email: "p-rolle-mitarbeiter@josan-test.invalid" };
let echt, antwort;
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  try { localStorage.clear(); } catch { /* */ }
  _leseFehlerVergessen(); setDemo(false);
  globalThis.window = globalThis.window || {};
  echt = globalThis.window.storage; antwort = null;
  globalThis.window.storage = {
    get: async (key) => { if (antwort instanceof Error) throw antwort; const v = antwort && antwort[key]; return v ? { key, value: JSON.stringify(v), version: 1 } : null; },
    set: async () => ({ ok: true }),
  };
});
afterEach(() => { globalThis.window.storage = echt; setDemo(true); _leseFehlerVergessen(); });
const urteilNachKaltstart = async () => { const sd = await stammdatenLesen(); return ms.maStartUrteil(maStartZiel({ ...KONTO, mitarbeiter: normSd(sd).mitarbeiter })); };

describe("K29.29 ① echter Lesepfad", () => {
  it("57014 (statement timeout) beim Kaltstart → « lesefehler »", async () => {
    antwort = Object.assign(new Error("canceling statement due to statement timeout"), { status: 500, code: "57014" });
    expect((await urteilNachKaltstart()).ziel).toBe("lesefehler");
    expect(leseFehlerFuer(STAMMDATEN_KEY)).not.toBe(null);
  });
  it("503 PGRST002 beim Kaltstart → « lesefehler »", async () => {
    antwort = Object.assign(new Error("Could not query the database for the schema cache. Retrying."), { status: 503, code: "PGRST002" });
    expect((await urteilNachKaltstart()).ziel).toBe("lesefehler");
  });
  it("danach gelungene Lesung mit der Akte → « ma » ; ohne Akte → « keine_akte »", async () => {
    antwort = Object.assign(new Error("canceling statement due to statement timeout"), { status: 500 });
    await urteilNachKaltstart();
    antwort = { [STAMMDATEN_KEY]: { mitarbeiter: [{ id: "TEST-COCKPIT-ma", name: "TEST-COCKPIT Muster" }] } };
    expect((await urteilNachKaltstart()).ziel).toBe("ma");
    expect(leseFehlerFuer(STAMMDATEN_KEY)).toBe(null);
    antwort = { [STAMMDATEN_KEY]: { mitarbeiter: [{ id: "anders", name: "TEST-COCKPIT Andere" }] } };
    expect((await urteilNachKaltstart()).ziel).toBe("keine_akte");
  });
});

describe("K29.29 ② « Erneut laden » frischt immer auf", () => {
  it("maStartNeuLaden ruft refresh({keys:['app:stammdaten']}) — mit und ohne bestehenden Fehler", async () => {
    expect(typeof ms.maStartNeuLaden).toBe("function");
    const rufe = [];
    await ms.maStartNeuLaden((a) => { rufe.push(a); }, { erneut: async () => true });
    await ms.maStartNeuLaden((a) => { rufe.push(a); }, { erneut: async () => { throw new Error("weg"); } });
    expect(rufe).toEqual([{ keys: ["app:stammdaten"] }, { keys: ["app:stammdaten"] }]);
  });
  it("App.jsx : der Ersatzschirm reicht onErneut an maStartNeuLaden(frischLesen.current)", () => {
    const app = fs.readFileSync("src/legacy/App.jsx", "utf8");
    expect(app).toMatch(/<LeseFehlerHinweis quelle=\{MA_START_QUELLE\}[^>]*onErneut=\{\(\)=>maStartNeuLaden\(frischLesen\.current\)\}/);
  });
});

describe("K29.29 ③ der Schlüssel", () => {
  it("MA_START_QUELLE ist wörtlich « app:stammdaten »", () => { expect(ms.MA_START_QUELLE).toBe("app:stammdaten"); });
});
