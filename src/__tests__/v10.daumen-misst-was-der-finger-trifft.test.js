// ============================================================
//  Q22 — LA LOI DU POUCE SE MESURE SUR CE QUE LE DOIGT VISE.
//  Décision de le propriétaire, 02.09.2026.
//
//  CE QUI L'A FAIT NAÎTRE : le recensement du n°386 avait coupé les 1751
//  cibles sous 44 px des Stammdaten en deux tas. Des cinq qui vivaient hors du
//  tableau, DEUX ne se corrigeaient d'aucune hauteur : les boutons radio du
//  choix de la règle de blocage des Nachweise. Ils mesurent 13x13 — les plus
//  petites cibles jamais mesurées dans cette app — mais chacun est ENVELOPPÉ
//  par son `<label class="lbl">`, mesuré à 321x56, qui l'active sur toute sa
//  surface. Ce que le doigt vise n'était donc pas ce que la sonde comptait.
//
//  CE BANC GARDE L'INSTRUMENT, pas l'écran — et il tient surtout la garde qui
//  empêche la triche : le compte BRUT reste dit à côté du compte jugé. Un
//  chiffre qui baisse parce que l'instrument a changé d'avis ne prouve rien ;
//  ici les deux se lisent, et l'on voit d'un coup ce que la règle a changé.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
// « process » n'est pas un global du navigateur : ce banc lit un FICHIER,
// il tourne sous Node et le dit — sans cet import la Porte est ROUGE dès P1.
import process from "node:process";

const SONDE = readFileSync(
  join(process.cwd(), "scripts", "v10", "schirm", "proben", "chrome-handy-daumen.schirm.mjs"), "utf8");

describe("Q22 — le pouce se mesure sur ce que le doigt frappe", () => {
  it("① la cible effective est le label qui enveloppe et active, sinon l'élément lui-même", () => {
    expect(SONDE).toMatch(/const zielRect = \(e\) => \{/);
    expect(SONDE).toMatch(/const l = e\.closest\("label"\);/);
    expect(SONDE).toMatch(/return l && l\.contains\(e\) \? l\.getBoundingClientRect\(\) : e\.getBoundingClientRect\(\);/);
  });

  it("② un label qui n'enveloppe pas ne compte pas : on n'invente pas une cible", () => {
    // `l.contains(e)` est la condition — sans elle, un label voisin ferait
    // passer pour visible une case que le doigt ne peut pas atteindre par lui.
    const fkt = SONDE.slice(SONDE.indexOf("const zielRect"), SONDE.indexOf("const unterSchwelle"));
    expect(fkt).toMatch(/l\.contains\(e\)/);
  });

  it("③ le jugement se fait sur cette cible, dans les familles ET dans le balayage", () => {
    expect(SONDE).toMatch(/sous44: vus\.filter\(unterSchwelle\)/);
    expect(SONDE).toMatch(/if \(!unterSchwelle\(e\)\) continue;/);
  });

  it("④ LA GARDE : le compte BRUT reste dit à côté du compte jugé", () => {
    expect(SONDE).toMatch(/sous44_roh/);
    expect(SONDE).toMatch(/balayage_roh_nb/);
    expect(SONDE).toMatch(/familles_sous44_roh/);
  });

  it("⑤ le rapport nomme la règle qu'il applique — un lecteur ne devine jamais", () => {
    expect(SONDE).toMatch(/regel: "cible effective : le <label> qui active, sinon l'element \(Q22, 02\.09\.2026\)"/);
  });
});
