// ============================================================
//  M1.ba-08 · 11.11.2026 — ÉCRAN MANQUANT « DIVERGENZ AUFHEBEN » (Audit K4 30 #6).
//  La phrase « Ein Mensch hebt sie mit einem Grund auf » promettait un geste
//  qu'aucun écran n'offrait : aucun appel à `divergenz_marke_aufheben`.
//  Fixtures inventées.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import DivergenzAufheben from "../components/DivergenzAufheben.jsx";
import { markeAufheben, DIVERGENZ_AUFHEBEN_RPC } from "../divergenzAufheben.js";

const MARKE = { id: "11111111-1111-4111-8111-111111111111", geste: "kaskade", wer: "Bank", grund: "Die Kaskade hat die Tabellen nicht erreicht", gesetzt_am: "2026-11-09T10:00:00Z", aufgehoben_am: null };
const sb = (antwort) => ({ rpc: vi.fn(async () => antwort) });

describe("ba-08 · Divergenz aufheben — le geste existe", () => {
  it("le code client appelle enfin la porte serveur (avant : 0 appel dans src/)", () => {
    const quelle = fs.readFileSync("src/modules/diagnose/divergenzAufheben.js", "utf8");
    expect(quelle).toMatch(/"divergenz_marke_aufheben"/);
    const view = fs.readFileSync("src/modules/diagnose/components/DiagnoseView.jsx", "utf8");
    expect(view).toMatch(/<DivergenzAufheben marken=\{divergenzRoh\}/);
    expect(view).toMatch(/\.select\("id, gesetzt_am, geste, wer, grund, aufgehoben_am"\)/);
  });
  it("sans motif : rien ne part au serveur", async () => {
    const s = sb({ data: 1, error: null });
    const r = await markeAufheben({ supabase: s, marke: MARKE, grund: "  ", wer: "Admin", frage: async () => true });
    expect(r.ok).toBe(false); expect(r.text).toMatch(/Grund/); expect(s.rpc).not.toHaveBeenCalled();
  });
  it("confirmation refusée : rien ne part", async () => {
    const s = sb({ data: 1, error: null });
    expect((await markeAufheben({ supabase: s, marke: MARKE, grund: "geprüft", wer: "Admin", frage: async () => false })).ok).toBe(false);
    expect(s.rpc).not.toHaveBeenCalled();
  });
  it("une marque, son id, le motif signé — jamais « tout »", async () => {
    const s = sb({ data: 1, error: null });
    const r = await markeAufheben({ supabase: s, marke: MARKE, grund: "KV und Tabellen verglichen", wer: "Admin", frage: async () => true });
    expect(r).toEqual({ ok: true, text: "Divergenz aufgehoben." });
    expect(s.rpc).toHaveBeenCalledWith(DIVERGENZ_AUFHEBEN_RPC, { p_id: MARKE.id, p_wer: "Admin", p_grund: "KV und Tabellen verglichen" });
  });
  it("refus de droit (42501) dit le droit, en allemand ; marque déjà levée (0 ligne) le dit", async () => {
    const r = await markeAufheben({ supabase: sb({ data: null, error: { code: "42501", message: "Diese Rolle darf keine Divergenz aufheben" } }), marke: MARKE, grund: "x", wer: "", frage: async () => true });
    expect(r.ok).toBe(false); expect(r.text).toMatch(/darf keine Divergenz aufheben/);
    expect((await markeAufheben({ supabase: sb({ data: 0, error: null }), marke: MARKE, grund: "x", wer: "", frage: async () => true })).text).toMatch(/schon aufgehoben/);
  });
  it("l'écran : une ligne par marque ouverte, bouton gris sans motif ; rien sans marque ; lecture seule grisée", () => {
    const html = renderToStaticMarkup(<DivergenzAufheben marken={[MARKE, { ...MARKE, id: "x2", aufgehoben_am: "2026-11-10T00:00:00Z" }]} supabase={sb({})} />);
    expect((html.match(/data-testid="dg-divergenz-aufheben-/g) || []).length).toBe(1);
    expect(html).toMatch(/Grund der Aufhebung/);
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*data-testid|data-testid="dg-divergenz-aufheben-[^"]+"[^>]*disabled=""/);
    expect(html).toMatch(/09\.11\.2026/);
    expect(renderToStaticMarkup(<DivergenzAufheben marken={[]} supabase={sb({})} />)).toBe("");
    expect(renderToStaticMarkup(<DivergenzAufheben marken={null} supabase={sb({})} />)).toBe("");
    const lesen = renderToStaticMarkup(<DivergenzAufheben marken={[MARKE]} supabase={sb({})} nurLesen />);
    expect(lesen).toMatch(/aria-label="Grund der Aufhebung"[^>]*disabled=""|disabled=""[^>]*aria-label="Grund der Aufhebung"/);
  });
});
