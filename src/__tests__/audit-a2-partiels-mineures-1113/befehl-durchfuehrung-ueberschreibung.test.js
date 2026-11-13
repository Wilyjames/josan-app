// FAUTE-A2-partiels-26 (audit 13.11, mineure) — la commande durchfuehrungAbschliessen juge le droit AVEC les
// surcharges de la matrice (comme l'écran). Monde inventé.
import { describe, it, expect, afterEach } from "vitest";
import { durchfuehrungAbschliessen } from "../../lib/befehle.metier.js";
import { setSchreibRechteAktuell, darfSchreiben } from "../../lib/roles.js";

afterEach(() => setSchreibRechteAktuell(null));

describe("FAUTE-A2-partiels-26 · surcharges lues par la commande", () => {
  it("une surcharge qui retire « durchfuehrung » au profil fait refuser la commande", async () => {
    const drole = ["einsatzleiter", "chefin", "teamleiter"].find((r) => darfSchreiben("durchfuehrung", r));
    expect(drole, "un profil du Standard écrit la Durchführung").toBeTruthy();
    const ohne = { durchfuehrung: ["master"] };   // la surcharge ne garde que master
    expect(darfSchreiben("durchfuehrung", drole, ohne)).toBe(false);
    setSchreibRechteAktuell(ohne);
    await expect(durchfuehrungAbschliessen({ drole, tag: "KW1", name: "Test", status: "durchgefuehrt", schichtDatum: "" }))
      .rejects.toThrow(/nicht schreiben/);
  });
});
