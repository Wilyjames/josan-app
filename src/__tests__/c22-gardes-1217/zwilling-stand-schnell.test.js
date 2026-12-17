// C22 (17.12.2026) · perf:zwilling_schnell_1216 dit dans zwillingStand.js (ZwillingModulBand.jsx rendu à l'octet, gardes 1215).
// Ce que C3 faisait dans la bande, rejoué sur la suite d'appels de son effet React (nettoyage puis nouveau dépôt) :
//  ① AUS : comme hier — chaque appel réveille, null efface tout de suite ;
//  ② AN : nettoyage + dépôt identique → aucun réveil ; nettoyage + dépôt changé → un réveil ; la bande partie → effacé
//     (une microtâche plus tard), un réveil ;
//  ③ zwillingMeldenWennNeu reste synchrone et annule un effacement en attente. DONNÉES INVENTÉES.
import { describe, it, expect, vi, beforeEach } from "vitest";

const KARTE = { an: new Set() };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE.an.has(k) }));

import { ZWILLING_SCHNELL_1216 } from "../../modules/zwillingRegler/perfVitesse1216.js";
import { zwillingMelden, zwillingMeldenWennNeu, zwillingStandJetzt, useZwillingStand } from "../../modules/zwillingRegler/etape5/zwillingStand.js";
const ABO = { sub: null };
vi.mock("react", async (orig) => ({ ...(await orig()), useSyncExternalStore: (sub, get) => { ABO.sub = sub; return get(); } }));

const welt = { w: 1 }; const band = { b: 1 };
const x = () => ({ profil: "chefin", view: "plan", welt, band });
let reveils = 0;
const tick = () => new Promise((r) => queueMicrotask(r));
const act = async (f) => { f(); await tick(); };
useZwillingStand(); const ab = ABO.sub(() => { reveils += 1; });
beforeEach(async () => { KARTE.an = new Set(); zwillingMelden(null); await tick(); reveils = 0; });

describe("C22 — zwillingStand sous perf:zwilling_schnell_1216", () => {
  it("① AUS : comme hier", () => {
    zwillingMelden(x()); expect(reveils).toBe(1);
    zwillingMelden(null); zwillingMelden(x()); expect(reveils).toBe(3);   // effacé puis redéposé : deux réveils
    zwillingMelden(null); expect(zwillingStandJetzt()).toBe(null); expect(reveils).toBe(4);
    expect(typeof ab).toBe("function");
  });
  it("② AN : un dépôt identique ne réveille personne, un changé une fois, la bande partie efface", async () => {
    KARTE.an = new Set([ZWILLING_SCHNELL_1216]);
    zwillingMelden(x()); const n = reveils; expect(n).toBe(1);
    await act(() => { zwillingMelden(null); zwillingMelden(x()); }); expect(reveils).toBe(n);
    expect(zwillingStandJetzt()).toMatchObject({ profil: "chefin" });
    await act(() => { zwillingMelden(null); zwillingMelden({ ...x(), view: "durchfuehrung" }); }); expect(reveils).toBe(n + 1);
    zwillingMelden(null); expect(zwillingStandJetzt()).not.toBe(null);   // pas encore : une microtâche
    await tick(); expect(zwillingStandJetzt()).toBe(null); expect(reveils).toBe(n + 2);
  });
  it("③ zwillingMeldenWennNeu reste synchrone et annule l'effacement en attente", async () => {
    KARTE.an = new Set([ZWILLING_SCHNELL_1216]);
    zwillingMelden(x()); zwillingMelden(null);
    expect(zwillingMeldenWennNeu({ ...x(), view: "x" })).toBe(true); await tick();
    expect(zwillingStandJetzt()).toMatchObject({ view: "x" });
  });
});
