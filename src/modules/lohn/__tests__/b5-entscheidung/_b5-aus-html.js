// 13.11.2026 · B5 — le HTML de l'encart B5 pour 4 profils et 3 mondes (n'importe RIEN de B5 :
// il tourne tel quel sur la base du train, d'où vient l'empreinte de b5-aus-identique). Données inventées.
import { createHash } from "node:crypto";
export async function b5AusHtml() {
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
  const AbwesenheitHinweise = (await import("../../components/AbwesenheitHinweise.jsx")).default;
  const MA = [{ id: "b5", name: "MA-B5", vertrag: "vollzeit_168", urlaubTage: 24 }, { id: "b6", name: "MA-B6", vertrag: "teilzeit_80" }, { id: "b7", name: "MA-B7" }];
  const A = [
    { id: "u1", typ: "urlaub", art: "Unbezahlt frei", status: "genehmigt", name: "MA-B5", von: "2026-03-02", bis: "2026-03-27" },
    { id: "u2", typ: "urlaub", art: "Unbezahlt frei", status: "genehmigt", name: "MA-B6", von: "2026-10-05", bis: "2026-10-09" },
    { id: "u3", typ: "urlaub", art: "Unbezahlt frei", status: "genehmigt", name: "MA-B7", von: "2026-10-12", bis: "2026-10-12" },
    { id: "k1", typ: "krank", status: "genehmigt", name: "MA-B6", von: "2026-09-01", bis: "2026-10-20" },
  ];
  const out = [];
  for (const drole of [null, "lohn", "chefin", "einsatzleiter"])
    for (const monat of ["2026-03", "2026-10", "2026-12"])
      for (const urlaubKonto of [null, { b5: { anspruch: 20 } }])
        out.push(renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
          createElement(AbwesenheitHinweise, { antraege: A, sd: { mitarbeiter: MA }, monat, heute: "2026-10-30", urlaubKonto, drole }))));
  return createHash("sha256").update(out.join("\n§\n")).digest("hex");
}
