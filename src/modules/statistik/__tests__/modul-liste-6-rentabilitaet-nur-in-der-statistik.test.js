// ============================================================
//  27.10.2026 — LISTE DES MODULES DE LE PROPRIÉTAIRE, n°6. Choix de le propriétaire :
//  « Statistik seule » — la rentabilité vit seulement dans la Statistik.
//
//  Mesuré avant : trois Gewinn pour la même période.
//    · Kosten & Erlöse (FinanzenView) : Einnahmen − Lohn − Kraftstoff −
//      Ausgaben, par Tag / Funktion / Kunde / Baustelle / MA, avec son propre
//      onglet « Rentabilität » à côté de « Rentabilität je Baustelle » ;
//    · le Cockpit, Gewinn/Woche : Einnahmen − Lohn − Kraftstoff ;
//    · la Statistik : Erlös − TOUS les coûts (Material, Unterkunft, Kfz,
//      Pauschal-Umlage, seaux « ohne Baustelle »).
//  Désormais les deux premiers lisent la troisième : `firmenErgebnisse`
//  (le cœur de `firmenErgebnis`, un seul `buildGeld` pour plusieurs périodes).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { firmenErgebnis, firmenErgebnisse } from "../firmenkosten.js";
import { normFin } from "../../../lib/geld.js";
import { demoData } from "../../../lib/demoData.js";

const ST = { zuordnungen: {}, einstellungen: { kostenmodell: {} }, echterKraftstoff: new Set(), alleKosten: [] };
const APP = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
const FIN = APP.slice(APP.indexOf("function FinanzenView({"), APP.indexOf("function ZertPflege({"));

let D, fin;
beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-10-27T10:00:00.000Z")); D = demoData(); fin = normFin({}); });
afterAll(() => vi.useRealTimers());

describe("n°6 — eine Rentabilität, die der Statistik", () => {
  it("mehrere Zeiträume, ein buildGeld — dasselbe Ergebnis wie firmenErgebnis, Zeitraum für Zeitraum", () => {
    const perioden = [{ periode: "monat", anker: "2026-10-15" }, { periode: "woche", anker: "2026-10-12" }, { periode: "jahr", anker: "2026-10-27" }];
    const viele = firmenErgebnisse({ data: D, fin, st: ST, quellen: null, perioden });
    expect(viele).toHaveLength(3);
    perioden.forEach((p, i) => {
      const eins = firmenErgebnis({ data: D, fin, st: ST, quellen: null, periode: p.periode, anker: p.anker });
      expect(viele[i].res.summe, p.periode).toEqual(eins.res.summe);
    });
  });

  it("Kosten & Erlöse rechnet keinen eigenen Gewinn mehr", () => {
    expect(FIN.length).toBeGreaterThan(5000);
    expect(FIN).toContain("useFirmenErgebnisse({data,fin,fuelwk,rechnreg,ist,perioden:");
    expect(FIN).not.toContain("const gewinn=sum.ein-sum.lohn-sum.fuel-sum.aus-orphan;");
    expect(FIN).not.toContain("o.gewinn=o.ein-o.lohn-o.fuel-o.aus");
    expect(FIN).not.toContain("GEWINN JE WOCHE (Einnahmen − Lohn − Kraftstoff)");
    expect(FIN).not.toContain('{tt("Gewinn (operativ)")}');
    expect(FIN).not.toContain("<TblGeld m={byBst}");
    expect(FIN).toContain('data-testid="finanzen-rentabilitaet-in-der-statistik"');
    expect(FIN, "l'argent par personne vit au Lohn").not.toContain("PRO MITARBEITER");
    expect(FIN).not.toContain('dump("Mitarbeiter",byMA)');
  });

  it("der Cockpit-Trend liest die Statistik, Woche für Woche", () => {
    expect(APP).not.toContain("return G.valid.filter(e=>e.wi===i).reduce((s,e)=>s+(G.erloes[e.id]||0)-(G.lohnBy[e.id]||0)-(G.fuelBy[e.id]||0),0);});}");
    expect(APP).toContain("const trendErg=useFirmenErgebnisse({data,fin,fuelwk,rechnreg,ist,perioden:trendPerioden,befund});");   // LAUF 4 · R2 : le Zeitbefund suit
    expect(APP).toContain("Details in der Statistik (Rentabilität je Baustelle).");
  });
});
