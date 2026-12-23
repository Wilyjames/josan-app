// « Entscheidungen » pour l'Einsatzleitung : seulement avec les deux clés, en fin de menu, et pour personne d'autre.
import { afterEach, describe, expect, it } from "vitest";
import { ALLE_PROFILE, ansichtenVon, EL_ENTSCHEIDUNGEN, setRollenSchalter, startAnsicht } from "../../../../lib/roles.js";
import { ZWILLING_NEU_SCHALTER } from "../../kern/schalter.js";

const stell = (...an) => setRollenSchalter(() => Object.fromEntries(an.map((k) => [k, "an"]))), alle = () => Object.fromEntries(ALLE_PROFILE.map((p) => [p, ansichtenVon(p)]));
describe("Entscheidungen für die Einsatzleitung", () => {
  afterEach(() => stell());
  it("eine Clé allein ändert kein Menü", () => {
    stell(); const heute = alle(); expect(heute.einsatzleiter).not.toContain("entscheidungen");
    stell(EL_ENTSCHEIDUNGEN); expect(alle()).toEqual(heute); stell(ZWILLING_NEU_SCHALTER); expect(alle()).toEqual(heute);
  });
  it("beide an : nur die Einsatzleitung bekommt die Ansicht, am Ende, und startet wie heute", () => {
    stell(); const heute = alle(), start = startAnsicht("einsatzleiter"); stell(EL_ENTSCHEIDUNGEN, ZWILLING_NEU_SCHALTER);
    expect(alle()).toEqual({ ...heute, einsatzleiter: [...heute.einsatzleiter, "entscheidungen"] }); expect(startAnsicht("einsatzleiter")).toBe(start);
  });
});
