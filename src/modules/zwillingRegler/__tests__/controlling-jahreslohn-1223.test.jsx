// CONTROLLING · « Wirtschaftlichkeit » : la somme du travail déposée compte dans « gemessen ». Clé fix:controlling_jahreslohn_1223. Données INVENTÉES.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE.an.has(k) }));
vi.mock("../../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE.an.has(k) }));

import GeldZwillingPanel from "../verhalten/GeldZwilling.jsx";
import { JAHRESLOHN_SCHALTER, jahreslohnAn } from "../verhalten/jahreslohn1223.js";
import { mitLohnkosten } from "../../statistik/lohnkosten.js";
import { kostenBewegungen } from "../../statistik/wirtschaft.js";
import { mitSummeOhneTag, kostenBis } from "../verhalten/geldZwilling.js";

const zeile = (baustelle, erloes, sach) => ({ baustelle, erloes, kosten: sach, lohn: 0, gewinn: erloes - sach, kostenJeTag: { "2026-12-01": sach }, _ct: { kosten: sach * 100, erloes: erloes * 100, lohn: 0 } });
const roh = { zeilen: [zeile("Probe Nord", 300, 40), zeile("Probe Süd", 5000, 60)] };
const res = mitLohnkosten(roh, { "Probe Nord": 100000, "Probe Süd": 100000 }).res;   // le vrai chemin : des centimes déposés par Baustelle
const geld = { all: ["2026-12-01", "2026-12-28"].map((d) => ({ baustelle: "Probe Nord", date: d })) };
const bild = (x = res, view = "rentab") => r(h(GeldZwillingPanel, { an: true, view, rentab: { res: x, geld, lohnDatenFehlen: true, ausAgregat: true }, periode: "jahr", anker: new Date(2026, 11, 23), heute: "2026-12-23" })).replace(/<[^>]+>/g, "|").replace(/\u00a0/g, " ").replace(/−/g, "-");
beforeEach(() => { KARTE.an = new Set(); });

describe("Controlling · Wirtschaftlichkeit und die abgelegte Summe", () => {
  it("AUS: die Zahlen von gestern (Gewinn 5.200 €), AN: 3.200 € und ein Minus, dasselbe wie unter « Defizite »", () => {
    expect(jahreslohnAn()).toBe(false); const aus = bild(); expect(aus).toContain("5.200 €"); expect(aus).toContain("bis heute: 260 €");
    KARTE.an.add(JAHRESLOHN_SCHALTER); const an = bild(); expect(an).toContain("3.200 €"); expect(an).toContain("bis heute: -740 €"); expect(an).not.toContain("5.200 €"); expect(an).toMatch(/1 Baustelle laut Prognose im Minus/); expect(bild(res, "defizit")).toContain("-740 €");
  });
  it("ohne abgelegte Summe ändert der Schlüssel nichts ; das Wort Lohn und die Summe selbst stehen nie allein da", () => {
    const ohne = bild(roh); KARTE.an.add(JAHRESLOHN_SCHALTER); expect(bild(roh)).toBe(ohne); expect(bild()).not.toMatch(/1\.000 €/);
  });
  it("dieselbe Summe wie die Reihen der Statistik ; später datierte Kosten bleiben draußen", () => {
    for (const z of res.zeilen) expect(kostenBis(mitSummeOhneTag(z), "9999-12-31")).toBeCloseTo(kostenBewegungen(z).reduce((s, x) => s + x.betrag, 0), 2);
    const z = { ...res.zeilen[0], kosten: 1100, kostenJeTag: { "2026-12-01": 40, "2026-12-30": 60 } }; expect(kostenBis(mitSummeOhneTag(z), "2026-12-23")).toBe(1040);
  });
});
