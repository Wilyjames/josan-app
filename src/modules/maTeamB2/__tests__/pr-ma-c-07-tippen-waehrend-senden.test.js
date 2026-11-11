// ============================================================
//  t-mateam · PR-ma-c-07 (M2.p-ma-c, MAJEUR, collisions) — Team › groupe (Alle Mitarbeiter, groupes Team) et canal SAKRA :
//  « Senden » sur réseau lent, on tape la suite pendant l'envoi → à la réponse le champ était VIDÉ (suite perdue).
//  La règle de TeamFil (chat/logic.js brouillonNachSenden) : ne vider que si le champ porte ENCORE le texte envoyé.
//  ① la règle : suite gardée, texte inchangé vidé ; ② les deux envois de MaTeamUnterSchirm la suivent, avec le texte
//  capturé AVANT l'attente (plus de setTxt("") / setText("") sans condition après await).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { brouillonNachSenden } from "../../chat/logic.js";

const q = readFileSync(fileURLToPath(new URL("../MaTeamUnterSchirm.jsx", import.meta.url)), "utf8");
const block = (von, bis) => q.slice(q.indexOf(von), q.indexOf(bis, q.indexOf(von)));

describe("PR-ma-c-07 · ce qui est tapé pendant l'envoi reste", () => {
  it("① la règle", () => {
    expect(brouillonNachSenden("Hallo", "Hallo")).toBe("");
    expect(brouillonNachSenden("Hallo", "Hallo und noch")).toBe("Hallo und noch");
    expect(brouillonNachSenden("Hallo", "")).toBe("");
  });
  it("② groupe et SAKRA : vidés seulement si le champ porte encore le texte envoyé", () => {
    const g = block("const onSenden = async () =>", "return (");
    expect(g).toMatch(/const gesendet = txt;/);
    expect(g).toContain("setTxt((jetzt) => brouillonNachSenden(gesendet, jetzt))");
    expect(g).not.toMatch(/setTxt\(""\)/);
    const s = block("const onSenden = async (t) =>", "return <TeamSakra");
    expect(s).toContain("setText((jetzt) => brouillonNachSenden(t, jetzt))");
    expect(s).not.toMatch(/setText\(""\)/);
  });
});
