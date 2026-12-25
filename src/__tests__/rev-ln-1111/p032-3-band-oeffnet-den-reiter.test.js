// REV-LN 1111 · P032-3, part ln (parcours 032, mineur) — sur l'écran LN, « Erledigen » de la bande « Josan
// denkt mit » ne bougeait rien : la tâche vise l'écran déjà ouvert, sans onglet. Le module ln dit désormais
// la vue sait ouvrir un onglet visé sans box ; la table règle → onglet est `reiterFuer` de lib (A) — pas de double ici
// (`lnZiel = { key: "", unteransicht, t }`). Le fil App.jsx (l.5726, l.6140) est une FAUTE rendue à A.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import * as LNB from "../../modules/ln/lnBereiche.js";

const { LN_BEREICHE, lnZielReiter } = LNB;

const hier = dirname(fileURLToPath(import.meta.url));
const VUE = readFileSync(join(hier, "../../modules/ln/components/LnManagementView.jsx"), "utf8");
const SEGS = LN_BEREICHE.flatMap((b) => b.segs);

describe("P032-3 — la règle dit son onglet, la vue l'ouvre", () => {
  it("ln ne double pas la table de lib ; chaque onglet qu'elle vise existe et s'ouvre", () => {
    expect(Object.keys(LNB).filter((k) => /REITER$/.test(k) && k !== "LN_REITER_LABEL")).toEqual([]);
    const da = { dossier: true, klassisch: true, postfach: true, zeitraum: true };
    for (const seg of ["postfach", "offen", "zeitraum"]) {
      expect(SEGS, seg).toContain(seg);
      expect(lnZielReiter({ key: "", unteransicht: seg }, da)).toBe(seg);
    }
  });
  it("lnZielReiter : un onglet visé s'ouvre s'il existe ; sinon « Nach Tag » comme hier", () => {
    const da = { dossier: true, klassisch: true, postfach: true, zeitraum: true };
    expect(lnZielReiter({ key: "", unteransicht: "postfach" }, da)).toBe("postfach");
    expect(lnZielReiter({ key: "", unteransicht: "zeitraum" }, da)).toBe("zeitraum");
    expect(lnZielReiter({ key: "k", unteransicht: "dossier" }, da)).toBe("dossier");
    expect(lnZielReiter({ key: "k", unteransicht: "dossier" }, { ...da, dossier: false })).toBe("offen");
    expect(lnZielReiter({ key: "k", unteransicht: "klassisch" }, { ...da, klassisch: false })).toBe("offen");
    expect(lnZielReiter({ key: "", unteransicht: "postfach" }, { ...da, postfach: false })).toBe("offen");
    expect(lnZielReiter({ key: "k" }, da)).toBe("offen");
    expect(lnZielReiter({ key: "k", unteransicht: "erfunden" }, da)).toBe("offen");
  });
  it("la vue lit un `lnZiel` sans box (onglet seul) et passe par lnZielReiter", () => {
    expect(VUE).toMatch(/if \(lnZiel && \(lnZiel\.key \|\| lnZiel\.unteransicht \|\| lnZiel\.bi != null\) && lnZiel\.t !== zielT\)/);
    expect(VUE).toContain("zumSeg(lnZielReiter(lnZiel,");
  });
});
