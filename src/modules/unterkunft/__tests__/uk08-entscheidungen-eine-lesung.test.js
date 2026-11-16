// ============================================================
//  UK-08 (audit 08-B4) — LA CLÉ DES DÉCISIONS SE LIT UNE FOIS.
//  Rouge avant : `state:unterkunft_entscheidungen` porte DEUX listes (décisions et
//  candidats) ; l'écran, son onglet et le veilleur la lisaient sous deux clés de
//  requête, donc deux fois le même objet. Vert après : une seule clé partagée
//  (UK_ENTSCHEIDUNG_ROH_QK), une seule lecture (`beides()`), et chacun tire sa
//  liste par `select`. Aucun comportement d'écran ne change.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { unterkunftEntscheidungRepository as E } from "../repository.js";
import { UK_ENTSCHEIDUNG_ROH_QK, ukEntscheidungenAus, ukKandidatenAus } from "../entscheidungRoh.js";

const src = (f) => readFileSync(new URL(f, import.meta.url), "utf8");
const sansCommentaires = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); });

describe("UK-08 · une seule lecture de la clé des décisions", () => {
  it("`beides()` rend les DEUX listes d'une seule lecture du magasin", async () => {
    await E.kandidatHinzufuegen({ baustelle: "Speyer", mitarbeiterName: "Uwe Acht", von: "2026-12-01", bis: "2026-12-20" }, "Dispo");
    const r = await E.beides();
    expect(Array.isArray(r.entscheidungen)).toBe(true);
    expect(r.kandidaten.map((k) => k.mitarbeiterName)).toEqual(["Uwe Acht"]);
    // UNE lecture : le corps de `beides()` passe par `entscheidungRoh()`, le lecteur unique
    // de la clé (son pavé : « la clé porte DEUX listes »), et non par deux `sGet`.
    const corps = sansCommentaires(src("../repository.js"));
    const i = corps.indexOf("async beides()");
    expect(i, "beides() a disparu").toBeGreaterThan(0);
    const bloc = corps.slice(i, corps.indexOf("},", i));
    expect(bloc).toMatch(/await entscheidungRoh\(\)/);
    expect(bloc.match(/sGet\(/g), "aucune seconde lecture").toBeNull();
  });

  it("les deux `select` trient sans rien perdre : un candidat RETIRÉ reste dans la liste", async () => {
    const roh = { entscheidungen: [{ id: "e1" }], kandidaten: [{ id: "k1" }, { id: "k2", entfernt: true, grund: "umgezogen" }] };
    expect(ukEntscheidungenAus(roh).map((x) => x.id)).toEqual(["e1"]);
    expect(ukKandidatenAus(roh).map((x) => x.id)).toEqual(["k1", "k2"]);   // le veilleur juge AVANT de filtrer
  });

  it("un magasin vide ou abîmé rend des listes vides, jamais une panne", () => {
    for (const mauvais of [null, undefined, {}, { kandidaten: "x" }, { entscheidungen: 3 }]) {
      expect(ukEntscheidungenAus(mauvais)).toEqual([]);
      expect(ukKandidatenAus(mauvais)).toEqual([]);
    }
  });

  it("la clé partagée garde le préfixe du module : l'invalidation commune tient", () => {
    expect(UK_ENTSCHEIDUNG_ROH_QK[0]).toBe("unterkunft");
    const repo = sansCommentaires(src("../repository.js"));
    expect(repo, "une écriture rafraîchit aussi la clé partagée").toMatch(/\["unterkunft", "entscheidung-roh"\]/);
  });

  it("les TROIS lecteurs passent par la clé partagée — plus personne ne lit la clé deux fois", () => {
    for (const f of ["../components/UnterkunftBereich.jsx", "../components/UnterkunftEntscheidung.jsx", "../components/UnterkunftWaechter.jsx"]) {
      const code = sansCommentaires(src(f));
      expect(code, f).toMatch(/queryKey:\s*UK_ENTSCHEIDUNG_ROH_QK/);
      expect(code, f).not.toMatch(/queryKey:\s*\["unterkunft",\s*"entscheidungen"\]/);
      expect(code, f).not.toMatch(/queryKey:\s*\["unterkunft",\s*"entscheidung-kandidaten"\]/);
    }
  });
});
