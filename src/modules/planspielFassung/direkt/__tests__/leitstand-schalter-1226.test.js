// JUMEAU-1 · 26.12.2026 — la clé du poste de pilotage : seul « an » allume (elle voyage avec la lecture : host.test.js).
import { afterEach, describe, expect, it } from "vitest";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { LEITSTAND_SCHALTER, leitstandAn } from "../leitstandSchalter.js";

afterEach(() => _readFromFuerBank({}));

describe("zwilling:leitstand_1226", () => {
  it("absente, « aus » ou autre texte : éteinte ; « an » : allumée", () => {
    for (const [karte, soll] of [[{}, false], [{ [LEITSTAND_SCHALTER]: "aus" }, false], [{ [LEITSTAND_SCHALTER]: "ein" }, false], [{ [LEITSTAND_SCHALTER]: "an" }, true]]) { _readFromFuerBank(karte); expect(leitstandAn()).toBe(soll); }
  });
});
