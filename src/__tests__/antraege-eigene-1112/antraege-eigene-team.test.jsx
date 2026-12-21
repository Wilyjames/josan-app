// ============================================================
//  12.11.2026 — Anträge « eigene » (décision du propriétaire, A …bo4s) :
//  ÉCRAN Team › Anträge. Sous read_from["komm:antraege_ansicht"] = "eigene",
//  les 8 profils SANS la vue « antr » gardent la rubrique, avec LEURS
//  demandes seulement ; les 7 profils avec « antr » ne changent pas ;
//  valeur absente = aujourd'hui ; « an » = la règle du 11.11 (rubrique
//  cachée, banc p085) inchangée.
//  « La mienne » = la règle du serveur : maId de ma fiche, sinon le nom.
//  Monde inventé. Rendu statique : AUCUN navigateur, AUCUN réseau.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("../../data/backendFlag.js", async (orig) => {
  const o = await orig();
  const karte = () => (globalThis.__antrWert ? { "komm:antraege_ansicht": globalThis.__antrWert } : {});
  return { ...o, readFromKarte: () => karte(), schalterAn: (k) => karte()[k] === "an" };
});
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import KommTeam from "../../modules/dispoteam/komm/KommTeam.jsx";
import { ALLE_PROFILE, ansichtenVon } from "../../lib/roles.js";
import * as R from "../../modules/dispoteam/komm/kommRubriken.js";

const OHNE = ["unterkunft", "fahrgemeinschaft", "statistiker", "kraftstoff", "fuhrpark", "material", "lnb", "projektmanager"];
const MIT = ALLE_PROFILE.filter((p) => !OHNE.includes(p));
const AKTE = { id: "m-eigen", name: "Ida Eigen" };
const ANTRAEGE = [
  { id: "ae-1", typ: "urlaub", art: "Urlaub", name: "Ida Eigen", maId: "m-eigen", status: "eingereicht", erstellt: "2026-11-10T08:00:00Z", von: "2026-11-20", bis: "2026-11-21", detail: "Urlaub: Hochzeit Eigen" },
  { id: "ae-2", typ: "urlaub", art: "Urlaub", name: "Ida Eigen", status: "genehmigt", erstellt: "2026-11-01T08:00:00Z", von: "2026-11-03", bis: "2026-11-03", detail: "Urlaub: alter Antrag ohne maId" },
  { id: "ae-3", typ: "tausch", art: "Tausch", name: "Otto Fremd", maId: "m-fremd", status: "eingereicht", erstellt: "2026-11-10T08:00:00Z", detail: "Tausch: Fremder Grund" },
  { id: "ae-4", typ: "urlaub", art: "Urlaub", name: "Ida Eigen", maId: "m-homonym", status: "eingereicht", erstellt: "2026-11-10T08:00:00Z", von: "2026-11-24", bis: "2026-11-24", detail: "Urlaub: Homonym mit anderer Akte" },
];
const ich = (drole) => ({ email: `ae-${drole}@bank.test`, kontoId: "k-ae-" + drole, name: "Ida Eigen", drole });
const rendern = (drole, wert) => {
  globalThis.__antrWert = wert;
  return renderToStaticMarkup(
    <QueryClientProvider client={queryClient}>
      <KommTeam ich={ich(drole)} dispoProfiles={{}} dispoMsgs={[]} praesenz={{}} antraege={ANTRAEGE} ansichten={ansichtenVon(drole)} ichAkte={AKTE} panelStart="antr" />
    </QueryClientProvider>);
};
afterEach(() => { globalThis.__antrWert = undefined; });

describe("Anträge eigene — la règle « la mienne »", () => {
  it("① maId de ma fiche ; sans maId, le même nom ; un homonyme avec une AUTRE fiche n'est pas à moi", () => {
    expect(typeof R.antraegeEigene, "kommRubriken.antraegeEigene").toBe("function");
    expect(typeof R.antraegeNurEigene, "kommRubriken.antraegeNurEigene").toBe("function");
    expect(R.antraegeEigene(ANTRAEGE, { maId: AKTE.id, name: AKTE.name }).map((a) => a.id)).toEqual(["ae-1", "ae-2"]);
    expect(R.antraegeEigene(ANTRAEGE, { maId: "", name: "" })).toEqual([]);
    expect(R.antraegeEigene(null, AKTE)).toBeNull();
  });
  it("② seuls les 8 profils sans « antr », et seulement sous « eigene »", () => {
    expect(typeof R.antraegeEigene, "kommRubriken.antraegeEigene").toBe("function");
    expect(typeof R.antraegeNurEigene, "kommRubriken.antraegeNurEigene").toBe("function");
    for (const p of ALLE_PROFILE) {
      expect(R.antraegeNurEigene(ansichtenVon(p), "eigene"), p).toBe(OHNE.includes(p));
      expect(R.antraegeNurEigene(ansichtenVon(p), "an"), p).toBe(false);
      expect(R.antraegeNurEigene(ansichtenVon(p), ""), p).toBe(false);
    }
    expect(R.antraegeNurEigene(undefined, "eigene"), "sans liste de vues : inchangé").toBe(false);
  });
});

describe("Anträge eigene — l'écran Team", () => {
  it("③ « eigene » : chacun des 8 garde la rubrique et voit SES demandes, pas celles d'un autre", () => {
    for (const p of OHNE) {
      const html = rendern(p, "eigene");
      expect(html, p).toContain('data-anker="team.rail.antr"');
      expect(html, p).toContain('data-anker="team.antr.ae-1"');
      expect(html, p).not.toContain('data-anker="team.antr.ae-3"');
      expect(html, p).not.toContain('data-anker="team.antr.ae-4"');
      expect(html, p).not.toContain("Otto Fremd");
    }
  });
  it("④ « eigene » : les 7 profils avec « antr » voient exactement ce qu'ils voient aujourd'hui", () => {
    for (const p of MIT) expect(rendern(p, "eigene"), p).toBe(rendern(p, undefined));
  });
  it("⑤ AUS (absent) : les 8 voient toute la rubrique, comme aujourd'hui", () => {
    for (const p of OHNE) {
      const html = rendern(p, undefined);
      expect(html, p).toContain('data-anker="team.rail.antr"');
      expect(html, p).toContain("Otto Fremd");
      for (const id of ["ae-1", "ae-3", "ae-4"]) expect(html, p).toContain(`data-anker="team.antr.${id}"`);
    }
  });
  it("⑥ « an » : la règle du 11.11 reste — rubrique cachée pour les 8, inchangée pour les 7", () => {
    for (const p of OHNE) expect(rendern(p, "an"), p).not.toContain('data-anker="team.rail.antr"');
    for (const p of MIT) expect(rendern(p, "an"), p).toContain('data-anker="team.rail.antr"');
  });
});
