// JUMEAU-1 · 25.12.2026 — la clé du dossier commun : seul « an » allume (elle voyage avec la lecture : host.test.js).
import { afterEach, describe, expect, it } from "vitest";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { DOSSIER_SCHALTER, dossierAn } from "../dossierSchalter.js";

afterEach(() => _readFromFuerBank({}));

describe("zwilling:dossier_1225", () => {
  it("absente, « aus » ou autre texte : éteinte ; « an » : allumée", () => {
    for (const [karte, soll] of [[{}, false], [{ [DOSSIER_SCHALTER]: "aus" }, false], [{ [DOSSIER_SCHALTER]: "ein" }, false], [{ [DOSSIER_SCHALTER]: "an" }, true]]) { _readFromFuerBank(karte); expect(dossierAn()).toBe(soll); }
  });
});
