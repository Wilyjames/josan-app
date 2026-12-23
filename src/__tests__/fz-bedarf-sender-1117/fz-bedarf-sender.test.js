// ============================================================
//  17.11.2026 (M6.DIAG) — écart CTRL fz_bedarf : la sentinelle « braucht ein Fahrzeug » tournait chez TOUT compte
//  Dispo. Les Zuordnungen (fuhrpark.select) et les Führerscheine (vue pleine) ne se lisent pas partout : un compte
//  qui voit moins calcule un autre texte / un autre soll, et la cloche repart non lue (ou revit) à chaque ouverture.
//  Sous fuhrpark:bedarf_glocke_nur_voll = "an" (AUS) : seul un compte qui voit tout sonne.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";

let karte = {};
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
const P = await import("../../modules/fuhrpark/planBedarf.js");
const recht = (...liste) => (r) => liste.includes(r);

describe("fz_bedarf — qui sonne", () => {
  it("la clé et les droits de la vue pleine (ceux de fuhrpark_fs_voll côté serveur)", () => {
    expect(P.BEDARF_GLOCKE_NUR_VOLL_SCHALTER).toBe("fuhrpark:bedarf_glocke_nur_voll");
    expect([...P.BEDARF_GLOCKE_VOLL_RECHTE]).toEqual(["fuhrpark.voll_lesen", "fuhrpark.write", "sonder.fuehrerschein_pflegen"]);
  });
  it("AUS (témoin) : tout compte sonne, comme 4ed30914fe — même sans aucun droit", () => {
    karte = { "fuhrpark:bedarf_glocke": "an" };
    expect(P.bedarfGlockeSender(recht())).toBe(true);
    expect(P.bedarfGlockeSender(undefined)).toBe(true);
  });
  it("AN : sans fuhrpark.select, ou sans vue pleine des permis, le compte ne sonne pas", () => {
    karte = { "fuhrpark:bedarf_glocke": "an", "fuhrpark:bedarf_glocke_nur_voll": "an" };
    expect(P.bedarfGlockeSender(recht())).toBe(false);
    expect(P.bedarfGlockeSender(recht("fuhrpark.select"))).toBe(false);            // Zuordnungen oui, permis non
    expect(P.bedarfGlockeSender(recht("fuhrpark.write"))).toBe(false);             // permis oui, Zuordnungen non
    expect(P.bedarfGlockeSender(undefined)).toBe(false);
    expect(P.bedarfGlockeSender(() => { throw new Error("x"); })).toBe(false);
  });
  it("AN : qui voit tout sonne", () => {
    karte = { "fuhrpark:bedarf_glocke": "an", "fuhrpark:bedarf_glocke_nur_voll": "an" };
    for (const v of P.BEDARF_GLOCKE_VOLL_RECHTE) expect(P.bedarfGlockeSender(recht("fuhrpark.select", v))).toBe(true);
  });
  it("le veilleur passe par cette porte, avec hatRecht, AVANT de calculer (ni envoi ni retrait sans elle)", () => {
    const w = readFileSync(new URL("../../modules/fuhrpark/bedarfGlocke.js", import.meta.url), "utf8");
    expect(w).toMatch(/const an = bedarfGlockeAn\(\) && bedarfGlockeSender\(\(r\) => hatRecht\(r, \(verlaufAkteur\(\) \|\| \{\}\)\.drole \|\| ""\)\);/);   // G14 (23.12.2026) : avec le profil ouvert ; sans profil, hatRecht refuse à tous
    expect(w).toContain('import { hatRecht } from "../../lib/rechte.js";');
    expect(readFileSync(new URL("../../../docs/schalter/fuhrpark-bedarf-glocke-nur-voll.md", import.meta.url), "utf8")).toContain("fuhrpark:bedarf_glocke_nur_voll");
  });
});
