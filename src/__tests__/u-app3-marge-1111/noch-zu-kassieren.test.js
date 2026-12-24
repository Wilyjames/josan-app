// Hotfix marge (lot express, part App.jsx du patch M2 m2/hotfix-marge-2-1111) : FinanzenView montre
// « Noch zu kassieren » — une tuile à côté de la Marge, et une mention dans le Bericht —
// SEULEMENT quand la statistique livre `zuKassieren`. Sans la valeur, rien ne change.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const euro = (v) => `${v} €`;
const TUILE = '{SE&&SE.zuKassieren!=null&&<Kpi l={"Noch zu kassieren "+label} v={euro(SE.zuKassieren)} {...(SE.zuKassieren?zk("zuKassieren"):{})} c={C.amber}/>}';   // zk : der Klick öffnet die Teile (24.12)
const TEXT = '${SE.zuKassieren!=null?` · noch zu kassieren ${euro(SE.zuKassieren)}`:""}';

describe("Noch zu kassieren · tuile et Bericht", () => {
  it("la tuile suit la Marge, sur la même ligne", () => {
    const l = APP.split("\n").find((z) => z.includes('<Kpi l="Marge"'));
    expect(l).toContain('c={SE&&SE.gewinn<0?C.red:C.green}/>' + TUILE);
  });
  it("le Bericht ajoute la mention après la Marge", () => {
    expect(APP).toContain('${marge!=null?` (Marge ${marge})`:""}' + TEXT + '.\\n');
  });
  it("sans zuKassieren : ni tuile ni texte", () => {
    const zeigt = (SE) => SE && SE.zuKassieren != null;
    const text = new Function("SE", "euro", "return `" + TEXT + "`;");
    expect(zeigt({ marge: 12 })).toBe(false);
    expect(zeigt(null)).toBeFalsy();
    expect(text({ marge: 12 }, euro)).toBe("");
  });
  it("avec zuKassieren : la tuile et le texte apparaissent (0 compris)", () => {
    const text = new Function("SE", "euro", "return `" + TEXT + "`;");
    expect(text({ zuKassieren: 1250 }, euro)).toBe(" · noch zu kassieren 1250 €");
    expect(text({ zuKassieren: 0 }, euro)).toBe(" · noch zu kassieren 0 €");
    expect(((SE) => SE && SE.zuKassieren != null)({ zuKassieren: 0 })).toBe(true);
  });
});
