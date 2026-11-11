// AUDIT-1111 Lohn · L04 (MAJEURE) — src/modules/lohn/buero.js:648-660 konditionSetzen (condition stockée sans date)
// et :947-951 bueroLohnMonat (applique konfig[maId] à TOUT mois) : un Fixgehalt « ab 2026-11 » change le mois
// d'octobre encore ouvert (160 € → 3 000 €). Contredit bueroPersonal.js:218 (« ab dem ersten offenen Lohnmonat »).
// ATTENDU : octobre inchangé. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach } from "vitest";
import process from "node:process";
import { MEM, setDemo } from "../../../../lib/storage.js";
import { bueroRepository, bueroLohnMonat } from "../../buero.js";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
describe.skipIf(!AN)("L04 .rouge · Büro-Kondition datée", () => {
  beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });
  it("une condition ab 2026-11 ne change pas octobre", async () => {
    const SD = { mitarbeiter: [{ id: "ma-l04", name: "Ma Test", einsatzbereich: "buero" }], loehne: { "ma-l04": { std: 20 } } };
    const okt = [{ id: "o1", maId: "ma-l04", datum: "2026-10-12", stunden: 8, geprueft: { von: "Test" } }];
    await bueroRepository.konditionSetzen("ma-l04", { modus: "fix", fixgehalt: 3000 }, "Test A", "2026-11");
    const l = bueroLohnMonat(okt, SD, "2026-10", await bueroRepository.konfigListe());
    expect(l["ma-l04"].fix).toBe(false);   // prod : true
    expect(l["ma-l04"].betrag).toBe(160);  // prod : 3000
  });
});
