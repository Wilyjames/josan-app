// C2-FICHES-EMPFEHLUNG (lot I89) — banc de scripts/c2-fichen/empfehlung.mjs : règle §2bis complète sur les fiches du compte 2.
import fs from "node:fs";
import { describe, it, expect } from "vitest";
import { empfehlungMaengel, pruefenAlle, besitzer } from "../empfehlung.mjs";

const GUT = `# k
**Clé** : \`read_from["concept:x_1219"] = "an"\` — AUS par défaut.
**Profil** : kein eigener Bildschirm — nur über die V2-Bildschirme sichtbar.
**Empfehlung: an** — corrige un double compte, rien d'autre, client seulement.
**Rückweg** : clé absente → même sortie qu'avant (app identique) ; rien n'est écrit en base.
**Valeurs par défaut** : aucune valeur à poser (source : \`x.js:12\`).
`;

describe("C2-FICHES-EMPFEHLUNG · règle §2bis", () => {
  it("toutes les fiches du compte 2 de docs/schalter sont conformes (0 défaut)", () => {
    const { konto2 } = pruefenAlle("docs/schalter");
    expect(konto2.length).toBeGreaterThan(40);
    expect(konto2.filter((x) => x.maengel.length).map((x) => `${x.fiche} — ${x.maengel.join(" · ")}`)).toEqual([]);
  });
  it("la propriété vient du premier commit : fiche c2 / fiche du compte 1", () => {
    expect(besitzer("concept-v2-zeit-1216.md")).toBe(2);
    expect(besitzer("concept-v2-audit-terrain-1218.md")).toBe(1);
    expect(besitzer("fix-schluss-veraltet-1219.md")).toBe(1);
  });
  it("une fiche complète passe ; chaque règle manquante est vue (contre-épreuves)", () => {
    expect(empfehlungMaengel(GUT)).toEqual([]);
    expect(empfehlungMaengel(GUT.replace("**Empfehlung: an** — corrige un double compte, rien d'autre, client seulement.", "**Empfehlung: an**."))).toContain("Empfehlung ohne Grund");
    expect(empfehlungMaengel(GUT.replace("— AUS par défaut.", "."))).toContain("ausgeliefert AUS");
    expect(empfehlungMaengel(`${GUT}La clé crée un nouveau signal « x ».\n`)).toContain("Signal ohne signalPlan");
    expect(empfehlungMaengel(`${GUT}La clé crée un nouveau signal « x », entrée dans signalPlan.js.\n`)).toEqual([]);
    expect(empfehlungMaengel(`${GUT}La bascule ne crée pas de signal.\n`)).toEqual([]);
    expect(empfehlungMaengel(GUT.replace("(source : `x.js:12`)", ""))).toContain("Standardwerte: Quelle");
    expect(empfehlungMaengel(GUT.replace("(source : `x.js:12`)", "(Quelle fehlt)"))).toEqual([]);
    expect(empfehlungMaengel(GUT.replace("**Rückweg** :", "Rückweg :"))).toContain("**Rückweg**");
  });
});
