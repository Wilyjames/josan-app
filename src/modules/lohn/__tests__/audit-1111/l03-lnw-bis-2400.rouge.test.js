// AUDIT-1111 Lohn · L03 (MAJEURE) — src/lib/lnw.js:303 bruttoMinuten et src/lib/lnwMaterial.js:1049 pauseMinuten
// refusent « 24:00 » que la paie accepte (lohn.js:1066 « 22:00-24:00 = 120 min ») : une ligne LN 16:00–24:00
// sort sans pause ni heures, sans blocage ni « zu ergänzen ». ATTENDU : comme la paie. DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { lnwZeile, bruttoMinuten } from "../../../../lib/lnw.js";
import { netMinutes, lohnSchalterLeserSetzen, LNW_BIS_2400 } from "../../../../lib/lohn.js";
import { pauseMinuten } from "../../../../lib/lnwMaterial.js";
// D14 (train 39) : L03 monte ÉTEINT (clé lohn:lnw_bis_2400) ; ce banc l'allume, le bloc AUS en bas garde le LN d'avant.
beforeAll(() => lohnSchalterLeserSetzen((k) => k === LNW_BIS_2400)); afterAll(() => lohnSchalterLeserSetzen(null));
describe("L03 .rouge · LN-Zeile bis 24:00", () => {
  it("16:00–24:00 : 8 h brut, 30 min de pause, 7,5 h — comme la paie", () => {
    expect(netMinutes("16:00", "24:00", "2026-11-10")).toBe(450);
    expect(bruttoMinuten("16:00", "24:00")).toBe(480);   // prod : 0
    const r = lnwZeile({ id: "e1", datum: "2026-11-10", name: "Ma Test", funktion: "150 SA", von: "16:00", bis: "24:00" }, { kunde: { name: "Kunde Test", lnwTyp: "FWD" } });
    expect(r.zeile.pause).toBe("30");             // prod : null
    expect(r.zeile.stunden.svs).toBe(7.5);        // prod : null
  });
});
describe("L03 · clé AUS (livrée éteinte) : le LN d'avant", () => {
  it("sans lecteur : « 24:00 » refusé comme avant (0 et null)", () => {
    lohnSchalterLeserSetzen(null);
    try { expect(bruttoMinuten("16:00", "24:00")).toBe(0); expect(pauseMinuten("16:00", "24:00")).toBe(null); }
    finally { lohnSchalterLeserSetzen((k) => k === LNW_BIS_2400); }
  });
});
