// JUMEAU-1 · 25.12.2026 — la clé du film de la ville : seul « an » allume (elle voyage avec la lecture : host.test.js).
import { afterEach, describe, expect, it } from "vitest";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { FILM_SCHALTER, filmAn } from "../filmSchalter.js";

afterEach(() => _readFromFuerBank({}));

describe("zwilling:zeitfilm_1225", () => {
  it("absente, « aus » ou autre texte : éteinte ; « an » : allumée", () => {
    for (const [karte, soll] of [[{}, false], [{ [FILM_SCHALTER]: "aus" }, false], [{ [FILM_SCHALTER]: "ein" }, false], [{ [FILM_SCHALTER]: "an" }, true]]) { _readFromFuerBank(karte); expect(filmAn()).toBe(soll); }
  });
});
