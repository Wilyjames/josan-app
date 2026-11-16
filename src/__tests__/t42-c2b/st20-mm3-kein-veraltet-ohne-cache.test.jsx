// ============================================================
//  ST-20 (train 42, C2b Statistik) — banc MM3 (preuves-k3-t4, PREUVE-T4b.md:121, « jamais écrit »).
//  Wirtschaft · Befunde : l'avertissement « Neu laden fehlgeschlagen — die Liste zeigt den zuletzt gelesenen
//  Stand. » (data-anker wirtschaft.befunde.veraltet) ne parle QUE d'une liste en cache. Sans cache, une lecture
//  en erreur dit « nicht gelesen » et RIEN d'autre : pas de « veraltet » sur une liste qui n'existe pas.
//  Banc seul : aucun code ne change. Même monde que statistik/__tests__/k3-mineurs-befund-grund-und-laedt.test.jsx.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import Wirtschaft from "../../modules/statistik/components/Wirtschaft.jsx";

const sichtbar = (html) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
const VERALTET = 'data-anker="wirtschaft.befunde.veraltet"';
const VERALTET_TEXT = "Neu laden fehlgeschlagen";
const QK = ["statistik", "befunde"];
const CTX = {
  rentab: {
    geld: { forderungen: [] },
    res: { zeilen: [{ baustelle: "BAU-NORD", kunde: "DB", tage: 10, anzahl: 20, erloes: 9000, kosten: 20000,
      gewinn: -11000, marge: -122.2, defizit: true, erloesFehlt: false, pauschalUmlage: 0, kategorien: [] }],
    ankerKey: "2026-09", summe: {}, basis: {} },
  },
  toast: () => {}, drole: "statistiker", schreibRechte: null, periode: "monat", st: { alleKosten: [] },
};
const schirm = () => renderToStaticMarkup(<QueryClientProvider client={queryClient}><Wirtschaft ctx={CTX} /></QueryClientProvider>);
/** L'état d'erreur figé (sinon le montage relance la lecture et repasse en « pending »). */
const fehler = (data) => queryClient.getQueryCache().build(queryClient, { queryKey: QK })
  .setState({ status: "error", error: new Error("Netz weg"), fetchStatus: "idle", data });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Proprietaire", rolle: "Statistiker", drole: "statistiker" });
  queryClient.clear();
  queryClient.setQueryDefaults(QK, { retryOnMount: false });
});
afterEach(() => { queryClient.setQueryDefaults(QK, { retryOnMount: true }); });

describe("ST-20 · MM3 — pas d'avertissement « veraltet » sans cache", () => {
  it("lecture en erreur, AUCUN cache : « nicht gelesen », jamais « veraltet »", () => {
    fehler(undefined);
    const html = schirm();
    expect(html).toContain('data-anker="wirtschaft.befunde.fehler"');
    expect(html).not.toContain(VERALTET);
    expect(sichtbar(html)).not.toContain(VERALTET_TEXT);
  });

  it("témoin : lecture en erreur AVEC cache → « veraltet » et la liste, pas « nicht gelesen »", () => {
    queryClient.setQueryData(QK, [{ id: "B7", baustelle: "BAU-NORD", status: "offen", monat: "2026-09", titel: "Rechnung fehlt" }]);
    queryClient.getQueryCache().find({ queryKey: QK }).setState({ status: "error", error: new Error("Netz weg"), fetchStatus: "idle" });
    const html = schirm();
    expect(html).toContain(VERALTET);
    expect(html).not.toContain('data-anker="wirtschaft.befunde.fehler"');
  });

  it("lecture réussie, liste vide : ni « veraltet » ni « nicht gelesen »", () => {
    queryClient.setQueryData(QK, []);
    const html = schirm();
    expect(html).not.toContain(VERALTET);
    expect(html).not.toContain('data-anker="wirtschaft.befunde.fehler"');
    expect(html).toContain('data-anker="wirtschaft.befunde.leer"');
  });

  it("lecture en route, aucun cache : « lädt », jamais « veraltet »", () => {
    const html = schirm();
    expect(html).toContain('data-anker="wirtschaft.befunde.laedt"');
    expect(html).not.toContain(VERALTET);
  });
});
