// 24.12.2026 — la Statistik dit le même coût que le Lohn-Monat : une Doppelzeile comptée une fois, pas de plancher de 8 h
// là où le Lohn-Manager a tranché. Monde de démo, décembre 2026. Le Lohn-Monat est le témoin : ses montants ne bougent pas.
import { describe, it, expect, beforeEach } from "vitest";
import { an, leererBefund } from "./_welt.js";
import { buildGeld, normFin } from "../../lib/geld.js";
import { demoData } from "../../lib/demoData.js";
import { isoDay } from "../../lib/dates.js";
import { berechneLohnMonat, mindestAusGeld } from "../../modules/lohn/logic.js";
import { lohnZaehltMarkiert } from "../../modules/lohn/lohnMonatQuelle.js";
import { lohnPforte } from "../../modules/statistik/lohnPforte.js";

const konfig = { nurBestaetigt: false }, monat = "2026-12", im = (d) => isoDay(d).startsWith(monat);
const welt = () => { const D = demoData(); D.weeks.forEach((w, i) => { w.monday = i ? new Date(2025, 0, 6 + 7 * i) : new Date(2026, 11, 7); }); return D; };
function kosten(D, befund, tuer = lohnPforte(konfig, null)) {
  const G = buildGeld(D, normFin({}), { ist: {}, befund, lohnZaehlt: tuer });
  const L = berechneLohnMonat({ einsaetze: lohnZaehltMarkiert(G.all, konfig, null), sd: D.stammdaten, konfig, monat, befund });
  const lohn = {}, stat = {};
  for (const r of L.rows) lohn[r.name] = Math.round((r.grund + r.zuschlagSum + (r.mindest || 0)) * 100);
  for (const e of G.all) if (im(e.date) && G.lohnBy[e.id]) stat[e.name] = (stat[e.name] || 0) + G.lohnBy[e.id];
  const boden = mindestAusGeld(G, { imZeitraum: im }).jeName;
  for (const n of Object.keys(stat)) stat[n] = Math.round((stat[n] + (boden[n] || 0)) * 100);
  return { lohn, stat, G };
}
describe("Statistik = Lohn-Monat", () => {
  beforeEach(() => an());
  it("personne sur deux lignes du même Kasten : 168,00 € des deux côtés, pas 288,75 €", () => {
    for (const tuer of [lohnPforte(konfig, null), null]) {
      const { lohn, stat } = kosten(welt(), leererBefund(), tuer);
      expect(lohn["Linus Tannreich"]).toBe(16800);
      expect(stat["Linus Tannreich"]).toBe(16800);
    }
  });
  it("6 h tranchées par le Lohn-Manager : aucun plancher, à la paie comme à la Statistik", () => {
    const D = welt(), ziel = buildGeld(D, normFin({}), {}).all.find((e) => im(e.date) && e.name === "Enno Sandmark" && e.net === 450);
    const befund = { ...leererBefund(), istFuer: (e) => (e && e.id === ziel.id ? { abrechnung: { minuten: 360 } } : null) };
    const { lohn, stat } = kosten(D, befund);
    expect(lohn["Enno Sandmark"]).toBe(30000);   // (6 h + 8 h) × 19,50 € + 27,00 € de Zuschläge
    expect(stat["Enno Sandmark"]).toBe(30000);
  });
  it("tout le monde : le même coût, au centime", () => {
    const { lohn, stat } = kosten(welt(), leererBefund());
    expect(Object.keys(stat).length).toBeGreaterThan(3);
    expect(stat).toEqual(Object.fromEntries(Object.entries(lohn).filter(([, c]) => c)));
  });
  it("clé lohn:doppelzeile_einmal_1117 éteinte : la paie compte les deux lignes, la Statistik aussi", () => {
    an({ "lohn:doppelzeile_einmal_1117": "aus" });
    const { lohn, stat } = kosten(welt(), leererBefund());
    expect(stat["Linus Tannreich"]).toBe(lohn["Linus Tannreich"]);
    expect(stat["Linus Tannreich"]).toBe(28875);
  });
});
