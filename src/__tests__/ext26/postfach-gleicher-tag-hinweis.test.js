// ============================================================
//  EXT-26 · 28.10.2026 — 3.5.5 · Inhaber-Entscheid 18:5xZ (#28 6477775685),
//  option (a) : la règle 19-FINAL reste (même nom + même A-Nr. + période =
//  le même LN), mais le Postfach DIT quand plusieurs cibles tombent dans la
//  MÊME semaine le MÊME jour (Original et Kopie d'un « Duplizieren ») — avec
//  le NOMBRE de Kästen. Rouge sans le fix. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { zielBefund, gleicherTagZiele, GLEICHER_TAG_HINWEIS } from "../../modules/dateien/logic.js";
import { emptyBlock } from "../../lib/woche.js";

const kasten = (t, anr, tage) => { const b = emptyBlock(); b.titles = Array(7).fill(t);
  b.days = b.days.map((d, i) => (tage.includes(i) ? { ...d, uhrzeit: "07:00 - 16:00", anr } : d)); return b; };
const W1 = { tag: "2026-11-23", monday: "2026-11-23T00:00:00.000Z",
  blocks: [kasten("Beta", "A-77", [0, 1, 2]), kasten("Alpha", "A-11", [0]), kasten("Beta", "A-77", [1, 2])] };   // Original + Kopie (Di/Mi)
const W2 = { tag: "2026-11-30", monday: "2026-11-30T00:00:00.000Z", blocks: [kasten("Beta", "A-77", [0])] };

describe("EXT-26 · Postfach · plusieurs cibles le même jour", () => {
  it("Original et Kopie le même jour : 2 ; une autre semaine ne compte pas ; une seule cible : 0", () => {
    const { ziele } = zielBefund([W1, W2], { name: "Beta", anr: "A-77", vonISO: "2026-11-23", bisISO: "2026-12-06" });
    expect(ziele).toHaveLength(3);
    expect(gleicherTagZiele(ziele)).toBe(2);
    const nurAndereWoche = zielBefund([W1, W2], { name: "Beta", anr: "A-77", vonISO: "2026-11-23", bisISO: "2026-11-23" }).ziele;
    expect(gleicherTagZiele(nurAndereWoche)).toBe(0);   // le lundi : seul l'original travaille
    expect(gleicherTagZiele([])).toBe(0);
    const drei = [...ziele, { key: "2026-11-23|5", weekTag: "2026-11-23", bi: 5, title: "Beta", tage: [2] }];
    expect(gleicherTagZiele(drei)).toBe(3);
  });

  it("le texte nomme le nombre et dit ce qui arrive (Original et Kopie reçoivent le même LN)", () => {
    expect(GLEICHER_TAG_HINWEIS(2)).toMatch(/^2 Kästen am selben Tag/);
    expect(GLEICHER_TAG_HINWEIS(2)).toMatch(/Original und Kopie/);
    expect(GLEICHER_TAG_HINWEIS(2)).toMatch(/dasselbe LN/);
    expect(GLEICHER_TAG_HINWEIS(3)).toMatch(/^3 Kästen/);
  });

  it("BaustellenPostfach l'affiche à côté du compteur 🎯, seulement s'il y a ≥ 2 Kästen le même jour", () => {
    const src = fs.readFileSync(new URL("../../modules/dateien/components/BaustellenPostfach.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/gleicherTagZiele\(ziele\)/);
    expect(src).toMatch(/GLEICHER_TAG_HINWEIS\(/);
    expect(src).toMatch(/data-anker="postfach\.gleicher-tag"/);
  });
});
