// A3-PERSONAL (23.12.2026) : le protocole des check-ins montrait le JOUR seulement ; une correction 07:10 → 06:00 se lisait
// « 23.12 → 23.12 ». Et un renommage refusé par le serveur ne disait pas que le plan garde l'ancien nom.
import { describe, it, expect, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const CHECK = [{ id: "c1", mitarbeiterId: "m1", baustelle: "Probe", stufe: "puenktlich", minuten: 0, am: "2026-12-23T05:00:00.000Z",
  korrekturen: [{ amAlt: "2026-12-23T06:10:00.000Z", amNeu: "2026-12-23T05:00:00.000Z", grund: "Ankunft war 06:00" }] }];
vi.mock("../hooks.js", async (orig) => ({ ...(await orig()), useSonstigeAntraege: () => ({ antraege: [], checkins: CHECK }) }));
const rpc = vi.fn(async () => ({ data: null, error: { code: "42501", message: "Keine Berechtigung" } }));
vi.mock("../../../lib/storage.js", async (orig) => ({ ...(await orig()), DEMO: false, istTeamModus: () => true, istGlobalDemo: () => false }));
const speicher = {}; vi.mock("../../../supabase.js", async () => ({ supabase: { rpc: (...a) => rpc(...a) }, supabaseSpeicher: speicher }));

describe("A3 23.12", () => {
  it("le protocole des check-ins montre l'heure de Berlin, l'ancienne et la nouvelle", async () => {
    const { default: Bereich } = await import("../components/SonstigeAntraegeBereich.jsx");
    const x = renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() },
      h(Bereich, { drole: "verwaltung", toast: () => {}, mitarbeiter: [{ id: "m1", name: "Probe Person" }] }))).replace(/<!-- -->/g, "");
    expect(x).toContain("🕒 23.12.2026, 06:00");
    expect(x).toContain("↩ 23.12.2026, 07:10 → 23.12.2026, 06:00 — Ankunft war 06:00");
  });
  it("un renommage refusé dit que Planung und Einträge gardent l'ancien nom", async () => {
    vi.stubGlobal("window", { storage: speicher }); vi.stubGlobal("navigator", { onLine: true });
    const { umbenennenAmServer } = await import("../../../lib/bugs947/umbenennenServer.js");
    await expect(umbenennenAmServer("m1", "Alt", "Neu")).rejects.toThrow(/Planung und Einträge tragen weiter den alten Namen.*Keine Berechtigung/);
    vi.unstubAllGlobals();
  });
});
