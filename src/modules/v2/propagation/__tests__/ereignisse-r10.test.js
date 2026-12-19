// V2-TERRAIN R10 (18.12.2026) — le catalogue §12.1 reconnaît les arts serveur de 20261218500000 sous la clé ; AUS : comme hier.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { EREIGNISSE, ereignisDefFuerArt, ereignisNormalisieren } from "../ereignisse.js";
import { R10_ARTEN, r10DefId, V2_EREIGNISSE_R10 } from "../r10.js";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261218500000_v2_ereignisse_r10.sql"), "utf8");
const an = (v) => schalterLeserSetzen(() => ({ [V2_EREIGNISSE_R10]: v ? "an" : "aus" }));
afterEach(() => schalterLeserSetzen(null));

describe("R10 · le catalogue", () => {
  it("la clé est le même nom qu'au serveur ; chaque art R10 est écrite par la migration et pointe une ligne §12.1", () => {
    expect(MIG).toContain(`'${V2_EREIGNISSE_R10}'`);
    for (const [art, id] of Object.entries(R10_ARTEN)) {
      expect(MIG).toContain(`'ereignis', '${art}', '${art}'`);
      expect(EREIGNISSE.some((e) => e.id === id)).toBe(true);
    }
  });
  it("AUS : aucune art R10 reconnue, normalisation inchangée (null)", () => {
    an(false);
    for (const art of Object.keys(R10_ARTEN)) {
      expect(r10DefId(art)).toBe(null);
      expect(ereignisDefFuerArt(art)).toBe(null);
      expect(ereignisNormalisieren({ art, objektRef: "x-1" })).toBe(null);
    }
    expect(ereignisNormalisieren({ art: "panne", objektRef: "fz-1" })).toMatchObject({ id: "ereignis:panne:fahrzeug:fz-1", def: "panne" });
  });
  it("AN : l'art serveur garde son nom et l'id du serveur ; la ligne §12.1 donne qui réagit", () => {
    an(true);
    expect(ereignisDefFuerArt("material_defekt").id).toBe("material_fehlt");
    expect(ereignisNormalisieren({ art: "material_defekt", objektArt: "material", objektRef: "art-1" }))
      .toMatchObject({ id: "ereignis:material_defekt:material:art-1", def: "material_fehlt", art: "material_defekt", objektArt: "material" });
    expect(ereignisNormalisieren({ art: "schicht_offen", objektRef: "14.12-20.12.26:1:3" }))
      .toMatchObject({ id: "ereignis:schicht_offen:schicht:14.12-20.12.26:1:3", def: "schicht_ende", art: "schicht_offen" });
    expect(ereignisNormalisieren({ art: "schicht_ende", objektRef: "14.12-20.12.26:1:3" }))
      .toMatchObject({ id: "ereignis:schicht_ende:schicht:14.12-20.12.26:1:3", def: "schicht_ende", art: "schicht_ende" });
    expect(ereignisNormalisieren({ typ: "schicht_ende", objektRef: "s-1" }).art).toBe("schicht_ende");   // par la ligne : comme hier
    expect(ereignisDefFuerArt("rechnung_fehlt")).toBe(null);   // facture : hors R10 (F8)
  });
});
