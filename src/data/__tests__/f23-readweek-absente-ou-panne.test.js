// ============================================================
//  revue 11.11 · F23 (revue 06) — data/repositories/planung.js:193-196.
//  `kv.readWeek` rendait `null` pour « la semaine n'existe pas » ET pour « la
//  lecture est tombée ». ROUGE avant : ② et ④ rendent `null` (une panne lue
//  comme une semaine vide). VERT après : absente → null, tombée → l'erreur.
//  Le magasin est le vrai `storage.js`, en mode équipe (window.storage).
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

import * as P from "../repositories/planung.js";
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

describe("F23 · readWeek : « absente » n'est pas « lecture tombée »", () => {
  it("① KV : la semaine n'existe pas → null, sans erreur notée", async () => {
    expect(await planungRepository.readWeek(TAG, { basis: false })).toBeNull();
    expect(leseFehlerFuer(KEY)).toBeNull();
  });

  it("② KV : la lecture tombe (aucune copie sur l'appareil) → l'erreur, jamais null", async () => {
    kvAntwort = keinNetz;
    const e = await planungRepository.readWeek(TAG, { basis: false }).then(() => null, (x) => x);
    expect(e, "une panne ne se lit pas comme « absente »").toBeInstanceOf(Error);
    expect(e.planLesungGefallen).toBe(true);
    expect(e.message).toMatch(/konnte nicht gelesen werden/);
    expect(istNetzAusfall(e), "une coupure reste une coupure pour les appelants").toBe(true);
  });

  it("③ KV : après la panne, le serveur répond « absente » → de nouveau null", async () => {
    kvAntwort = keinNetz;
    await planungRepository.readWeek(TAG, { basis: false }).catch(() => {});
    kvAntwort = async () => null;
    expect(await planungRepository.readWeek(TAG, { basis: false })).toBeNull();
  });

  it("④ tables : la semaine n'est pas dans les tables ET la copie KV est illisible → l'erreur, pas « absente »", async () => {
    modus = "tables"; kvAntwort = keinNetz;
    faux.antworten.plan_woche_lesen = null;
    const e = await planungRepository.readWeek(TAG, { basis: false }).then(() => null, (x) => x);
    expect(e).toBeInstanceOf(Error);
    expect(e.planLesungGefallen).toBe(true);
  });

  it("⑤ tables : les tables ont la semaine, la copie KV est illisible → la semaine des tables, rien n'est écrit", async () => {
    modus = "tables"; kvAntwort = keinNetz;
    faux.antworten.plan_woche_lesen = { woche: packWeek(woche()), gelesen: { struktur: "s", bloecke: ["h"] } };
    const w = await planungRepository.readWeek(TAG, { basis: false });
    expect(w && w.tag).toBe(TAG);
    expect(faux.aufrufe.filter((x) => x.nom === "plan_woche_schreiben"), "lire n'écrit pas").toHaveLength(0);
  });

  it("⑥ tables : ni tables ni KV ne l'ont, tout répond → null (une vraie semaine absente)", async () => {
    modus = "tables"; faux.antworten.plan_woche_lesen = null;
    expect(await planungRepository.readWeek(TAG, { basis: false })).toBeNull();
  });
});
