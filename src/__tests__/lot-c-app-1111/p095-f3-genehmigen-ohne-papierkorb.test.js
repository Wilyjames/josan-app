// 11.11 — ROUGE sur la prod c600df34a1 (App.jsx du wagon u-app d'A, correction du lot C non rejouée) : FAUTE à A.u-app1.
// P095-F3 / P015-F9 — la boîte « Antrag genehmigen? » portait l'icône 🗑 et un bouton rouge (une boîte
// sans `gefahr` est rouge par défaut, FrageHost). Attendu : un accord n'est pas une suppression.
import { describe, it, expect } from "vitest";
import { stueckeNach, jsxAusfuehren } from "./_app.js";

const boxen = (titel) => stueckeNach("frage({", 12, (z) => z.includes(`titel:tt("${titel}")`));

describe("LOT C · P095-F3 / P015-F9 — « Antrag genehmigen? » n'est pas une boîte de danger", () => {
  it("les deux boîtes d'accord (ligne et carte) disent gefahr:false", async () => {
    const alle = boxen("Antrag genehmigen?").filter((s) => s.startsWith('{titel:tt("Antrag genehmigen?")'));
    expect(alle).toHaveLength(2);
    for (const s of alle) {
      const o = await jsxAusfuehren(s, { tt: (x) => x, a: { name: "Test Person" }, M: { label: "Urlaub" }, label: "Urlaub", genehmigungDetails: () => "Details" });
      expect(o.titel).toBe("Antrag genehmigen?");
      expect(o.okLabel).toBe("Ja, genehmigen");
      expect(o.gefahr).toBe(false);   // FrageHost : `gefahr !== false` = 🗑 + rouge
    }
  });
  it("témoin : la confirmation d'une Krankmeldung garde sa boîte d'avertissement (conséquences nommées)", async () => {
    const krank = boxen("Krankmeldung bestätigen?").filter((s) => s.startsWith('{titel:tt("Krankmeldung bestätigen?")'));
    expect(krank).toHaveLength(1);
    // u-app1-d (tranché) : la prod rend `gefahr` conditionnel — rouge QUAND des conséquences sont nommées
    // (Ist-Zeiten touchées ou Auswirkungen), neutre sinon : même principe que P095-F3 (un accord n'est pas
    // une suppression). Le témoin exécute la vraie boîte au lieu de chercher le littéral « gefahr:true ».
    const jouer = (kk, betroffen) => jsxAusfuehren(krank[0], { tt: (x) => x, a: { name: "Test Person", von: "2026-11-20", bis: "2026-11-20" }, berlinDatum: (d) => d,
      krankIstDetails: () => "Details", kk, impK: { betroffen } });
    expect((await jouer([{ id: "s1" }], [])).gefahr).toBe(true);
    expect((await jouer([], [{ text: "Lohn" }])).gefahr).toBe(true);
    expect((await jouer([], [])).gefahr).toBe(false);
  });
});
