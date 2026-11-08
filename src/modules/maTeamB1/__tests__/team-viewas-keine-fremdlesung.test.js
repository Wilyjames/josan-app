// 08.11.2026 · LAUF 4 · B1-r2 — M3 (rejet C.rel-k4, fuite viewAs B.k5) : EN NUR-ANSICHT, L'ONGLET TEAM NE LIT
// RIEN SOUS auth.uid (fuerDich, gruppen.meine, alleLesen répondent pour le COMPTE CONNECTÉ).
//  ① teamLeser(true) : les trois lectures rendent null et AUCUN dépôt n'est appelé ;
//  ② teamLeser(false) : les trois dépôts sont appelés (le banc voit bien) ;
//  ③ les crochets de l'onglet ne parlent à ces dépôts QUE par teamLeser (aucun appel direct ailleurs).
//  Contre-preuve : ③ ROUGE sur 64f1bbe488 (useTeamMaHeld appelait anforderungenRepository.fuerDich() sans condition).
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const rufe = [];
vi.mock("../../anforderungen/anforderungen.js", () => ({ anforderungenRepository: { fuerDich: () => { rufe.push("fuerDich"); return Promise.resolve([]); } } }));
vi.mock("../../chat/gruppen.js", () => ({ gruppenServer: { meine: () => { rufe.push("gruppen.meine"); return Promise.resolve({ gruppen: [] }); } } }));
vi.mock("../../chat/teamRechte.js", () => ({ teamServer: { alleLesen: () => { rufe.push("alleLesen"); return Promise.resolve({ nachrichten: [] }); } } }));
vi.mock("../../anforderungen/tauschRepository.js", () => ({ tauschRepository: { lesen: () => { rufe.push("tausch.lesen"); return Promise.resolve([]); } } }));
vi.mock("../../antraege/repository.js", () => ({ sonstigeAntraegeRepository: { uebersicht: () => { rufe.push("antraege"); return Promise.resolve({ antraege: [] }); } } }));
const { teamLeser } = await import("../teamLeser.js");

const M = join(dirname(fileURLToPath(import.meta.url)), "..");
export const quelle = (f = "useTeamMaChats.js") => readFileSync(join(M, f), "utf8");

describe("Team MA · Nur-Ansicht ne lit rien du compte connecté", () => {
  beforeEach(() => { rufe.length = 0; });
  it("① nurLesen : null partout, aucun appel", async () => {
    const l = teamLeser(true);
    expect([await l.fuerDich(), await l.gruppenMeine(), await l.alleLesen(), await l.tauschLesen(), await l.antraege()]).toEqual([null, null, null, null, null]);
    expect(rufe).toEqual([]);
  });
  it("② hors nurLesen : les trois dépôts sont lus", async () => {
    const l = teamLeser(false);
    await l.fuerDich(); await l.gruppenMeine(); await l.alleLesen(); await l.tauschLesen(); await l.antraege();
    expect(rufe).toEqual(["fuerDich", "gruppen.meine", "alleLesen", "tausch.lesen", "antraege"]);
  });
  it("③ les crochets ne passent que par teamLeser", () => {
    for (const f of ["useTeamMaChats.js", "TeamMaB1.jsx", "useTeamFuerDich.js", "TeamFuerDich.jsx"]) {
      const s = quelle(f);
      expect(s, f).not.toMatch(/anforderungenRepository\.fuerDich|gruppenServer\.meine|teamServer\.alleLesen|tauschRepository\.lesen|\.uebersicht\(/);
    }
    expect(quelle()).toMatch(/teamLeser\(nurLesen\)\.fuerDich\(\)/);
  });
});
