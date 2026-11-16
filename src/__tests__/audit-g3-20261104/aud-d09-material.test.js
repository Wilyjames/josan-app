// ============================================================
//  AUD-D09-302 / 303 / 304 / 305, AUD-D20-301 — Business-Audit 04.11.2026, lot g3.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { artikelStand, rueckgabenOhneAusgabe, verfolgungKennzahlen, echtzeitUebersicht } from "../../modules/material/logic.js";

const lies = (p) => readFileSync(join(__dirname, "../../modules/material", p), "utf8");
const ART = { id: "a1", name: "AUDIT-G3-Warnweste", bestand: 10 };
const B = (typ, baustelle, menge, extra = {}) => ({ id: typ + baustelle + menge + Math.random(), typ, artikelId: "a1", baustelle, menge, ts: "2026-11-03T08:00:00Z", ...extra });

describe("AUD-D09-302 · un solde négatif est une anomalie, pas un zéro", () => {
  const bew = [B("ausgabe", "BS-1", 5), B("rueckgabe", "BS-1", 2), B("ausgabe", "BS-2", 1), B("rueckgabe", "BS-2", 3)];
  it("artikelStand nomme l'excédent de retours, « draußen » reste juste", () => {
    const s = artikelStand(ART, bew);
    expect(s.draussen).toBe(3);
    expect(s.jeBaustelle).toEqual({ "BS-1": 3 });
    expect(s.ruecklaufOhneAusgabe).toEqual({ "BS-2": 2 });
  });
  it("le rapprochement : sorties − retours = draußen − excédent (rien ne se perd)", () => {
    const s = artikelStand(ART, bew);
    const aus = 6, zur = 5;
    const ueber = Object.values(s.ruecklaufOhneAusgabe).reduce((x, y) => x + y, 0);
    expect(aus - zur).toBe(s.draussen - ueber);
  });
  it("les KPI portent la liste, et l'écran l'affiche", () => {
    expect(rueckgabenOhneAusgabe([ART], bew)).toEqual([{ artikelId: "a1", name: "AUDIT-G3-Warnweste", baustelle: "BS-2", menge: 2 }]);
    expect(verfolgungKennzahlen([ART], bew).ohneAusgabe).toHaveLength(1);
    expect(lies("components/MaterialVerfolgung.jsx")).toContain('data-anker="material-rueckgabe-ohne-ausgabe"');
  });
});

describe("AUD-D09-305 · la part en Prüfung ne s'affiche plus « ZUGEWIESEN »", () => {
  it("1 Warnweste chez m06, sa Rückgabe en Prüfung → ligne « Rückgabe in Prüfung »", () => {
    const bew = [B("ausgabe", "ECRAN-TEST Mannheim", 1, { empfaenger: "m06", wer: "lager" })];
    const rg = [{ id: "r1", status: "pruefung", artikelId: "a1", baustelle: "ECRAN-TEST Mannheim", maName: "m06", menge: 1 }];
    const zeilen = echtzeitUebersicht({ inventar: [ART], bewegungen: bew, rueckgaben: rg });
    const z = zeilen.filter((x) => x.material === "AUDIT-G3-Warnweste" && x.baustelle === "ECRAN-TEST Mannheim");
    expect(z.map((x) => x.status)).toContain("Rückgabe in Prüfung");
    expect(z.map((x) => x.status)).not.toContain("zugewiesen");
  });
});

describe("AUD-D09-303 / 304 · compteurs et messages", () => {
  it("le titre « Material je Baustelle » dit combien ont du matériel dehors", () => {
    expect(lies("components/MaterialBaustellen.jsx")).toContain('tt("mit Material draußen")');
  });
  it("le nouveau geste s'annonce et accorde son nombre", () => {
    const s = lies("components/MaterialBaustellen.jsx");
    expect(s).toContain('tt("Ausgabe wird gebucht …")');
    expect(s).toMatch(/n === 1 \? "Ausgabe gebucht" : "Ausgaben gebucht"/);
  });
});

describe("AUD-D20-301 · une Rückgabe qui attend le réseau se dit « Nicht gesendet »", () => {
  it("les Rückgaben de la file M2 rejoignent l'ensemble « ungesendet » du MA", () => {
    const s = lies("components/MaterialMaBereich.jsx");
    expect(s).toMatch(/new Set\(\[\.\.\.nichtGesendetIds\(geparkt\), \.\.\.wartendeRueckgabeIds\(\)\]\)/);
    expect(s).toMatch(/rg\.wartetAufNetz\) toast && toast\("⚠ " \+ tt\(NICHT_GESENDET_WORT\)/);
  });
});
