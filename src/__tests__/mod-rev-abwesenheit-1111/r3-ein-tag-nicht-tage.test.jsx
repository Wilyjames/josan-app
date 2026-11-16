// REVUE 1111 · D1 (TRANCHÉ) — « 1 Tag », jamais « 1 Tage » : la liste des
// congés et la section « Krankmeldung ohne AU » accordent le mot au nombre.
// Rendu réel de l'écran (react-dom/server), données inventées.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import AbwesenheitenView from "../../modules/abwesenheit/components/AbwesenheitenView.jsx";
import { tageWort } from "../../modules/abwesenheit/logic.js";

const text = (antraege) => renderToStaticMarkup(<QueryClientProvider client={queryClient}>
  <AbwesenheitenView antraege={antraege} verf={{}} data={{ stammdaten: { mitarbeiter: [] }, weeks: [] }}
    drole="admin" akteur="Bank" setAntraege={async () => true} toast={() => {}} /></QueryClientProvider>)
  .replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

beforeEach(() => { queryClient.clear(); vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-12T10:00:00+01:00")); });
afterEach(() => { vi.useRealTimers(); });

describe("D1 · le mot suit le nombre", () => {
  it("tageWort : 1 → Tag ; 0, 2, 3 → Tage", () => {
    expect([0, 1, 2, 3].map(tageWort)).toEqual(["Tage", "Tag", "Tage", "Tage"]);
  });
  it("Krankmeldung ohne AU : « 1 Tag ohne AU » et « 2 Tage ohne AU »", () => {
    const t = text([
      { id: "k1", typ: "krank", status: "genehmigt", name: "Anna Bank", von: "2026-11-11", bis: "2026-11-11" },
      { id: "k2", typ: "krank", status: "genehmigt", name: "Bert Bank", von: "2026-11-10", bis: "2026-11-10" },
    ]);
    expect(t).toContain("Anna Bank · 11.11.26 – 11.11.26 · 1 Tag ohne AU");
    expect(t).toContain("Bert Bank · 10.11.26 – 10.11.26 · 2 Tage ohne AU");
    expect(t).not.toContain("1 Tage");
  });
  it("liste des congés : « · 1 Tag » pour un jour, « · 3 Tage » pour trois", () => {
    const t = text([
      { id: "u1", typ: "urlaub", status: "genehmigt", name: "Anna Bank", von: "2026-11-13", bis: "2026-11-13" },
      { id: "u2", typ: "urlaub", status: "genehmigt", name: "Bert Bank", von: "2026-11-16", bis: "2026-11-18" },
    ]);
    expect(t).toMatch(/13\.11\.26 · 1 Tag /);
    expect(t).toMatch(/18\.11\.26 · 3 Tage /);
    expect(t).not.toContain("1 Tage");
  });
});
