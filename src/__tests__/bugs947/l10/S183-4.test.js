// ============================================================
//  BUGS-947 / L10 · S183-4 — CHAQUE BAUSTELLENKONTROLLE NAISSAIT SANS SA
//  PERIODE D'INTERVENTION, ET SANS UN MOT.
//
//  Le fait, mesure sur les fixtures de la Phase C : `einsaetze[].datum` est
//  TOUJOURS une Date (`dayDate(week.monday, tag)`), et `clean(Date)` rend
//  « Mon Jan 05 2099 ... ». Le filtre `/^\d{4}-\d{2}-\d{2}$/` de
//  `kontrollZeitraum` ne retenait donc JAMAIS un seul jour : la liste etait
//  vide, le memo rendait `null`, et `kontrolleVorbereitenGeste` preparait
//  chaque Kontrolle sans son Einsatzzeitraum. La clause 236 dit pourtant
//  « une par chantier, datee de son Einsatzzeitraum ».
//
//  CE BANC MESURE DEUX CHOSES. ① la chaine reelle (fixtures inventees →
//  `postfachDerGruppe` → les deux lectures du jour), parce que c'est elle qui
//  porte le defaut ; ② le TEXTE de l'ecran, parce que le calcul vit dans un
//  `useMemo` qu'aucun rendu statique n'atteint — ce depot n'a ni jsdom ni
//  testing-library, et on ne feint pas un navigateur qu'on n'a pas.
//
//  Fixtures inventees (annee 2099), aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { WEEKS, BAUSTELLE_KEY } from "../../../modules/phasec/__tests__/_phasec-fixtures.js";
import { postfachDerGruppe } from "../../../lib/checkliste.js";
import { gruppeAusBaustelleKey } from "../../../modules/phasec/gruppe.js";
import { clean } from "../../../lib/format.js";
import { berlinTag } from "../../../lib/dates.js";
import { lnwPerioden } from "../../../lib/lnw.js";

const SCHIRM_SRC = readFileSync(
  new URL("../../../modules/phasec/PhaseCSchirme.jsx", import.meta.url), "utf8");

const ISO_TAG = /^\d{4}-\d{2}-\d{2}$/;

function bundDerGruppe() {
  const g = gruppeAusBaustelleKey(WEEKS, BAUSTELLE_KEY);
  expect(g).toBeTruthy();
  const bund = postfachDerGruppe(WEEKS, g);
  expect(bund.einsaetze.length).toBeGreaterThan(0);
  return bund;
}

describe("S183-4 · la Kontrolle retrouve son Einsatzzeitraum", () => {
  it("le datum d'un Einsatz est une Date, et `clean` n'en rend pas un jour ISO", () => {
    const bund = bundDerGruppe();
    for (const e of bund.einsaetze) expect(e.datum).toBeInstanceOf(Date);
    const alt = bund.einsaetze.map((e) => clean(e.datum)).filter((s) => ISO_TAG.test(s));
    // C'EST LE DEFAUT : aucun jour ne passe le filtre, donc zero borne.
    expect(alt).toEqual([]);
  });

  it("`berlinTag` rend le jour, et la periode se lit de bout en bout", () => {
    const bund = bundDerGruppe();
    const tage = bund.einsaetze.map((e) => berlinTag(e.datum)).filter((s) => ISO_TAG.test(s)).sort();
    expect(tage.length).toBe(bund.einsaetze.length);
    const p = lnwPerioden({ von: tage[0], bis: tage[tage.length - 1] })[0];
    expect(p).toBeTruthy();
    expect({ von: p.von, bis: p.bis }).toEqual({ von: "2099-01-05", bis: "2099-01-07" });
    expect(p.monate).toEqual(["01/2099"]);
    expect(p.label).toBeTruthy();
  });

  it("l'ecran lit le jour avec `berlinTag`, et plus avec `clean`", () => {
    expect(SCHIRM_SRC).toMatch(/import \{[^}]*\bberlinTag\b[^}]*\} from "\.\.\/\.\.\/lib\/dates\.js"/);   // 23.12 : la même ligne importe aussi anzeigeTag et isoDay
    expect(SCHIRM_SRC).toContain(".map((e) => berlinTag(e.datum))");
    expect(SCHIRM_SRC).not.toContain("clean(e.datum)");
  });

  it("l'ecran ne garde plus de formateur de jour maison en fuseau de l'appareil", () => {
    // S182-4 : le `tagVon` de `einsaetzeVon` lisait getFullYear/getMonth/
    // getDate, donc le fuseau de l'APPAREIL et non celui de Berlin.
    expect(SCHIRM_SRC).toContain("const tagVon = (x) => berlinTag(x);");
    expect(SCHIRM_SRC).not.toContain("String(d.getMonth() + 1).padStart(2,");
  });
});
