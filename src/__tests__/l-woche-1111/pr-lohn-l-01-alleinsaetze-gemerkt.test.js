// ============================================================
//  l-woche 5 (11.11.2026) — PR-lohn-l-01 (M2.p-ma-l, banc .rouge m2/p-lohn-l-1111 @2539081d1a) :
//  `allEinsaetze(data)` redéplie toutes les semaines à chaque appel, 8 fois par ouverture de Lohn.
//  Wortlaut (44) : « PERFORMANCE (pas de double calcul …) ».
//
//  TRANCHÉ : `allEinsaetze` RESTE FRAIS — szenario.07-lohn (7A) et szenario.09-statistiker (9B)
//  mutent une semaine EN PLACE puis relisent ; un cache aveugle les rougissait (essai joué : 2 rouges).
//  `allEinsaetzeGemerkt(data)` sert la même liste par le cache du 03.11 (weekEinsaetzeGemerkt) :
//  c'est lui qu'un écran de l'app appelle (un geste = une semaine neuve, wocheAendern).
//  Rouge avant (fonction absente), vert après.
//  Mesure (vitest, monde lohn-l-monde : 60 personnes, 25 semaines ; 8 appels) :
//  allEinsaetze ≈ 200 ms → allEinsaetzeGemerkt ≈ 9 ms à chaud (5 tours : 175–226 ms ; 8–47 ms, le 1er à froid).
//  Preuve sans horloge : chaque Baustelle compte les lectures de ses `pers`.
// ============================================================
import { describe, it, expect } from "vitest";
import { allEinsaetze, allEinsaetzeGemerkt } from "../../lib/woche.js";
import { moisPleinDaten } from "./lohn-l-monde.js";

function mitZaehler() {
  const { data } = moisPleinDaten({ personen: 60, wochen: 25, erster: "2026-07-13" });
  const z = { lectures: 0 };
  for (const w of data.weeks) for (const b of w.blocks) { const pers = b.pers; Object.defineProperty(b, "pers", { get() { z.lectures++; return pers; }, enumerable: true, configurable: true }); }
  return { data, z };
}

describe("PR-lohn-l-01 — allEinsaetzeGemerkt : une fois par semaine et par état, pas une fois par appelant", () => {
  it("témoin : le monde inventé porte un mois plein (25 semaines, ≥ 5 000 Einsätze)", () => {
    const { data } = mitZaehler();
    expect(data.weeks.length).toBe(25);
    expect(allEinsaetze(data).length).toBeGreaterThanOrEqual(5000);
  });

  it("8 appels sur le même data ne lisent le plan qu'une fois", () => {
    const { data, z } = mitZaehler();
    allEinsaetzeGemerkt(data);
    const une = z.lectures;
    expect(une).toBeGreaterThan(0);
    for (let i = 0; i < 7; i++) allEinsaetzeGemerkt(data);
    expect(z.lectures).toBe(une);
  });

  it("même liste que allEinsaetze (ordre, wi, monday, champs)", () => {
    const { data } = mitZaehler();
    const roh = allEinsaetze(data), gem = allEinsaetzeGemerkt(data);
    expect(gem.length).toBe(roh.length);
    expect(JSON.stringify(gem)).toBe(JSON.stringify(roh));
  });

  it("une semaine remplacée (geste = semaine neuve) est relue ; la liste rendue n'est pas partagée", () => {
    const { data } = mitZaehler();
    const a = allEinsaetzeGemerkt(data);
    const w0 = data.weeks[0];
    const b0 = { ...w0.blocks[0], days: w0.blocks[0].days.map((d) => ({ ...d, status: "Storniert" })) };
    data.weeks = [{ ...w0, blocks: [b0, ...w0.blocks.slice(1)] }, ...data.weeks.slice(1)];
    const b = allEinsaetzeGemerkt(data);
    expect(b.filter((e) => e.wi === 0 && e.block === 0).every((e) => e.status === "Storniert")).toBe(true);
    expect(a.filter((e) => e.wi === 0 && e.block === 0).some((e) => e.status === "Storniert")).toBe(false);
    a[0].name = "verändert";
    expect(allEinsaetzeGemerkt(data)[0].name).not.toBe("verändert");
  });

  it("allEinsaetze reste frais : une mutation EN PLACE se voit (contrat de szenario 7A / 9B)", () => {
    const { data } = mitZaehler();
    allEinsaetze(data);
    data.weeks[0].blocks[0].days[0].status = "Storniert";
    expect(allEinsaetze(data).filter((e) => e.wi === 0 && e.block === 0 && e.tag === 0).every((e) => e.status === "Storniert")).toBe(true);
  });

  it("data sans semaines : liste vide, pas de chute", () => {
    expect(allEinsaetzeGemerkt(null)).toEqual([]);
    expect(allEinsaetzeGemerkt({})).toEqual([]);
  });
});
