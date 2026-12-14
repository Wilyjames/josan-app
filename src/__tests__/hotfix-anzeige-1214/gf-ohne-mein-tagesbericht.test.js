// HOTFIX 14.12 ⑤ — comportement : la GF n'a plus « Mein Tagesbericht » (clé allumée) ; AUS et autres profils : inchangés.
import { describe, it, expect, vi } from "vitest";
let karte = {};
vi.mock("../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => karte[k] === "an" }));
const { tagesberichtMenue, TAGESBERICHT_ANSICHT } = await import("../../modules/tagesbericht/schalter.js");
const { HOTFIX_ANZEIGE_SCHALTER } = await import("../../lib/hotfixAnzeige1214.js");

describe("tagesberichtMenue", () => {
  it("clé du module seule : la GF (profil principal) reçoit encore « Mein Tagesbericht » — hier", () => {
    karte = { "tagesbericht:modul": "an" };
    const m = tagesberichtMenue(["home"], "chefin", { istHauptprofil: true, istLeitung: true });
    expect(m).toContain(TAGESBERICHT_ANSICHT);
  });
  it("hotfix allumé : la GF ne reçoit plus « Mein Tagesbericht » ; un Teamleiter oui", () => {
    karte = { "tagesbericht:modul": "an", [HOTFIX_ANZEIGE_SCHALTER]: "an" };
    expect(tagesberichtMenue(["home"], "chefin", { istHauptprofil: true, istLeitung: true })).not.toContain(TAGESBERICHT_ANSICHT);
    expect(tagesberichtMenue(["home"], "teamleiter", { istHauptprofil: true })).toContain(TAGESBERICHT_ANSICHT);
  });
});
