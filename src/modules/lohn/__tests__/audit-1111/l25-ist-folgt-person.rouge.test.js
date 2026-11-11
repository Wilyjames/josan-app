// AUDIT-1111 Lohn · L25 (MAJEURE) — ANCIEN AUDIT BUGS-947 L16 A.2/LL480 (= S6), ENCORE PRÉSENTE en 32i. Le relevé Ist suit
// la CASE, pas la personne : id positionnel (src/lib/woche.js:827) et istFuer (src/modules/zeitbefund/leser.js:154) ne
// compare pas la personne. Case réattribuée → la nouvelle personne est payée 660 min au lieu de 480. Le refus L03 (« le
// relevé ne porte aucun nom ») ne tient plus : saveIst (App.jsx:20612) écrit maId et name. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import process from "node:process";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
import { karteOder } from "../../../zeitbefund/leser.js";
import { lohnVoll } from "../../../../lib/lohn.js";
// Une case (slot 0) portait le relevé d'Ma Eins ; Ma Zwei est ensuite mis dans la MÊME case.
const e = (name) => ({ id: "2026-09-07_0_1_0", name, weekTag: "2026-09-07", block: 0, tag: 1, pi: 0,
  date: new Date(2026, 8, 8), von: "07:00", bis: "15:00", net: 480, funktion: "100 SI", status: "" });
const K = karteOder(null, { ist: { "2026-09-07_0_1_0": { von: "06:00", bis: "18:00", st: "ok", plan: 480, maId: "a", name: "Ma Eins" } } });
describe.skipIf(!AN)(".rouge · audit-1111 · L16 A.2/LL480 — l'Ist suit la PERSONNE, pas la case", () => {
  it("le relevé d'Ma Eins n'est pas rendu à Ma Zwei assis dans la même case", () => {
    expect(K.istFuer(e("Ma Eins"))).toMatchObject({ von: "06:00", bis: "18:00" });
    expect(K.istFuer(e("Ma Zwei"))).toBe(null);
  });
  it("Ma Zwei n'est pas payé 12 h au lieu de ses 8 h planifiées", () => {
    const sd = { mitarbeiter: [{ id: "b", name: "Ma Zwei" }], loehne: { b: { "100 SI": 20 } } };
    const L = lohnVoll(sd, e("Ma Zwei"), e("Ma Zwei").date, K.istFuer(e("Ma Zwei")));
    expect(L.netMin ?? L.net).toBeLessThanOrEqual(480);
  });
});
