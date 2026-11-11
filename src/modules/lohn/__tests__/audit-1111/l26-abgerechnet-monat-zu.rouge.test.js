// AUDIT-1111 Lohn · L26 (MINEURE, porteur A.chef-uniques) — ANCIEN AUDIT BUGS-947 S018-7, correction PARTIELLE en 32i :
// toggleAb (src/legacy/App.jsx:16451-16488) ne lit ni lohnMonatZentralZu ni lohnAb[mk].zu ; la case (:16746) n'a pas
// de disabled : « abgerechnet » se change dans un mois clos. Banc de texte (cite la source).
import { describe, it, expect } from "vitest";
import process from "node:process";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
import { readFileSync } from "node:fs";
const SRC = readFileSync(new URL("../../../../legacy/App.jsx", import.meta.url), "utf8");
// Le corps de toggleAb (LohnMonatView), de sa tête jusqu'à son unique écriture setLohnAb(...)
const kopf = SRC.indexOf("const toggleAb=async(name)=>");
const koerper = SRC.slice(kopf, SRC.indexOf("setLohnAb({...lohnAb,[mk]", kopf));
describe.skipIf(!AN)(".rouge · audit-1111 · BUGS-947 S018-7 — « abgerechnet » ne bouge pas dans un mois clos", () => {
  it("la porte existe", () => { expect(kopf).toBeGreaterThan(0); expect(koerper.length).toBeGreaterThan(100); });
  it("toggleAb consulte la clôture CENTRALE du mois (comme « LO setzen ✓ » à côté)", () => {
    expect(SRC).toContain("const lohnMonatZentralZu=");          // la garde existe dans la même vue
    expect(koerper).toMatch(/lohnMonatZentralZu|lohnMonatSperrMotiv/); // ... mais toggleAb ne la lit pas
  });
  it("toggleAb consulte aussi le verrou de la paie lohnAb[mk].zu", () => {
    expect(koerper).toMatch(/\(lohnAb\[mk\]\|\|\{\}\)\.zu/);
  });
});
