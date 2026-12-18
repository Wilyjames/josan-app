// V2-TERRAIN L2 (18.12.2026) — le catalogue §12.1 reconnaît les 4 arts serveur de 20261218525000 sous la clé ; AUS : comme hier.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { ereignisDef, ereignisDefFuerArt, ereignisNormalisieren } from "../ereignisse.js";
import { L2_ARTEN, l2DefId, V2_BEFUND_L2 } from "../l2.js";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261218525000_v2_befund_l2.sql"), "utf8");
const an = (v) => schalterLeserSetzen(() => ({ [V2_BEFUND_L2]: v ? "an" : "aus" }));
afterEach(() => schalterLeserSetzen(null));
const OBJ = { fahrer_fehlt: ["fahrzeug", "fg-0123456789abcdef"], unterkunft_weg: ["unterkunft", "auf-7"], lv_knapp: ["lv_position", "p-1:los-2"], verantwortlich_fehlt: ["funktion", "disposition"] };

describe("L2 · le catalogue", () => {
  it("même clé qu'au serveur ; chaque art est une ligne §12.1 « befund » écrite par la migration avec l'objet du catalogue", () => {
    expect(MIG).toContain(`'${V2_BEFUND_L2}'`);
    for (const art of L2_ARTEN) {
      const d = ereignisDef(art);
      expect(d && d.art).toBe(null);   // pas d'art serveur hier
      expect(MIG).toMatch(new RegExp(`'${art}'( art)?, '${d.objektArt}'`));
      expect(OBJ[art][0]).toBe(d.objektArt);
    }
  });
  it("AUS : aucune art L2 reconnue", () => {
    an(false);
    for (const art of L2_ARTEN) {
      expect(l2DefId(art)).toBe(null);
      expect(ereignisDefFuerArt(art)).toBe(null);
      expect(ereignisNormalisieren({ art, objektArt: OBJ[art][0], objektRef: OBJ[art][1] })).toBe(null);
    }
  });
  it("AN : l'art serveur trouve sa ligne ; l'id est celui du serveur", () => {
    an(true);
    for (const art of L2_ARTEN) {
      const [o, ref] = OBJ[art];
      expect(ereignisNormalisieren({ art, objektArt: o, objektRef: ref })).toMatchObject({ id: `ereignis:${art}:${o}:${ref}`, def: art, art });
    }
    expect(l2DefId("panne")).toBe(null);
  });
});
