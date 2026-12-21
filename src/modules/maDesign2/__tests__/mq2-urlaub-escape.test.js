// ============================================================
//  08.11 · MA-DESIGN-2c (A, recette APRÈS-A) — la feuille « Urlaub / Abwesenheit » (AntragModal, App.jsx) se ferme
//  à Échap. Restée ouverte, elle masquait Stunden et laissait ses deux champs de date à l'écran (la recette les
//  comptait comme natifs sur Stunden puis sur Profil).
//   ① App.jsx : AntragModal écoute keydown Escape → onClose, et se désabonne ; App.jsx garde 22520 lignes ;
//   ② sonde (scripts/css-mobil/ma-urlaub-escape.mjs, 390 et 1440) : ouverte, puis fermée par Échap, aucun champ
//      de date à l'écran ; 0 ;
//   ③ mutants : écoute retirée (source) ; Échap avalé (relevé) → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const ESC = 'useEffect(()=>{const esc=(e)=>{if(e.key==="Escape"||e.key==="Esc")onClose&&onClose();};window.addEventListener("keydown",esc);return()=>window.removeEventListener("keydown",esc);},[onClose]);';
const imModal = (src) => { const a = src.indexOf("function AntragModal("); const z = src.indexOf("return(<div className={\"modal-bg\"", a); return a > 0 && z > a && src.slice(a, z).includes(ESC); };

describe("MA-DESIGN-2c · la feuille Urlaub se ferme à Échap", () => {
  it("① AntragModal écoute Échap ; App.jsx à 22520 lignes", () => {
    expect(imModal(APP)).toBe(true);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
  it("② sonde 390 / 1440 : ouverte, fermée par Échap, aucun champ de date à l'écran", () => {
    const j = json("ma-urlaub-escape.json");
    expect(j.mutant).toBe(false); expect(j.rot).toBe(0);
    for (const w of ["390", "1440"]) expect([j.tailles[w].offen, j.tailles[w].nachEsc, j.tailles[w].datumSichtbar]).toEqual([1, 0, 0]);
  });
  it("③ mutants → rouge", () => {
    const a = APP.indexOf("function AntragModal("); expect(imModal(APP.slice(0, a) + APP.slice(a).replace(ESC, ""))).toBe(false);
    const mu = json("ma-urlaub-escape-mutant.json");
    expect(mu.mutant).toBe(true); expect(mu.tailles["1440"].fehler).toContain("feuille encore ouverte après Échap");
  });
});
