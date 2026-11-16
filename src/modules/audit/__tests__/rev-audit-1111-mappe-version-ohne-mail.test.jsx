// ============================================================
//  11.11.2026 · REV-AUDIT 6 — L'HISTORIQUE DES VERSIONS DE LA MAPPE MONTRAIT
//  L'ADRESSE E-MAIL DU COMPTE.
//  `akteurPerson` se rabat sur l'e-mail quand la session n'a pas de nom :
//  « Version 2 · … · p-rolle-qm@josan-test.invalid ». La règle de la maison
//  (AUD-D15-004, registre des écarts) : une adresse n'est pas un nom, elle ne
//  s'affiche pas. Un nom reste un nom.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AUDIT_MAPPE_QK, mappeNormalisieren } from "../../../data/repositories/auditMappe.js";
import AuditMappe from "../components/AuditMappe.jsx";

const MAIL = "p-rolle-qm@josan-test.invalid";
const MAPPE = mappeNormalisieren({ id: "am-1", titel: "DB-Audit (Bank)", angelegtAm: "2026-11-01T08:00:00.000Z", version: 2,
  versionen: [{ version: 1, am: "2026-11-01T08:00:00.000Z", von: "Quentin Prüfer", geste: "angelegt" },
    { version: 2, am: "2026-11-02T08:00:00.000Z", von: MAIL, geste: "befund" }] });
const html = () => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  qc.setQueryData(AUDIT_MAPPE_QK, [MAPPE]); qc.setQueryData(["projekte"], []);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc }, createElement(AuditMappe, { drole: "qm" })));
};

describe("REV-AUDIT 6 · versions de la Mappe sans adresse e-mail", () => {
  it("une version signée d'une adresse dit « Konto », jamais l'adresse ; un nom reste", () => {
    const h = html();
    const v = h.slice(h.indexOf('data-anker="auditmappe.versionen"'));
    expect(v).toContain("Version");
    expect(h).not.toContain(MAIL);
    expect(v).toContain("Konto");
    expect(v).toContain("Quentin Prüfer");
  });
});
