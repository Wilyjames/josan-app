// ============================================================
//  403 · /postfach coupé de 31 px (1024 px, police 160 %) — M2.reste-non-fait, 12.11.2026.
//  Relevé de zone de chef-preuves (m2/banc-403-405-1112 @6199a4bd13, verwaltung, N=0) : le coupable est le MOT
//  « Baustelle » de label.lbl.grow dans .plan-toolbar.feld-reihe — label écrasé à 40 px, mot de 97 px (right 1055
//  = scrollWidth de body). Cause lue : .feld-reihe>.lbl{min-width:0} (styles.js:5387) + .grow{flex:1 1 0} : base
//  nulle, rien ne l'empêche de passer sous son propre mot, donc la barre ne passe pas à la ligne. Correctif dans la
//  peau du Postfach (refonte/dispo.js) : le label Baustelle prend la base de son champ (24ch, comme .inp.w-text) et
//  ne descend jamais sous min(100 %, 24ch) — la barre passe à la ligne au lieu de couper. CSS pur, déclaré.
// ============================================================
import { describe, it, expect } from "vitest";
import { REFONTE_DISPO_CSS } from "../dispo.js";
import { REFONTE_CSS } from "../index.js";

const SEL = ".ln-mgmt.rf-dispo-postfach>.plan-toolbar>.lbl.grow";
const regel = (css) => { const i = css.indexOf(SEL + "{"); return i < 0 ? "" : css.slice(i, css.indexOf("}", i) + 1); };

describe("403 · /postfach : le champ Baustelle ne s'écrase plus sous son mot", () => {
  it("① la peau du Postfach donne au label Baustelle une base et un plancher de 24ch", () => {
    const r = regel(REFONTE_DISPO_CSS);
    expect(r, "règle trouvée").not.toBe("");
    expect(r).toMatch(/flex:1 1 24ch/);
    expect(r).toMatch(/min-width:min\(100%,24ch\)/);
  });
  it("② la règle est dans la feuille refonte (posée après styles.js) et plus forte que .feld-reihe>.lbl", () => {
    expect(REFONTE_CSS).toContain(SEL + "{");
    const poids = (s) => (s.match(/\.[\w-]+/g) || []).length;
    expect(poids(SEL)).toBeGreaterThan(poids(".feld-reihe>.lbl"));
  });
  it("③ aucune autre barre n'est touchée (sélecteur borné au Postfach)", () => {
    expect(regel(REFONTE_DISPO_CSS).startsWith(".ln-mgmt.rf-dispo-postfach>")).toBe(true);
  });
});
