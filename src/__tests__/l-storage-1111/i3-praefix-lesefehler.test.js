// ============================================================
//  I3 (14.11.2026) — `sGetPraefix` DIT SA LECTURE TOMBÉE.
//
//  POURQUOI. `sGet` signale depuis le 30.10 une lecture tombée
//  (`leseFehler.js`), et l'écran sait alors dire « Konnte nicht geladen
//  werden » au lieu de montrer une liste vide — « source absente lue comme
//  un zéro » est le piège que la maison connaît. La lecture d'une FAMILLE
//  (`sGetPraefix`, clause 480 : le Verlauf archivé par tranches de jour) ne
//  le faisait pas : elle levait, et personne ne gardait trace de l'échec.
//  Les quatre écrans qui lisent le Verlauf affichaient donc un tableau vide
//  sans dire qu'ils n'avaient pas pu savoir.
//
//  CE QUI NE CHANGE PAS. Elle LÈVE toujours, et de la même façon : c'est
//  l'appelant qui décide quoi faire de son ignorance. On ne fait qu'écrire
//  la trace, sous la clef de famille « <prefixe>* » que `leseFehlerFuer`
//  sait déjà lire (`k.endsWith("*")`).
//
//  Banc de mon couloir : les bancs de la source (k1/k4) pèsent des écrans
//  et touchent App.jsx — ils ne sont pas d'ici.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

function stubLS() { const m = new Map(); return {
  getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)),
  removeItem: (k) => m.delete(k), key: (i) => Array.from(m.keys())[i] ?? null, get length() { return m.size; } }; }

const PRAEFIX = "verlauf:tag:";
let LF;

async function laden({ getPraefix }) {
  vi.resetModules();
  vi.stubGlobal("localStorage", stubLS());
  vi.stubGlobal("window", { storage: { getPraefix, get: async () => null, set: async () => true } });
  localStorage.setItem("v2:read_from_lokal", "tables");   // monde d'équipe
  LF = await import("../../lib/leseFehler.js");
  LF._leseFehlerVergessen();
  return await import("../../lib/storage.js");
}

beforeEach(() => { vi.useRealTimers(); });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("I3 · la lecture d'une famille dit son échec", () => {
  it("elle LÈVE comme avant — l'appelant n'est pas privé de son erreur", async () => {
    const S = await laden({ getPraefix: async () => { throw Object.assign(new Error("Failed to fetch"), { status: 0 }); } });
    await expect(S.sGetPraefix(PRAEFIX)).rejects.toThrow(/Failed to fetch/);
  });

  it("…et elle laisse la trace sous la clef de FAMILLE « <prefixe>* »", async () => {
    const S = await laden({ getPraefix: async () => { throw Object.assign(new Error("Failed to fetch"), { status: 0 }); } });
    await S.sGetPraefix(PRAEFIX).catch(() => {});
    const f = LF.leseFehlerFuer(PRAEFIX + "*");
    expect(f, "l'écran doit pouvoir dire « Konnte nicht geladen werden »").toBeTruthy();
    expect(f.key).toBe(PRAEFIX + "*");
  });

  it("une lecture RÉUSSIE efface la trace de la famille", async () => {
    let tombe = true;
    const S = await laden({ getPraefix: async () => {
      if (tombe) throw Object.assign(new Error("Failed to fetch"), { status: 0 });
      return { zeilen: [{ key: PRAEFIX + "2026-11-14", value: '{"n":1}' }], abgeschnitten: false };
    } });
    await S.sGetPraefix(PRAEFIX).catch(() => {});
    expect(LF.leseFehlerFuer(PRAEFIX + "*")).toBeTruthy();
    tombe = false;
    const r = await S.sGetPraefix(PRAEFIX);
    expect(r.zeilen.length).toBe(1);
    expect(LF.leseFehlerFuer(PRAEFIX + "*"), "la trace est levée").toBeNull();
  });

  it("une SESSION MORTE n'est pas une lecture tombée — elle garde sa propre voie", async () => {
    const S = await laden({ getPraefix: async () => { throw Object.assign(new Error("JWT expired"), { status: 401, code: "PGRST301" }); } });
    await S.sGetPraefix(PRAEFIX).catch(() => {});
    expect(LF.leseFehlerFuer(PRAEFIX + "*"), "la session morte ne se dit pas « Lesefehler »").toBeNull();
  });

  it("« Erneut laden » d'une famille relit PAR PRÉFIXE, pas par clef unique", async () => {
    // `leseFehlerErneut` relit les clefs tombées par le lecteur que
    // storage.js pose (`leseFehlerLeserSetzen`). Pour une clef de famille, ce
    // lecteur doit appeler `sGetPraefix(<prefixe>)` — et non `sGet("…*")`,
    // qui lirait une clef nommée « * » et ne trouverait jamais rien.
    const vus = [];
    await laden({ getPraefix: async (p) => { vus.push(p); return { zeilen: [], abgeschnitten: false }; } });
    LF.leseFehlerMelden(PRAEFIX + "*", Object.assign(new Error("Failed to fetch"), { status: 0 }));
    await LF.leseFehlerErneut(PRAEFIX + "*");
    expect(vus, "la relecture passe par le préfixe, sans l'étoile").toContain(PRAEFIX);
    expect(LF.leseFehlerFuer(PRAEFIX + "*"), "la relecture réussie lève la trace").toBeNull();
  });
});
