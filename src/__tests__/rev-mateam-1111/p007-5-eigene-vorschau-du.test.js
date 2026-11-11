// rev-mateam (P007-5) : dans un fil d'Abteilung, le dernier message du Mitarbeiter lui-même se lit « Du: … »
// (avant : son propre nom, et la recherche par son nom trouvait le fil). Le message du bureau reste sans préfixe.
import { describe, it, expect } from "vitest";
import { chatsZeilen, sucheTrifft } from "../../modules/maTeamB1/chatsZeilen.js";

const JETZT = new Date("2026-11-09T09:00:00");
const faden = (vomBuero, von) => ({ abteilungId: "fuhrpark", konvId: "k-fp", abteilung: { id: "fuhrpark", label: "Fuhrpark" },
  letzterVon: von, letzterText: "Der Crafter quietscht", vomBuero, letzteTs: "2026-11-09T08:00:00", ungelesen: 0 });

describe("rev-mateam P007-5 · aperçu de son propre message", () => {
  it("le MA a écrit en dernier → « Du: … », jamais son nom", () => {
    const z = chatsZeilen({ abtFaeden: [faden(false, "Mia Beispiel")], jetzt: JETZT }).find((r) => r.art === "abt");
    expect(z.vorschau).toBe("Du: Der Crafter quietscht");
    expect(sucheTrifft("Mia", z)).toBe(false);
  });
  it("le bureau a écrit en dernier → le texte seul (inchangé)", () => {
    const z = chatsZeilen({ abtFaeden: [faden(true, "Fuhrpark")], jetzt: JETZT }).find((r) => r.art === "abt");
    expect(z.vorschau).toBe("Der Crafter quietscht");
  });
});
