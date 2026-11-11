// ============================================================
//  F23 / F27 (A.l-storage → A.l-f19) — planung.js `kv.readWeek` : le signal
//  « lecture tombée » venait de `leseFehlerFuer`, qui ne voit pas la SESSION
//  MORTE (401 : storage.js appelle `sitzungTotMelden`, pas `leseFehlerMelden`).
//  `readWeek` rendait alors `null` = « semaine absente ». Signal juste :
//  `sGetStand(key).gefallen` (netz | sitzung) — la réponse de CETTE lecture.
//  ROUGE avant : ① rend null. VERT après : ① lève une erreur `planLesungGefallen`
//  qui dit la session ; ② le réseau tombé lève comme avant (coupure).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ aufrufe: [], antworten: {} }));
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (nom, args) => {
      faux.aufrufe.push({ nom, args });
      const a = faux.antworten[nom];
      if (a && a.__error) return { data: null, error: a.__error };
      return { data: typeof a === "function" ? a(args) : a, error: null };
    },
  },
}));

import * as P from "../../data/repositories/planung.js";
import { packWeek, emptyBlock } from "../../lib/woche.js";
import { istNetzAusfall } from "../../lib/netzAusfall.js";
import { leseFehlerFuer, _leseFehlerVergessen } from "../../lib/leseFehler.js";

const { planungRepository, FLAG_KEY } = P;
const TAG = "26.10-01.11.26";
const KEY = "plan:week:" + TAG;
function woche() {
  const b = emptyBlock();
  b.titles[0] = "Musterstrecke";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00", kunde: "Kunde A" };
  return { tag: TAG, monday: new Date(2026, 9, 26).toISOString(), blocks: [b] };
}
let modus, kvAntwort, lokal;
beforeEach(() => {
  modus = "kv"; lokal = {};
  kvAntwort = async () => null;                       // « absente » : le serveur répond, sans ligne
  globalThis.localStorage = {
    getItem: (k) => (k === FLAG_KEY ? modus : lokal[k] ?? null),
    setItem: (k, v) => { lokal[k] = String(v); },
    removeItem: (k) => { delete lokal[k]; },
  };
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { storage: { get: (k) => (k === KEY ? kvAntwort(k) : Promise.resolve(null)), set: async () => ({ version: 1 }) },
    addEventListener() {}, removeEventListener() {}, localStorage: globalThis.localStorage });
  faux.aufrufe = []; faux.antworten = {};
  _leseFehlerVergessen();
  if (typeof P._planAusGeraetLeeren === "function") P._planAusGeraetLeeren();
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { delete globalThis.localStorage; vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const keinNetz = async () => { throw new TypeError("Failed to fetch"); };
const sitzungTot = async () => { throw Object.assign(new Error("JWT expired"), { status: 401, code: "PGRST301" }); };

describe("F23/F27 · session morte ≠ semaine absente", () => {
  it("① KV : 401 (session morte) → l'erreur qui le dit, jamais null", async () => {
    kvAntwort = sitzungTot;
    const e = await planungRepository.readWeek(TAG, { basis: false }).then(() => null, (x) => x);
    expect(e, "une session morte ne se lit pas comme « absente »").toBeInstanceOf(Error);
    expect(e.planLesungGefallen).toBe(true);
    expect(e.gefallen).toBe("sitzung");
  });
  it("② KV : réseau tombé → toujours l'erreur de coupure", async () => {
    kvAntwort = keinNetz;
    const e = await planungRepository.readWeek(TAG, { basis: false }).then(() => null, (x) => x);
    expect(e && e.planLesungGefallen).toBe(true);
    expect(istNetzAusfall(e)).toBe(true);
  });
});
