// FAUTE-A2-partiels-32 (audit 13.11, mineure) — la Checkliste née avec l'Akte : plus de retour muet
// (liste illisible, pas d'Entwurf). Lecture du source (méthode « lies » : la porte vit dans le JSX).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const src = fs.readFileSync(path.resolve(process.cwd(), "src/modules/phasec/PhaseCSchirme.jsx"), "utf8");
const koerper = (() => { const i = src.indexOf("const checklisteMitAkte = async"); return src.slice(i, src.indexOf("dokumentAblage.nachfuehren(", i)); })();

describe("FAUTE-A2-partiels-32 · checklisteMitAkte ne se tait plus", () => {
  it("la liste illisible le dit", () => {
    expect(koerper).not.toMatch(/if \(!Array\.isArray\(alle\)\) return;/);
    expect(koerper).toMatch(/if \(!Array\.isArray\(alle\)\) \{ if \(sag\) sag\(/);
  });
  it("l'absence d'Entwurf le dit", () => {
    expect(koerper).not.toMatch(/if \(!entwurf\) return;/);
    expect(koerper).toMatch(/if \(!entwurf\) \{ if \(sag\) sag\(/);
  });
  it("témoin : « déjà là » reste un retour sans mot (rien à faire, pas un échec)", () => {
    expect(koerper).toMatch(/if \(schon\) return;/);
  });
});
