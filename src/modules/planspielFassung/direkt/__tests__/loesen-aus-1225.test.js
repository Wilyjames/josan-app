// Clé zwilling:loest_alles_1224 éteinte : le Teil « loesen » rend null, jamais « rien » (lauf.js le compterait comme non lu et la tête de la ville dirait « nicht gelesen »).
import { afterEach, expect, it } from "vitest";
import { teil } from "../bauer/loesen.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
afterEach(() => schalterLeserSetzen(null));
it("éteinte : null ; allumée : la forme", async () => {
  const K = { D1: { o: [] }, DINGE: [] };
  schalterLeserSetzen(() => ({})); const aus = await teil.rechne(K); expect(teil.liefert.filter((w) => aus[w] === undefined)).toEqual([]); expect(aus.Z_loesen).toBeNull();
  schalterLeserSetzen(() => ({ "zwilling:loest_alles_1224": "an" })); expect((await teil.rechne(K)).Z_loesen).toMatchObject({ i: {}, p: {} });
});
