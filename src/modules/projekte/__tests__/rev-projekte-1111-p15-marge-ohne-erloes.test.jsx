// ============================================================
//  11.11.2026 · REVUE PROJEKTE — P-15 (décision de l'audit, TRANCHÉE selon la
//  recommandation la plus prudente, délégation de Proprietaire du 10.11).
//  Aucun écran ne saisit `projekt.erloes`. Un Nachtrag de 500 € accordé et
//  10 000 € consommés : « Marge gesichert: −9.500,00 € » en rouge — un chiffre
//  faux présenté comme un fait. Tant que l'Erlös du projet n'est pas saisi :
//  « Marge nicht messbar — kein Erlös erfasst », et pas de « möglich bis ».
//  Aucun montant enregistré ne change. Livré derrière l'interrupteur
//  `read_from["projekte:marge-ohne-erloes"] = "an"` (AUS par défaut : l'écran d'avant). Monde inventé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { QueryClientContext } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { PROJEKTE_QK } from "../repository.js";
import { projektForecast, P15_SCHALTER } from "../nachtrag.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import ProjekteBereich from "../components/ProjekteBereich.jsx";
import { flach, alle } from "./rev-projekte-1111-flach.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); queryClient.clear(); });
afterEach(() => { setDemo(false); _readFromFuerBank(null); });

const stand = { basis: 20000, gesamt: 20500, verbraucht: 10000 };
const nachtraege = [{ id: "n1", projektId: "p15", status: "genehmigt", betrag: 500 },
  { id: "n2", projektId: "p15", status: "eingereicht", betrag: 300 }];

describe("P-15 — pas de « Marge gesichert » sans Erlös saisi", () => {
  it("sans `projekt.erloes` : nicht messbar (avant : −9 500 € « gesichert »)", () => {
    const f = projektForecast({ projekt: { id: "p15" }, stand, nachtraege, ohneErloesNichtMessbar: true });
    expect(f.erloesFehlt).toBe(true);
    expect(f.margeSicherCt, "le nombre reste calculé, rien n'est réécrit").toBe(-950000);
  });
  it("avec un Erlös saisi : la marge se mesure comme avant", () => {
    const f = projektForecast({ projekt: { id: "p15", erloes: 15000 }, stand, nachtraege, ohneErloesNichtMessbar: true });
    expect(f.erloesFehlt).toBe(false);
    expect(f.margeSicherCt).toBe(1550000 - 1000000);
  });
  const schirm = () => {
    queryClient.setQueryData(PROJEKTE_QK, { projekte: [{ id: "p15", titel: "P15-Strecke (erfunden)", kunde: "P15-Kunde",
      budget: { gesamt: 20000 }, baustellen: [], anrs: [] }], nachtraege, kataloge: {} });
    // useState n°0 = l'observateur de useQuery ; n°1 = `offenId` : le projet est ouvert
    const baum = flach(ProjekteBereich, { data: { weeks: [] }, drole: "projektmanager", toast: () => {} },
      { zustand: { 1: "p15" }, kontexte: new Map([[QueryClientContext, queryClient]]) });
    const texte = JSON.stringify(alle(baum, (n) => n.props && /kf-chip/.test(String(n.props.className || ""))).map((n) => n.props.children));
    return { nichtMessbar: alle(baum, (n) => n.props && n.props["data-anker"] === "projekte.marge.nicht-messbar").length, texte };
  };
  it("interrupteur AN — l'écran : la puce grise, ni « Marge gesichert » ni « möglich bis »", () => {
    _readFromFuerBank({ [P15_SCHALTER]: "an" });
    const { nichtMessbar, texte } = schirm();
    expect(nichtMessbar).toBe(1);
    expect(texte).not.toContain("Restbudget");   // PN-09 : le libellé « Marge gesichert » s'appelle « Restbudget »
    expect(texte).not.toContain("möglich bis");
  });
  it("interrupteur AUS (défaut) — l'écran d'avant, inchangé", () => {
    _readFromFuerBank({});
    const { nichtMessbar, texte } = schirm();
    expect(nichtMessbar).toBe(0);
    expect(texte).toContain("Restbudget");   // PN-09 : vorher « Marge gesichert »
    expect(projektForecast({ projekt: { id: "p15" }, stand, nachtraege }).erloesFehlt).toBe(false);
  });
});
