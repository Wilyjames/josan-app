// ============================================================
//  26.10.2026 · W2 P12 — UN AGRÉGAT LIT SES SOURCES PAR LEUR REQUÊTE.
//  La statistique relisait Verwaltung/Fuhrpark/Material sous sa propre clé,
//  et la paie relisait la Verwaltung sous `["verwaltung","lohnsperre"]` :
//  une invalidation de `["verwaltung"]` lisait la même source deux fois.
//  Désormais les deux passent par la clé CANONIQUE de la source.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { setDemo, MEM } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";
import { fuhrparkRepository } from "../../fuhrpark/repository.js";
import { materialRepository } from "../../material/repository.js";
import { useStatistik } from "../hooks.js";

afterEach(() => { vi.restoreAllMocks(); queryClient.clear(); });

describe("W2 P12", () => {
  it("la statistique réutilise les requêtes canoniques déjà en cache", async () => {
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
    queryClient.clear();
    await queryClient.fetchQuery({ queryKey: ["verwaltung", "uebersicht"], queryFn: () => verwaltungRepository.uebersicht() });
    await queryClient.fetchQuery({ queryKey: ["fuhrpark", "uebersicht"], queryFn: () => fuhrparkRepository.uebersicht() });
    await queryClient.fetchQuery({ queryKey: ["material", "inventar"], queryFn: () => materialRepository.uebersicht() });
    const vw = vi.spyOn(verwaltungRepository, "uebersicht");
    const fp = vi.spyOn(fuhrparkRepository, "uebersicht");
    const mat = vi.spyOn(materialRepository, "uebersicht");
    function Sonde() { useStatistik(); return null; }
    renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient }, createElement(Sonde)));
    const q = queryClient.getQueryCache().find({ queryKey: ["statistik", "uebersicht"] });
    const daten = await q.fetch();
    expect(Array.isArray(daten.alleKosten)).toBe(true);
    expect(vw).not.toHaveBeenCalled();
    expect(fp).not.toHaveBeenCalled();
    expect(mat).not.toHaveBeenCalled();
    setDemo(false);
  });

  it("la paie lit la Verwaltung sous la clé canonique, plus sous une copie", () => {
    const src = readFileSync(new URL("../../lohn/components/LohnBereich.jsx", import.meta.url), "utf8");
    expect(src).not.toMatch(/queryKey: \["verwaltung", "lohnsperre"\]/);
    expect((src.match(/queryKey: \["verwaltung", "uebersicht"\], queryFn: \(\) => verwaltungRepository\.uebersicht\(\)/g) || []).length).toBe(3);
  });
});
