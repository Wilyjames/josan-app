// ============================================================
//  02.10.2026 — LA FICHE DISAIT « VON HAND » DE CE QUE LA MACHINE AVAIT ÉCRIT.
//
//  MESURÉ AU NAVIGATEUR, monde de démonstration. La Prüfung automatique venait
//  d'inscrire un candidat — le motif lu sur la pastille était mot pour mot
//  celui qu'elle compose, « 5 Tage in Folge … · Ruhezeit … (ArbZG: 11 h) »,
//  que personne n'aurait tapé —, et l'écran l'étiquetait « von Hand ».
//
//  C'EST LE CONTRAIRE DE LA CLAUSE 322. Proprietaire : « le prüfung se fait
//  automatiquement et selectionne les canditats.. ensuite un examen se fait
//  humainement ». L'examen commence par savoir QUI propose : une fiche posée
//  par un responsable se discute avec lui, une fiche posée par la machine se
//  vérifie. Confondre les deux attribuait en plus le travail de la machine à
//  un collègue qui n'avait rien demandé.
//
//  La source est portée par la fiche elle-même (`quelle`, écrite par la porte
//  du dépôt) : l'écran la LIT, il ne la devine pas.
//
//  CE QU'IL NE PROUVE PAS : `renderToStaticMarkup` ne pose aucun pixel. Un
//  banc n'est pas un navigateur ; la mesure à l'écran a été faite à part.
//
//  Fixtures inventées (« P-K322-… »), aucune donnée personnelle.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ENTSCHEIDUNG_PARAMETER_STANDARD } from "../entscheidung.js";

vi.mock("@tanstack/react-query", () => {
  const useQuery = (opts) => {
    const o = opts || {};
    const cle = Array.isArray(o.queryKey) ? o.queryKey.join("/") : "";
    const data = cle.includes("entscheidung-regeln")
      ? { ...ENTSCHEIDUNG_PARAMETER_STANDARD, fahrtRegel: "km_satz", kmSatzEuro: 0.3 }
      : [];
    return { data, isLoading: false, isPending: false, isFetching: false, isError: false,
      error: null, status: "success", isSuccess: true, refetch: async () => ({ data }) };
  };
  const useQueryClient = () => ({
    invalidateQueries: () => {}, setQueryData: () => {}, getQueryData: () => undefined,
    refetchQueries: async () => {}, removeQueries: () => {}, cancelQueries: async () => {},
  });
  class QueryClient { getQueryCache() { return { subscribe: () => () => {} }; } }
  const QueryClientProvider = ({ children }) => children;
  const onlineManager = { isOnline: () => true, subscribe: () => () => {} };   // 23.12 : data/queryClient.js les lit au chargement (reprise après une coupure)
  return { onlineManager, useQuery, useQueryClient, QueryClient, QueryClientProvider };
});

const { default: UnterkunftEntscheidung } = await import("../components/UnterkunftEntscheidung.jsx");

const fall = (nom, manuell) => ({
  mitarbeiterId: "p-k322-" + nom, mitarbeiterName: nom,
  baustelle: "P-K322-BAUSTELLE",
  tage: ["2099-10-05", "2099-10-06", "2099-10-07", "2099-10-08", "2099-10-09"],
  nachtSchicht: false, routeKm: 400, routeMinuten: null, plzStufe: "fern",
  fahrtenProWoche: 5, vorhandeneUnterkunft: null, freiePlaetze: 0, heute: "2099-10-03",
  manuell,
});

const HTML = renderToStaticMarkup(createElement(UnterkunftEntscheidung, {
  faelle: [
    fall("P-K322-MASCHINE", { id: "k1", quelle: "automatisch",
      angelegtVon: "Automatische Prüfung",
      grund: "5 Tage in Folge täglich hin und zurück: Ruhe des Mitarbeiters prüfen" }),
    fall("P-K322-MENSCH", { id: "k2", quelle: "hand", angelegtVon: "P-K322-VERWALTUNG",
      grund: "Chefin hat es gesagt" }),
  ],
  messen: () => {}, toast: () => {}, unterkuenfte: [], akteur: "P-K322-VERWALTUNG",
  geladen: true,
}));

/** Le texte des pastilles de source, dans l'ordre où l'écran les peint. */
const pastilles = String(HTML)
  .split('data-anker="unterkunft-entscheidung.fall.manuell"')
  .slice(1)
  .map((bout) => (bout.split("</span>")[0] || "").replace(/<[^>]*>/g, "").replace(/^[^>]*>/, "").trim());

describe("Une fiche dit qui l'a posée", () => {
  it("les DEUX sources se peignent, et elles ne se disent pas pareil", () => {
    expect(pastilles).toHaveLength(2);
    expect(pastilles[0], "la fiche de la machine ne doit pas passer pour une main")
      .not.toMatch(/von Hand/i);
    expect(pastilles[1]).toMatch(/von Hand/i);
    expect(pastilles[0]).not.toBe(pastilles[1]);
  });

  it("la fiche de la machine NOMME la Prüfung automatique", () => {
    expect(pastilles[0]).toMatch(/Prüfung|Prufung|automat/i);
  });

  it("et la bulle porte le motif ET l'auteur, pour que l'examen sache à qui parler", () => {
    expect(HTML).toContain("Chefin hat es gesagt — P-K322-VERWALTUNG");
  });

  it("aucun des quatre poisons de la maison ne sort de ces pastilles", () => {
    for (const poison of ["undefined", "[object Object]", "NaN", "Invalid Date"])
      for (const p of pastilles) expect(p).not.toContain(poison);
  });
});
