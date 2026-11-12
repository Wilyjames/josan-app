// ============================================================
//  11.11.2026 · REVUE PROJEKTE — P-18 (décision de l'audit, TRANCHÉE selon la
//  recommandation la plus prudente, délégation de le propriétaire du 10.11).
//  « N Nachträge offen » (Kopf, Kennzahl, onglet) comptait aussi ceux des
//  projets ARCHIVÉS, cachés de la liste : un nombre qu'aucune ligne visible
//  n'explique. Il compte la liste ; ceux de l'archive restent DITS
//  (« (+1 im Archiv) ») — rien n'est tu. Monde inventé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { PROJEKTE_QK } from "../repository.js";
import ProjekteBereich from "../components/ProjekteBereich.jsx";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); queryClient.clear(); });
afterEach(() => { setDemo(false); });

const rendre = (nachtraege) => {
  queryClient.setQueryData(PROJEKTE_QK, { projekte: [
    { id: "aktiv", titel: "P18-Aktiv (erfunden)", budget: {}, baustellen: [], anrs: [] },
    { id: "alt", titel: "P18-Alt (erfunden)", archiviert: true, budget: {}, baustellen: [], anrs: [] }],
  nachtraege, kataloge: {} });
  return renderToStaticMarkup(<QueryClientProvider client={queryClient}><ProjekteBereich data={{ weeks: [] }} drole="projektmanager" toast={() => {}} /></QueryClientProvider>);
};

describe("P-18 — le Kopf compte les Nachträge de la liste, l'archive reste dite", () => {
  it("1 ouvert au projet actif, 1 au projet archivé → « 1 Nachtrag offen (+1 im Archiv) »", () => {
    const html = rendre([{ id: "n1", projektId: "aktiv", status: "eingereicht", betrag: 10 }, { id: "n2", projektId: "alt", status: "pruefung", betrag: 20 }]);
    expect(html).toContain("1 Nachtrag offen (+1 im Archiv)");
    expect(html).not.toContain("2 Nachträge offen");
  });
  it("sans archive concernée : la phrase d'avant, telle quelle", () => {
    const html = rendre([{ id: "n1", projektId: "aktiv", status: "eingereicht", betrag: 10 }]);
    expect(html).toContain("1 Nachtrag offen");
    expect(html).not.toContain("im Archiv");
  });
});
