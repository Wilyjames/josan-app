// ============================================================
//  08.11 · MA-DESIGN-2b (A 15:07Z, B.rouges « audit-knopf-ohne-grund ») — un bouton DÉSACTIVABLE de Plan et de Stunden
//  dit pourquoi : chaque <button> (et champ) qui porte `disabled` porte aussi `title`, et ce title est le motif quand la
//  condition est vraie, vide sinon.
//   ① analyse JSX (@babel/parser) de plan/Plan.jsx et stunden/Stunden.jsx : aucun élément `disabled` sans `title` ;
//   ② le motif suit la cause : vue empruntée → MA_ANSICHT_SPERRWORT ; semaine non libérée ; enregistrement en cours ;
//      bornes de semaine ; Plan injoignable depuis Stunden — rendu SSR de la feuille du jour (TagBlatt) sans onPlan ;
//   ③ mutants : un title retiré (Plan, Stunden), le motif de `gesperrt` ramené à un booléen → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { parse } from "@babel/parser";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { TagBlatt } from "../stunden/Stunden.jsx";

const PLAN = readFileSync(new URL("../plan/Plan.jsx", import.meta.url), "utf8");
const STUNDEN = readFileSync(new URL("../stunden/Stunden.jsx", import.meta.url), "utf8");

/** Les éléments JSX qui portent `disabled` sans `title` : [ligne, balise]. */
const ohneGrund = (src) => {
  const ast = parse(src, { sourceType: "module", plugins: ["jsx"] }); const R = [];
  const lauf = (n) => {
    if (!n || typeof n.type !== "string") return;
    if (n.type === "JSXOpeningElement") {
      const namen = n.attributes.filter((a) => a.type === "JSXAttribute").map((a) => a.name.name);
      if (namen.includes("disabled") && !namen.includes("title")) R.push([n.loc.start.line, n.name.name]);
    }
    for (const k of Object.keys(n)) { if (k === "loc") continue; const v = n[k];
      if (Array.isArray(v)) v.forEach(lauf); else if (v && typeof v.type === "string") lauf(v); }
  };
  lauf(ast.program); return R;
};
const zaehle = (src) => { const ast = parse(src, { sourceType: "module", plugins: ["jsx"] }); let n = 0;
  const lauf = (x) => { if (!x || typeof x.type !== "string") return;
    if (x.type === "JSXOpeningElement" && x.attributes.some((a) => a.type === "JSXAttribute" && a.name.name === "disabled")) n++;
    for (const k of Object.keys(x)) { if (k === "loc") continue; const v = x[k]; if (Array.isArray(v)) v.forEach(lauf); else if (v && typeof v.type === "string") lauf(v); } };
  lauf(ast.program); return n; };
const GESPERRT = 'const gesperrt = nurLesen ? tt(MA_ANSICHT_SPERRWORT) : !wocheFreigegeben ? tt("Diese Woche ist noch nicht freigegeben")\n    : bstBusy ? tt("Wird gespeichert …") : "";';

describe("MA-DESIGN-2b · un bouton désactivé dit pourquoi (Plan, Stunden)", () => {
  it("① aucun élément `disabled` sans `title`", () => {
    expect(zaehle(PLAN)).toBeGreaterThanOrEqual(25);
    expect(zaehle(STUNDEN)).toBeGreaterThanOrEqual(5);
    expect(ohneGrund(PLAN)).toEqual([]);
    expect(ohneGrund(STUNDEN)).toEqual([]);
  });
  it("② le motif suit la cause", () => {
    expect(PLAN).toContain(GESPERRT);
    expect(PLAN.split("disabled={!!gesperrt} title={gesperrt}").length - 1).toBe(5); expect(PLAN.split("disabled={!!okSperre} title={okSperre}").length - 1).toBe(2); expect(PLAN.split('const okSperre = bst.sperre === "nach_versand" && !gesperrt ? tt(NACH_VERSAND_TEXT) : gesperrt;').length - 1).toBe(2);   // 22.11 (n°559) : les deux « Bestätigen » (carte, feuille) prennent okSperre = gesperrt, ou le motif du refus serveur après l'envoi
    expect(PLAN).toContain('const lesenGrund = (nurLesen) => (nurLesen ? tt(MA_ANSICHT_SPERRWORT) : "");');
    expect(PLAN.split("disabled={nurLesen} title={lesenGrund(nurLesen)}").length - 1).toBeGreaterThanOrEqual(14);   // 15 → 14 : « digital erfasst ✓ » (SchichtBlatt) RETIRÉ, ordre de la propriétaire (1e26debdf9, 08.12) — le bouton, pas son motif ; ① prouve qu'aucun disabled n'est resté sans title
    expect(PLAN).toContain('title={wi === 0 ? tt("Keine frühere Woche im Plan") : tt("Vorherige Woche")}');   // 2c : actif, la flèche dit où elle mène
    expect(STUNDEN).toContain('disabled={mi <= 0} title={mi <= 0 ? tt("Kein früherer Monat") : tt("Vormonat")}');
    // Stunden, feuille du jour, Plan injoignable : le bouton désactivé porte son motif
    const r = { d: "Do", n: "05", m: "11", j: "2026", site: "BS-014", fn: "", geplant: true, src: "plan", plan: "07:00 – 16:00", planNet: 480, net: 0 };
    const ohne = renderToStaticMarkup(createElement(TagBlatt, { r, zu: false, onClose: () => {} }));
    expect(ohne).toMatch(/<button[^>]*disabled=""[^>]*title="Der Plan ist von hier aus nicht erreichbar"|<button[^>]*title="Der Plan ist von hier aus nicht erreichbar"[^>]*disabled=""/);
    const mit = renderToStaticMarkup(createElement(TagBlatt, { r, zu: false, onClose: () => {}, onPlan: () => {} }));
    expect(mit).not.toContain("nicht erreichbar");
  });
  it("③ mutants : un title retiré, gesperrt redevenu booléen → rouge", () => {
    expect(ohneGrund(PLAN.replace(" title={lesenGrund(nurLesen)}", "")).length).toBe(1);
    expect(ohneGrund(PLAN.replace(" title={gesperrt}", "")).length).toBe(1);
    expect(ohneGrund(STUNDEN.replace(' title={onPlan ? "" : tt("Der Plan ist von hier aus nicht erreichbar")}', "")).length).toBe(1);
    expect(PLAN.replace(GESPERRT, "const gesperrt = bstBusy || nurLesen || !wocheFreigegeben;")).not.toContain(GESPERRT);
  });
});
