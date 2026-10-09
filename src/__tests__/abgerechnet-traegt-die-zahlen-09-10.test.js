// 09.10.2026 · Wilfrid : « les statistiques (les chiffres de calcul) se font
// sur le nom qui est sur la colonne abgerechnet als… seul le double Schicht
// reste à gemeldet als ». Le calcul suivait la règle ; l'affichage la contredisait.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
const zelle = (anker) => {
  const i = APP.indexOf(`anker="${anker}"`);
  return APP.slice(i, APP.indexOf("</td>", i));
};

describe("Kasten · les chiffres vivent sous « Abgerechnet als »", () => {
  it("Σ h/W, repos et note sont sous Abgerechnet, calculés sur nmC (abgerechnet, sinon gemeldet)", () => {
    expect(zelle("k2-abgerechnet")).toMatch(/chips=\{<>\{auslChip\(nmC\)\}\{ruheChip\(nmC,week\.tag,d\)\}\{noteChip\(nmC,pd\)\}<\/>\}/);
    expect(APP).toMatch(/const nmC=clean\(pd\.abgerechnet\)\|\|clean\(pd\.gemeldet\)/);
  });
  it("sous Gemeldet ne reste que ce qui dépend de ce nom : le Doppel, l'absence, les Scheine", () => {
    const i = APP.indexOf('onLeeren={()=>setP(bi,pi,d,"gemeldet","")}');
    const gm = APP.slice(i, APP.indexOf("</td>", i));
    expect(gm).not.toMatch(/chips=\{<>\{auslChip\(nmC\)/);
    expect(gm).toMatch(/Doppel:/);
    expect(APP).toMatch(/dayCount\[pd\.gemeldet\+"\|"\+d\]/);
  });
});
