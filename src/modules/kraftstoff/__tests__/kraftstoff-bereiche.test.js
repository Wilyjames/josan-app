// 03.11.2026 · Banc de la Kraftstoff-Zentrale : chaque onglet du Leitstand
// est dans exactement un Bereich, chaque bouton porte son data-gruppe, la
// feuille n'en cache plus aucun (25.12.).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { KF_BEREICHE, KF_REITER_LABEL } from "../kfBereiche.js";
import { bereichVonSeg } from "../../gemeinsam/modulBereiche.js";

const SEGS = ["postfach", "ar", "anfragen", "belege", "zuordnung", "rueck", "verbrauch", "navigation", "bericht", "einstellungen"];
const src = readFileSync("src/modules/kraftstoff/components/KraftstoffLeitstand.jsx", "utf8");
const sheet = readFileSync("src/styles/modulPremium.js", "utf8");

describe("Kraftstoff-Zentrale · Bereiche", () => {
  it("chaque onglet est dans exactement un Bereich", () => {
    for (const s of SEGS) expect(KF_BEREICHE.filter((b) => b.segs.includes(s)).length, s).toBe(1);
    expect(KF_BEREICHE.flatMap((b) => b.segs).sort()).toEqual([...SEGS].sort());
    for (const s of SEGS) expect(KF_REITER_LABEL[s], s).toBeTruthy();
  });
  it("chaque bouton porte le data-gruppe de son Bereich", () => {
    for (const s of SEGS) expect(src.includes(`seg === "${s}" ? "on" : ""} data-gruppe="${bereichVonSeg(KF_BEREICHE, s)}"`), s).toBe(true);
  });
  it("aucun onglet n'est caché selon le Bereich (ordre du Chef du 25.12. : chaque écran visible)", () => {
    for (const b of KF_BEREICHE) expect(sheet.includes(`.kf-lt[data-kf-gruppe="${b.id}"]>.kf-reiter`), b.id).toBe(false);
  });
});
