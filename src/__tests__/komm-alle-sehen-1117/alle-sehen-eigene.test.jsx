// ============================================================
//  HOTFIX « TOUS VOIENT » (17.11.2026) — avec la valeur PROD de komm:antraege_ansicht = "eigene"
//  (lue par M6 à 12:30Z). Écran Team › Anträge, rendu statique, monde inventé, aucun réseau.
//   ⑤ "eigene" + komm:alle_sehen EIN, les 8 profils sans « antr » : leurs demandes ENTIÈRES,
//      tausch entier, urlaub d'un autre en DATES SEULES, krank d'un autre absent ; « Nur Ansicht » ;
//   ⑥ "eigene" + EIN, les 7 profils avec « antr » : exactement l'écran de "eigene" seul ;
//   ⑦ "eigene" seul (clé AUS) : la règle du 12.11, inchangée (ses demandes seulement).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("../../data/backendFlag.js", async (orig) => {
  const o = await orig();
  const karte = () => globalThis.__karte || {};
  return { ...o, readFromKarte: () => karte(), schalterAn: (k) => karte()[k] === "an" };
});
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import KommTeam from "../../modules/dispoteam/komm/KommTeam.jsx";
import { ALLE_PROFILE, ansichtenVon } from "../../lib/roles.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";

const OHNE = ["unterkunft", "fahrgemeinschaft", "statistiker", "kraftstoff", "fuhrpark", "material", "lnb", "projektmanager"];
const MIT = ALLE_PROFILE.filter((p) => !OHNE.includes(p));
const AKTE = { id: "m-eigen", name: "Ida Eigen" };
const ANTRAEGE = [
  { id: "ae-1", typ: "urlaub", art: "Urlaub", name: "Ida Eigen", maId: "m-eigen", status: "eingereicht", erstellt: "2026-11-10T08:00:00Z", von: "2026-11-20", bis: "2026-11-21", detail: "Urlaub: Hochzeit Eigen" },
  { id: "ae-3", typ: "tausch", art: "Tausch", name: "Otto Fremd", maId: "m-fremd", status: "eingereicht", erstellt: "2026-11-10T08:00:00Z", detail: "Tausch: Fremder Grund" },
  { id: "ae-4", typ: "urlaub", art: "Urlaub", name: "Uwe Fremd", maId: "m-fremd2", status: "eingereicht", erstellt: "2026-11-10T08:00:00Z", von: "2026-11-24", bis: "2026-11-24", detail: "Urlaub: Kur Fremd" },
  { id: "ae-5", typ: "krank", art: "Krank", name: "Kai Fremd", maId: "m-fremd3", status: "eingereicht", erstellt: "2026-11-10T08:00:00Z", von: "2026-11-16", detail: "Krank: Grippe Fremd" },
];
const ich = (drole) => ({ email: `as-${drole}@bank.test`, kontoId: "k-as-" + drole, name: "Ida Eigen", drole });
const rendern = (drole, karte) => {
  globalThis.__karte = karte; schalterLeserSetzen(() => karte);
  return renderToStaticMarkup(
    <QueryClientProvider client={queryClient}>
      <KommTeam ich={ich(drole)} dispoProfiles={{}} dispoMsgs={[]} praesenz={{}} antraege={ANTRAEGE} ansichten={ansichtenVon(drole)} ichAkte={AKTE} panelStart="antr" />
    </QueryClientProvider>);
};
const EIGENE = { "komm:antraege_ansicht": "eigene" };
const EIGENE_EIN = { "komm:antraege_ansicht": "eigene", "komm:alle_sehen": "an" };
afterEach(() => { globalThis.__karte = undefined; schalterLeserSetzen(null); });

describe("komm:alle_sehen avec komm:antraege_ansicht = « eigene » (prod)", () => {
  it("⑤ EIN, 8 profils sans « antr » : les siennes entières, tausch entier, urlaub d'un autre en dates seules, krank d'un autre absent", () => {
    for (const p of OHNE) {
      const html = rendern(p, EIGENE_EIN);
      expect(html, p).toContain('data-anker="team.rail.antr"');
      expect(html, p).toContain('data-anker="team.antr.nur-ansicht"');
      for (const id of ["ae-1", "ae-3", "ae-4"]) expect(html, p + " " + id).toContain(`data-anker="team.antr.${id}"`);
      expect(html, p).not.toContain('data-anker="team.antr.ae-5"');
      expect(html, p).not.toMatch(/Grippe Fremd|Kai Fremd|Kur Fremd/);
    }
  });
  it("⑥ EIN, 7 profils avec « antr » : exactement l'écran de « eigene » seul", () => {
    for (const p of MIT) expect(rendern(p, EIGENE_EIN), p).toBe(rendern(p, EIGENE));
  });
  it("⑦ AUS (« eigene » seul) : la règle du 12.11 — ses demandes seulement, rien d'un autre", () => {
    for (const p of OHNE) {
      const html = rendern(p, EIGENE);
      expect(html, p).toContain('data-anker="team.antr.ae-1"');
      for (const id of ["ae-3", "ae-4", "ae-5"]) expect(html, p + " " + id).not.toContain(`data-anker="team.antr.${id}"`);
      expect(html, p).not.toContain('data-anker="team.antr.nur-ansicht"');
    }
  });
});
