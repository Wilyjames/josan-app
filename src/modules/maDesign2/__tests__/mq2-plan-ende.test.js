// ============================================================
//  08.11 · MA-DESIGN-2b (A, M17) — fin de page du Plan : la coque (1b) réserve --sp-6 sous .macontent ; le Plan
//  n'ajoute plus d'espaceur (.mx-q-luft + écart de colonne = +18 px). Sonde ma-plan-ende.mjs à 390 × 844, page en
//  bas : Plan 32 = Stunden 32 (avant 50). Mutant : l'espaceur remis → 50, rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MQ2_CSS } from "../stil.js";
import { MA_APP_CSS } from "../../../styles/ma-app.js";

const PLAN = readFileSync(new URL("../plan/Plan.jsx", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const ohneLuft = (jsx, css) => !/className="mx-q-luft"/.test(jsx) && !/\.mx-q-luft\{/.test(css);

describe("MA-DESIGN-2b · fin de page du Plan (M17)", () => {
  it("la coque réserve --sp-6, le Plan n'ajoute rien ; sonde 32 = Stunden, mutant 50", () => {
    expect(MA_APP_CSS).toContain(".maapp:has(> .mx-tabbar) .macontent.macontent:has(.mx-page){padding-bottom:var(--sp-6)}");
    expect(ohneLuft(PLAN, MQ2_CSS)).toBe(true);
    const j = json("ma-plan-ende.json"); const m = json("ma-plan-ende-mutant.json");
    expect(j.rot).toBe(0); expect(j.faelle.Plan.innen).toBe(32); expect(j.faelle.Plan.innen).toBe(j.faelle.Stunden.innen);
    expect(m.mutant).toBe(true); expect(m.faelle.Plan.innen).toBe(50); expect(m.rot).toBe(1);
  });
  it("mutant : l'espaceur remis dans la colonne → rouge", () => {
    expect(ohneLuft(PLAN.replace("{k.josanZeile}", '{k.josanZeile}<div className="mx-q-luft" />'), MQ2_CSS + ".maapp .mx-q-luft{height:var(--sp-1)}")).toBe(false);
  });
});
