// ============================================================
//  LOT 524 (09.10.2026, audit LAUF 3, classe C, BEFUNDE-AUDIT-7) : EN
//  « MANUELL ZUORDNEN », PERSONNE NE CHOISIT LE CHANTIER A LA PLACE DU
//  STATISTIKER.
//
//  MESURE au code avant correction : `ZuordnungItem` posait
//  `useState(kp.zielBaustelle || (namen[0] || ""))`, et la JosanWahl n'avait
//  pas d'entree vide. Le premier chantier de la liste etait donc choisi
//  d'office, « Zuordnen » etait actif, et un clic imputait l'argent a un
//  chantier que personne n'avait designe. Meme famille que la Materialausgabe
//  du lot 523 (aa76b2102).
//
//  Le depot n'a ni jsdom ni testing-library : la porte est prouvee sur la
//  SOURCE de l'ecran, comme le banc du lot 523.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SRC = readFileSync(fileURLToPath(new URL("../components/StatistikBereich.jsx", import.meta.url)), "utf8");
const NL = String.fromCharCode(10);
const CODE = SRC.split(NL).filter((l) => !/^\s*(\/\/|\{\/\*|\*)/.test(l)).join(NL);

describe("Manuell zuordnen ohne Wahl", () => {
  it("① aucune presélection : seule une Zuordnung deja decidee revient", () => {
    expect(CODE).not.toMatch(/namen\[0\]/);
    expect(CODE).toMatch(/const \[bs, setBs\] = useState\(kp\.zielBaustelle \|\| ""\);/);
    expect(CODE).toMatch(/const bsGueltig = !!bs && namen\.includes\(bs\);/);
  });

  it("② le champ est une JosanWahl qui demande son choix", () => {
    expect(CODE).toMatch(/<JosanWahl className="inp" value=\{bsGueltig \? bs : ""\} onChange=\{\(e\) => setBs\(e\.target\.value\)\}>\s*<option value="">\{tt\("Baustelle wählen"\)\}<\/option>/);
  });

  it("③ « Zuordnen » refuse avec son motif tant que rien n'est choisi", () => {
    expect(CODE).toMatch(/disabled=\{!bsGueltig\} title=\{bsGueltig \? "" : tt\("Zuerst eine Baustelle wählen"\)\}/);
    expect(CODE).toMatch(/onClick=\{\(\) => \{ if \(!bsGueltig\) return; onEntscheide\(kp, "manuell", bs\);/);
    expect(CODE).toMatch(/\{!bsGueltig && <div className="warnrow">\{tt\("Zuerst eine Baustelle wählen"\)\}<\/div>\}/);
    const gueltig = (bs, namen) => !!bs && namen.includes(bs);
    expect(gueltig("", ["B01", "B02"])).toBe(false);
    expect(gueltig("B09", ["B01", "B02"])).toBe(false);
    expect(gueltig("B02", ["B01", "B02"])).toBe(true);
  });
});
