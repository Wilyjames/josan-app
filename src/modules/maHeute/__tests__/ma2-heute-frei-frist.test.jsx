// ============================================================
//  08.11.2026 · LAUF 4 · MA-2 — relecture C.rel-k4 (MAJEUR) : « Heute frei »
//  ne dit plus « Nichts mit Frist heute » sans donnée. Le compte vient des
//  mêmes sources que la liste à faire (useHeuteAufgaben) et que Für dich.
//  ① le compte pur ; ② le rendu : 0 / n / inconnu ; ③ le câblage réel
//  (HeuteFreiQuellen, mêmes lignes que la liste) ; ④ l'hôte donne à la liste
//  et à Heute frei le MÊME objet de sources.
// ============================================================
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { fristHeuteZahl } from "../logic.js";
import { HeuteFrei } from "../components/HeuteKarten.jsx";

const NICHTS = "Nichts mit Frist heute";
const NAECHSTE = { wochentag: "Mo", von: "07:00", baustelle: "BS-014" };

describe("Heute frei · Fristen du jour", () => {
  it("① le compte : Dringend ou `heute` dans la liste ; überfällig / dringend / « heute HH:MM » dans Für dich", () => {
    const L = [{ id: "unterschreiben", g: 0 }, { id: "fg", g: 1, heute: true }, { id: "bestaetigen", g: 1 }, { id: "verfuegbarkeit", g: 2 }];
    const F = [{ etikett: "heute 14:00" }, { etikett: "Überfällig", ueberfaellig: true }, { etikett: "in 2 Std.", dringend: true }, { etikett: "morgen" }, { etikett: "12.11." }];
    expect(fristHeuteZahl({ aufgaben: L, fuerDich: F })).toBe(5);
    expect(fristHeuteZahl({ aufgaben: [{ g: 1 }, { g: 2 }], fuerDich: [{ etikett: "morgen" }] })).toBe(0);
    expect(fristHeuteZahl({ aufgaben: [], fuerDich: null })).toBeNull();          // Für dich illisible : on ne sait pas
    expect(fristHeuteZahl({ aufgaben: [{ g: 0 }], fuerDich: null })).toBe(1);
  });
  it("② rien aujourd'hui → « Erhol dich gut. Nichts mit Frist heute. »", () => {
    const h = renderToStaticMarkup(<HeuteFrei naechste={NAECHSTE} fristHeute={0} />);
    expect(h).toContain("Erhol dich gut. " + NICHTS + ".");
  });
  it("② n Fristen aujourd'hui → « Erhol dich gut. » + « n mit Frist heute », jamais « Nichts »", () => {
    const h = renderToStaticMarkup(<HeuteFrei naechste={NAECHSTE} fristHeute={2} />);
    expect(h).toContain("Erhol dich gut.");
    expect(h).toMatch(/data-anker="heute\.frei\.frist" data-n="2">2 mit Frist heute</);
    expect(h).not.toContain(NICHTS);
  });
  it("② on ne sait pas (null) → seulement « Erhol dich gut. »", () => {
    const h = renderToStaticMarkup(<HeuteFrei naechste={NAECHSTE} />);
    expect(h).toContain("Erhol dich gut.");
    expect(h).not.toContain(NICHTS);
    expect(h).not.toContain("mit Frist heute");
  });
  it("④ l'hôte passe le même objet `quellen` à la liste et à Heute frei", () => {
    const q = readFileSync(new URL("../../smart/components/LageMitarbeiter.jsx", import.meta.url), "utf8");
    expect(q).toMatch(/<HeuteFreiQuellen [^\n]*quellen=\{quellen\}/);
    expect(q).toMatch(/<HeuteAufgabenQuellen [^\n]*\{\.\.\.quellen\}/);
    expect(q).not.toMatch(/<HeuteFrei /);
  });
});

describe("Heute frei · câblage réel (HeuteFreiQuellen)", () => {
  let h, prerenderToNodeStream, QueryClient, QueryClientProvider, HeuteFreiQuellen;
  const noop = () => {};
  beforeAll(async () => {
    vi.spyOn(console, "warn").mockImplementation(noop);
    vi.spyOn(console, "error").mockImplementation(noop);
    ({ createElement: h } = await import("react"));
    ({ prerenderToNodeStream } = await import("react-dom/static"));
    ({ QueryClient, QueryClientProvider } = await import("@tanstack/react-query"));
    ({ default: HeuteFreiQuellen } = await import("../components/HeuteFreiQuellen.jsx"));
  }, 120000);
  afterAll(() => { vi.restoreAllMocks(); });
  const rendern = async (quellen, repo) => {
    const { prelude } = await prerenderToNodeStream(h(QueryClientProvider, { client: new QueryClient() }, h(HeuteFreiQuellen, { naechste: NAECHSTE, quellen, repo })));
    let s = ""; for await (const t of prelude) s += t; return s.replace(/<!-- -->/g, "");
  };
  const REPO = { fuerDich: () => new Promise(() => {}) };   // Für dich pas encore lu au rendu
  it("③ une ligne Dringend de la liste (Dokument unterschreiben) → « 1 mit Frist heute », pas « Nichts »", async () => {
    const s = await rendern({ basis: [{ id: "unterschreiben", g: 0, verb: "Dokument unterschreiben" }], me: { id: "ma-1" }, name: "Erika Muster", verf: { "ma-1": { x: 1 } } }, REPO);
    expect(s).toMatch(/data-n="1">1 mit Frist heute/);
    expect(s).not.toContain(NICHTS);
  });
  it("③ rien de daté et Für dich pas lu → pas de « Nichts mit Frist heute » (on ne sait pas)", async () => {
    const s = await rendern({ basis: [{ id: "bestaetigen", g: 1 }], me: { id: "ma-1" }, name: "Erika Muster", verf: { "ma-1": { x: 1 } } }, REPO);
    expect(s).toContain("Erhol dich gut.");
    expect(s).not.toContain(NICHTS);
  });
});
