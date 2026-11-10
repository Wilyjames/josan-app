// ============================================================
//  11.11.2026 · MOD-AUDIT 5 — UN CHANTIER SANS A-NUMMER PORTE SON NOM UNE FOIS.
//
//  Un chantier planifié au Wochenplan sans A-Nummer entre dans la Mappe sous
//  son TITRE (R3.4 Q2 : `aNummer` = titre). L'en-tête de sa chaîne écrivait
//  « A-Nummer · Name », donc « ECRAN-TEST Mannheim · ECRAN-TEST Mannheim » —
//  à 360 px, un long titre deux fois sur six lignes. Mesuré à l'écran.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { setDemo } from "../../../lib/storage.js";
import { AUDIT_MAPPE_QK } from "../../../data/repositories/auditMappe.js";
import AuditMappe from "../components/AuditMappe.jsx";

const NAME = "ECRAN-TEST Mannheim";
const MAPPE = { id: "am-1", titel: "Audit", version: 2, versionen: [], zurueckgezogen: null,
  auswahl: null, umfang: { kunde: null, graine: null, ausWievielen: 2 },
  baustellen: [{ aNummer: NAME, name: NAME, quelle: "wochenplan", ohneAnr: true }, { aNummer: "A-431", name: "Musterstadt Hbf" }],
  hand: {}, gleis: {} };
const koepfe = () => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  qc.setQueryData(AUDIT_MAPPE_QK, [MAPPE]); qc.setQueryData(["projekte"], []);
  const html = renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
    createElement(AuditMappe, { drole: "qm" })));
  return [...html.matchAll(/<b class="amp-bs-t">(.*?)<\/b>/g)].map((m) => m[1]);
};

describe("MOD-AUDIT 5 · l'en-tête d'une chaîne", () => {
  beforeEach(() => setDemo(true));
  afterEach(() => setDemo(false));

  it("sans A-Nummer (clé = titre) : le nom une seule fois", () => {
    expect(koepfe()[0]).toBe(NAME);
  });
  it("avec A-Nummer : « A-Nummer · Name », comme avant", () => {
    expect(koepfe()[1]).toBe("A-431 · Musterstadt Hbf");
  });
});
