// AUDIT-KOSTEN K15 — werksReset (demo/global.js:751-756) vide bewegungen/rueckgaben (Material) et
// ereignisse/kfzKosten/zuordnungen (Fuhrpark) mais laisse des SAISIES de la recette :
// material.verbrauch, material.nichtErhalten, fuhrpark.fahrzeugAnfragen (maId), fuhrpark.protokolle.
// `verbrauch` est lu par artikelStand (material/logic.js:1017-1021) : la maison neuve hérite d'une
// consommation par chantier que plus aucune sortie n'explique.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet, setGlobalDemo } from "../../lib/storage.js";
import { werksReset } from "../../modules/demo/global.js";

beforeEach(() => { setDemo(true); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("K15 werksReset × Material/Fuhrpark", () => {
  it("aucune saisie de recette ne survit (le catalogue et les véhicules restent)", async () => {
    await sSet("state:material", { inventar: [{ id: "a1", name: "Leitkegel", bestand: 50 }],
      bewegungen: [{ id: "b1", typ: "ausgabe", artikelId: "a1", menge: 10, baustelle: "BS-Test" }],
      verbrauch: [{ id: "v1", artikelId: "a1", menge: 10, baustelle: "BS-Test", akteur: "ma-test" }],
      nichtErhalten: [{ id: "n1", artikelId: "a1", maId: "ma-test", menge: 2 }] });
    await sSet("state:fuhrpark", { fahrzeuge: [{ id: "fz1", kennzeichen: "XX-1" }],
      fahrzeugAnfragen: [{ id: "fa1", maId: "ma-test", fahrzeugId: "fz1" }],
      protokolle: [{ id: "p1", fahrzeugId: "fz1", maId: "ma-test" }], ereignisse: [], kfzKosten: [] });
    await werksReset("Admin", "master", "audit");
    const m = await sGet("state:material", {}), f = await sGet("state:fuhrpark", {});
    expect(m.inventar.length, "témoin : le catalogue reste").toBe(1);
    expect(f.fahrzeuge.length, "témoin : les véhicules restent").toBe(1);
    const reste = { verbrauch: (m.verbrauch || []).length, nichtErhalten: (m.nichtErhalten || []).length,
      fahrzeugAnfragen: (f.fahrzeugAnfragen || []).length, protokolle: (f.protokolle || []).length };
    expect(reste, "ROUGE : saisies de recette restées").toEqual({ verbrauch: 0, nichtErhalten: 0, fahrzeugAnfragen: 0, protokolle: 0 });
  });
});
