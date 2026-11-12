// ============================================================
//  08.11.2026 · MA-DESIGN (essai 4, ordre de le propriétaire 14:00Z) — n°39, interaktion.invalidation-clefs :
//  la Unterweisung de Team se confirme dans TeamGruppen (son propre état), pas sur Heute. Au retour sur Heute,
//  la ligne « Unterweisung lesen und bestätigen » doit être partie TOUT DE SUITE — pas après staleTime (30 s)
//  ni le balayage global des 15 s. Heute invalide donc SA clé ["team-gruppen-meine"] à chaque montage.
//  ① cache encore frais (offen 1), serveur déjà confirmé (offen 0) → montage de Heute → cache relu, ligne partie ;
//  ② en vue empruntée (nurLesen) : aucune relecture, aucun appel (team_gruppen_meine lit auth.uid()).
//  Mutant tué : l'useEffect d'invalidation retiré → ① reste à offen 1.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider, QueryObserver } from "@tanstack/react-query";

// Les effets de montage, joués après le rendu (renderToStaticMarkup ne les joue pas).
const EFFEKTE = [];
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, default: R, useEffect: (f) => { EFFEKTE.push(f); } };
});
const SERVER = { offen: 0, rufe: 0 };
vi.mock("../../chat/gruppen.js", async (orig) => ({ ...(await orig()),
  gruppenServer: { meine: async () => { SERVER.rufe++; return { gruppen: [{ id: "g-unt", typ: "unterweisung", name: "Gleis", offen: SERVER.offen }] }; } } }));

const { useHeuteAufgaben, teamUnterweisung } = await import("../aufgabenQuellen.js");

const KEY = ["team-gruppen-meine", "heute"];
async function montiere(nurLesen) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 30_000 } } });
  qc.__gs = await import("../../chat/gruppen.js");
  qc.setQueryData(KEY, { gruppen: [{ id: "g-unt", typ: "unterweisung", name: "Gleis", offen: 1 }] });
  qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], []);
  qc.setQueryData(["ln", "state"], {});
  EFFEKTE.length = 0;
  function Sonde() { useHeuteAufgaben({ basis: [], me: { id: "ma-13", name: "MA-13" }, name: "MA-13", heute: [], jetzt: new Date(2026, 10, 9, 6, 40), nurLesen }); return null; }
  renderToStaticMarkup(<QueryClientProvider client={qc}><Sonde /></QueryClientProvider>);
  for (const f of EFFEKTE.splice(0)) { try { f(); } catch { /* effets d'autres sources : sans objet ici */ } }
  // L'écran vivant observe la clé (le rendu serveur, lui, n'abonne personne) : le même observateur, même staleTime.
  const { gruppenServer } = qc.__gs;
  const obs = new QueryObserver(qc, { queryKey: KEY, queryFn: () => gruppenServer.meine(), staleTime: 30_000, enabled: !nurLesen });
  qc.__weg = obs.subscribe(() => {});
  return qc;
}
const ruhe = async (qc) => { for (let t = 0; t < 50 && qc.isFetching(); t++) await new Promise((r) => setTimeout(r, 5)); };

describe("Heute · la Unterweisung confirmée dans Team part dès le retour", () => {
  it("① cache frais (offen 1), serveur confirmé (offen 0) : le montage relit, la ligne part", async () => {
    SERVER.offen = 0; SERVER.rufe = 0;
    const qc = await montiere(false);
    await ruhe(qc); qc.__weg();
    expect(SERVER.rufe).toBeGreaterThan(0);
    expect(qc.getQueryData(KEY).gruppen[0].offen).toBe(0);
    expect(teamUnterweisung(qc.getQueryData(KEY))).toBeNull();
  });
  it("② vue empruntée : aucune relecture, aucun appel", async () => {
    SERVER.offen = 0; SERVER.rufe = 0;
    const qc = await montiere(true);
    await ruhe(qc); qc.__weg();
    expect(SERVER.rufe).toBe(0);
    expect(qc.getQueryData(KEY).gruppen[0].offen).toBe(1);
  });
});
