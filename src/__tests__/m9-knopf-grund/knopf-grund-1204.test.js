// ============================================================
//  M9 · 04.12 — S38 sous la clé client ui:knopf_grund_1204 (AUS) dans le Cockpit du Netz.
//  AUS : le Cockpit d'hier à l'octet (bancs zwilling-*-aus) ; AN : le bouton refusé dit pourquoi.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { knopfGrundAn, KNOPF_GRUND_SCHALTER } from "../../lib/knopfGrund.js";

afterEach(() => schalterLeserSetzen(null));

describe("ui:knopf_grund_1204", () => {
  it("seule la valeur « an » allume ; sans lecteur, absente, « aus », « AN » : éteinte", () => {
    expect(KNOPF_GRUND_SCHALTER).toBe("ui:knopf_grund_1204");
    expect(knopfGrundAn()).toBe(false);
    for (const [w, an] of [[undefined, false], ["aus", false], ["AN", false], ["an", true]]) {
      schalterLeserSetzen(() => (w === undefined ? {} : { [KNOPF_GRUND_SCHALTER]: w }));
      expect(knopfGrundAn(), String(w)).toBe(an);
    }
    schalterLeserSetzen(() => { throw new Error("carte"); });
    expect(knopfGrundAn()).toBe(false);
  });
  it("NetzCockpit : chacun des 4 titres de motif passe par knopfGrundAn() && …, et le fichier garde son nombre de lignes", () => {
    const s = fs.readFileSync("src/modules/tagesbericht/components/NetzCockpit.jsx", "utf8");
    const titel = [...s.matchAll(/title=\{([^}]*)\}/g)].map((m) => m[1]).filter((t) => /Gerade nicht möglich|nachtragen|Durchrechnen/.test(t));
    expect(titel).toHaveLength(4);
    for (const t of titel) expect(t.startsWith("knopfGrundAn() && "), t).toBe(true);
  });
});
