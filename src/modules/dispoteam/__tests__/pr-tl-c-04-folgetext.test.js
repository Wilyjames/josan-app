// ============================================================
//  11.11.2026 · PR-tl-c-04 MAJEUR (M2.p-tl-c, 7t57) — Team › fil (Gespraech : Ganzes Team, Alle, Gruppen, DM) : réseau lent,
//  « A » part, on tape « B » pendant l'envoi ; la réussite de « A » vidait le champ ENTIER → « B » perdu sans un mot.
//  Wortlaut (127) §14.3 « ne se perd plus en silence ». Le champ n'est vidé (et le mode remis à zéro) que s'il porte encore
//  exactement le texte envoyé ; sinon le texte tapé entre-temps reste, prêt à partir.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const K = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
const S = K.slice(K.indexOf("  const senden = async () => {"), K.indexOf("  const extra = typ !== \"msg\""));

describe("PR-tl-c-04 · le texte tapé pendant un envoi survit", () => {
  it("le texte envoyé est retenu AVANT l'envoi, et comparé au champ du moment au retour", () => {
    expect(S).toMatch(/const gesendet = text;[\s\S]*await onSenden\(/);
    expect(S).toMatch(/if \(ok && textJetzt\.current === gesendet\) \{ setText\(""\);/);
    expect(S).not.toMatch(/if \(ok\) \{ setText\(""\)/);
    expect(K).toMatch(/const textJetzt = useRef\(text\); useLayoutEffect\(\(\) => \{ textJetzt\.current = text; \}, \[text\]\);/);
  });
});
