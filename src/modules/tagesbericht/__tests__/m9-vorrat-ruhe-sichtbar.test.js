// ============================================================
//  TAGESBERICHT · M9 — couture c2c4, cas 13 : useVorratRuhe relit sans minuterie répétée.
//   ① clé AN : lecture au montage, puis à chaque retour au premier plan (visibilitychange → visible, focus) ;
//      écran caché → aucune lecture ; aucun setInterval ni setTimeout posé ;
//   ② même contenu → le MÊME tableau ; démontage → tous les écouteurs retirés, et plus aucune lecture ;
//   ③ clé AUS : RUHE_LEER, aucun écouteur, aucune lecture.
//  Moteur : un useState / useEffect minimal (le dépôt n'a pas de jsdom) ; document et window simulés.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const Z = vi.hoisted(() => ({ karte: {}, effekte: [], slots: [], i: 0 }));
vi.mock("../../../lib/schalterKarte.js", async (original) => ({ ...(await original()), schalterAn: (k) => Z.karte[k] === "an" }));
vi.mock("react", async (original) => {
  const R = await original();
  const useState = (init) => {
    const k = Z.i++;
    if (Z.slots.length <= k) Z.slots.push(typeof init === "function" ? init() : init);
    return [Z.slots[k], (v) => { Z.slots[k] = typeof v === "function" ? v(Z.slots[k]) : v; }];
  };
  const useEffect = (fn, deps) => {
    const k = Z.i++;
    if (Z.slots.length <= k) { Z.slots.push({ deps }); Z.effekte.push(fn); }
  };
  const useMemo = (fn) => fn();
  return { ...R, useState, useEffect, useMemo, default: { ...R.default, useState, useEffect, useMemo } };
});

import { useVorratRuhe, RUHE_LEER, _bancRuheClientSetzen } from "../vorratRuhe.js";
import { VORRAT_RUHE_SCHALTER } from "../schalter.js";

const AN = { "tagesbericht:modul": "an", "tagesbericht:vorrat": "an", [VORRAT_RUHE_SCHALTER]: "an" };
const ziel = () => {
  const h = new Map();
  return {
    h,
    addEventListener: (t, f) => { if (!h.has(t)) h.set(t, new Set()); h.get(t).add(f); },
    removeEventListener: (t, f) => { if (h.has(t)) h.get(t).delete(f); },
    feuern: (t) => [...(h.get(t) || [])].forEach((f) => f()),
    zahl: () => [...h.values()].reduce((n, s) => n + s.size, 0),
  };
};
const warten = async () => { for (let k = 0; k < 10; k++) await Promise.resolve(); };
let doc, win, rpc, aufraeumen;
const Sonde = () => useVorratRuhe();
const lesen = () => { Z.i = 0; return Sonde(); };
const montieren = () => { const r = lesen(); const e = Z.effekte.splice(0); aufraeumen = e.map((f) => f()).filter(Boolean); return r; };

beforeEach(() => {
  Z.karte = {}; Z.effekte = []; Z.slots = []; Z.i = 0; aufraeumen = [];
  doc = { ...ziel(), visibilityState: "visible" }; win = ziel();
  vi.stubGlobal("document", doc); vi.stubGlobal("window", win);
  rpc = vi.fn(async () => ({ data: ["material_rueckgabe_ueberfaellig"], error: null }));
  _bancRuheClientSetzen({ rpc });
  vi.spyOn(globalThis, "setInterval"); vi.spyOn(globalThis, "setTimeout");
});
afterEach(() => { _bancRuheClientSetzen(null); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("M9 · useVorratRuhe sans minuterie (couture c2c4 cas 13)", () => {
  it("① AN : montage → 1 lecture ; retour visible et focus → une lecture chacun ; caché → rien ; aucune minuterie", async () => {
    Z.karte = AN;
    montieren(); await warten();
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(lesen()).toEqual(["material_rueckgabe_ueberfaellig"]);
    doc.visibilityState = "hidden"; doc.feuern("visibilitychange"); await warten();
    expect(rpc).toHaveBeenCalledTimes(1);
    doc.visibilityState = "visible"; doc.feuern("visibilitychange"); await warten();
    expect(rpc).toHaveBeenCalledTimes(2);
    win.feuern("focus"); await warten();
    expect(rpc).toHaveBeenCalledTimes(3);
    expect(setInterval).not.toHaveBeenCalled();
    expect(setTimeout).not.toHaveBeenCalled();
  });
  it("② même contenu → MÊME tableau ; démontage → 0 écouteur, plus aucune lecture", async () => {
    Z.karte = AN;
    montieren(); await warten();
    const erst = lesen();
    win.feuern("focus"); await warten();
    expect(lesen()).toBe(erst);
    expect(doc.zahl() + win.zahl()).toBe(2);
    aufraeumen.forEach((f) => f());
    expect(doc.zahl() + win.zahl()).toBe(0);
    const n = rpc.mock.calls.length;
    doc.feuern("visibilitychange"); win.feuern("focus"); await warten();
    expect(rpc).toHaveBeenCalledTimes(n);
  });
  it("③ AUS : RUHE_LEER, aucun écouteur, aucune lecture", async () => {
    expect(montieren()).toBe(RUHE_LEER);
    await warten();
    expect(rpc).not.toHaveBeenCalled();
    expect(doc.zahl() + win.zahl()).toBe(0);
  });
});
