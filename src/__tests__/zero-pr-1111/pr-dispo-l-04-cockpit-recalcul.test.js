// ZERO-PR (M2.ouv-profils, 11.11.2026) — banc du profil M2.p-dispo-l repris tel quel (assertions inchangées) :
// ROUGE sur la prod @59df7dbdb8 (2 calculs pour 2 montages), VERT depuis m2/zero-pr-dispo-l-04-1111 (useFirmenErgebnisse.js : mémoire hors du montage).
// Seul ajout : vi.resetModules() dans le beforeEach (isolement des deux cas) ; assertions et doublures inchangées.
// ============================================================
//  PROFILS-1111 · Einsatzleitung · axe L · FAUTE PR-dispo-l-04 — banc ROUGE voulu.
//
//  Mesuré (scripts/profils-1111/dispo-l-ecrans.mjs --gonfle, 390×844 CPU ×4, 3 passages) : rouvrir le Cockpit
//  coûte 2 639 / 2 855 ms, tâche longue 1 465 ms. Profil CDP de la 2e ouverture : 1 118 ms sur 1 261 dans
//  useFirmenErgebnisse → firmenErgebnisse → buildGeld → lohnVoll → zuschlaegeFuer (les 12 semaines du trend).
//  Cause : le calcul vit dans un useMemo du hook (src/modules/statistik/useFirmenErgebnisse.js:33) ; chaque
//  montage du Cockpit (App.jsx:6239) le refait de zéro, même quand AUCUNE entrée n'a changé.
//  Attendu : mêmes entrées (mêmes objets) → pas de second calcul (cache par identité des entrées, hors du montage).
//
//  Le hook est rendu deux fois par react-dom/server (deux montages), entrées identiques ; ses lectures sont feintes.
//   témoin (vert) : un rendu = un calcul ;
//   ROUGE         : deux montages, mêmes entrées → 1 calcul attendu, 2 aujourd'hui.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";

const calcul = vi.fn(() => ({ perioden: [] }));
vi.mock("@tanstack/react-query", () => ({ useQuery: () => ({ data: [], isLoading: false }) }));
vi.mock("../../modules/statistik/hooks.js", () => ({ useStatistik: () => STAT }));
vi.mock("../../modules/statistik/firmenQuellen.js", () => ({ useFirmenQuellen: () => QUELLEN }));
vi.mock("../../modules/statistik/lohnkosten.js", () => ({ LOHNKOSTEN_QK: ["lk"], lohnkostenRepository: { liste: async () => [] } }));
vi.mock("../../modules/statistik/lohnPforte.js", () => ({ useLohnPforte: () => true }));
vi.mock("../../modules/statistik/firmenkosten.js", () => ({ firmenErgebnisse: (...a) => calcul(...a), ohneLohnKeinGewinn: (x) => x }));
vi.mock("../../lib/geld.js", () => ({ buildGeld: () => ({}) }));   // train33 : rev-statistik importe buildGeld (lib/geld.js → QueryClient) — le monde du banc le remplace, comme les autres sources
vi.mock("../../modules/ln/erloesSchicht.js", () => ({ ERLOES_SCHICHT_QK: ["ez"], schichtRechnungKarte: () => null }));
vi.mock("../../modules/ln/erloesSchichtRepository.js", () => ({ erloesSchichtRepository: { list: async () => [] } }));

const STAT = { laedt: false }; const QUELLEN = { data: {}, isLoading: false };
const DATA = { weeks: [{ tag: "09.11-15.11.26", monday: "2026-11-09T00:00:00.000Z", blocks: [] }], stammdaten: { mitarbeiter: [] } };
const ENTREES = { data: DATA, fin: {}, fuelwk: {}, rechnreg: {}, ist: {}, perioden: [{ periode: "woche", anker: "2026-11-09" }], befund: null };

let useFirmenErgebnisse;
beforeEach(async () => { calcul.mockClear(); vi.resetModules(); ({ useFirmenErgebnisse } = await import("../../modules/statistik/useFirmenErgebnisse.js")); });   // ZERO-PR : un module neuf par cas (sinon le calcul du témoin, mêmes entrées, sert le cas ROUGE et le compte tombe à 0)
const Cockpit = (p) => { useFirmenErgebnisse(p); return null; };

describe("PR-dispo-l-04 — le Cockpit refait le Gewinn des 12 semaines à chaque ouverture", () => {
  it("témoin : un montage = un calcul", () => {
    renderToString(createElement(Cockpit, ENTREES));
    expect(calcul).toHaveBeenCalledTimes(1);
  });
  it("ROUGE : deux montages, entrées identiques → un seul calcul", () => {
    renderToString(createElement(Cockpit, ENTREES));
    renderToString(createElement(Cockpit, ENTREES));   // l'Einsatzleitung quitte puis rouvre le Cockpit : rien n'a changé
    expect(calcul).toHaveBeenCalledTimes(1);   // aujourd'hui : 2 (1 118 ms par calcul au téléphone, jeu gonflé)
  });
});
