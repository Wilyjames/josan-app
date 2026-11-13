// ============================================================
//  12.11.2026 · it.fails C · pd-05 — DÉCISION DU PROPRIÉTAIRE (M2, 13:48Z) :
//  la suppression de projet est RETIRÉE à qui ne peut pas archiver les avenants
//  décidés (pj02 : schreiben.nachtrag ; aujourd'hui le seul statistiker). Sinon,
//  demi-suppression : le projet part, ses avenants décidés restent vifs
//  (banc serveur m2-s-chantier/pd-projekte-rechte, constat pd-05).
//  Règle par le DROIT (darf("nachtrag")), pas par le nom du rôle. « Archivieren »
//  n'est pas touché. Derrière read_from["projekte:loeschen-nur-mit-nachtrag"],
//  AUS par défaut : l'écran d'avant. Le même interrupteur tient la garde serveur
//  20261112418620. Fiche docs/schalter/projekte-loeschen-nur-mit-nachtrag.md.
//  Monde inventé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { QueryClientContext } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { PROJEKTE_QK } from "../repository.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import ProjekteBereich from "../components/ProjekteBereich.jsx";
import { flach, alle } from "./rev-projekte-1111-flach.js";

const SCHALTER = "projekte:loeschen-nur-mit-nachtrag";
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); queryClient.clear(); });
afterEach(() => { setDemo(false); _readFromFuerBank(null); });

const nachtraege = [{ id: "n1", projektId: "p05", status: "genehmigt", betrag: 500 }];
/** Le projet p05 ouvert, pour le profil `drole` : combien de boutons « Löschen » / « Archivieren ». */
function knoepfe(drole) {
  queryClient.setQueryData(PROJEKTE_QK, { projekte: [{ id: "p05", titel: "P05-Strecke (erfunden)", kunde: "P05-Kunde",
    budget: { gesamt: 1000 }, baustellen: [], anrs: [] }], nachtraege, kataloge: {} });
  // useState n°0 = l'observateur de useQuery ; n°1 = `offenId` : le projet est ouvert
  const baum = flach(ProjekteBereich, { data: { weeks: [] }, drole, toast: () => {} },
    { zustand: { 1: "p05" }, kontexte: new Map([[QueryClientContext, queryClient]]) });
  const zahl = (anker) => alle(baum, (n) => n.props && n.props["data-anker"] === anker).length;
  return { loeschen: zahl("pm-projekt-loeschen"), archivieren: zahl("pm-projekt-archivieren") };
}

describe("pd-05 — supprimer un projet demande aussi le droit des Nachträge (interrupteur AN)", () => {
  it("AN · statistiker (schreiben.projekte sans schreiben.nachtrag) : pas de « Löschen » ; « Archivieren » reste", () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    expect(knoepfe("statistiker")).toEqual({ loeschen: 0, archivieren: 1 });
  });
  it("AN · projektmanager (les deux droits) : « Löschen » et « Archivieren »", () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    expect(knoepfe("projektmanager")).toEqual({ loeschen: 1, archivieren: 1 });
  });
  it("AUS (défaut) · TÉMOIN : l'écran d'aujourd'hui — le statistiker a « Löschen »", () => {
    _readFromFuerBank({});
    expect(knoepfe("statistiker")).toEqual({ loeschen: 1, archivieren: 1 });
    expect(knoepfe("projektmanager")).toEqual({ loeschen: 1, archivieren: 1 });
  });
});
