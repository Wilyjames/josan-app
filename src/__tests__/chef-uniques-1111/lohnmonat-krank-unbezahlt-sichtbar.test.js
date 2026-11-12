// BA06-B2 ① (BLOQUANT terrain) : le Lohn-Monat legacy (Lohn & Gehalt,
// App.jsx LohnMonatView) taisait une Krank non payée (0 €, pas de Vertrag),
// alors que le Lohn-Monat du module la nomme. Affichage seul : la carte
// porte déjà katTage et katJe ; aucun montant ne change.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const app = readFileSync("src/legacy/App.jsx", "utf8");
const zeile = app.split("\n").find((l) => l.includes('{tt("Abw. bez.")} {euro(v.katBetrag)}')) || "";

describe("BA06-B2 ① · Lohn-Monat legacy nomme la Krank non payée", () => {
  it("la puce Krank compte les jours Krank de la carte (katTage)", () => {
    expect(zeile).toMatch(/\(v\.katTage\|\|\[\]\)\.some\(k=>k&&k\.kuerzel==="Krank"\)/);
    expect(zeile).toMatch(/\{tt\("Krank"\)\}/);
  });
  it("la puce « unbezahlt (kein Vertrag) » suit katJe comme le module", () => {
    expect(zeile).toMatch(/Object\.values\(v\.katJe\|\|\{\}\)\.some\(k=>k&&k\.bezahlt===false&&\+k\.stunden>0\)/);
    expect(zeile).toMatch(/data-testid="lohn-vertrag-fehlt-chip"/);
    expect(zeile).toMatch(/\{tt\("unbezahlt \(kein Vertrag\)"\)\}/);
  });
  it("la puce payée « Abw. bez. » reste, sur la même ligne", () => {
    expect(zeile).toMatch(/^\s*\{v\.katBetrag>0&&<span className="wchip"/);
  });
});
