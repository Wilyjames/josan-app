// C2-SIM-KERN (22.12.2026) — « Eine Baustelle fällt weg » (planspiel:baustelle_weg_1222) avec fix:ersatz_echte_personen_1222, sur la
// lecture réelle de la semaine inventée (_echtWelt.js). SAKRA (150) est « gesperrt » pour tous sauf e02, qui tient Nord jusqu'à
// Mi 06:00 : Ost (Mi 06–14) est impossible. Sans Nord, e02 est libre : Ost devient couvrable, par e02.
import { describe, it, expect, afterAll, beforeEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { wocheLesen } from "../../modules/v2/ansicht/szenarienEcht/modell.js";
import { baustelleWeg } from "../../modules/planspiel1215/host/baustelleWeg1222.js";
const IDS = ["e01", "e02", "e03", "e04", "e05", "e06"];
const sd = { mitarbeiter: IDS.map((id) => ({ id, name: `Person MA-${id.slice(1)}`, kuerzel: `MA-${id.slice(1)}`, ...(id === "e02" ? {} : { gesperrteFunktionen: ["150"] }) })) };
const lesen = (extra) => wocheLesen(echtStand({ sd, ...extra }), { heute: "2026-12-14", profil: "chefin" });
beforeEach(() => _readFromFuerBank({ "fix:ersatz_echte_personen_1222": "an", "plan.sperre_serveur": "ein" }));
afterAll(() => _readFromFuerBank(null));
describe("Baustelle weg, personnes réelles", () => {
  it("AN : Ost devient couvrable, sans réserve ; AUS : jamais", () => {
    const an = baustelleWeg(lesen(), "Nord");
    const ost = an.zeilen.find((z) => z.wo === "Ost");
    expect(ost.wer).toContain("Person MA-02"); expect(ost.wer).not.toContain("(");
    expect([ost.zustand, ost.zustandText]).toEqual(["bereit", "wird deckbar"]);
    _readFromFuerBank({ "plan.sperre_serveur": "ein" }); expect(baustelleWeg(lesen(), "Nord").zeilen).toEqual([]);
  });
  it("disponibilité inconnue : la ligne le dit et reste « noch zu bestätigen »", () => {
    const r = baustelleWeg(lesen({ verf: {} }), "Nord");
    expect(r.zeilen.length).toBeGreaterThan(0);
    for (const z of r.zeilen) { expect(z.wer).toContain("Verfügbarkeit nicht erfasst"); expect(z.zustand).toBe("zu_bestaetigen"); expect(z.zustandText).toContain("noch zu bestätigen"); }
  });
});
