import { describe, it, expect } from "vitest";
import { inventarZeilen, abgleich, ETAPPEN } from "../../ville-module/inventar.js";
import { ANGABEN_K3 } from "../inventar.js";
import { MODULE_K3 } from "../module.js";
import { QUELLEN } from "../../ville-module/quellen.js";
import { MODULE as KONZEPT } from "../../profile/module.js";
import { HANDGRIFFE } from "../../hand/katalog.js";
import { EREIGNIS } from "../../simkern/_vertrag.js";
import { ALLE_PROFILE, ansichtenVon } from "../../../../../../lib/roles.js";

const Z = inventarZeilen(MODULE_K3, ANGABEN_K3, { profile: ALLE_PROFILE, ansichtenVon });

describe("inventaire commun, part de K3 (AU-5.9, AU-5.10)", () => {
  it("16 lignes, identifiants uniques, aucun champ vide", () => {
    expect(Z).toHaveLength(16); expect(new Set(Z.map((z) => z.id)).size).toBe(16); expect(Object.keys(ANGABEN_K3).sort()).toEqual(Z.map((z) => z.id).sort());
    for (const z of Z) { expect(z.objekt, z.id).toBeTruthy(); expect(ETAPPEN[z.etappe], z.id).toBeTruthy(); expect(z.quelle.length, z.id).toBeGreaterThan(0); expect(z.profile.length, z.id).toBeGreaterThan(0); expect(z.rueckweg.ort, z.id).toBeTruthy(); }
  });
  it("chaque source, geste et événement nommé existe dans le code du jour", () => {
    const arten = HANDGRIFFE.map((h) => h.art);
    for (const z of Z) {
      for (const s of z.quelle) expect(QUELLEN[s.schluessel], `${z.id} ${s.schluessel}`).toBeTruthy();
      for (const g of z.koennen.gesten) expect(arten, z.id).toContain(g);
      for (const e of z.koennen.simulation) expect(EREIGNIS[e], `${z.id} ${e}`).toBeTruthy();
    }
  });
  it("rapprochement nominal : les 73 du concept, nos trois quartiers et la Diagnose ; aucun sans rue", () => {
    expect(KONZEPT).toHaveLength(73);
    const unser = KONZEPT.filter((m) => ["ressourcen", "konformitaet", "kommunikation"].includes(m.domaene) || m.id === "diagnose"), a = abgleich(Z, unser);
    expect(unser).toHaveLength(23); expect(a.doppelt).toEqual([]); expect(a.fremd).toEqual([]); expect(a.ohne).toEqual([]);
  });
  it("sans écran à ouvrir : les Mitteilungen seulement ; sans indication, null et non une valeur", () => {
    expect(Z.filter((z) => !z.koennen.modulOeffnen).map((z) => z.id)).toEqual(["notifications"]);
    expect(inventarZeilen([MODULE_K3[0]])[0]).toMatchObject({ objekt: null, etappe: null, profile: [], koennen: { gesten: null, simulation: null } });
  });
});
