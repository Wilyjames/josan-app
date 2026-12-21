// QUELLEN · K4 (audit B) — concept 17.2 ⑤ (l.1320) : le résultat de la première tranche « sur Lage, dans le planning et
// dans le comparateur, avec un identifiant commun ». Clé concept:v2_vergleich_tranche_1218 AUS = octet.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
vi.mock("../../../../../lib/schalterKarte.js", async (o) => { const m = await o(), K = "concept:v2_echte_daten_1217"; return { ...m, readFromKarte: () => ({ ...m.readFromKarte(), [K]: "aus" }), schalterAn: (d) => d !== K && m.schalterAn(d) }; });   // KOPIE-BANK (V2-RECETTE 19.12, rallumage R0–R2) : ce banc affirme la copie → concept:v2_echte_daten_1217 figée AUS
import { referenzVerdikte, dossier172 } from "../../tranche172.js";
import { V2Vergleich } from "../../V2Vergleich.jsx";
import { trancheVergleich } from "../modell.js";
import { V2_VERGLEICH_TRANCHE_SCHALTER } from "../schalter.js";

afterEach(() => schalterLeserSetzen(null));
const KARTE = { "concept:v2_ecran_vergleich_1217": "an" };

describe("concept 17.2 ⑤ — un identifiant commun jusqu'au comparateur", () => {
  it("les Kennungen du Vergleich sont celles de la Lage / du Wochenplan (referenzVerdikte) et du Dossier (dossier172)", () => {
    const t = trancheVergleich();
    const lage = referenzVerdikte().map((v) => [v.id, v.kurz]);
    const dossier = Object.values(dossier172().verdikte).map((v) => [v.id, v.kurz]);
    const hier = t.zeilen.map((z) => [z.verdiktId, z.kurz]);
    expect(hier.length).toBeGreaterThan(0);
    expect([...hier].sort()).toEqual([...lage].sort());
    expect([...hier].sort()).toEqual([...dossier].sort());
  });
  it("einzeln / zusammen et ohne / mit Y : ceux du Dossier, coût du renfort « nicht gemessen »", () => {
    const t = trancheVergleich();
    expect(t.zeilen.map((z) => [z.baustelle, z.einzeln])).toEqual(dossier172().vergleich.map((z) => [z.id, z.einzeln]));
    expect(t.mitVerstaerkung.find((z) => z.was === "Kosten der Verstärkung").mit).toBe("nicht gemessen");
  });
});

describe("clé concept:v2_vergleich_tranche_1218", () => {
  it("AUS : le Vergleich sans le bloc", () => {
    schalterLeserSetzen(() => KARTE);
    expect(r(h(V2Vergleich))).not.toContain("data-v2-tranche-vergleich");
  });
  it("AN : le bloc, avec chaque Kennung", () => {
    schalterLeserSetzen(() => ({ ...KARTE, [V2_VERGLEICH_TRANCHE_SCHALTER]: "an" }));
    const html = r(h(V2Vergleich));
    expect(html).toContain("data-v2-tranche-vergleich");
    for (const v of referenzVerdikte()) expect(html).toContain(`data-verdikt-id="${v.id}"`);
    expect(html).toContain("Können A und B sich Mitarbeiter X teilen?");
  });
  it("fiche ; pas de <select> ni px", () => {
    const f = fs.readFileSync(path.resolve(process.cwd(), "docs/schalter/concept-v2-vergleich-tranche-1218.md"), "utf8");
    expect(f).toMatch(/^\*\*Profil\*\* :/m);
    expect(f).toMatch(/Rückweg/);
    for (const x of ["../TrancheVergleich.jsx", "../modell.js"]) {
      const s = fs.readFileSync(path.resolve(__dirname, x), "utf8");
      expect(s).not.toMatch(/<select/);
      expect(s.replace(/\b1px\b/g, "")).not.toMatch(/\d+px\b/);
    }
  });
});
