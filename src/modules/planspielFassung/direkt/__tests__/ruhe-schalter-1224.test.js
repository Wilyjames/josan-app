// JUMEAU-1 · 24.12.2026 — la clé de la ville calme : seul « an » allume ; l'app ne laisse aucune marque dans la session (la clé voyage avec la lecture : host.test.js).
import { afterEach, describe, expect, it } from "vitest";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { gestenAnschliessen } from "../gesten/anschluss.js";
import { RUHE_SCHALTER, ruheAn } from "../ruheSchalter.js";

afterEach(() => _readFromFuerBank({}));

describe("zwilling:ruhe_1224", () => {
  it("absente, « aus » ou autre texte : éteinte ; « an » : allumée", () => {
    for (const [karte, soll] of [[{}, false], [{ [RUHE_SCHALTER]: "aus" }, false], [{ [RUHE_SCHALTER]: "ein" }, false], [{ [RUHE_SCHALTER]: "an" }, true]]) { _readFromFuerBank(karte); expect(ruheAn()).toBe(soll); }
  });
  it("allumée : aucune marque « ruhe » dans la session", () => {
    _readFromFuerBank({ [RUHE_SCHALTER]: "an" }); const m = new Map(), fenster = { sessionStorage: { setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }, addEventListener() {}, removeEventListener() {} };
    gestenAnschliessen({ rahmen: () => null, fenster })(); expect([...m.keys()].filter((k) => /ruhe/.test(k))).toEqual([]);
  });
});
