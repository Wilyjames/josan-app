// 03.11.2026 · Banc de la Unterkunft-Zentrale : chaque onglet dans exactement
// un Bereich, chaque bouton porte son data-gruppe, la feuille cache par Bereich.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { UK_BEREICHE, UK_REITER_LABEL } from "../ukBereiche.js";
import { bereichVonSeg } from "../../gemeinsam/modulBereiche.js";

const SEGS = ["entscheidung", "uebersicht", "haeuser", "zuordnungen", "vertraege", "woche", "adressen", "bedarf"];
const src = readFileSync("src/modules/unterkunft/components/UnterkunftBereich.jsx", "utf8");
const sheet = readFileSync("src/styles/modulPremium.js", "utf8");

describe("Unterkunft-Zentrale · Bereiche", () => {
  it("chaque onglet est dans exactement un Bereich", () => {
    for (const s of SEGS) expect(UK_BEREICHE.filter((b) => b.segs.includes(s)).length, s).toBe(1);
    expect(UK_BEREICHE.flatMap((b) => b.segs).sort()).toEqual([...SEGS].sort());
    for (const s of SEGS) expect(UK_REITER_LABEL[s], s).toBeTruthy();
  });
  it("chaque bouton porte le data-gruppe de son Bereich", () => {
    for (const s of SEGS) expect(src.includes(`seg === "${s}" ? "on" : ""} data-gruppe="${bereichVonSeg(UK_BEREICHE, s)}"`), s).toBe(true);
  });
  it("Chef, 25.12. : jeder Schirm ist wieder ein sichtbarer Reiter unter der Leiste, keine Regel versteckt einen (die Regel vom 03.11. ist weg)", () => {
    expect(sheet).not.toMatch(/data-uk-gruppe="[^{]*\{[^}]*display:none/);
  });
});
