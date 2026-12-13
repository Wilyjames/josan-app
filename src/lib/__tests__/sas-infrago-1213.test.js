// ============================================================
//  13.12 · funktion:sas_infrago_1213 — 300 SAS = Schaltantragsteller (app).
//  InfraGO : « O » = Sicherungs- und Aufsichtskraft → pas de lettre sûre pour 300 (AN) ;
//  Soll LV : 300 sort du pool 01.01 (AN). AUS : hier, à l'identique. FWD/FSG inchangés.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { rollenCodeFuer, SAS_INFRAGO_SCHALTER, sasInfragoAn, LNW_INFRAGO, LNW_FWD } from "../kunden.js";
import { sollLvGruppen } from "../../modules/projekte/sollLvGruppen1212.js";
import { projektLv } from "../../modules/projekte/__tests__/fixtures/soll-lv-1212.js";

const infrago = { lnwTyp: LNW_INFRAGO }, fwd = { lnwTyp: LNW_FWD };
const an = () => _readFromFuerBank({ [SAS_INFRAGO_SCHALTER]: "an" });

describe("funktion:sas_infrago_1213", () => {
  beforeEach(() => { _readFromFuerBank({}); });
  afterEach(() => { _readFromFuerBank(null); });

  it("AUS : InfraGO 300 → O (hier), pool 01.01 = 150 + 300", () => {
    expect(sasInfragoAn()).toBe(false);
    expect(rollenCodeFuer(infrago, "300 SAS")).toMatchObject({ bekannt: true, code: "O" });
    const lv = sollLvGruppen(projektLv());
    expect(lv.funktionen["300"]).toMatchObject({ art: "pool", gruppe: "01.01" });
  });
  it("AN : InfraGO 300 n'a plus de lettre sûre (le bureau choisit), FWD garde O", () => {
    an();
    const r = rollenCodeFuer(infrago, "300 SAS");
    expect(r.bekannt).toBe(false);
    expect(r.code).toBe(null);
    expect(r.refus && JSON.stringify(r.refus)).toMatch(/Sicherungs- und Aufsichtskraft/);
    expect(rollenCodeFuer(fwd, "300 SAS")).toMatchObject({ bekannt: true, code: "O" });
    expect(rollenCodeFuer(infrago, "150 SA")).toMatchObject({ bekannt: true, code: "C" });
  });
  it("AN : un choix du Kunde (rollenCodes) reste prioritaire", () => {
    an();
    expect(rollenCodeFuer({ ...infrago, rollenCodes: { "300": "w" } }, "300 SAS")).toMatchObject({ bekannt: true, code: "W", quelle: "kunde" });
  });
  it("AN : Soll LV — 300 hors pool (0 h · nicht im LV), pool 01.01 = 150 seul, total inchangé", () => {
    an();
    const lv = sollLvGruppen(projektLv());
    expect(lv.funktionen["300"]).toMatchObject({ art: "ohne", soll: 0 });
    const g = lv.gruppen.find((x) => x.gruppe === "01.01");
    expect(g.poolCodes).toEqual(["150"]);
    expect(lv.funktionen["150"].geteiltMit).toEqual([]);
    expect(lv.sollGesamt).toBe(22500);
  });
});
