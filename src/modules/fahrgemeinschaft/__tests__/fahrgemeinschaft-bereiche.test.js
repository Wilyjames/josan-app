// 03.11.2026 · Banc du Ressort Fahrgemeinschaften : chaque onglet dans exactement
// un Bereich, chaque bouton porte son data-gruppe, la feuille cache par Bereich.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { FG_BEREICHE, FG_REITER_LABEL } from "../fgBereiche.js";
import { bereichVonSeg, bereicheLuecken } from "../../gemeinsam/modulBereiche.js";
import { LINIEN_ICONS } from "../../gemeinsam/LinienIcon.jsx";

const SEGS = ["vorschlaege", "fahrten", "nichtoptimiert", "probleme", "statistik"];
const src = readFileSync("src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx", "utf8");
const sheet = readFileSync("src/styles/modulPremium.js", "utf8");

describe("Ressort Fahrgemeinschaften · Bereiche", () => {
  it("chaque onglet est dans exactement un Bereich", () => {
    for (const s of SEGS) expect(FG_BEREICHE.filter((b) => b.segs.includes(s)).length, s).toBe(1);
    expect(bereicheLuecken(FG_BEREICHE, SEGS)).toEqual({ fehlen: [], doppelt: [], fremd: [] });
    for (const s of SEGS) expect(FG_REITER_LABEL[s], s).toBeTruthy();
  });
  it("chaque Bereich a une icône au trait connue", () => {
    for (const b of FG_BEREICHE) expect(LINIEN_ICONS, b.id).toContain(b.icon);
  });
  it("chaque bouton porte le data-gruppe de son Bereich, aucun onglet perdu", () => {
    for (const s of SEGS) {
      expect(src.includes(`seg === "${s}" ? "on" : ""} data-gruppe="${bereichVonSeg(FG_BEREICHE, s)}" data-anker="fg.reiter-${s}"`), s).toBe(true);
      expect(src.includes(`{tt("${FG_REITER_LABEL[s]}")}`), s).toBe(true);
    }
  });
  it("le Kopf dit le Ressort, sans le mot Zentrale", () => {
    expect(src).toContain('ueber={tt("Ressort")} titel="Fahrgemeinschaften"');
    expect(src).not.toMatch(/titel="[^"]*Zentrale/);
  });
  it("Chef, 25.12. : jeder Schirm ist wieder ein sichtbarer Reiter unter der Leiste, keine Regel versteckt einen (die Regel vom 03.11. ist weg)", () => {
    expect(sheet).not.toMatch(/data-fg-gruppe="[^{]*\{[^}]*display:none/);
  });
});
