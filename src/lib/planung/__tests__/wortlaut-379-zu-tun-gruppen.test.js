// ============================================================
//  07.10.2026 · Wortlaut 379 — la liste « Zu tun » du Planungsassistent reste
//  confortable même longue. Le cas de la capture de le propriétaire : seize points,
//  dont treize postes ouverts sur deux Baustellen le mardi 13.10.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { zuTunGruppieren, funktionenText, ZU_TUN_FILTER } from "../zuTunGruppen.js";
import { ZU_TUN } from "../wochenVorschlag.js";

const offen = (bi, pi, d, baustelle, funktion) =>
  ({ art: ZU_TUN.OFFEN, bi, pi, d, datum: `2026-10-${12 + d}`, baustelle, funktion });
const konflikt = (bi, pi, d, name) =>
  ({ art: ZU_TUN.TUER, bi, pi, d, datum: `2026-10-${12 + d}`, baustelle: "Hanau", name, funktion: "100 SI", grund: "Urlaub" });

const CAPTURE = [
  offen(0, 0, 1, "Ludwigshafen", "150 SA"), offen(0, 1, 1, "Ludwigshafen", "150 SA"),
  offen(0, 2, 1, "Ludwigshafen", "150 SA"), offen(0, 3, 1, "Ludwigshafen", "300 SAS"),
  offen(0, 4, 1, "Ludwigshafen", "400 ATWS B"), offen(0, 5, 1, "Ludwigshafen", "425 WS HFE"),
  offen(0, 6, 1, "Ludwigshafen", "425 WS HFE"), offen(1, 0, 1, "Neustadt (Hessen)", "150 SA"),
  offen(0, 0, 2, "Ludwigshafen", "150 SA"), offen(0, 1, 2, "Ludwigshafen", "150 SA"),
  konflikt(2, 0, 2, "Anna Test"),
];

describe("Wortlaut 379 · la liste se range au lieu d'énumérer", () => {
  it("les postes ouverts d'un Kasten tiennent UNE ligne par jour, avec le compte par fonction", () => {
    const g = zuTunGruppieren(CAPTURE, { offenArt: ZU_TUN.OFFEN });
    expect(g.tage.map((t) => t.d)).toEqual([1, 2]);
    const di = g.tage[0];
    expect(di.zeilen.length, "huit lignes deviennent deux").toBe(2);
    expect(di.zeilen[0]).toMatchObject({ art: "offen", bi: 0, baustelle: "Ludwigshafen", anzahl: 7 });
    expect(funktionenText(di.zeilen[0].funktionen)).toBe("3 × 150 SA, 300 SAS, 400 ATWS B, 2 × 425 WS HFE");
    expect(di.zeilen[1]).toMatchObject({ baustelle: "Neustadt (Hessen)", anzahl: 1 });
  });

  it("un conflit reste une ligne à lui, et passe avant les postes ouverts de son jour", () => {
    const mi = zuTunGruppieren(CAPTURE, { offenArt: ZU_TUN.OFFEN }).tage[1];
    expect(mi.zeilen.map((z) => z.art)).toEqual(["einzeln", "offen"]);
    expect(mi.zeilen[0].punkt.name).toBe("Anna Test");
    expect([mi.konflikte, mi.offen]).toEqual([1, 2]);
  });

  it("rien n'est perdu : la somme des comptes égale le nombre de points", () => {
    const g = zuTunGruppieren(CAPTURE, { offenArt: ZU_TUN.OFFEN });
    expect(g.anzahl).toBe(CAPTURE.length);
    expect(g.tage.reduce((s, t) => s + t.anzahl, 0)).toBe(CAPTURE.length);
    const gezaehlt = g.tage.flatMap((t) => t.zeilen).reduce((s, z) => s + (z.art === "offen" ? z.anzahl : 1), 0);
    expect(gezaehlt).toBe(CAPTURE.length);
    expect([g.offen, g.konflikte]).toEqual([10, 1]);
  });

  it("le filtre garde les comptes globaux et ne montre que la famille choisie", () => {
    const k = zuTunGruppieren(CAPTURE, { offenArt: ZU_TUN.OFFEN, filter: ZU_TUN_FILTER.KONFLIKTE });
    expect(k.tage.map((t) => t.d)).toEqual([2]);
    expect(k.anzahl).toBe(CAPTURE.length);
    const o = zuTunGruppieren(CAPTURE, { offenArt: ZU_TUN.OFFEN, filter: ZU_TUN_FILTER.OFFEN });
    expect(o.tage.flatMap((t) => t.zeilen).every((z) => z.art === "offen")).toBe(true);
  });

  it("une liste vide ou absente rend des jours vides, sans lever", () => {
    expect(zuTunGruppieren(null, { offenArt: ZU_TUN.OFFEN })).toEqual({ tage: [], anzahl: 0, offen: 0, konflikte: 0 });
  });

  it("l'écran se sert de la règle, et un remplacement s'écrit en « abgerechnet als » (Wortlaut 378)", () => {
    const panel = readFileSync(path.join(process.cwd(), "src", "modules", "einsatzsteuerung", "components", "PlanungsPanel.jsx"), "utf8");
    expect(panel).toContain("zuTunGruppieren(liste.punkte, { offenArt: ZU_TUN.OFFEN, filter: zuTunFilter })");
    expect(panel).not.toContain("liste.punkte.map((p, i) =>");
    const app = readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
    expect(app).toContain('z&&z.art==="tuer"?"abgerechnet":"gemeldet",name)}');
    expect(app).toContain("onKastenOeffnen={(bi)=>openKasten(bi)}");
  });
});
