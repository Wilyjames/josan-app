// FIX-TANK 08.11 · Material « ◐ Nur teilweise … » : un seul clic mène à la feuille palette MaterialBlattTeil
// (plus l'ancien MaterialMaBereich où il fallait recliquer). La feuille envoie par la même porte que l'ancien écran
// (mat.uebergabeBestaetigen, annahme « teilweise », mengeErhalten, notiz = Grund) avec les mêmes bornes.
// Mutants : le bouton qui rouvre l'ancien écran (setAlt) → ROUGE ; la feuille sans Grund obligatoire → ROUGE ;
//           un plafond qui laisse passer la totalité → ROUGE.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import MaterialBlattTeil from "../../modules/maB3/MaterialBlattTeil.jsx";
import { teilGrund, teilMax } from "../../modules/maB3/materialTeil.js";

const lies = (f) => readFileSync(fileURLToPath(new URL("../../modules/maB3/" + f, import.meta.url)), "utf8");
const MA = lies("MaterialMa.jsx"), TEIL = lies("MaterialBlattTeil.jsx"), REGELN = lies("materialTeil.js");

const einKlick = (q) => {
  const knopf = (q.match(/<button[^\n]*data-v=\{b\.id \+ "\|teil"\}[^\n]*>/) || [""])[0];
  return /onClick=\{\(\) => setBlatt\(\{ art: "teil", id: b\.id \}\)\}/.test(knopf) && !/setAlt/.test(knopf)
    && /blatt && blatt\.art === "teil" && [\s\S]{0,200}<MaterialBlattTeil [^>]*onBestaetigen=\{mat\.uebergabeBestaetigen\}[^>]*onClose=\{\(\) => setBlatt\(null\)\}/.test(q);
};
const gleichePorte = (q) => /onBestaetigen\(b\.id, maName, \{ zustand: "einsatzbereit", notiz: grund\.trim\(\), annahme: "teilweise", mengeErhalten: n \}\)/.test(q)
  && /disabled=\{busy \|\| !!fehlt\}/.test(q) && /className="mx-x mxb3-x" data-a="close"[^>]*onClick=\{onClose\}/.test(q);

const regelnOk = (grundF, maxF) => maxF(5, 5) === 4 && maxF(5, 2) === 2 && maxF(1, 1) === 0
  && grundF({ menge: 5, draussen: 5, erhalten: "", grund: "x" }) !== ""
  && grundF({ menge: 5, draussen: 5, erhalten: "5", grund: "x" }) !== ""
  && grundF({ menge: 5, draussen: 5, erhalten: "0", grund: "x" }) !== ""
  && grundF({ menge: 5, draussen: 5, erhalten: "2.5", grund: "x" }) !== ""
  && grundF({ menge: 5, draussen: 5, erhalten: "3", grund: "  " }) === "Grund angeben — Pflicht"
  && grundF({ menge: 5, draussen: 5, erhalten: "3", grund: "zwei fehlen" }) === "";
// La source de materialTeil.js, chargée telle quelle (clean = trim) : sert aux mutants.
const lade = (q) => new Function("clean", q.replace(/^import .*$/m, "").replace(/export function/g, "function") + "; return [teilGrund, teilMax];")((x) => String(x ?? "").trim());

const B = { id: "u1", artikelId: "art-1", menge: 5 };
const html = (p = {}) => renderToStaticMarkup(<MaterialBlattTeil b={B} artikel={{ name: "Bauzaun" }} draussen={5} maName="MA-13" onBestaetigen={() => {}} onClose={() => {}} {...p} />);

describe("Material · « Nur teilweise » en un clic, dans une feuille palette", () => {
  it("MaterialMa : le bouton ouvre la feuille Teil (pas l'ancien écran) ; la feuille écrit par mat.uebergabeBestaetigen", () => {
    expect(einKlick(MA)).toBe(true);
  });
  it("MaterialBlattTeil : même porte que l'ancien écran, envoi inerte tant qu'il manque quelque chose, ✕ ferme", () => {
    expect(gleichePorte(TEIL)).toBe(true);
  });
  it("bornes : 1 … min(draußen, menge − 1), Grund Pflicht", () => {
    expect(regelnOk(teilGrund, teilMax)).toBe(true);
  });
  it("rendu : peau palette (mx-sh-h/b/f, mx-fld), envoi désactivé et qui dit pourquoi, aucun emoji pictographique", () => {
    const h = html();
    expect(h).toContain('class="mx-sh-h"'); expect(h).toContain('class="mx-sh-f"');
    expect(h).toMatch(/<label class="mx-fld">Angenommen \(Stück\)<input type="number"[^>]*max="4"/);
    expect(h).toMatch(/<label class="mx-fld">Grund \(Pflicht\)<textarea/);
    expect(h).toMatch(/data-a="teilSenden" disabled="" title="Angenommene Menge zwischen 1 und 4 angeben"/);
    expect(h).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
  });
  it("mutant : le bouton rouvre l'ancien écran, ROUGE", () => {
    expect(einKlick(MA.replace('onClick={() => setBlatt({ art: "teil", id: b.id })}', "onClick={() => setAlt({ id: null })}"))).toBe(false);
  });
  it("mutant : la feuille sans Grund obligatoire, ROUGE", () => {
    expect(regelnOk(...lade(REGELN.replace('if (!clean(grund)) return "Grund angeben — Pflicht";', "")))).toBe(false);
  });
  it("mutant : un plafond qui laisse passer la totalité, ROUGE", () => {
    expect(regelnOk(...lade(REGELN.replace("(Number(menge) || 0) - 1", "(Number(menge) || 0)")))).toBe(false);
  });
  it("contre-épreuve : le chargeur rend la règle telle quelle, VERT", () => {
    expect(regelnOk(...lade(REGELN))).toBe(true);
  });
});
