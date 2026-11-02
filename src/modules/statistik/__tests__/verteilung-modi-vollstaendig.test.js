// ============================================================
//  11.08 · DÉFAUT n°79 — LE FORMULAIRE N'OFFRAIT QUE 4 DES 7 MODES.
//
//  Constaté en jouant le scénario du cockpit économique : le sélecteur
//  « Verteilung » de Kostenmodell proposait
//
//      direkt · pro_kopf_tag · umsatzanteil · aufteilen
//
//  alors que le moteur en porte SEPT (`KOSTEN_WIRKUNG`) et que le panneau
//  Kostenmodell les affiche tous. « nach Schichten », « gleichmäßig » et
//  « nicht umlegen » existaient donc dans le calcul, se réglaient par
//  CATÉGORIE entière — et restaient impossibles à poser sur UN coût.
//
//  La cause n'est pas l'oubli de trois options : c'est que la liste était
//  RECOPIÉE dans l'écran. Une liste recopiée cesse d'être vraie au premier
//  ajout. Le formulaire lit désormais le catalogue.
//
//  Ce banc garde la RÈGLE, pas les sept valeurs : tout mode du moteur doit
//  être offrable, et tout mode offert doit exister dans le moteur.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { KOSTEN_WIRKUNG, WIRKUNG_META, wirkungFuer } from "../logic.js";

const SRC = readFileSync(new URL("../components/StatistikBereich.jsx", import.meta.url), "utf8");
/** La région du sélecteur — pas le fichier entier. */
const SELECT = (() => {
  const i = SRC.indexOf('tt("Verteilung")');
  return SRC.slice(i, SRC.indexOf("</label>", i));
})();

describe("n°79 · les sept modes du moteur sont saisissables", () => {
  it("① le catalogue en porte sept", () => {
    expect(KOSTEN_WIRKUNG).toHaveLength(7);
    for (const w of KOSTEN_WIRKUNG) expect(WIRKUNG_META[w], w).toBeTruthy();
  });

  it("② l'écran ne recopie plus la liste — il la lit", () => {
    expect(SELECT, "les options doivent venir du catalogue").toContain("KOSTEN_WIRKUNG");
    // Le défaut, reproduit : quatre <option value="…"> écrites à la main.
    expect(SELECT).not.toContain('<option value="pro_kopf_tag">');
    expect(SELECT).not.toContain('<option value="umsatzanteil">');
  });

  it("③ chaque mode a une règle DISTINCTE — sinon deux options seraient jumelles", () => {
    const regeln = KOSTEN_WIRKUNG.map((w) => WIRKUNG_META[w].regel);
    expect(new Set(regeln).size).toBe(regeln.length);
  });

  it("④ la valeur écrite par le formulaire retrouve bien son mode", () => {
    // Le formulaire écrit `verteilungsregel` ; `wirkungFuer` doit le remonter.
    for (const w of KOSTEN_WIRKUNG) {
      const regel = WIRKUNG_META[w].regel;
      // `direkt` sans Baustelle ne veut rien dire : le moteur laisse alors le
      // modèle trancher. On lui en donne une, comme l'écran l'exige.
      const kp = { verteilungsregel: regel, baustelle: w === "direkt" ? "BAU-A" : "" };
      expect(wirkungFuer(kp), `${regel} doit retrouver ${w}`).toBe(w);
    }
  });

  it("⑤ un TAUX n'offre ni « direkt » ni « aufteilen » — ils n'ont pas de sens", () => {
    // Un €/Einsatztag se calcule sur la base de la période : le diriger vers
    // UNE Baustelle, ou le découper en %, ne veut rien dire.
    expect(SELECT).toContain('form.satzModus !== "satz"');
    expect(SELECT).toContain('["direkt", "aufteilen"]');
  });

  it("⑥ les trois modes qui manquaient sont bien dans le catalogue lu", () => {
    for (const w of ["pauschal_schichten", "pauschal_gleich", "nicht_umlegen"])
      expect(KOSTEN_WIRKUNG, w).toContain(w);
  });
});
