// P1 (23.12.2026) — R5, suite : pendant la lecture, la page Projekte n'écrit ni « (0) » ni un point vert « kein Projekt mit LV-Soll ». Vu dans l'app montée. Données inventées.
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { MODUL_VERHALTEN_SCHALTER } from "../../zwillingRegler/verhalten/schalter.js";
import { PROJEKTE_QK } from "../repository.js";
import ProjekteBereich from "../components/ProjekteBereich.jsx";

const seite = (daten) => {
  const qc = new QueryClient(); if (daten) qc.setQueryData(PROJEKTE_QK, daten);
  return renderToStaticMarkup(<QueryClientProvider client={qc}><ProjekteBereich drole="projektmanager" data={{ weeks: [], stammdaten: {} }} weeks={[]} /></QueryClientProvider>);
};
afterEach(() => _readFromFuerBank({}));

describe("Projekte, liste", () => {
  it("en lecture : « (…) », et le Zwilling se tait", () => {
    _readFromFuerBank({ [MODUL_VERHALTEN_SCHALTER]: "an" }); const h = seite(null);
    expect(h).toContain("PROJEKTE &amp; NACHTRÄGE (…)"); expect(h).not.toContain('data-anker="zwilling.projekte"');
  });
  it("lue et vide : « (0) », et le Zwilling parle", () => {
    _readFromFuerBank({ [MODUL_VERHALTEN_SCHALTER]: "an" }); const h = seite({ projekte: [], nachtraege: [], kataloge: {} });
    expect(h).toContain("PROJEKTE &amp; NACHTRÄGE (0)"); expect(h).toContain("zwilling.projekte");
  });
});
