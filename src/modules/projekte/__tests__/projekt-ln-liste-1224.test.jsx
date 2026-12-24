// La fiche d'un projet montre ses LN préparés (ordre du Chef, 24.12.) ; « Öffnen » mène au LN dans l'onglet « Vorbereitete LN der Projekte ».
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { readFileSync } from "node:fs";
import { lnDesProjekts } from "../lnDesProjekts.js";
import { ABRUF_DOK_QK } from "../abrufDokumente.js";
import { lnProjektBueroSetzen } from "../../ln/projektBuero.js";
import ProjektLnListe from "../components/ProjektLnListe.jsx";
import { verbundenHostSetzen } from "../../smart/verbundenHost.js";

const P = { id: "p-1", titel: "Übung", pnr: "P-1", anrs: ["A-1"], baustellen: [], ln_modus: "infrago_buero" };
const ln = (id, nr, projekt, von, mehr = {}) => ({ id, wurzel: id, typ: "leistungsnachweis", vorlage: "LNW-INFRAGO", variante: "infrago_buero", lnNummer: nr, lnProjekt: projekt, version: 1, zustand: "zu ergänzen",
  zeitraum: { von, bis: von, art: "leistungszeitraum" }, felder: {}, vorlageVersion: "x", modellVersion: 1, erstelltAm: "2026-12-07T08:00:00Z", baustelle: "", tabellen: {}, unterschriften: [], verlauf: [], ...mehr });
const DOKS = [ln("a", "F-2026-0001", "p-1", "2026-12-07"), ln("b", "F-2026-0002", "p-1", "2026-12-14"), ln("c", "K-2026-0001", "p-2", "2026-12-14"), ln("d", "F-2026-0000", "p-1", "2026-11-02", { zustand: "archiviert" })];
const zeigen = (projekt, daten) => { const qc = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } }); if (daten !== undefined) qc.setQueryData(ABRUF_DOK_QK, daten);
  return renderToStaticMarkup(h(QueryClientProvider, { client: qc }, h(ProjektLnListe, { projekt, weeks: [] }))); };

describe("les LN d'un projet dans sa fiche", () => {
  beforeEach(() => { lnProjektBueroSetzen(true); verbundenHostSetzen({ allow: ["projekte", "ln"], view: "projekte", oeffne: () => true }); });
  afterEach(() => { lnProjektBueroSetzen(null); verbundenHostSetzen(null); });
  it("les siens seuls, le plus récent d'abord, l'archive à part", () => {
    const r = lnDesProjekts({ projekt: P, dokumente: DOKS });
    expect(r.vorbereitet.map((d) => d.nr)).toEqual(["F-2026-0002", "F-2026-0001"]);
    expect(r.archiv.map((d) => d.nr)).toEqual(["F-2026-0000"]);
    expect(r.vorbereitet[0].kw).toBe("51/2026");
  });
  it("numéro, semaine, état et le bouton sont écrits", () => {
    const t = zeigen(P, DOKS);
    for (const w of ["VORBEREITETE LEISTUNGSNACHWEISE (2)", "F-2026-0002", "KW 51/2026", "Vorbereitet · zur Unterschrift", "Zu den Leistungsnachweisen", "Öffnen"]) expect(t).toContain(w);
    expect(t).not.toContain("K-2026-0001");
  });
  it("sans l'écran des LN, pas de bouton vers lui", () => {
    verbundenHostSetzen({ allow: ["projekte"], view: "projekte", oeffne: () => true });
    const t = zeigen(P, DOKS); expect(t).toContain("F-2026-0002"); expect(t).not.toContain("<button");
  });
  it("aucun LN, pas lu, encore en route : trois phrases", () => {
    expect(zeigen(P, [])).toContain("kein Leistungsnachweis vorbereitet");
    expect(zeigen(P, { doks: DOKS, gefallen: "netz" })).toContain("nicht neu gelesen");
    expect(zeigen(P, undefined)).toContain("werden geladen");
  });
  it("un projet sans mode Büro et sans LN ne montre rien", () => expect(zeigen({ ...P, id: "p-9", ln_modus: null }, DOKS)).toBe(""));
  it("la cible porte l'onglet « Vorbereitete LN der Projekte » et le LN jusqu'au Postfach", () => {
    const lies = (f) => readFileSync(f, "utf8");
    expect(lies("src/modules/projekte/components/ProjektLnListe.jsx")).toContain('seg: "projekte", dossier: id');
    expect(lies("src/modules/ln/components/LnManagementView.jsx")).toContain("dossierAnfang={pfZiel}");
    expect(lies("src/modules/ln/components/LnProjektTafel.jsx")).toContain("data-such-key={d.id}");
  });
});
