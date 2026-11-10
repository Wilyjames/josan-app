// REVUE 1111 · D4 (TRANCHÉ) — l'Übersicht suit le jour de Berlin.
//  ① `tagNachTick` : même jour → même valeur (aucun rendu) ; minuit passé → nouveau jour,
//    y compris quand le navigateur n'est pas à l'heure de Berlin (instants UTC).
//  ② l'écran lit CE jour : « Heute abwesend » et les statuts sont ceux du jour du crochet.
import { describe, it, expect, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { tagNachTick } from "../../modules/abwesenheit/useBerlinTag.js";

const H = vi.hoisted(() => ({ tag: "" }));
vi.mock("../../modules/abwesenheit/useBerlinTag.js", async (orig) => ({ ...(await orig()), useBerlinTag: () => H.tag }));
import AbwesenheitenView from "../../modules/abwesenheit/components/AbwesenheitenView.jsx";

afterEach(() => { vi.useRealTimers(); });

describe("D4 · changement de jour", () => {
  it("① tagNachTick", () => {
    expect(tagNachTick("2026-11-11", new Date("2026-11-11T22:59:00Z"))).toBe("2026-11-11");   // 23:59 Berlin
    expect(tagNachTick("2026-11-11", new Date("2026-11-11T23:01:00Z"))).toBe("2026-11-12");   // 00:01 Berlin, encore le 11 en UTC
    expect(tagNachTick("2026-03-28", new Date("2026-03-28T23:30:00Z"))).toBe("2026-03-29");   // nuit du passage à l'heure d'été
  });
  it("② l'écran montre les absents du jour que le crochet donne", () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-11T22:30:00Z"));   // l'horloge dit encore le 11 au soir
    const antraege = [{ id: "u1", typ: "urlaub", status: "genehmigt", name: "Anna Bank", von: "2026-11-12", bis: "2026-11-13" }];
    const lauf = (tag) => { H.tag = tag; queryClient.clear(); return renderToStaticMarkup(<QueryClientProvider client={queryClient}>
      <AbwesenheitenView antraege={antraege} verf={{}} data={{ stammdaten: { mitarbeiter: [] }, weeks: [] }}
        drole="admin" akteur="Bank" setAntraege={async () => true} toast={() => {}} /></QueryClientProvider>).replace(/<[^>]+>/g, " ").replace(/\s+/g, " "); };
    expect(lauf("2026-11-11")).toContain("Heute abwesend (0)");
    const t = lauf("2026-11-12");
    expect(t).toContain("Heute abwesend (1)");
    expect(t).toMatch(/Anna Bank/);
  });
});
