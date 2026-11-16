// 03.11.2026 · Banc du Ressort Projekte : chaque partie de l'étage 1 dans
// exactement un Bereich, chaque partie marquée, la feuille cache par Bereich.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { PJ_BEREICHE, PJ_REITER_LABEL } from "../pjBereiche.js";
import { bereicheLuecken } from "../../gemeinsam/modulBereiche.js";
import { LINIEN_ICONS } from "../../gemeinsam/LinienIcon.jsx";

const TEILE = ["projekte", "register", "katalog"];
const src = readFileSync("src/modules/projekte/components/ProjekteBereich.jsx", "utf8");
const sheet = readFileSync("src/styles/modulPremium.js", "utf8");

describe("Ressort Projekte · Bereiche", () => {
  it("chaque partie est dans exactement un Bereich", () => {
    expect(bereicheLuecken(PJ_BEREICHE, TEILE)).toEqual({ fehlen: [], doppelt: [], fremd: [] });
    for (const t of TEILE) expect(PJ_REITER_LABEL[t], t).toBeTruthy();
    for (const b of PJ_BEREICHE) expect(LINIEN_ICONS, b.id).toContain(b.icon);
  });
  it("chaque partie de l'écran porte son data-pj-teil", () => {
    for (const t of TEILE) expect(src.includes(`data-pj-teil="${t}"`), t).toBe(true);
    const marques = [...src.matchAll(/data-pj-teil="([a-z]+)"/g)].map((m) => m[1]);
    for (const m of marques) expect(TEILE, m).toContain(m);
  });
  it("le Kopf dit le Ressort, sans le mot Zentrale", () => {
    expect(src).toContain('ueber={tt("Ressort")} titel="Projekte"');
    expect(src).not.toMatch(/titel="[^"]*Zentrale/);
  });
  it("la feuille cache par Bereich", () => {
    for (const b of PJ_BEREICHE) expect(sheet.includes(`.kf-lt[data-pj-gruppe="${b.id}"]`), b.id).toBe(true);
  });
});
