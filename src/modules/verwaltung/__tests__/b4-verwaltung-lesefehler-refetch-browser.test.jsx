// ============================================================
//  M10-B4 · 04.12.2026 — CIRCUIT PERSONAL : UNE RELECTURE TOMBÉE SE DIT
//  AUSSI QUAND UNE DONNÉE EST DÉJÀ LÀ.
//
//  Défaut : `useVerwaltung` (hooks.js) rend `lesefehler` / `fehler` depuis un
//  useMemo dont les dépendances sont [q.data, q.isLoading, fq.data,
//  fq.isError] — ni `q.isError` ni `q.error`. Après une première lecture
//  réussie, une RELECTURE qui échoue (react-query garde la donnée, passe en
//  `error`) ne change ni `q.data` ni `q.isLoading` : l'objet rendu garde
//  `lesefehler: false`, alors que `lesefehlerMelden(true)` (hors du memo) a
//  levé le drapeau global. Les écrans qui lisent `vw.lesefehler` (ex.
//  StammdatenSchirm, checklist d'onboarding) jugent sur une donnée périmée.
//  Rien d'autre ne change. Lecture remplacée par un bouchon (aucune donnée
//  réelle). Données INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const EINGANG = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "src/data/queryClient.js";
import { MEM, setDemo } from "src/lib/storage.js";
import { verwaltungRepository } from "src/modules/verwaltung/repository.js";
import { useVerwaltung } from "src/modules/verwaltung/hooks.js";
for (const k of Object.keys(MEM)) delete MEM[k];
setDemo(true);
queryClient.setDefaultOptions({ queries: { retry: false } });
let faellt = false;
verwaltungRepository.uebersicht = async () => { if (faellt) throw new Error("Lesung fehlgeschlagen (Bank)"); return { dokumentTypen: [], maDokumente: [{ id: "d1" }], maFunktionen: {} }; };
window.__fallen = () => { faellt = true; return queryClient.refetchQueries({ queryKey: ["verwaltung", "uebersicht"] }).catch(() => {}); };
window.__status = () => queryClient.getQueryState(["verwaltung", "uebersicht"])?.status;
function Schirm() { const vw = useVerwaltung(); return h("div", { id: "stand" }, vw.laedt ? "laedt" : (vw.lesefehler ? "lesefehler" : "gelesen") + ":" + (vw.maDokumente || []).length); }
createRoot(document.getElementById("wurzel")).render(h(QueryClientProvider, { client: queryClient }, h(Schirm)));
`;

let C, skript;
beforeAll(async () => { C = await chromiumOeffnen(); if (!C.grund) skript = await buendeln(EINGANG); }, 120000);
afterAll(async () => { if (C && C.browser) await C.browser.close(); });

describe("B4 · useVerwaltung : la relecture tombée se dit", () => {
  it("lecture réussie puis relecture en échec : vw.lesefehler passe à vrai", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await C.seite(skript);
    await expect.poll(() => p.textContent("#stand"), { timeout: 5000 }).toBe("gelesen:1");   // témoin : première lecture
    await p.evaluate(() => window.__fallen());
    await expect.poll(() => p.evaluate(() => window.__status()), { timeout: 5000 }).toBe("error");   // témoin : react-query est bien en erreur
    await p.waitForTimeout(200);
    expect(await p.textContent("#stand"), "l'écran dit « gelesen » alors que la relecture est tombée").toBe("lesefehler:1");
    expect(p.fehler).toEqual([]);
  }, 90000);
});
