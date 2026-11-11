// REV-LN 1111 · P032-3, part ln (parcours 032, mineur) — sur l'écran LN, « Erledigen » de la bande « Josan
// denkt mit » ne bougeait rien : la tâche vise l'écran déjà ouvert, sans onglet. Le module ln dit désormais
// QUEL onglet porte chaque règle (`LN_REGEL_REITER`) et la vue sait ouvrir un onglet visé sans box
// (`lnZiel = { key: "", unteransicht, t }`). Le fil App.jsx (l.5726, l.6140) est une FAUTE rendue à A.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { LN_BEREICHE, LN_REGEL_REITER, lnZielReiter } from "../../modules/ln/lnBereiche.js";
import { ENTSCHEIDUNG_REGELN } from "../../lib/entscheidungen.js";

const hier = dirname(fileURLToPath(import.meta.url));
const VUE = readFileSync(join(hier, "../../modules/ln/components/LnManagementView.jsx"), "utf8");
const SEGS = LN_BEREICHE.flatMap((b) => b.segs);

describe("P032-3 — la règle dit son onglet, la vue l'ouvre", () => {
  it("chaque règle LN du registre qui vise l'écran « ln » a un onglet, et cet onglet existe", () => {
    const regeln = (ENTSCHEIDUNG_REGELN || []).filter((r) => /^ln_/.test(r.regel) && (r.ziel === "ln" || (r.aktion && r.aktion.view === "ln")));
    for (const r of regeln) expect(LN_REGEL_REITER[r.regel], r.regel).toBeTruthy();
    for (const [regel, seg] of Object.entries(LN_REGEL_REITER)) expect(SEGS, regel).toContain(seg);
    expect(LN_REGEL_REITER.ln_ruecklauf_zu_pruefen).toBe("postfach");
    expect(LN_REGEL_REITER.ln_abgelehnt).toBe("offen");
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
    expect(VUE).toMatch(/if \(lnZiel && \(lnZiel\.key \|\| lnZiel\.unteransicht\) && lnZiel\.t !== zielT\)/);
    expect(VUE).toContain("setSeg(lnZielReiter(lnZiel,");
  });
});
