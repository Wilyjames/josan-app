// h94 : une seconde lecture du même plan, après un changement, plantait (« t is not defined », variable restée d'une fusion).
import { describe, expect, it, vi } from "vitest";
import { stundeAnlegen } from "../anschluss.js";
describe("app.stunde relue", () => {
  it("les réponses arrivent, la file change : pas d'erreur, et la ville est repeinte une fois", async () => {
    let da = false, faelle = []; const malen = vi.fn(), daten = { weeks: [] };
    const app = { _q: { leitstand: daten }, _profil: "chefin", faelleLesen: () => faelle };
    stundeAnlegen(app, { an: () => true, bauen: () => ({}), malen, versand: null, tor: () => da, torLaden: null, welt: () => 1, lebt: () => true, spaeter: () => () => {} });
    expect(app.stunde).toBeTruthy(); da = true; faelle = [{ id: "x" }];
    expect(() => app.stunde).not.toThrow(); await Promise.resolve(); await Promise.resolve();
    expect(malen).toHaveBeenCalledTimes(1); expect(() => app.stunde).not.toThrow(); await Promise.resolve(); expect(malen).toHaveBeenCalledTimes(1);
  });
});
