// ============================================================
//  24.09.2026 — L'ÉCRITURE D'UN CACHE NE LAISSE JAMAIS DE REJET ORPHELIN.
//
//  MESURÉ SUR LE STAGING (Diagnose › System-Health › Fehler-Journal) :
//  « Kollision: geo:04fe93c3… · unhandledrejection ». `geocode` finissait
//  par `sSet(key, p)` sans attendre ni intercepter : quand deux calculs
//  géocodaient la même adresse, la seconde écriture rencontrait la version
//  déjà posée, et le rejet remontait orphelin — une erreur rouge sur le
//  tableau de santé pour un cache parfaitement rempli. `routeKm` avait la
//  même écriture.
//
//  KETTE : les vraies fonctions de lib/geo.js, un magasin qui refuse
//  l'écriture (collision, puis autre panne), un réseau simulé. Aucun rejet
//  ne doit rester orphelin ; la collision se tait, l'autre panne se dit.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
// 24.09.2026 — `process` n est pas un global du navigateur, et la config
//  eslint de la maison declare `globals.browser` : sans cet import, le banc
//  marche (vitest tourne sous node) mais la Porte rougit en `no-undef`.
//  Meme forme que le banc n°441, qui lit deja `node:process` ainsi.
import process from "node:process";

// PAS de vi.fn pour sSet : vi.fn attache ses propres gestionnaires à la
// promesse rendue (suivi de `mock.settledResults`), si bien qu'un vi.fn qui
// rejette ne laisse JAMAIS de rejet orphelin — le banc ne pourrait pas voir
// le défaut qu'il garde. Mesuré : la contre-épreuve sur l'ancien geo.js
// passait. Une fonction simple, et on compte les appels à la main.
const PANNE = { art: "kollision", appels: 0 };
vi.mock("../storage.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    sGet: async () => undefined,
    sSet: (k) => {
      PANNE.appels += 1;
      const e = new Error((PANNE.art === "kollision" ? "Kollision: " : "Speicher voll: ") + k);
      if (PANNE.art === "kollision") e.kollision = true;
      return Promise.reject(e);
    },
  };
});

import { geocode, routeKm, geoCacheGeste } from "../geo.js";
// 28.10.2026 · R3.5.5 (EXT-25, Koordinator #34 19:36Z) : le cache n'écrit plus qu'au premier geste dans le contenu — la clause le joue (`geste()`), ce qu'elle juge (pas de rejet orphelin) est inchangé.
const geste = () => geoCacheGeste({ isTrusted: true, target: { closest: () => true } });

let orphelins = [];
const merke = (e) => { orphelins.push(e); };
const echterFetch = globalThis.fetch;

beforeEach(() => {
  orphelins = [];
  process.on("unhandledRejection", merke);
  globalThis.fetch = vi.fn(async (url) => ({
    json: async () => (String(url).includes("nominatim")
      ? [{ lat: "49.4875", lon: "8.4660" }]
      : { routes: [{ distance: 12345 }] }),
  }));
});
afterEach(() => {
  process.off("unhandledRejection", merke);
  globalThis.fetch = echterFetch;
  vi.restoreAllMocks();
});

const warten = () => new Promise((r) => setTimeout(r, 30));

describe("KETTE · lib/geo.js — le cache se remplit sans rejet orphelin", () => {
  it("geocode : la collision d'écriture ne remonte pas, la coordonnée est rendue", async () => {
    PANNE.art = "kollision";
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const p = await geocode("Bahnhofstr. 5, 67346 Speyer (Kollisionsprobe)"); geste();
    await warten();
    expect(p).toEqual({ lat: 49.4875, lon: 8.466 });
    expect(PANNE.appels, "l'écriture du cache a bien été tentée").toBeGreaterThan(0);
    expect(orphelins, "aucun rejet orphelin").toEqual([]);
    expect(warn, "une collision de cache n'est pas une panne : elle se tait").not.toHaveBeenCalled();
  });

  it("routeKm : même règle pour le cache des distances", async () => {
    PANNE.art = "kollision";
    const km = await routeKm({ lat: 49.48, lon: 8.46 }, { lat: 49.31, lon: 8.44 }); geste();
    await warten();
    expect(km).toBe(12.3);
    expect(orphelins).toEqual([]);
  });

  it("une AUTRE panne d'écriture se dit en console — jamais en rejet orphelin", async () => {
    PANNE.art = "autre";
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await geocode("Hauptstr. 1, 68159 Mannheim (Pannenprobe)"); geste();
    await warten();
    expect(orphelins).toEqual([]);
    expect(warn).toHaveBeenCalled();
    expect(String(warn.mock.calls[0][0])).toContain("[geo] cache");
  });
});
