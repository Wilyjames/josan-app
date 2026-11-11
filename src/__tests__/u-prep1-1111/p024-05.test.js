// P024-05, part App.jsx (PATCHS-APPJSX/P024-05.md) — Lager › ✎ : le formulaire emporte l'article tel qu'il était
// à l'ouverture (`_basis`), pour que material/repository.js n'écrive que ce que CETTE fenêtre a changé.
import { describe, it, expect } from "vitest";
import { zeile, klammerAb, jsxAusfuehren } from "./_app.js";

const z = zeile('data-anker="material-artikel-supprimer"');
async function oeffnen(a) {
  const formulare = [];
  const fn = await jsxAusfuehren(klammerAb(z, z.indexOf("onClick={") + "onClick=".length).slice(1, -1), { a, setInvForm: (f) => formulare.push(f) });
  fn();
  return formulare[0];
}
describe("A.u-prep1 · P024-05 — le formulaire d'article connaît sa base", () => {
  const A = { id: "a1", name: "FA Normal", bestand: 10, mindest: 4, preis: 7.5, einheit: "Stück" };
  it("✎ pose `_basis` = l'article lu à l'ouverture (le même objet, non copié)", async () => {
    const f = await oeffnen(A);
    expect(f._basis).toBe(A);
  });
  it("témoins : les champs du formulaire ne changent pas ; Mindest absent reste « »", async () => {
    const f = await oeffnen(A);
    expect({ id: f.id, name: f.name, bestand: f.bestand, mindest: f.mindest, preis: f.preis, einheit: f.einheit }).toEqual({ id: "a1", name: "FA Normal", bestand: 10, mindest: 4, preis: 7.5, einheit: "Stück" });
    expect((await oeffnen({ id: "a2", name: "X", bestand: 1, preis: 0 })).mindest).toBe("");
  });
});
