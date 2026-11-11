// AUDIT-1111 Lohn · L17 (MAJEURE, option « 13wochen ») — src/modules/lohn/urlaubsentgelt.js:58-65 : la moyenne des
// 13 semaines compte des Schichten marquées lohnZaehltNicht (non payées). § 11 BUrlG : Arbeitsverdienst = payé.
// ATTENDU : rien de payé dans la fenêtre → Grundlohn 15 €. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import process from "node:process";
import { normSd, statusWirkung } from "../../../../lib/lohn.js";
import { urlaubStundensatz } from "../../urlaubsentgelt.js";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
describe.skipIf(!AN)("L17 .rouge · 13 semaines = heures payées", () => {
  it("3 nuits non payées n'entrent pas dans la moyenne", () => {
    const MA = { id: "x-3", name: "Ma Test", vertrag: "vollzeit_168" };
    const SD = normSd({ mitarbeiter: [MA], loehne: { [MA.id]: { std: 15 } }, urlaubsentgelt: "13wochen" });
    const E = ["2026-09-06", "2026-09-13", "2026-09-20"].map((iso, i) => ({ id: "s" + i, name: MA.name, date: new Date(iso + "T00:00:00"), funktion: "100 SI", von: "22:00", bis: "06:00", net: 450, status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), lohnZaehltNicht: true }));
    expect(urlaubStundensatz({ sd: SD, ma: MA, einsaetze: E, von: "2026-10-05" })).toMatchObject({ satz: 15, quelle: "grundlohn" });   // prod : 20.25 / 13-wochen
  });
});
