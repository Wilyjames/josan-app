// ============================================================
//  HOTFIX-FLOTTE · F-BEDARF ② — cloche « <MA> braucht ein Fahrzeug » : id stable, retrait par soll,
//  interrupteur AUS par défaut, montée par FuhrparkWaechter quand le plan lui est passé.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";

let karte = {};
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
const { bedarfGlocken, bedarfGlockeAn, BEDARF_GLOCKE_SCHALTER } = await import("../../modules/fuhrpark/planBedarf.js");

const offen = { schluessel: "fz-bedarf:2026-11-09:ma-d:2026-11-10_2026-11-10", status: "offen", motive: ["kein_fahrzeug"], name: "Dora Probe", kw: 46, baustellen: ["BS-Nord"], von: "2026-11-10", bis: "2026-11-10" };
const gedeckt = { ...offen, schluessel: "fz-bedarf:2026-11-09:ma-a:2026-11-09_2026-11-11", status: "gedeckt", motive: [], name: "Anna Probe" };

describe("F-BEDARF ② — la cloche du besoin véhicule", () => {
  it("une cloche par besoin OUVERT et par bureau (Fuhrpark + GF), id stable ; rien pour un besoin couvert", () => {
    const { lot, soll } = bedarfGlocken([offen, gedeckt]);
    expect(soll).toEqual([`${offen.schluessel}:dispo:fuhrpark`, `${offen.schluessel}:dispo:chefin`]);
    expect(lot.map((x) => x.id)).toEqual(soll);
    expect(lot[0]).toMatchObject({ typ: "fz_bedarf", titel: "Fahrzeug benötigt", ziel: { view: "fzbedarf" }, prioritaet: "hoch" });
    expect(lot[0].text).toMatch(/^Dora Probe braucht ein Fahrzeug \(KW 46, BS-Nord/);
    // le même monde rend les mêmes ids (déduplication) ; couvert → soll vide → raeumeAuf retire
    expect(bedarfGlocken([offen]).soll).toEqual(soll);
    expect(bedarfGlocken([{ ...offen, status: "gedeckt" }]).soll).toEqual([]);
  });
  it("interrupteur AUS par défaut ; AN seulement par read_from", () => {
    karte = {}; expect(bedarfGlockeAn()).toBe(false);
    karte = { [BEDARF_GLOCKE_SCHALTER]: "an" }; expect(bedarfGlockeAn()).toBe(true);
    expect(BEDARF_GLOCKE_SCHALTER).toBe("fuhrpark:bedarf_glocke");
  });
  it("FuhrparkWaechter monte le veilleur quand le plan arrive ; sans plan, rien ne change", () => {
    const src = readFileSync(new URL("../../modules/fuhrpark/components/FuhrparkWaechter.jsx", import.meta.url), "utf8");
    expect(src).toContain("return data ? <FahrzeugBedarfWaechter");
    const w = readFileSync(new URL("../../modules/fuhrpark/components/FahrzeugBedarfWaechter.jsx", import.meta.url), "utf8");
    expect(w).toContain('raeumeAuf({ praefix: "fz-bedarf:", typen: [BEDARF_GLOCKE_TYP], sollIds: soll })');
  });
});
