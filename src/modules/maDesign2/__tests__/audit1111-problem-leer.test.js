// ============================================================
//  11.11.2026 · AUDIT MOD-MA-DESIGN — Plan, feuille « Problem melden » : « Jetzt melden » avec un champ vide (ou des
//  espaces) ne faisait RIEN, sans un mot (sendProblem, App.jsx, rend la main en silence) : un bouton or, actif, sans
//  effet. Règle de la maison (mq2-knopf-grund) : un bouton qui ne peut pas agir est désactivé ET dit pourquoi.
//  ① le motif, pur ; ② le bouton de la feuille porte ce motif (disabled + title, même source) ; ③ à l'écran (sonde
//  locale 360 px, monde palette) : vide → désactivé, title lisible ; « Zufahrt blockiert » → actif.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { parse } from "@babel/parser";
import { problemGrund } from "../plan/planGesten.js";

const PLAN = readFileSync(new URL("../plan/Plan.jsx", import.meta.url), "utf8");

describe("audit 11.11 · Plan : « Jetzt melden » dit pourquoi il attend", () => {
  it("① vide, espaces, retour à la ligne, null → un motif ; un vrai texte → rien", () => {
    for (const leer of ["", "   ", "\n\t ", null, undefined]) expect(problemGrund(leer)).toBe("Bitte beschreibe kurz, was los ist.");
    for (const text of ["Zufahrt blockiert", " x ", "🚧", "5,5 m Absperrung fehlt"]) expect(problemGrund(text)).toBe("");
  });
  it("② le bouton « Jetzt melden » : disabled et title lisent problemGrund(ptxt), onClick reste sendProblem", () => {
    const ast = parse(PLAN, { sourceType: "module", plugins: ["jsx"] }); const treffer = [];
    const lauf = (n) => { if (!n || typeof n.type !== "string") return;
      if (n.type === "JSXElement" && n.openingElement.name.name === "button" && PLAN.slice(n.start, n.end).includes('tt("Jetzt melden")')) treffer.push(n.openingElement);
      for (const k of Object.keys(n)) { if (k === "loc") continue; const v = n[k]; if (Array.isArray(v)) v.forEach(lauf); else if (v && typeof v.type === "string") lauf(v); } };
    lauf(ast.program);
    expect(treffer).toHaveLength(1);
    const attr = Object.fromEntries(treffer[0].attributes.map((a) => [a.name.name, PLAN.slice(a.value.start, a.value.end)]));
    expect(attr.disabled).toBe("{!!problemGrund(ptxt)}");
    expect(attr.title).toBe("{problemGrund(ptxt) || undefined}");   // revue 11.11 : pas de title vide quand le bouton agit
    expect(attr.onClick).toBe("{sendProblem}");
  });
});
