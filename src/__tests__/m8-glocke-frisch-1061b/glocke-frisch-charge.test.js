// ============================================================
//  23.11.2026 · Lot 1061-b, suite « charge » (ordre M8 14:52Z, mesure bus x0ct).
//  Sous la clé glocke:frisch_1123 allumée, le tour de 60 s et la cloche doublaient la charge
//  (≈ 10 → 22 req/min par onglet visible). Trois règles, une clause rouge chacune sur 064a67fade :
//   ① le tour ne touche plus `notifications` ;
//   ② il n'invalide qu'une requête ACTIVE et lue il y a ≥ 60 s ;
//   ③ la cloche : 60 s canal SUBSCRIBED, 20 s sinon.
//  Le geste (Erledigt → invalidation ciblée) ne change pas : banc glocke-frisch.test.jsx.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { QueryClient, QueryObserver } from "@tanstack/react-query";

const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const F = await import("../../lib/glockeFrisch.js");
const { glockeNetzIntervall } = await import("../../modules/notifications/hooks.js");
const { TABELLEN_WURZELN } = await import("../../data/realtimeTabellenKarte.js");
const an = () => _readFromFuerBank({ "glocke:frisch_1123": "an" });
afterEach(() => { _readFromFuerBank(null); });
const takt = (opts) => { let tick = null; const stop = F.tabellenFrischTakt({ setI: (f) => { tick = f; return 1; }, clearI: () => {}, versteckt: () => false, ...opts }); return { tick, stop }; };

describe("① le tour de 60 s ne touche plus `notifications`", () => {
  it("AN : toutes les racines des tables SAUF notifications", () => {
    an(); const vues = [];
    const { tick } = takt({ invalidieren: (r) => vues.push(r) });
    tick();
    expect(vues).not.toContain("notifications");
    expect(vues).toEqual(TABELLEN_WURZELN.filter((r) => r !== "notifications"));
  });
});

describe("② seulement une requête ACTIVE et lue il y a ≥ 60 s", () => {
  it("AN : vieille+observée relue ; fraîche, ou sans observateur : pas relue", async () => {
    an();
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
    let t = 1_000_000; const lu = { alt: 0, frisch: 0, still: 0 };
    const beob = (k) => new QueryObserver(qc, { queryKey: ["chat", k], queryFn: async () => { lu[k]++; return k; } });
    for (const k of ["alt", "frisch"]) beob(k).subscribe(() => {});
    await qc.fetchQuery({ queryKey: ["chat", "still"], queryFn: async () => { lu.still++; return "still"; } });   // sans observateur
    await new Promise((r) => setTimeout(r, 10));
    const base = { ...lu };
    qc.getQueryCache().find({ queryKey: ["chat", "alt"] }).setState({ dataUpdatedAt: t - 61_000 });
    qc.getQueryCache().find({ queryKey: ["chat", "frisch"] }).setState({ dataUpdatedAt: t - 5_000 });
    qc.getQueryCache().find({ queryKey: ["chat", "still"] }).setState({ dataUpdatedAt: t - 600_000 });
    const { tick } = takt({ wurzeln: ["chat"], jetztMs: () => t, invalidieren: (r, o) => qc.invalidateQueries({ queryKey: [r], ...o }) });
    tick(); await new Promise((r) => setTimeout(r, 20));
    expect(lu.alt - base.alt).toBe(1);
    expect(lu.frisch - base.frisch).toBe(0);
    expect(lu.still - base.still).toBe(0);
    expect(qc.getQueryCache().find({ queryKey: ["chat", "frisch"] }).state.isInvalidated).toBe(false);
  });
  it("App.jsx passe les options du tour à invalidateQueries (ligne remplacée, aucune insertion)", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(src).toContain("const tFrisch=tabellenFrischTakt({invalidieren:(r,o)=>queryClient.invalidateQueries({queryKey:[r],...o})});");
  });
});

describe("③ la cloche : 60 s canal vivant, 20 s sinon", () => {
  it("AN : SUBSCRIBED → 60 s ; refusé / fermé / inconnu → 20 s ; caché → rien", () => {
    an();
    expect(glockeNetzIntervall({ kanal: { status: "SUBSCRIBED" }, versteckt: false })).toBe(60_000);
    for (const kanal of [{ status: "CHANNEL_ERROR" }, { status: "CLOSED" }, null]) expect(glockeNetzIntervall({ kanal, versteckt: false })).toBe(20_000);
    expect(glockeNetzIntervall({ kanal: { status: "SUBSCRIBED" }, versteckt: true })).toBe(false);
  });
  it("AUS : inchangé (vivant → rien, mort → 20 s)", () => {
    expect(glockeNetzIntervall({ kanal: { status: "SUBSCRIBED" }, versteckt: false })).toBe(false);
    expect(glockeNetzIntervall({ kanal: null, versteckt: false })).toBe(20_000);
  });
});
